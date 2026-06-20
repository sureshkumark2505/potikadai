const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const DB_PATH = path.join(__dirname, 'data', 'db.json');

// --- Helper Functions to read/write JSON database ---
function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      // Create directories if missing
      const dir = path.dirname(DB_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      // Create empty db structure if missing
      const initialDb = { shops: [], inventories: {}, orders: [] };
      fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2));
      return initialDb;
    }
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data || '{}');
  } catch (err) {
    console.error('Error reading database file:', err);
    return { shops: [], inventories: {}, orders: [] };
  }
}

function writeDb(dbData) {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(dbData, null, 2));
    return true;
  } catch (err) {
    console.error('Error writing database file:', err);
    return false;
  }
}

// --- SSE Real-time Updates Manager ---
let clients = [];

function sendEventToShop(shopId, eventType, data) {
  clients.forEach(client => {
    if (client.shopId === shopId) {
      try {
        client.res.write(`event: ${eventType}\n`);
        client.res.write(`data: ${JSON.stringify(data)}\n\n`);
      } catch (err) {
        console.error(`Failed to send event to client ${client.id}:`, err.message);
      }
    }
  });
}

function sendEventToOrder(orderId, eventType, data) {
  clients.forEach(client => {
    if (client.orderId === orderId) {
      try {
        client.res.write(`event: ${eventType}\n`);
        client.res.write(`data: ${JSON.stringify(data)}\n\n`);
      } catch (err) {
        console.error(`Failed to send event to client ${client.id}:`, err.message);
      }
    }
  });
}

// --- REST API Endpoints ---

// Real-time updates SSE subscription endpoint
app.get('/api/events', (req, res) => {
  const { shopId, orderId } = req.query;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const clientId = Date.now().toString() + Math.random().toString(36).substring(2, 7);
  const newClient = {
    id: clientId,
    shopId: shopId || null,
    orderId: orderId || null,
    res
  };

  clients.push(newClient);
  console.log(`SSE Client connected: ${clientId} (Shop: ${shopId}, Order: ${orderId}). Total clients: ${clients.length}`);

  // Send initial connection success message
  res.write(`data: ${JSON.stringify({ connected: true, clientId })}\n\n`);

  // Setup interval to keep-alive SSE stream (heartbeat)
  const keepAlive = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch (err) {
      console.error('Error writing heartbeat, clearing interval');
      clearInterval(keepAlive);
    }
  }, 20000);

  req.on('close', () => {
    clearInterval(keepAlive);
    clients = clients.filter(c => c.id !== clientId);
    console.log(`SSE Client disconnected: ${clientId}. Total clients: ${clients.length}`);
  });
});

// Register Store
app.post('/api/shops', (req, res) => {
  const { name, owner, phone, address, deliveryRadius, minDeliveryOrder } = req.body;
  if (!name || !owner || !phone) {
    return res.status(400).json({ error: 'Shop name, owner, and phone number are required.' });
  }

  const db = readDb();
  // Generate a URL friendly ID from name + timestamp
  const baseId = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const id = `${baseId}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newShop = {
    id,
    name,
    owner,
    phone,
    address: address || '',
    deliveryRadius: parseFloat(deliveryRadius) || 0,
    deliveryFee: 15,
    minDeliveryOrder: parseFloat(minDeliveryOrder) || 0,
    categories: ["Milk & Dairy", "Snacks", "Beverages", "Toiletries", "Grocery", "Chocolates", "Household Items"]
  };

  // Pre-populate with typical micro-purchase items for ease of demo
  const sampleItems = [
    { id: 'p_m1', name: 'Nandini Milk (500ml)', price: 27, category: 'Milk & Dairy', icon: '🥛', available: true },
    { id: 'p_m2', name: 'Lays Classic Salted (Small)', price: 10, category: 'Snacks', icon: '🍪', available: true },
    { id: 'p_m3', name: 'Clinic Plus Shampoo Sachet', price: 1, category: 'Toiletries', icon: '🧴', available: true },
    { id: 'p_m4', name: 'Dairy Milk Chocolate (Small)', price: 10, category: 'Chocolates', icon: '🍫', available: true },
    { id: 'p_m5', name: 'Homelite Matchbox', price: 1, category: 'Household Items', icon: '🔥', available: true }
  ];

  if (!db.shops) db.shops = [];
  if (!db.inventories) db.inventories = {};
  if (!db.orders) db.orders = [];

  db.shops.push(newShop);
  db.inventories[id] = sampleItems;

  writeDb(db);
  res.status(201).json(newShop);
});

// Get all shops
app.get('/api/shops', (req, res) => {
  const db = readDb();
  res.json(db.shops || []);
});

// Get single shop detail
app.get('/api/shops/:shopId', (req, res) => {
  const db = readDb();
  const shop = (db.shops || []).find(s => s.id === req.params.shopId);
  if (!shop) {
    return res.status(404).json({ error: 'Shop not found.' });
  }
  res.json(shop);
});

// Get inventory of a shop
app.get('/api/shops/:shopId/inventory', (req, res) => {
  const db = readDb();
  const inventory = (db.inventories || {})[req.params.shopId] || [];
  res.json(inventory);
});

// Update single item or save list manually
app.post('/api/shops/:shopId/inventory', (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'Items array is required.' });
  }

  const db = readDb();
  if (!db.inventories) db.inventories = {};
  db.inventories[req.params.shopId] = items;
  writeDb(db);
  res.json({ message: 'Inventory updated successfully.', count: items.length });
});

// Helper function to map emojis based on category or name keywords
function guessEmoji(name, category) {
  const n = name.toLowerCase();
  const cat = category ? category.toLowerCase() : '';

  if (n.includes('milk') || n.includes('dairy') || n.includes('curd') || n.includes('butter') || n.includes('cheese')) return '🥛';
  if (n.includes('chips') || n.includes('lays') || n.includes('kurkure') || n.includes('biscuit') || n.includes('biskit') || n.includes('cookie')) return '🍪';
  if (n.includes('shampoo') || n.includes('sachet') || n.includes('soap') || n.includes('paste') || n.includes('brush') || n.includes('colgate')) return '🧴';
  if (n.includes('cola') || n.includes('sprite') || n.includes('drink') || n.includes('juice') || n.includes('water') || n.includes('tea') || n.includes('coffee')) return '🥤';
  if (n.includes('chocolate') || n.includes('munch') || n.includes('candy') || n.includes('cadbury')) return '🍫';
  if (n.includes('match') || n.includes('box') || n.includes('candle') || n.includes('homelite')) return '🔥';
  if (n.includes('detergent') || n.includes('soap bar') || n.includes('nirma') || n.includes('surf') || n.includes('clean')) return '🧼';
  if (n.includes('rice') || n.includes('wheat') || n.includes('atta') || n.includes('salt') || n.includes('sugar') || n.includes('oil')) return '🌾';
  if (n.includes('noodle') || n.includes('maggi') || n.includes('ramen')) return '🍜';

  if (cat.includes('milk') || cat.includes('dairy')) return '🥛';
  if (cat.includes('snack') || cat.includes('biscuit')) return '🍪';
  if (cat.includes('toiletries') || cat.includes('personal') || cat.includes('bath')) return '🧴';
  if (cat.includes('beverage') || cat.includes('drink')) return '🥤';
  if (cat.includes('chocolate') || cat.includes('sweet')) return '🍫';
  if (cat.includes('household')) return '🧼';
  if (cat.includes('grocery')) return '🌾';

  return '📦';
}

// Bulk Upload CSV inventory endpoint
app.post('/api/shops/:shopId/inventory/csv', (req, res) => {
  const { csvText } = req.body;
  if (!csvText) {
    return res.status(400).json({ error: 'csvText content is required.' });
  }

  const db = readDb();
  const shopId = req.params.shopId;

  // Verify shop exists
  if (!(db.shops || []).some(s => s.id === shopId)) {
    return res.status(404).json({ error: 'Shop not found.' });
  }

  try {
    const lines = csvText.split('\n');
    const newItems = [];
    let idCounter = 1;

    // Standard CSV headers: "Product, Price, Category" (or simple 2-column "Product, Price")
    let headers = [];
    const firstLine = lines[0].trim();

    if (firstLine.toLowerCase().includes('product') || firstLine.toLowerCase().includes('price')) {
      headers = firstLine.split(',').map(h => h.trim().toLowerCase());
    }

    const startIdx = headers.length > 0 ? 1 : 0;

    for (let i = startIdx; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Simple CSV splitting
      const cols = line.split(',').map(c => c.replace(/^["']|["']$/g, '').trim());

      let name = '';
      let price = 0;
      let category = 'Grocery';

      if (headers.length > 0) {
        const nameIdx = headers.indexOf('product');
        const priceIdx = headers.indexOf('price');
        const catIdx = headers.indexOf('category');

        if (nameIdx !== -1) name = cols[nameIdx] || '';
        if (priceIdx !== -1) price = parseFloat(cols[priceIdx]) || 0;
        if (catIdx !== -1 && catIdx < cols.length) category = cols[catIdx] || 'Grocery';
      } else {
        name = cols[0] || '';
        price = parseFloat(cols[1]) || 0;
        category = cols[2] || 'Grocery';
      }

      if (!name) continue;

      newItems.push({
        id: `p_csv_${idCounter++}_${Date.now().toString().slice(-4)}`,
        name,
        price,
        category,
        icon: guessEmoji(name, category),
        available: true
      });
    }

    if (newItems.length === 0) {
      return res.status(400).json({ error: 'No valid products found in CSV.' });
    }

    if (!db.inventories) db.inventories = {};
    db.inventories[shopId] = newItems;
    writeDb(db);
    res.json({ message: 'CSV Inventory loaded successfully!', count: newItems.length, items: newItems });
  } catch (err) {
    res.status(500).json({ error: 'Failed to parse CSV.', details: err.message });
  }
});

// Place Order
app.post('/api/shops/:shopId/orders', (req, res) => {
  const shopId = req.params.shopId;
  const { customerName, customerPhone, items, deliveryOption } = req.body;

  if (!customerName || !customerPhone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Customer name, phone, and item list are required.' });
  }

  const db = readDb();

  // Find shop
  const shop = (db.shops || []).find(s => s.id === shopId);
  if (!shop) {
    return res.status(404).json({ error: 'Shop not found.' });
  }

  // Generate 4 digit Order ID
  const ordersList = db.orders || [];
  const latestOrder = ordersList.length > 0 ? Math.max(...ordersList.map(o => parseInt(o.id) || 1000)) : 1000;
  const orderId = (latestOrder + 1).toString();

  // Calculate total
  let total = 0;
  const processedItems = items.map(item => {
    const shopItems = (db.inventories || {})[shopId] || [];
    const dbItem = shopItems.find(p => p.id === item.productId);
    const price = dbItem ? dbItem.price : item.price;
    total += price * item.quantity;
    return {
      productId: item.productId,
      name: dbItem ? dbItem.name : item.name,
      price,
      quantity: item.quantity
    };
  });

  const newOrder = {
    id: orderId,
    shopId,
    customerName,
    customerPhone,
    items: processedItems,
    total,
    status: 'pending',
    deliveryOption: deliveryOption || 'pickup',
    timestamp: new Date().toISOString()
  };

  if (!db.orders) db.orders = [];
  db.orders.push(newOrder);
  writeDb(db);

  // Trigger live SSE update for the Shopkeeper
  sendEventToShop(shopId, 'new-order', newOrder);

  res.status(201).json(newOrder);
});

// Update Order Status
app.patch('/api/orders/:orderId', (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'packing', 'ready', 'completed', 'cancelled'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const db = readDb();
  const orderIndex = (db.orders || []).findIndex(o => o.id === req.params.orderId);

  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  db.orders[orderIndex].status = status;
  const updatedOrder = db.orders[orderIndex];
  writeDb(db);

  // Trigger live SSE update to the Customer
  sendEventToOrder(updatedOrder.id, 'order-update', updatedOrder);
  // Also send event to the Shopkeeper (so another open dashboard updates tabs)
  sendEventToShop(updatedOrder.shopId, 'order-progressed', updatedOrder);

  res.json(updatedOrder);
});

// Get single order status
app.get('/api/orders/:orderId', (req, res) => {
  const db = readDb();
  const order = (db.orders || []).find(o => o.id === req.params.orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  res.json(order);
});

// Get all orders for a shop
app.get('/api/shops/:shopId/orders', (req, res) => {
  const db = readDb();
  const orders = (db.orders || []).filter(o => o.shopId === req.params.shopId);
  res.json(orders);
});

// Start the server
app.listen(PORT, () => {
  console.log(`========================================================`);
  console.log(` QuickKadai Local Server started at http://localhost:${PORT}`);
  console.log(` Sandbox/workspace directory: ${__dirname}`);
  console.log(`========================================================`);
});
