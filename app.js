// ===== CONFIGURATION =====
const API_BASE_URL = 'https://backend-api-project-crud-hosted-db-three.vercel.app/api';

// ===== GLOBAL STATE =====
let currentProducts = [];
let currentSuppliers = [];
let currentOrders = [];

// ===== MOCK DATA (Fallback) =====
const MOCK_DATA = {
    products: [
        { _id: 'prod1', sku: 'LAP001', name: 'Gaming Laptop', price: 1299.99, stock: 15, createdAt: '2024-01-15', updatedAt: '2024-12-01' },
        { _id: 'prod2', sku: 'MON002', name: '27" 4K Monitor', price: 399.99, stock: 32, createdAt: '2024-02-20', updatedAt: '2024-12-01' },
        { _id: 'prod3', sku: 'KEY003', name: 'Mechanical Keyboard', price: 89.99, stock: 78, createdAt: '2024-03-10', updatedAt: '2024-12-01' },
        { _id: 'prod4', sku: 'MOU004', name: 'Wireless Mouse', price: 34.99, stock: 5, createdAt: '2024-04-05', updatedAt: '2024-12-01' },
        { _id: 'prod5', sku: 'HEA005', name: 'Gaming Headset', price: 129.99, stock: 42, createdAt: '2024-05-12', updatedAt: '2024-12-01' },
        { _id: 'prod6', sku: 'WEBCAM006', name: 'HD Webcam', price: 59.99, stock: 21, createdAt: '2024-06-18', updatedAt: '2024-12-01' }
    ],
    
    suppliers: [
        { _id: 'sup1', name: 'TechCorp International', contact: { email: 'orders@techcorp.com', phone: '+1 (800) 123-4567' }, createdAt: '2024-01-10', updatedAt: '2024-11-30' },
        { _id: 'sup2', name: 'Global Electronics Ltd.', contact: { email: 'sales@globalelec.com', phone: '+1 (888) 987-6543' }, createdAt: '2024-02-15', updatedAt: '2024-11-30' },
        { _id: 'sup3', name: 'Office Solutions Inc.', contact: { email: 'support@officesolutions.com', phone: '+1 (877) 456-7890' }, createdAt: '2024-03-20', updatedAt: '2024-11-30' }
    ],
    
    orders: [
        { 
            _id: 'ord1', 
            supplierId: { _id: 'sup1', name: 'TechCorp International', contact: { email: 'orders@techcorp.com' } },
            items: [
                { productId: { _id: 'prod1', name: 'Gaming Laptop' }, quantity: 2, price: 1299.99 },
                { productId: { _id: 'prod3', name: 'Mechanical Keyboard' }, quantity: 5, price: 89.99 }
            ],
            status: 'completed',
            totalAmount: 3049.93,
            createdAt: '2024-11-15',
            updatedAt: '2024-11-20'
        },
        { 
            _id: 'ord2', 
            supplierId: { _id: 'sup2', name: 'Global Electronics Ltd.', contact: { email: 'sales@globalelec.com' } },
            items: [
                { productId: { _id: 'prod2', name: '27" 4K Monitor' }, quantity: 3, price: 399.99 },
                { productId: { _id: 'prod5', name: 'Gaming Headset' }, quantity: 10, price: 129.99 }
            ],
            status: 'processing',
            totalAmount: 2499.87,
            createdAt: '2024-11-25',
            updatedAt: '2024-11-28'
        }
    ]
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Inventory Management System Initializing...');
    console.log('🌐 API Base URL:', API_BASE_URL);
    
    // Setup all UI components
    setupNavigation();
    setupActionButtons();
    setupCloseButtons();
    setupSearch();
    setupFormHandlers();
    
    // Load data (tries API first, falls back to mock)
    loadData();
    
    // Set up periodic refresh
    setInterval(loadData, 30000);
});

// ===== DATA LOADING =====
async function loadData() {
    try {
        console.log('📡 Attempting to connect to API...');
        updateAPIStatus('🔄 Connecting...', '#f39c12');
        
        // Test API connection
        const testResponse = await fetchWithTimeout(`${API_BASE_URL}/products`, 5000);
        
        if (testResponse.ok) {
            console.log('✅ API is working, loading real data...');
            await loadFromAPI();
            updateAPIStatus('✅ Connected', '#27ae60');
        } else {
            throw new Error(`API returned ${testResponse.status}`);
        }
    } catch (error) {
        console.log('⚠️ API unavailable, using mock data:', error.message);
        loadMockData();
        updateAPIStatus('⚠️ Demo Mode', '#f39c12');
        showNotification('Using demo data. API: ' + error.message, 'warning');
    }
}

async function loadFromAPI() {
    try {
        const [productsRes, suppliersRes, ordersRes] = await Promise.all([
            fetchWithTimeout(`${API_BASE_URL}/products`, 5000),
            fetchWithTimeout(`${API_BASE_URL}/suppliers`, 5000),
            fetchWithTimeout(`${API_BASE_URL}/orders`, 5000)
        ]);
        
        const products = await parseAPIResponse(productsRes, 'products');
        const suppliers = await parseAPIResponse(suppliersRes, 'suppliers');
        const orders = await parseAPIResponse(ordersRes, 'orders');
        
        // Update global state
        currentProducts = products;
        currentSuppliers = suppliers;
        currentOrders = orders;
        
        // Update UI
        renderProducts(products);
        renderSuppliers(suppliers);
        renderOrders(orders);
        updateSidebarStats();
        
        // Populate dropdowns for forms
        populateDropdowns();
        
        showNotification('Data loaded successfully from API!', 'success');
        
    } catch (error) {
        console.error('Error loading from API:', error);
        throw error; // Trigger fallback to mock data
    }
}

function loadMockData() {
    currentProducts = [...MOCK_DATA.products];
    currentSuppliers = [...MOCK_DATA.suppliers];
    currentOrders = [...MOCK_DATA.orders];
    
    renderProducts(currentProducts);
    renderSuppliers(currentSuppliers);
    renderOrders(currentOrders);
    updateSidebarStats();
    populateDropdowns();
}

// ===== API HELPER FUNCTIONS =====
async function fetchWithTimeout(url, timeout = 5000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
        const response = await fetch(url, { 
            signal: controller.signal,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        throw error;
    }
}

async function parseAPIResponse(response, endpoint) {
    if (!response.ok) {
        throw new Error(`${endpoint}: ${response.status}`);
    }
    
    const data = await response.json();
    console.log(`📊 ${endpoint} response:`, data);
    
    // Handle different API response formats
    if (Array.isArray(data)) {
        return data;
    } else if (data.data && Array.isArray(data.data)) {
        return data.data;
    } else if (data.success && data.data && Array.isArray(data.data)) {
        return data.data;
    } else if (data[endpoint] && Array.isArray(data[endpoint])) {
        return data[endpoint];
    } else {
        console.warn(`Unexpected format for ${endpoint}, returning empty array`);
        return [];
    }
}

// ===== NAVIGATION =====
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');
    
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetSection = button.dataset.section;
            
            // Update active button
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Show target section
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetSection) {
                    section.classList.add('active');
                }
            });
            
            // Hide all forms when switching sections
            hideAllForms();
        });
    });
}

// ===== ACTION BUTTONS =====
function setupActionButtons() {
    const actionButtons = document.querySelectorAll('.action-btn');
    
    actionButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const action = button.dataset.action;
            const type = button.dataset.type;
            const formId = `${action}-${type}-form`;
            
            console.log(`Opening form: ${formId}`);
            
            // Show the form
            showForm(formId);
            
            // Update active button
            actionButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        });
    });
}

// ===== FORM MANAGEMENT =====
function showForm(formId) {
    // Hide all forms first
    hideAllForms();
    
    // Show the requested form
    const form = document.getElementById(formId);
    if (form) {
        form.classList.remove('hidden');
        
        // If it's an update form, populate with selected item
        if (formId.includes('update-')) {
            populateUpdateForm(formId);
        }
    }
}

function hideAllForms() {
    const allForms = document.querySelectorAll('.form-panel');
    allForms.forEach(form => form.classList.add('hidden'));
    
    // Reset action buttons
    const actionButtons = document.querySelectorAll('.action-btn');
    actionButtons.forEach(btn => btn.classList.remove('active'));
}

function setupCloseButtons() {
    const closeButtons = document.querySelectorAll('.close-btn');
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const formPanel = button.closest('.form-panel');
            if (formPanel) {
                formPanel.classList.add('hidden');
            }
            hideAllForms();
        });
    });
}

// ===== FORM HANDLERS =====
function setupFormHandlers() {
    // Product form handlers
    document.getElementById('product-form')?.addEventListener('submit', handleCreateProduct);
    document.querySelector('#update-product-form form')?.addEventListener('submit', handleUpdateProduct);
    document.querySelector('#delete-product-form form')?.addEventListener('submit', handleDeleteProduct);
    
    // Supplier form handlers
    document.getElementById('supplier-form')?.addEventListener('submit', handleCreateSupplier);
    document.querySelector('#update-supplier-form form')?.addEventListener('submit', handleUpdateSupplier);
    document.querySelector('#delete-supplier-form form')?.addEventListener('submit', handleDeleteSupplier);
    
    // Order form handlers
    document.getElementById('order-form')?.addEventListener('submit', handleCreateOrder);
    document.querySelector('#update-order-form form')?.addEventListener('submit', handleUpdateOrder);
    document.querySelector('#delete-order-form form')?.addEventListener('submit', handleDeleteOrder);
}

function handleCreateProduct(e) {
    e.preventDefault();
    
    const productData = {
        sku: document.getElementById('product-sku').value,
        name: document.getElementById('product-name').value,
        price: parseFloat(document.getElementById('product-price').value),
        stock: parseInt(document.getElementById('product-stock').value)
    };
    
    // In mock mode: Add to local array
    if (document.getElementById('api-status').textContent.includes('Demo')) {
        const newProduct = {
            _id: 'prod' + (currentProducts.length + 1),
            ...productData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        currentProducts.push(newProduct);
        renderProducts(currentProducts);
        updateSidebarStats();
        populateDropdowns();
        
        showNotification('Product created (Demo Mode)!', 'success');
    } else {
        // In real mode: Send to API
        showNotification('Product creation would send to API (not implemented)', 'info');
    }
    
    e.target.reset();
    hideAllForms();
}

function handleUpdateProduct(e) {
    e.preventDefault();
    
    const productId = document.getElementById('update-product-select').value;
    const productData = {
        sku: document.getElementById('update-product-sku').value,
        name: document.getElementById('update-product-name').value,
        price: parseFloat(document.getElementById('update-product-price').value),
        stock: parseInt(document.getElementById('update-product-stock').value)
    };
    
    // In mock mode: Update local array
    if (document.getElementById('api-status').textContent.includes('Demo')) {
        const index = currentProducts.findIndex(p => p._id === productId);
        if (index !== -1) {
            currentProducts[index] = {
                ...currentProducts[index],
                ...productData,
                updatedAt: new Date().toISOString()
            };
            
            renderProducts(currentProducts);
            updateSidebarStats();
            populateDropdowns();
            
            showNotification('Product updated (Demo Mode)!', 'success');
        }
    } else {
        showNotification('Product update would send to API (not implemented)', 'info');
    }
    
    hideAllForms();
}

function handleDeleteProduct(e) {
    e.preventDefault();
    
    const productId = document.getElementById('delete-product-select').value;
    
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    // In mock mode: Remove from local array
    if (document.getElementById('api-status').textContent.includes('Demo')) {
        currentProducts = currentProducts.filter(p => p._id !== productId);
        
        renderProducts(currentProducts);
        updateSidebarStats();
        populateDropdowns();
        
        showNotification('Product deleted (Demo Mode)!', 'success');
    } else {
        showNotification('Product deletion would send to API (not implemented)', 'info');
    }
    
    hideAllForms();
}

// Similar handlers for suppliers and orders...
function handleCreateSupplier(e) {
    e.preventDefault();
    showNotification('Supplier creation would send to API', 'info');
    e.target.reset();
    hideAllForms();
}

function handleUpdateSupplier(e) {
    e.preventDefault();
    showNotification('Supplier update would send to API', 'info');
    hideAllForms();
}

function handleDeleteSupplier(e) {
    e.preventDefault();
    if (confirm('Are you sure you want to delete this supplier?')) {
        showNotification('Supplier deletion would send to API', 'info');
    }
    hideAllForms();
}

function handleCreateOrder(e) {
    e.preventDefault();
    showNotification('Order creation would send to API', 'info');
    e.target.reset();
    hideAllForms();
}

function handleUpdateOrder(e) {
    e.preventDefault();
    showNotification('Order update would send to API', 'info');
    hideAllForms();
}

function handleDeleteOrder(e) {
    e.preventDefault();
    if (confirm('Are you sure you want to delete this order?')) {
        showNotification('Order deletion would send to API', 'info');
    }
    hideAllForms();
}

// ===== DATA RENDERING =====
function renderProducts(products) {
    const container = document.getElementById('products-list');
    
    if (!products || products.length === 0) {
        container.innerHTML = `
            <div class="table-empty">
                <p>No products found</p>
                <p><small>Create your first product using the button above</small></p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="data-table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>SKU</th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>ID</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(product => `
                        <tr>
                            <td class="table-cell-sku">${product.sku || 'N/A'}</td>
                            <td class="table-cell-name">${product.name || 'Unnamed'}</td>
                            <td class="table-cell-price">$${(product.price || 0).toFixed(2)}</td>
                            <td class="table-cell-stock ${getStockClass(product.stock)}">${product.stock || 0}</td>
                            <td>
                                <span class="table-status status-${getStockStatus(product.stock)}">
                                    ${getStockStatus(product.stock)}
                                </span>
                            </td>
                            <td class="table-cell-id">${product._id ? product._id.substring(0, 8) : 'N/A'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderSuppliers(suppliers) {
    const container = document.getElementById('suppliers-list');
    
    if (!suppliers || suppliers.length === 0) {
        container.innerHTML = `
            <div class="table-empty">
                <p>No suppliers found</p>
                <p><small>Create your first supplier using the button above</small></p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="data-table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Contact Information</th>
                        <th>Status</th>
                        <th>ID</th>
                    </tr>
                </thead>
                <tbody>
                    ${suppliers.map(supplier => `
                        <tr>
                            <td class="table-cell-name">${supplier.name || 'Unnamed'}</td>
                            <td class="table-cell-contact">
                                <div><span class="table-cell-email">📧 ${supplier.contact?.email || 'N/A'}</span></div>
                                <div><span class="table-cell-phone">📞 ${supplier.contact?.phone || 'N/A'}</span></div>
                            </td>
                            <td>
                                <span class="table-status status-active">
                                    Active
                                </span>
                            </td>
                            <td class="table-cell-id">${supplier._id ? supplier._id.substring(0, 8) : 'N/A'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderOrders(orders) {
    const container = document.getElementById('orders-list');
    
    if (!orders || orders.length === 0) {
        container.innerHTML = `
            <div class="table-empty">
                <p>No orders found</p>
                <p><small>Create your first order using the button above</small></p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="data-table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Supplier</th>
                        <th>Items</th>
                        <th>Status</th>
                        <th>Total</th>
                        <th>Created</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(order => `
                        <tr>
                            <td class="table-cell-id">#${order._id ? order._id.substring(0, 8) : 'N/A'}</td>
                            <td class="table-cell-name">
                                ${order.supplierId?.name || 'Unknown'}
                                ${order.supplierId?.contact?.email ? `<br><small class="table-cell-email">${order.supplierId.contact.email}</small>` : ''}
                            </td>
                            <td class="table-order-items">
                                ${order.items && order.items.length ? order.items.map(item => `
                                    <div class="table-order-item">
                                        <strong>${item.productId?.name || 'Unknown Product'}</strong><br>
                                        Qty: ${item.quantity || 0} • $${item.price || 0}
                                    </div>
                                `).join('') : 'No items'}
                            </td>
                            <td>
                                <span class="table-status status-${order.status || 'pending'}">
                                    ${order.status || 'pending'}
                                </span>
                            </td>
                            <td class="table-cell-price">$${(order.totalAmount || 0).toFixed(2)}</td>
                            <td class="table-cell-date">${order.createdAt ? formatDate(order.createdAt) : 'N/A'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// ===== SEARCH FUNCTIONALITY =====
function setupSearch() {
    // Products search
    document.getElementById('search-products')?.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = currentProducts.filter(product => 
            (product.name || '').toLowerCase().includes(searchTerm) ||
            (product.sku || '').toLowerCase().includes(searchTerm)
        );
        renderProducts(filtered);
    });
    
    // Suppliers search
    document.getElementById('search-suppliers')?.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = currentSuppliers.filter(supplier => 
            (supplier.name || '').toLowerCase().includes(searchTerm) ||
            (supplier.contact?.email || '').toLowerCase().includes(searchTerm)
        );
        renderSuppliers(filtered);
    });
    
    // Orders search
    document.getElementById('search-orders')?.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = currentOrders.filter(order => 
            (order._id || '').toLowerCase().includes(searchTerm) ||
            (order.supplierId?.name || '').toLowerCase().includes(searchTerm) ||
            (order.status || '').toLowerCase().includes(searchTerm)
        );
        renderOrders(filtered);
    });
}

// ===== UTILITY FUNCTIONS =====
function getStockClass(stock) {
    if (stock >= 50) return 'high';
    if (stock >= 10) return 'medium';
    return 'low';
}

function getStockStatus(stock) {
    if (stock === 0) return 'out-of-stock';
    if (stock < 10) return 'low-stock';
    if (stock < 50) return 'in-stock';
    return 'high-stock';
}

function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    } catch (e) {
        return 'N/A';
    }
}

function updateAPIStatus(text, color) {
    const element = document.getElementById('api-status');
    if (element) {
        element.textContent = text;
        element.style.color = color;
    }
}

function updateSidebarStats() {
    document.getElementById('totalProductsSidebar').textContent = currentProducts.length;
    document.getElementById('totalSuppliersSidebar').textContent = currentSuppliers.length;
    document.getElementById('totalOrdersSidebar').textContent = currentOrders.length;
}

function populateDropdowns() {
    // Product dropdowns
    const productSelects = [
        'update-product-select',
        'delete-product-select',
        'order-product'
    ];
    
    productSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select a product</option>' +
                currentProducts.map(product => 
                    `<option value="${product._id}">${product.name} (${product.sku})</option>`
                ).join('');
        }
    });
    
    // Supplier dropdowns
    const supplierSelects = [
        'update-supplier-select',
        'delete-supplier-select',
        'order-supplier'
    ];
    
    supplierSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select a supplier</option>' +
                currentSuppliers.map(supplier => 
                    `<option value="${supplier._id}">${supplier.name}</option>`
                ).join('');
        }
    });
    
    // Order dropdowns
    const orderSelects = [
        'update-order-select',
        'delete-order-select'
    ];
    
    orderSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select an order</option>' +
                currentOrders.map(order => 
                    `<option value="${order._id}">Order #${order._id.substring(0, 8)} - ${order.supplierId?.name || 'Unknown'}</option>`
                ).join('');
        }
    });
}

function populateUpdateForm(formId) {
    if (formId === 'update-product-form') {
        const productId = document.getElementById('update-product-select').value;
        const product = currentProducts.find(p => p._id === productId);
        
        if (product) {
            document.getElementById('update-product-sku').value = product.sku || '';
            document.getElementById('update-product-name').value = product.name || '';
            document.getElementById('update-product-price').value = product.price || '';
            document.getElementById('update-product-stock').value = product.stock || '';
        }
    }
    // Similar for other update forms...
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span class="notification-icon">${getNotificationIcon(type)}</span>
        <span class="notification-text">${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        max-width: 300px;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.15);
    `;
    
    // Set colors based on type
    const colors = {
        success: '#27ae60',
        error: '#e74c3c',
        warning: '#f39c12',
        info: '#3498db'
    };
    
    notification.style.backgroundColor = colors[type] || colors.info;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    return icons[type] || icons.info;
}

// Add CSS animations for notifications
if (!document.querySelector('#notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0;
            margin-left: auto;
            opacity: 0.8;
        }
        
        .notification-close:hover {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
}

// ===== EXPORT FOR TESTING =====
// This makes functions available in browser console for testing
window.inventorySystem = {
    loadData,
    loadMockData,
    currentProducts,
    currentSuppliers,
    currentOrders,
    showNotification
};

console.log('✅ Inventory System Frontend Loaded Successfully!');