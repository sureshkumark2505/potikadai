const { spawn } = require('child_process');
const path = require('path');

// Run tests on an alternate port (3001)
process.env.PORT = 3001;

console.log('====================================================');
console.log(' Starting Automated Integration Verification Tests  ');
console.log('====================================================');

// Start backend server as a child process
const serverProc = spawn('node', [path.join(__dirname, 'server.js')], {
  stdio: ['ignore', 'pipe', 'inherit'],
  env: { ...process.env }
});

let serverOutput = '';
serverProc.stdout.on('data', (data) => {
  serverOutput += data.toString();
});

// Wait for server to boot up, then run tests
setTimeout(async () => {
  try {
    console.log('✓ Server booted up successfully on port 3001.');
    await runTests();
    console.log('\n====================================================');
    console.log('🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY!       ');
    console.log('====================================================');
    shutdown(0);
  } catch (err) {
    console.error('\n====================================================');
    console.error('❌ INTEGRATION TEST FAILED!                         ');
    console.error(err);
    console.error('====================================================');
    shutdown(1);
  }
}, 2500);

async function runTests() {
  const BASE_URL = 'http://localhost:3001/api';

  // Test 1: Fetch Shops
  console.log('\nTesting: GET /api/shops...');
  const getShopsRes = await fetch(`${BASE_URL}/shops`);
  if (!getShopsRes.ok) throw new Error(`GET /api/shops failed with status ${getShopsRes.status}`);
  const shops = await getShopsRes.json();
  if (!Array.isArray(shops)) throw new Error('GET /api/shops returned invalid response');
  console.log(`✓ GET /api/shops passed. Found ${shops.length} shop(s).`);

  // Test 2: Register New Shop
  console.log('\nTesting: POST /api/shops (Register Store)...');
  const newShopPayload = {
    name: 'Test Verify Store',
    owner: 'Tester Bob',
    phone: '9999999999',
    address: 'Test Tech Park',
    deliveryRadius: 2.0,
    minDeliveryOrder: 40
  };
  const registerRes = await fetch(`${BASE_URL}/shops`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newShopPayload)
  });
  if (!registerRes.ok) throw new Error(`POST /api/shops failed with status ${registerRes.status}`);
  const registeredShop = await registerRes.json();
  if (!registeredShop.id || registeredShop.name !== 'Test Verify Store') throw new Error('POST /api/shops returned invalid response');
  console.log(`✓ POST /api/shops passed. Registered shop ID: ${registeredShop.id}`);

  // Test 3: Fetch Store Inventory
  console.log(`\nTesting: GET /api/shops/${registeredShop.id}/inventory...`);
  const getInvRes = await fetch(`${BASE_URL}/shops/${registeredShop.id}/inventory`);
  if (!getInvRes.ok) throw new Error(`GET /api/shops/inventory failed with status ${getInvRes.status}`);
  const inventory = await getInvRes.json();
  if (inventory.length !== 5) throw new Error('New shop was not initialized with 5 default inventory items');
  console.log(`✓ GET /api/shops/inventory passed. Pre-populated with ${inventory.length} items.`);

  // Test 4: CSV Bulk Upload
  console.log(`\nTesting: POST /api/shops/${registeredShop.id}/inventory/csv (Bulk upload)...`);
  const csvText = `Product,Price,Category
Britannia Bourbon,10,Snacks
Amul Butter 100g,56,Milk & Dairy
Rin Detergent bar,10,Household Items`;

  const csvRes = await fetch(`${BASE_URL}/shops/${registeredShop.id}/inventory/csv`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ csvText })
  });
  if (!csvRes.ok) throw new Error(`POST CSV failed with status ${csvRes.status}`);
  const csvUploadResult = await csvRes.json();
  if (csvUploadResult.count !== 3) throw new Error(`CSV uploaded counted ${csvUploadResult.count} items, expected 3`);
  console.log(`✓ POST /api/shops/inventory/csv passed. Populated ${csvUploadResult.count} products from CSV.`);

  // Test 5: Place Customer Order
  console.log(`\nTesting: POST /api/shops/${registeredShop.id}/orders (Place order)...`);
  const orderPayload = {
    customerName: 'Verify Customer',
    customerPhone: '9888888888',
    deliveryOption: 'pickup',
    items: [
      { productId: csvUploadResult.items[0].id, name: csvUploadResult.items[0].name, price: csvUploadResult.items[0].price, quantity: 2 },
      { productId: csvUploadResult.items[2].id, name: csvUploadResult.items[2].name, price: csvUploadResult.items[2].price, quantity: 1 }
    ]
  };
  const orderRes = await fetch(`${BASE_URL}/shops/${registeredShop.id}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload)
  });
  if (!orderRes.ok) throw new Error(`POST order failed with status ${orderRes.status}`);
  const placedOrder = await orderRes.json();
  if (!placedOrder.id || placedOrder.status !== 'pending' || placedOrder.total !== 30) {
    throw new Error('Order response is incorrect or calculation total is wrong');
  }
  console.log(`✓ POST /api/shops/orders passed. Order #${placedOrder.id} placed. Total: ₹${placedOrder.total}`);

  // Test 6: Update Order Status
  console.log(`\nTesting: PATCH /api/orders/${placedOrder.id} (Status flow)...`);
  const statusRes = await fetch(`${BASE_URL}/orders/${placedOrder.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'packing' })
  });
  if (!statusRes.ok) throw new Error(`PATCH order status failed with status ${statusRes.status}`);
  const updatedOrder = await statusRes.json();
  if (updatedOrder.status !== 'packing') throw new Error('Order status failed to update to packing');
  console.log(`✓ PATCH /api/orders status updated to: ${updatedOrder.status}`);
}

function shutdown(exitCode) {
  console.log('Shutting down server child process...');
  serverProc.kill();
  process.exit(exitCode);
}
