// Global Application State
const state = {
  shops: [],
  currentShopId: null,
  activeCustomerShopId: null,
  cart: {}, // Format: { productId: { name, price, quantity, icon } }
  currentOrderId: null,
  activeSSE: {
    shopkeeper: null,
    customer: null
  }
};

// DOM Elements Mappings
const elements = {
  navButtons: document.querySelectorAll('.nav-btn'),
  tabContents: document.querySelectorAll('.tab-content'),
  logoBtn: document.getElementById('nav-logo'),
  
  // Shopkeeper elements
  shopSelector: document.getElementById('shop-selector-dropdown'),
  sidebarBtns: document.querySelectorAll('.sidebar-btn'),
  dashboardTabs: document.querySelectorAll('.dashboard-tab'),
  ordersBadge: document.getElementById('orders-badge'),
  soundToggle: document.getElementById('order-sound-toggle'),
  btnRegisterModal: document.getElementById('btn-trigger-register-modal'),
  registerModal: document.getElementById('register-shop-modal'),
  registerForm: document.getElementById('register-shop-form'),
  btnCancelRegister: document.getElementById('btn-cancel-register'),
  btnCloseRegister: document.getElementById('btn-close-register-modal'),
  
  // Shopkeeper Order Columns
  cardsPending: document.getElementById('cards-pending'),
  cardsPacking: document.getElementById('cards-packing'),
  cardsReady: document.getElementById('cards-ready'),
  cardsCompleted: document.getElementById('cards-completed'),
  
  // Shopkeeper Inventory
  inventoryTableBody: document.getElementById('inventory-table-body'),
  btnShowCsvUpload: document.getElementById('btn-show-csv-upload'),
  csvUploadPanel: document.getElementById('csv-upload-panel'),
  csvDropZone: document.getElementById('csv-drop-zone'),
  csvFileInput: document.getElementById('csv-file-input'),
  csvPasteTextarea: document.getElementById('csv-paste-textarea'),
  btnProcessCsv: document.getElementById('btn-process-csv'),
  btnCloseCsv: document.getElementById('btn-close-csv'),
  btnAddItemModal: document.getElementById('btn-add-item-modal'),
  addItemModal: document.getElementById('add-item-modal'),
  addItemForm: document.getElementById('add-item-form'),
  btnCancelItem: document.getElementById('btn-cancel-item'),
  btnCloseItem: document.getElementById('btn-close-item-modal'),
  
  // Shopkeeper QR Flyer
  flyerShopName: document.getElementById('flyer-shop-name'),
  flyerShopUrl: document.getElementById('flyer-shop-url'),
  qrcodeContainer: document.getElementById('qrcode'),
  btnQuickOpenCustomer: document.getElementById('btn-quick-open-customer'),
  
  // Shopkeeper Analytics
  analyticRevenue: document.getElementById('analytic-revenue'),
  analyticOrders: document.getElementById('analytic-orders'),
  analyticAvgOrder: document.getElementById('analytic-avg-order'),
  categoryChart: document.getElementById('category-chart-bars'),
  topProductsTableBody: document.getElementById('top-products-body'),
  
  // Customer elements
  scannerShopSelect: document.getElementById('scanner-shop-select'),
  btnSimulateScan: document.getElementById('btn-simulate-scan'),
  phoneViewport: document.getElementById('phone-viewport'),
  phoneTitle: document.getElementById('phone-title'),
  phoneBackBtn: document.getElementById('phone-back-btn'),
  phoneCartIcon: document.getElementById('phone-cart-icon'),
  phoneCartCount: document.getElementById('phone-cart-count'),
  
  // Customer Screens
  screenQrScanner: document.getElementById('screen-qr-scanner'),
  screenCatalog: document.getElementById('screen-catalog'),
  screenCheckout: document.getElementById('screen-checkout'),
  screenTracking: document.getElementById('screen-tracking'),
  
  // Customer Catalog
  catalogShopName: document.getElementById('catalog-shop-name'),
  catalogShopAddress: document.getElementById('catalog-shop-address'),
  categoryScroll: document.getElementById('catalog-category-scroll'),
  productSearch: document.getElementById('phone-product-search'),
  productList: document.getElementById('catalog-product-list'),
  floatingCartBar: document.getElementById('floating-cart-bar'),
  floatingCartTotalQty: document.getElementById('floating-cart-total-qty'),
  floatingCartTotalPrice: document.getElementById('floating-cart-total-price'),
  btnPhoneCheckout: document.getElementById('btn-phone-checkout'),
  
  // Customer Checkout
  checkoutItemsList: document.getElementById('checkout-items-list'),
  checkoutTotalPrice: document.getElementById('checkout-total-price'),
  checkoutForm: document.getElementById('checkout-form'),
  deliveryRadioOption: document.getElementById('delivery-radio-option'),
  
  // Customer Tracking
  trackingTitle: document.getElementById('tracking-title'),
  trackingShopName: document.getElementById('tracking-shop-name'),
  trackingItemsList: document.getElementById('tracking-items-list'),
  trackingTotalBill: document.getElementById('tracking-total-bill'),
  trackingOrderOtp: document.getElementById('tracking-order-otp'),
  btnTrackingNewOrder: document.getElementById('btn-tracking-new-order'),
  
  // Order Detail Modal
  orderDetailsModal: document.getElementById('order-details-modal'),
  btnCloseDetailsModal: document.getElementById('btn-close-details-modal'),
  detailOrderId: document.getElementById('detail-order-id'),
  detailCustName: document.getElementById('detail-cust-name'),
  detailCustPhone: document.getElementById('detail-cust-phone'),
  detailDeliveryOption: document.getElementById('detail-delivery-option'),
  detailTimestamp: document.getElementById('detail-timestamp'),
  detailItemsBody: document.getElementById('detail-items-body'),
  detailGrandTotal: document.getElementById('detail-grand-total'),
  btnStatusPacking: document.getElementById('btn-status-packing'),
  btnStatusReady: document.getElementById('btn-status-ready'),
  btnStatusComplete: document.getElementById('btn-status-complete'),
  btnStatusCancel: document.getElementById('btn-status-cancel'),
  
  // Split Screen Mounts
  splitShopkeeperMount: document.getElementById('split-pane-shopkeeper-mount'),
  splitCustomerMount: document.getElementById('split-pane-customer-mount'),
  
  // Audio
  soundNewOrder: document.getElementById('sound-new-order'),
  soundSuccess: document.getElementById('sound-success')
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', async () => {
  initNavigation();
  initShopkeeperUI();
  initCustomerUI();
  initCsvDragAndDrop();
  
  // Fetch initial shops
  await loadShops();
});

// --- NAVIGATION & TABS ---
function initNavigation() {
  elements.navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      switchToTab(target);
    });
  });

  if (elements.logoBtn) {
    elements.logoBtn.addEventListener('click', () => {
      switchToTab('landing-section');
    });
  }
}

function switchToTab(tabId) {
  // Update nav buttons active states
  elements.navButtons.forEach(btn => {
    if (btn.getAttribute('data-target') === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Handle split screen dome mounting/demounting
  if (tabId === 'demo-section') {
    mountSplitDemo(true);
  } else {
    mountSplitDemo(false);
  }

  // Show active section
  elements.tabContents.forEach(content => {
    if (content.id === tabId) {
      content.classList.add('active');
    } else {
      content.classList.remove('active');
    }
  });
}

// Moves DOM elements dynamically to enable Split Screen demo without duplicating state
function mountSplitDemo(isDemo) {
  const shopWrapper = document.querySelector('.dashboard-wrapper');
  const customerPhone = document.querySelector('.phone-frame');

  if (isDemo) {
    if (shopWrapper && elements.splitShopkeeperMount) {
      elements.splitShopkeeperMount.appendChild(shopWrapper);
    }
    if (customerPhone && elements.splitCustomerMount) {
      elements.splitCustomerMount.appendChild(customerPhone);
    }
  } else {
    // Return back to their standard tabs
    const shopTab = document.getElementById('shop-section');
    const customerTab = document.getElementById('customer-section');
    
    if (shopWrapper && shopTab) {
      shopTab.insertBefore(shopWrapper, shopTab.firstChild);
    }
    if (customerPhone && customerTab) {
      customerTab.insertBefore(customerPhone, customerTab.firstChild);
    }
  }
}

// --- API ACTIONS & SHOP MANAGEMENT ---
async function loadShops() {
  try {
    const res = await fetch('/api/shops');
    state.shops = await res.json();
    
    populateShopDropdowns();
    
    // Auto-select first shop if available
    if (state.shops.length > 0) {
      const defaultShop = state.shops[0].id;
      state.currentShopId = defaultShop;
      if (elements.shopSelector) elements.shopSelector.value = defaultShop;
      if (elements.scannerShopSelect) elements.scannerShopSelect.value = defaultShop;
      
      await onShopChanged(defaultShop);
    }
  } catch (err) {
    console.error('Failed to load shops:', err);
  }
}

function populateShopDropdowns() {
  if (!elements.shopSelector || !elements.scannerShopSelect) return;
  
  // Clear selectors
  elements.shopSelector.innerHTML = '';
  elements.scannerShopSelect.innerHTML = '';
  
  state.shops.forEach(shop => {
    const opt1 = document.createElement('option');
    opt1.value = shop.id;
    opt1.textContent = shop.name;
    elements.shopSelector.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = shop.id;
    opt2.textContent = shop.name;
    elements.scannerShopSelect.appendChild(opt2);
  });
}

async function onShopChanged(shopId) {
  state.currentShopId = shopId;
  
  // Reconnect SSE for this shop
  setupShopkeeperSSE(shopId);
  
  // Refresh inventory, orders and QR flyer
  await loadShopInventory(shopId);
  await loadShopOrders(shopId);
  generateQrCode(shopId);
  
  // Update QR flyer titles
  const shopObj = state.shops.find(s => s.id === shopId);
  if (shopObj) {
    if (elements.flyerShopName) elements.flyerShopName.textContent = shopObj.name;
    if (elements.flyerShopUrl) elements.flyerShopUrl.textContent = `store.quickkadai.com/${shopObj.id}`;
  }
}

// --- REAL-TIME SSE CHANNELS ---
function setupShopkeeperSSE(shopId) {
  // Close existing
  if (state.activeSSE.shopkeeper) {
    state.activeSSE.shopkeeper.close();
  }

  console.log(`Subscribing to SSE for shop: ${shopId}`);
  const sseUrl = `/api/events?shopId=${shopId}`;
  state.activeSSE.shopkeeper = new EventSource(sseUrl);

  state.activeSSE.shopkeeper.addEventListener('new-order', (e) => {
    const order = JSON.parse(e.data);
    console.log('Real-time notification: New Order!', order);
    
    // Play sound alert
    if (elements.soundToggle && elements.soundToggle.checked && elements.soundNewOrder) {
      elements.soundNewOrder.play().catch(err => console.log('Audio playback blocked:', err));
    }
    
    // Reload orders board
    loadShopOrders(state.currentShopId);
  });

  state.activeSSE.shopkeeper.addEventListener('order-progressed', (e) => {
    loadShopOrders(state.currentShopId);
  });

  state.activeSSE.shopkeeper.onerror = (err) => {
    console.warn('Shopkeeper SSE connection lost. Express server offline or restarting.', err);
  };
}

function setupCustomerSSE(orderId) {
  if (state.activeSSE.customer) {
    state.activeSSE.customer.close();
  }

  console.log(`Subscribing to SSE for Order tracking: ${orderId}`);
  const sseUrl = `/api/events?orderId=${orderId}`;
  state.activeSSE.customer = new EventSource(sseUrl);

  state.activeSSE.customer.addEventListener('order-update', (e) => {
    const order = JSON.parse(e.data);
    console.log('Customer tracking update received:', order);
    
    // Play alert if ready
    if (['ready', 'completed'].includes(order.status) && elements.soundSuccess) {
      elements.soundSuccess.play().catch(err => console.log(err));
    }
    
    updateTrackingScreen(order);
  });

  state.activeSSE.customer.onerror = (err) => {
    console.warn('Customer SSE connection lost.', err);
  };
}

// --- SHOPKEEPER CONSOLE LOGIC ---
function initShopkeeperUI() {
  // Sidebar tab toggles
  elements.sidebarBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.sidebarBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const targetTab = btn.getAttribute('data-tab');
      elements.dashboardTabs.forEach(tab => {
        if (tab.id === targetTab) {
          tab.classList.add('active');
        } else {
          tab.classList.remove('active');
        }
      });
    });
  });

  // Shop selector dropdown listener
  if (elements.shopSelector) {
    elements.shopSelector.addEventListener('change', (e) => {
      onShopChanged(e.target.value);
    });
  }

  // Register New Shop Modals
  if (elements.btnRegisterModal) {
    elements.btnRegisterModal.addEventListener('click', () => elements.registerModal.classList.remove('hidden'));
  }
  if (elements.btnCloseRegister) {
    elements.btnCloseRegister.addEventListener('click', () => elements.registerModal.classList.add('hidden'));
  }
  if (elements.btnCancelRegister) {
    elements.btnCancelRegister.addEventListener('click', () => elements.registerModal.classList.add('hidden'));
  }

  if (elements.registerForm) {
    elements.registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const shopData = {
        name: document.getElementById('new-shop-name').value,
        owner: document.getElementById('new-shop-owner').value,
        phone: document.getElementById('new-shop-phone').value,
        address: document.getElementById('new-shop-address').value,
        deliveryRadius: document.getElementById('new-shop-radius').value,
        minDeliveryOrder: document.getElementById('new-shop-min').value
      };

      try {
        const res = await fetch('/api/shops', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(shopData)
        });
        
        if (!res.ok) throw new Error('Create shop failed');
        const newShop = await res.json();
        
        // Add to state and select
        state.shops.push(newShop);
        populateShopDropdowns();
        
        if (elements.shopSelector) elements.shopSelector.value = newShop.id;
        if (elements.scannerShopSelect) elements.scannerShopSelect.value = newShop.id;
        elements.registerModal.classList.add('hidden');
        elements.registerForm.reset();
        
        await onShopChanged(newShop.id);
      } catch (err) {
        alert('Error registering store: ' + err.message);
      }
    });
  }

  // Inventory Modals
  if (elements.btnAddItemModal) {
    elements.btnAddItemModal.addEventListener('click', () => elements.addItemModal.classList.remove('hidden'));
  }
  if (elements.btnCloseItem) {
    elements.btnCloseItem.addEventListener('click', () => elements.addItemModal.classList.add('hidden'));
  }
  if (elements.btnCancelItem) {
    elements.btnCancelItem.addEventListener('click', () => elements.addItemModal.classList.add('hidden'));
  }

  if (elements.addItemForm) {
    elements.addItemForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newItem = {
        id: `p_man_${Date.now().toString().slice(-5)}`,
        name: document.getElementById('item-name').value,
        price: parseFloat(document.getElementById('item-price').value),
        category: document.getElementById('item-category').value,
        icon: guessEmoji(document.getElementById('item-name').value, document.getElementById('item-category').value),
        available: true
      };

      try {
        const currentItems = await fetch(`/api/shops/${state.currentShopId}/inventory`).then(r => r.json());
        currentItems.push(newItem);
        
        const res = await fetch(`/api/shops/${state.currentShopId}/inventory`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: currentItems })
        });

        if (!res.ok) throw new Error('Save item failed');
        
        elements.addItemModal.classList.add('hidden');
        elements.addItemForm.reset();
        await loadShopInventory(state.currentShopId);
      } catch (err) {
        alert('Failed to add product: ' + err.message);
      }
    });
  }

  // QR Flyer Config Theme Buttons
  document.querySelectorAll('.theme-picker .color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-picker .color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const themeColor = btn.getAttribute('data-color');
      
      const flyer = document.getElementById('printable-flyer');
      if (flyer) {
        flyer.className = 'qr-flyer-preview'; // reset
        flyer.classList.add(`theme-${themeColor}`);
      }
    });
  });

  if (elements.btnQuickOpenCustomer) {
    elements.btnQuickOpenCustomer.addEventListener('click', () => {
      if (elements.scannerShopSelect) {
        elements.scannerShopSelect.value = state.currentShopId;
      }
      switchToTab('customer-section');
      if (elements.btnSimulateScan) elements.btnSimulateScan.click();
    });
  }

  // Order Details Modal Actions
  if (elements.btnCloseDetailsModal) {
    elements.btnCloseDetailsModal.addEventListener('click', () => elements.orderDetailsModal.classList.add('hidden'));
  }
}

async function loadShopOrders(shopId) {
  try {
    const res = await fetch(`/api/shops/${shopId}/orders`);
    const orders = await res.json();
    renderOrdersBoard(orders);
    calculateAnalytics(orders);
  } catch (err) {
    console.error('Failed to load orders:', err);
  }
}

function renderOrdersBoard(orders) {
  if (!elements.cardsPending || !elements.cardsPacking || !elements.cardsReady || !elements.cardsCompleted) return;
  
  // Clear columns
  elements.cardsPending.innerHTML = '';
  elements.cardsPacking.innerHTML = '';
  elements.cardsReady.innerHTML = '';
  elements.cardsCompleted.innerHTML = '';

  let pendingCount = 0;
  let packingCount = 0;
  let readyCount = 0;
  let completedCount = 0;

  // Sort orders by timestamp desc
  orders.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  orders.forEach(order => {
    const card = document.createElement('div');
    card.className = 'order-card';
    
    // Flash warning card if brand new pending
    if (order.status === 'pending') {
      const placedDiffMs = Date.now() - new Date(order.timestamp).getTime();
      if (placedDiffMs < 15000) {
        card.classList.add('pulse');
      }
    }

    const itemsPreview = order.items.map(item => `${item.quantity}x ${item.name}`).join(', ');
    const displayTime = new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const deliveryEmoji = order.deliveryOption === 'delivery' ? '🛵 Del.' : '🚶 Pick.';
    
    card.innerHTML = `
      <div class="card-top">
        <span class="order-number">Order #${order.id}</span>
        <span class="order-time">${displayTime}</span>
      </div>
      <div class="cust-name">${order.customerName}</div>
      <div class="item-preview">${itemsPreview}</div>
      <div class="card-bottom">
        <span class="order-total">₹${order.total.toFixed(2)}</span>
        <span class="delivery-badge ${order.deliveryOption}">${deliveryEmoji}</span>
      </div>
    `;

    // Click opens detailed popup manager
    card.addEventListener('click', () => openOrderDetails(order));

    if (order.status === 'pending') {
      elements.cardsPending.appendChild(card);
      pendingCount++;
    } else if (order.status === 'packing') {
      elements.cardsPacking.appendChild(card);
      packingCount++;
    } else if (order.status === 'ready') {
      elements.cardsReady.appendChild(card);
      readyCount++;
    } else if (order.status === 'completed') {
      elements.cardsCompleted.appendChild(card);
      completedCount++;
    }
  });

  // Update headers count badges
  const pendingHeader = document.querySelector('#col-pending .col-count');
  const packingHeader = document.querySelector('#col-packing .col-count');
  const readyHeader = document.querySelector('#col-ready .col-count');
  const completedHeader = document.querySelector('#col-completed .col-count');

  if (pendingHeader) pendingHeader.textContent = pendingCount;
  if (packingHeader) packingHeader.textContent = packingCount;
  if (readyHeader) readyHeader.textContent = readyCount;
  if (completedHeader) completedHeader.textContent = completedCount;

  // Global menu badge count (counts pending + packing orders)
  if (elements.ordersBadge) {
    elements.ordersBadge.textContent = pendingCount + packingCount;
    elements.ordersBadge.style.display = (pendingCount + packingCount) > 0 ? 'inline-block' : 'none';
  }
}

function openOrderDetails(order) {
  if (!elements.detailOrderId || !elements.detailCustName || !elements.detailCustPhone || !elements.detailDeliveryOption || !elements.detailTimestamp || !elements.detailGrandTotal || !elements.detailItemsBody) return;

  elements.detailOrderId.textContent = order.id;
  elements.detailCustName.textContent = order.customerName;
  elements.detailCustPhone.textContent = order.customerPhone;
  elements.detailDeliveryOption.textContent = order.deliveryOption === 'delivery' ? '🛵 1-2 Km Home Delivery' : '🚶 Self-Pickup at Shop Counter';
  elements.detailTimestamp.textContent = new Date(order.timestamp).toLocaleString();
  elements.detailGrandTotal.textContent = `₹${order.total.toFixed(2)}`;

  // Populate items table
  elements.detailItemsBody.innerHTML = '';
  order.items.forEach(item => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.name}</td>
      <td>₹${item.price.toFixed(2)}</td>
      <td>${item.quantity}</td>
      <td>₹${(item.price * item.quantity).toFixed(2)}</td>
    `;
    elements.detailItemsBody.appendChild(row);
  });

  // Button state activations
  elements.btnStatusPacking.onclick = () => updateOrderStatus(order.id, 'packing');
  elements.btnStatusReady.onclick = () => updateOrderStatus(order.id, 'ready');
  elements.btnStatusComplete.onclick = () => updateOrderStatus(order.id, 'completed');
  elements.btnStatusCancel.onclick = () => updateOrderStatus(order.id, 'cancelled');

  // Activate / deactivate status action buttons depending on current status
  elements.btnStatusPacking.disabled = order.status !== 'pending';
  elements.btnStatusReady.disabled = order.status !== 'packing';
  elements.btnStatusComplete.disabled = order.status !== 'ready';
  elements.btnStatusCancel.disabled = ['completed', 'cancelled'].includes(order.status);

  elements.orderDetailsModal.classList.remove('hidden');
}

async function updateOrderStatus(orderId, newStatus) {
  try {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    if (!res.ok) throw new Error('Update status failed');
    elements.orderDetailsModal.classList.add('hidden');
    
    // Reload orders board
    await loadShopOrders(state.currentShopId);
  } catch (err) {
    alert('Failed to update status: ' + err.message);
  }
}

async function loadShopInventory(shopId) {
  try {
    const res = await fetch(`/api/shops/${shopId}/inventory`);
    const inventory = await res.json();
    renderInventoryTable(inventory);
  } catch (err) {
    console.error('Failed to load inventory:', err);
  }
}

function renderInventoryTable(items) {
  if (!elements.inventoryTableBody) return;
  elements.inventoryTableBody.innerHTML = '';
  
  if (items.length === 0) {
    elements.inventoryTableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">No products in inventory. Upload CSV or add items.</td></tr>';
    return;
  }

  items.forEach(item => {
    const row = document.createElement('tr');
    
    const availText = item.available ? 'Available' : 'Out of Stock';
    const availClass = item.available ? 'available' : 'unavailable';
    
    row.innerHTML = `
      <td><span class="item-icon">${item.icon}</span> ${item.name}</td>
      <td>₹${item.price.toFixed(2)}</td>
      <td>${item.category}</td>
      <td><span class="badge-status ${availClass}">${availText}</span></td>
      <td>
        <button class="btn btn-xs btn-secondary-outline btn-toggle-avail" data-id="${item.id}">${item.available ? 'Mark Sold Out' : 'Mark In Stock'}</button>
        <button class="btn btn-xs btn-danger-outline btn-delete-item" data-id="${item.id}">Delete</button>
      </td>
    `;

    // Toggle Availability
    row.querySelector('.btn-toggle-avail').addEventListener('click', async () => {
      item.available = !item.available;
      await saveFullInventory(items);
    });

    // Delete Item
    row.querySelector('.btn-delete-item').addEventListener('click', async () => {
      if (confirm(`Delete ${item.name} from inventory?`)) {
        const filtered = items.filter(i => i.id !== item.id);
        await saveFullInventory(filtered);
      }
    });

    elements.inventoryTableBody.appendChild(row);
  });
}

async function saveFullInventory(itemsList) {
  try {
    const res = await fetch(`/api/shops/${state.currentShopId}/inventory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: itemsList })
    });
    if (!res.ok) throw new Error('Save failed');
    await loadShopInventory(state.currentShopId);
  } catch (err) {
    alert('Failed to save changes: ' + err.message);
  }
}

function generateQrCode(shopId) {
  if (!elements.qrcodeContainer) return;
  elements.qrcodeContainer.innerHTML = '';
  const customerLink = `${window.location.origin}/?scan=${shopId}`;
  
  // Use QRCode.js library to render the Canvas
  new QRCode(elements.qrcodeContainer, {
    text: customerLink,
    width: 150,
    height: 150,
    colorDark : "#0f172a",
    colorLight : "#ffffff",
    correctLevel : QRCode.CorrectLevel.H
  });
}

// --- CSV BULK UPLOAD HANDLERS ---
function initCsvDragAndDrop() {
  if (!elements.btnShowCsvUpload || !elements.csvUploadPanel || !elements.btnCloseCsv || !elements.csvDropZone || !elements.csvFileInput || !elements.btnProcessCsv || !elements.csvPasteTextarea) return;

  elements.btnShowCsvUpload.addEventListener('click', () => {
    elements.csvUploadPanel.classList.remove('hidden');
  });

  elements.btnCloseCsv.addEventListener('click', () => {
    elements.csvUploadPanel.classList.add('hidden');
  });

  // Drag over dropzone styling
  elements.csvDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    elements.csvDropZone.classList.add('dragover');
  });

  elements.csvDropZone.addEventListener('dragleave', () => {
    elements.csvDropZone.classList.remove('dragover');
  });

  elements.csvDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    elements.csvDropZone.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleCsvFile(files[0]);
    }
  });

  elements.csvDropZone.addEventListener('click', () => {
    elements.csvFileInput.click();
  });

  elements.csvFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleCsvFile(e.target.files[0]);
    }
  });

  elements.btnProcessCsv.addEventListener('click', async () => {
    const csvContent = elements.csvPasteTextarea.value.trim();
    if (!csvContent) {
      alert('Please select a file or paste CSV content first.');
      return;
    }

    try {
      const res = await fetch(`/api/shops/${state.currentShopId}/inventory/csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText: csvContent })
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'CSV processing failed');
      }

      alert('CSV Inventory loaded successfully!');
      elements.csvUploadPanel.classList.add('hidden');
      elements.csvPasteTextarea.value = '';
      await loadShopInventory(state.currentShopId);
    } catch (err) {
      alert('Error parsing CSV: ' + err.message);
    }
  });
}

function handleCsvFile(file) {
  if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
    alert('Please upload a valid CSV file.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    if (elements.csvPasteTextarea) elements.csvPasteTextarea.value = e.target.result;
    const descText = elements.csvDropZone.querySelector('.dropzone-text');
    if (descText) descText.textContent = `Loaded file: ${file.name}`;
  };
  reader.readAsText(file);
}

// Helper to resolve emojis for product entries
function guessEmoji(name, category) {
  const n = name.toLowerCase();
  const c = category.toLowerCase();
  if (n.includes('milk') || n.includes('dairy') || n.includes('curd') || n.includes('butter') || n.includes('cheese')) return '🥛';
  if (n.includes('chips') || n.includes('lays') || n.includes('kurkure') || n.includes('biscuit') || n.includes('cookie')) return '🍪';
  if (n.includes('shampoo') || n.includes('sachet') || n.includes('soap') || n.includes('paste') || n.includes('colgate')) return '🧴';
  if (n.includes('cola') || n.includes('sprite') || n.includes('drink') || n.includes('tea') || n.includes('coffee')) return '🥤';
  if (n.includes('chocolate') || n.includes('munch') || n.includes('candy')) return '🍫';
  if (n.includes('match') || n.includes('box') || n.includes('fire')) return '🔥';
  if (n.includes('rice') || n.includes('salt') || n.includes('atta') || n.includes('grocery') || n.includes('oil')) return '🌾';
  if (n.includes('noodle') || n.includes('maggi') || n.includes('pasta')) return '🍜';
  
  if (c.includes('dairy') || c.includes('milk')) return '🥛';
  if (c.includes('snack') || c.includes('biscuit')) return '🍪';
  if (c.includes('toilet') || c.includes('personal') || c.includes('bath')) return '🧴';
  if (c.includes('bever') || c.includes('drink')) return '🥤';
  if (c.includes('choco')) return '🍫';
  return '📦';
}

// --- ANALYTICS COMPILATION ---
function calculateAnalytics(orders) {
  if (!elements.analyticRevenue || !elements.analyticOrders || !elements.analyticAvgOrder || !elements.categoryChart || !elements.topProductsTableBody) return;

  const completedOrders = orders.filter(o => o.status === 'completed');
  
  // Total sales
  const revenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
  elements.analyticRevenue.textContent = `₹${revenue.toFixed(2)}`;

  // Orders count
  elements.analyticOrders.textContent = orders.length;

  // Average order value
  const avg = orders.length > 0 ? (revenue / orders.length) : 0;
  elements.analyticAvgOrder.textContent = `₹${avg.toFixed(2)}`;

  // Category statistics & Top products aggregation
  const productFrequency = {};

  orders.forEach(order => {
    order.items.forEach(item => {
      const freqKey = `${item.productId}::${item.name}::${item.price}`;
      productFrequency[freqKey] = (productFrequency[freqKey] || 0) + item.quantity;
    });
  });

  const defaultCats = {
    'Milk & Dairy': 0,
    'Snacks': 0,
    'Beverages': 0,
    'Toiletries': 0,
    'Grocery': 0,
    'Chocolates': 0,
    'Household Items': 0
  };

  orders.forEach(order => {
    order.items.forEach(item => {
      let cat = 'Grocery';
      const nameL = item.name.toLowerCase();
      if (nameL.includes('milk') || nameL.includes('curd') || nameL.includes('dairy') || nameL.includes('cheese') || nameL.includes('butter')) cat = 'Milk & Dairy';
      else if (nameL.includes('lays') || nameL.includes('marie') || nameL.includes('biscuit') || nameL.includes('cookie') || nameL.includes('chips')) cat = 'Snacks';
      else if (nameL.includes('cola') || nameL.includes('frooti') || nameL.includes('juice') || nameL.includes('drink')) cat = 'Beverages';
      else if (nameL.includes('shampoo') || nameL.includes('toothpaste') || nameL.includes('soap') || nameL.includes('colgate')) cat = 'Toiletries';
      else if (nameL.includes('chocolate') || nameL.includes('munch') || nameL.includes('candy')) cat = 'Chocolates';
      else if (nameL.includes('match') || nameL.includes('detergent') || nameL.includes('soap bar')) cat = 'Household Items';

      defaultCats[cat] = (defaultCats[cat] || 0) + item.quantity;
    });
  });

  // Render Category Bars
  elements.categoryChart.innerHTML = '';
  const maxVal = Math.max(...Object.values(defaultCats), 1);
  
  Object.entries(defaultCats).forEach(([cat, val]) => {
    const row = document.createElement('div');
    row.className = 'chart-row';
    const percentage = (val / maxVal) * 100;
    row.innerHTML = `
      <span class="row-label">${cat}</span>
      <div class="row-bar-bg">
        <div class="row-bar-fill" style="width: ${percentage}%"></div>
      </div>
      <span class="row-val">${val}</span>
    `;
    elements.categoryChart.appendChild(row);
  });

  // Top Products Table
  elements.topProductsTableBody.innerHTML = '';
  const sortedProds = Object.entries(productFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (sortedProds.length === 0) {
    elements.topProductsTableBody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--text-secondary);">No items ordered yet.</td></tr>';
    return;
  }

  sortedProds.forEach(([key, qty]) => {
    const [id, name, price] = key.split('::');
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${name}</td>
      <td>₹${parseFloat(price).toFixed(2)}</td>
      <td>${qty}</td>
    `;
    elements.topProductsTableBody.appendChild(row);
  });
}

// --- CUSTOMER PORTAL LOGIC (PHONE SIMULATOR) ---
function initCustomerUI() {
  if (!elements.btnSimulateScan || !elements.phoneBackBtn || !elements.productSearch || !elements.btnPhoneCheckout || !elements.checkoutForm || !elements.btnTrackingNewOrder) return;

  // Check if URL has scan query
  const params = new URLSearchParams(window.location.search);
  const scannedShopId = params.get('scan');
  if (scannedShopId) {
    switchToTab('customer-section');
    if (elements.scannerShopSelect) elements.scannerShopSelect.value = scannedShopId;
    simulateScan(scannedShopId);
  }

  elements.btnSimulateScan.addEventListener('click', () => {
    const selectedShop = elements.scannerShopSelect.value;
    simulateScan(selectedShop);
  });

  elements.phoneBackBtn.addEventListener('click', () => {
    if (elements.screenCheckout.classList.contains('active')) {
      showPhoneScreen('screen-catalog');
      elements.phoneTitle.textContent = 'Store Catalog';
      if (elements.phoneCartIcon) elements.phoneCartIcon.classList.remove('hidden');
    } else if (elements.screenCatalog.classList.contains('active')) {
      showPhoneScreen('screen-qr-scanner');
      elements.phoneTitle.textContent = 'Scan QuickKadai QR';
      elements.phoneBackBtn.classList.add('hidden');
      if (elements.phoneCartIcon) elements.phoneCartIcon.classList.add('hidden');
    }
  });

  elements.productSearch.addEventListener('input', (e) => {
    filterCatalogItems(e.target.value);
  });

  elements.btnPhoneCheckout.addEventListener('click', () => {
    showCheckoutScreen();
  });

  elements.checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await submitCustomerOrder();
  });

  elements.btnTrackingNewOrder.addEventListener('click', () => {
    state.cart = {};
    if (elements.phoneCartCount) elements.phoneCartCount.textContent = '0';
    if (elements.floatingCartBar) elements.floatingCartBar.classList.add('hidden');
    showPhoneScreen('screen-catalog');
    elements.phoneTitle.textContent = 'Store Catalog';
    if (elements.phoneCartIcon) elements.phoneCartIcon.classList.remove('hidden');
    
    // Refresh catalog checks
    renderCatalogChecklist(state.activeCustomerShopId);
  });
}

function showPhoneScreen(screenId) {
  const screens = [elements.screenQrScanner, elements.screenCatalog, elements.screenCheckout, elements.screenTracking];
  screens.forEach(s => {
    if (s && s.id === screenId) {
      s.classList.add('active');
    } else if (s) {
      s.classList.remove('active');
    }
  });
}

async function simulateScan(shopId) {
  state.activeCustomerShopId = shopId;
  
  try {
    const res = await fetch(`/api/shops/${shopId}`);
    if (!res.ok) throw new Error('Shop lookup failed');
    const shop = await res.json();
    
    // Set headers
    if (elements.catalogShopName) elements.catalogShopName.textContent = shop.name;
    if (elements.catalogShopAddress) elements.catalogShopAddress.textContent = shop.address || 'Local Neighborhood Store';
    elements.phoneTitle.textContent = 'Store Catalog';
    
    // Show back button
    elements.phoneBackBtn.classList.remove('hidden');
    if (elements.phoneCartIcon) elements.phoneCartIcon.classList.remove('hidden');
    
    // Hide home delivery radio if shop has 0 delivery radius
    if (elements.deliveryRadioOption) {
      if (shop.deliveryRadius === 0) {
        elements.deliveryRadioOption.style.display = 'none';
      } else {
        elements.deliveryRadioOption.style.display = 'flex';
      }
    }

    // Populate catalog lists
    await renderCatalogChecklist(shopId);
    showPhoneScreen('screen-catalog');
  } catch (err) {
    alert('Invalid QR code scan: Store not found.');
  }
}

async function renderCatalogChecklist(shopId) {
  try {
    const res = await fetch(`/api/shops/${shopId}/inventory`);
    const items = await res.json();
    
    populateCatalogCategories(items);
    renderCatalogListItems(items);
  } catch (err) {
    console.error('Failed to load customer catalog:', err);
  }
}

function populateCatalogCategories(items) {
  if (!elements.categoryScroll) return;
  elements.categoryScroll.innerHTML = '';
  
  // Unique categories
  const categories = ['All', ...new Set(items.map(i => i.category))];
  
  categories.forEach((cat, index) => {
    const tab = document.createElement('button');
    tab.className = 'phone-cat-tab';
    if (index === 0) tab.classList.add('active');
    
    let icon = '📦';
    if (cat === 'All') icon = '🏠';
    else if (cat.includes('Milk')) icon = '🥛';
    else if (cat.includes('Snacks')) icon = '🍪';
    else if (cat.includes('Beverages')) icon = '🥤';
    else if (cat.includes('Toiletries')) icon = '🧴';
    else if (cat.includes('Chocolates')) icon = '🍫';
    else if (cat.includes('Grocery')) icon = '🌾';
    else if (cat.includes('Household')) icon = '🧼';

    tab.innerHTML = `<span>${icon}</span> ${cat}`;
    
    tab.addEventListener('click', () => {
      document.querySelectorAll('.phone-cat-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      filterCatalogCategory(cat, items);
    });

    elements.categoryScroll.appendChild(tab);
  });
}

function renderCatalogListItems(items) {
  if (!elements.productList) return;
  elements.productList.innerHTML = '';
  
  if (items.length === 0) {
    elements.productList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); font-size: 13px; padding: 24px 0;">No items available in this store.</p>';
    return;
  }

  items.forEach(item => {
    // Skip out of stock items
    if (!item.available) return;

    const card = document.createElement('div');
    card.className = 'checklist-item';
    
    const isSelected = state.cart[item.id] ? 'selected' : '';
    if (isSelected) card.classList.add('selected');

    const qty = state.cart[item.id] ? state.cart[item.id].quantity : 1;

    card.innerHTML = `
      <div class="checklist-left">
        <input type="checkbox" ${state.cart[item.id] ? 'checked' : ''}>
        <span class="item-icon">${item.icon}</span>
        <div class="item-details">
          <h4>${item.name}</h4>
          <p>${item.category}</p>
        </div>
      </div>
      <div class="checklist-right">
        ${state.cart[item.id] ? `
          <div class="qty-selector">
            <button class="qty-btn dec" data-id="${item.id}">-</button>
            <span class="qty-val">${qty}</span>
            <button class="qty-btn inc" data-id="${item.id}">+</button>
          </div>
        ` : `
          <span class="item-price-tag">₹${item.price.toFixed(2)}</span>
        `}
      </div>
    `;

    // Click checkbox toggles item selection
    card.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
      toggleCartItem(item, e.target.checked);
    });

    // Quantities increase / decrease
    if (state.cart[item.id]) {
      card.querySelector('.qty-btn.inc').addEventListener('click', (e) => {
        e.stopPropagation();
        adjustCartQty(item.id, 1);
      });
      card.querySelector('.qty-btn.dec').addEventListener('click', (e) => {
        e.stopPropagation();
        adjustCartQty(item.id, -1);
      });
    }

    elements.productList.appendChild(card);
  });
}

function toggleCartItem(item, selected) {
  if (selected) {
    state.cart[item.id] = {
      name: item.name,
      price: item.price,
      quantity: 1,
      icon: item.icon
    };
  } else {
    delete state.cart[item.id];
  }
  updateCartCounters();
  renderCatalogListItems(state.shops.length > 0 ? [] : []);
  simulateScan(state.activeCustomerShopId);
}

function adjustCartQty(productId, amount) {
  if (!state.cart[productId]) return;
  state.cart[productId].quantity += amount;
  
  if (state.cart[productId].quantity <= 0) {
    delete state.cart[productId];
  }
  
  updateCartCounters();
  simulateScan(state.activeCustomerShopId);
}

function updateCartCounters() {
  let totalQty = 0;
  let totalPrice = 0;
  
  Object.values(state.cart).forEach(item => {
    totalQty += item.quantity;
    totalPrice += item.price * item.quantity;
  });

  if (elements.phoneCartCount) elements.phoneCartCount.textContent = totalQty;

  if (elements.floatingCartBar && elements.floatingCartTotalQty && elements.floatingCartTotalPrice) {
    if (totalQty > 0) {
      elements.floatingCartBar.classList.remove('hidden');
      elements.floatingCartTotalQty.textContent = `${totalQty} item${totalQty > 1 ? 's' : ''}`;
      elements.floatingCartTotalPrice.textContent = `₹${totalPrice.toFixed(2)}`;
    } else {
      elements.floatingCartBar.classList.add('hidden');
    }
  }
}

function filterCatalogCategory(category, allItems) {
  if (category === 'All') {
    renderCatalogListItems(allItems);
  } else {
    const filtered = allItems.filter(i => i.category === category);
    renderCatalogListItems(filtered);
  }
}

function filterCatalogItems(query) {
  fetch(`/api/shops/${state.activeCustomerShopId}/inventory`)
    .then(r => r.json())
    .then(items => {
      const q = query.toLowerCase();
      const filtered = items.filter(item => item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q));
      renderCatalogListItems(filtered);
    });
}

function showCheckoutScreen() {
  if (!elements.checkoutItemsList || !elements.checkoutTotalPrice) return;
  elements.phoneTitle.textContent = 'Confirm Pre-Order';
  if (elements.phoneCartIcon) elements.phoneCartIcon.classList.add('hidden');
  
  // Populate summaries
  elements.checkoutItemsList.innerHTML = '';
  let billTotal = 0;

  Object.entries(state.cart).forEach(([id, item]) => {
    const row = document.createElement('div');
    row.className = 'summary-item-row';
    const sub = item.price * item.quantity;
    billTotal += sub;
    row.innerHTML = `
      <span>${item.icon} ${item.name} (x${item.quantity})</span>
      <span>₹${sub.toFixed(2)}</span>
    `;
    elements.checkoutItemsList.appendChild(row);
  });

  // Calculate delivery fee
  const delOpt = document.querySelector('input[name="delivery-opt"]:checked');
  const isDelivery = delOpt ? delOpt.value === 'delivery' : false;
  if (isDelivery) {
    billTotal += 15;
    const delRow = document.createElement('div');
    delRow.className = 'summary-item-row';
    delRow.innerHTML = `<span>🛵 Home Delivery Fee</span><span>₹15.00</span>`;
    elements.checkoutItemsList.appendChild(delRow);
  }

  elements.checkoutTotalPrice.textContent = `₹${billTotal.toFixed(2)}`;
  showPhoneScreen('screen-checkout');
}

// Watch delivery option radio change to recalculate pricing
document.querySelectorAll('input[name="delivery-opt"]').forEach(radio => {
  radio.addEventListener('change', () => {
    if (elements.screenCheckout && elements.screenCheckout.classList.contains('active')) {
      showCheckoutScreen();
    }
  });
});

async function submitCustomerOrder() {
  const delOpt = document.querySelector('input[name="delivery-opt"]:checked');
  const isDelivery = delOpt ? delOpt.value === 'delivery' : false;
  const orderPayload = {
    customerName: document.getElementById('cust-name').value,
    customerPhone: document.getElementById('cust-phone').value,
    deliveryOption: isDelivery ? 'delivery' : 'pickup',
    items: Object.entries(state.cart).map(([productId, item]) => ({
      productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }))
  };

  try {
    const res = await fetch(`/api/shops/${state.activeCustomerShopId}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });

    if (!res.ok) throw new Error('Order submission failed.');
    const placedOrder = await res.json();
    
    // Start live tracking subscription
    state.currentOrderId = placedOrder.id;
    setupCustomerSSE(placedOrder.id);
    
    // Transition to tracking page
    updateTrackingScreen(placedOrder);
    showPhoneScreen('screen-tracking');
  } catch (err) {
    alert('Failed to place pre-order: ' + err.message);
  }
}

function updateTrackingScreen(order) {
  if (!elements.trackingTitle || !elements.trackingShopName || !elements.trackingOrderOtp || !elements.trackingItemsList || !elements.trackingTotalBill) return;

  elements.phoneTitle.textContent = `Order Status #${order.id}`;
  if (elements.phoneCartIcon) elements.phoneCartIcon.classList.add('hidden');
  elements.phoneBackBtn.classList.add('hidden'); // Cannot go back from order receipt screen
  
  elements.trackingTitle.textContent = `Order #${order.id} Reserved`;
  
  const shop = state.shops.find(s => s.id === order.shopId);
  elements.trackingShopName.textContent = shop ? shop.name : 'QuickKadai Partner';

  // Stepper highlights
  const stepPlaced = document.getElementById('step-placed');
  const stepPacking = document.getElementById('step-packing');
  const stepReady = document.getElementById('step-ready');
  const stepCompleted = document.getElementById('step-completed');

  if (stepPlaced && stepPacking && stepReady && stepCompleted) {
    // Reset steps
    [stepPlaced, stepPacking, stepReady, stepCompleted].forEach(s => {
      s.className = 'step-item';
    });

    const otpText = `${order.id.slice(-2)}-${Math.floor(10 + Math.random() * 90)}`;
    elements.trackingOrderOtp.textContent = otpText;

    if (order.status === 'pending') {
      stepPlaced.className = 'step-item active';
    } else if (order.status === 'packing') {
      stepPlaced.className = 'step-item done';
      stepPacking.className = 'step-item active';
    } else if (order.status === 'ready') {
      stepPlaced.className = 'step-item done';
      stepPacking.className = 'step-item done';
      stepReady.className = 'step-item active';
    } else if (order.status === 'completed') {
      stepPlaced.className = 'step-item done';
      stepPacking.className = 'step-item done';
      stepReady.className = 'step-item done';
      stepCompleted.className = 'step-item active';
      
      // Auto disconnect Customer SSE since transaction ended
      if (state.activeSSE.customer) {
        state.activeSSE.customer.close();
      }
    } else if (order.status === 'cancelled') {
      elements.trackingTitle.textContent = `Order #${order.id} Cancelled`;
      stepPlaced.className = 'step-item done';
      stepPacking.className = 'step-item';
      stepReady.className = 'step-item';
      stepCompleted.className = 'step-item';
      elements.trackingOrderOtp.textContent = 'CANCEL';
    }
  }

  // Populate mini-bill items
  elements.trackingItemsList.innerHTML = '';
  order.items.forEach(item => {
    const div = document.createElement('div');
    div.style.display = 'flex';
    div.style.justify = 'space-between';
    div.innerHTML = `<span>${item.name} (x${item.quantity})</span><span>₹${(item.price * item.quantity).toFixed(2)}</span>`;
    elements.trackingItemsList.appendChild(div);
  });
  
  let totalText = `₹${order.total.toFixed(2)}`;
  if (order.deliveryOption === 'delivery') {
    totalText += ' (incl. delivery)';
  }
  elements.trackingTotalBill.textContent = totalText;
}
