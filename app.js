// API Configuration
const API_BASE_URL = 'https://backend-api-project-crud-hosted-db-three.vercel.app/api';

// DOM Elements
const sections = document.querySelectorAll('.section');
const navButtons = document.querySelectorAll('.nav-btn');
const productsList = document.getElementById('products-list');
const suppliersList = document.getElementById('suppliers-list');
const ordersList = document.getElementById('orders-list');
const actionButtons = document.querySelectorAll('.action-btn');

// Global state
let currentProducts = [];
let currentSuppliers = [];
let currentOrders = [];

// Navigation
navButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetSection = button.dataset.section;
        
        // Update active nav button
        navButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Show target section
        sections.forEach(section => section.classList.remove('active'));
        document.getElementById(targetSection).classList.add('active');
        
        // Load data for the active section
        if (targetSection === 'products') {
            loadProducts();
        } else if (targetSection === 'suppliers') {
            loadSuppliers();
        } else if (targetSection === 'orders') {
            loadOrders();
        }
        
        // Hide all forms when switching sections
        hideAllForms();
        resetActionButtons();
        updateSidebarStats();
    });
});

// Reset action buttons
function resetActionButtons() {
    actionButtons.forEach(btn => btn.classList.remove('active'));
}

// Action button handlers for Create, Update, Delete
actionButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        const action = button.dataset.action;
        const type = button.dataset.type;
        const formId = `${action}-${type}-form`;
        
        console.log(`🔄 Action button clicked: ${action} ${type}, form: ${formId}`);
        
        // Update active button state
        resetActionButtons();
        button.classList.add('active');
        
        // Hide all forms first
        hideAllForms();
        
        // Show the selected form
        const formPanel = document.getElementById(formId);
        if (formPanel) {
            console.log(`📝 Showing form: ${formId}`);
            formPanel.classList.remove('hidden');
            
            // Load dropdown data for update/delete forms
            if (action === 'update' || action === 'delete') {
                loadDropdownData(type, action);
            }
            
            // Load dropdown data for order creation
            if (type === 'order' && action === 'create') {
                loadOrderCreationDropdowns();
            }
            
            // Add close button event
            const closeBtn = formPanel.querySelector('.close-btn');
            if (closeBtn) {
                closeBtn.onclick = () => {
                    hideForm(formId);
                    resetActionButtons();
                };
            }
        } else {
            console.error(`❌ Form panel not found: ${formId}`);
        }
    });
});

// API Functions
class InventoryAPI {
    static async checkAPIStatus() {
        try {
            const response = await fetch(`${API_BASE_URL}/products`);
            const statusElement = document.getElementById('api-status');
            if (response.ok) {
                statusElement.textContent = '✅ Connected';
                statusElement.style.color = 'lightgreen';
            } else {
                statusElement.textContent = '❌ Disconnected';
                statusElement.style.color = 'red';
            }
        } catch (error) {
            document.getElementById('api-status').textContent = '❌ Error connecting to API';
            document.getElementById('api-status').style.color = 'red';
        }
    }

    // Products - GET
    static async getProducts() {
        try {
            const timestamp = new Date().getTime();
            const url = `${API_BASE_URL}/products?t=${timestamp}`;
            
            console.log('🔄 Fetching products from:', url);
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('📦 Products API response:', data);
            
            // Handle different response formats
            if (data.success && data.data && Array.isArray(data.data)) {
                console.log('✅ Products found:', data.data.length);
                currentProducts = data.data;
                return data.data;
            } else if (Array.isArray(data)) {
                console.log('✅ Products found (direct array):', data.length);
                currentProducts = data;
                return data;
            } else {
                console.warn('⚠️ Unexpected products response format:', data);
                currentProducts = [];
                return [];
            }
        } catch (error) {
            console.error('❌ Error fetching products:', error);
            currentProducts = [];
            throw error;
        }
    }

    // Products - CREATE
    static async createProduct(productData) {
        try {
            console.log('🔄 Creating product:', productData);
            
            const response = await fetch(`${API_BASE_URL}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(productData)
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            let data;
            try {
                data = responseText ? JSON.parse(responseText) : { success: true };
            } catch (parseError) {
                console.warn('⚠️ Could not parse response as JSON, treating as success');
                data = { success: true };
            }
            
            console.log('✅ Product created successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error creating product:', error);
            throw error;
        }
    }

    // Products - UPDATE
    static async updateProduct(id, productData) {
        try {
            console.log('🔄 Updating product:', id, productData);
            
            const response = await fetch(`${API_BASE_URL}/products/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(productData)
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            const data = responseText ? JSON.parse(responseText) : {};
            console.log('✅ Product updated successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error updating product:', error);
            throw error;
        }
    }

    // Products - DELETE
    static async deleteProduct(id) {
        try {
            console.log('🔄 Deleting product:', id);
            
            const response = await fetch(`${API_BASE_URL}/products/${id}`, {
                method: 'DELETE'
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            const data = responseText ? JSON.parse(responseText) : {};
            console.log('✅ Product deleted successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error deleting product:', error);
            throw error;
        }
    }

    // Suppliers - GET
    static async getSuppliers() {
        try {
            const timestamp = new Date().getTime();
            const url = `${API_BASE_URL}/suppliers?t=${timestamp}`;
            
            console.log('🔄 Fetching suppliers from:', url);
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('🏢 Suppliers API response:', data);
            
            if (data.success && data.data && Array.isArray(data.data)) {
                currentSuppliers = data.data;
                return data.data;
            } else if (Array.isArray(data)) {
                currentSuppliers = data;
                return data;
            } else {
                console.warn('⚠️ Unexpected suppliers response format:', data);
                currentSuppliers = [];
                return [];
            }
        } catch (error) {
            console.error('❌ Error fetching suppliers:', error);
            currentSuppliers = [];
            throw error;
        }
    }

    // Suppliers - CREATE
    static async createSupplier(supplierData) {
        try {
            console.log('🔄 Creating supplier:', supplierData);
            
            const response = await fetch(`${API_BASE_URL}/suppliers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(supplierData)
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            let data;
            try {
                data = responseText ? JSON.parse(responseText) : { success: true };
            } catch (parseError) {
                console.warn('⚠️ Could not parse response as JSON, treating as success');
                data = { success: true };
            }
            
            console.log('✅ Supplier created successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error creating supplier:', error);
            throw error;
        }
    }

    // Suppliers - UPDATE
    static async updateSupplier(id, supplierData) {
        try {
            console.log('🔄 Updating supplier:', id, supplierData);
            
            const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(supplierData)
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            const data = responseText ? JSON.parse(responseText) : {};
            console.log('✅ Supplier updated successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error updating supplier:', error);
            throw error;
        }
    }

    // Suppliers - DELETE
    static async deleteSupplier(id) {
        try {
            console.log('🔄 Deleting supplier:', id);
            
            const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
                method: 'DELETE'
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            const data = responseText ? JSON.parse(responseText) : {};
            console.log('✅ Supplier deleted successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error deleting supplier:', error);
            throw error;
        }
    }

    // Orders - GET
    static async getOrders() {
        try {
            const timestamp = new Date().getTime();
            const url = `${API_BASE_URL}/orders?t=${timestamp}`;
            
            console.log('🔄 Fetching orders from:', url);
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('📋 Orders API response:', data);
            
            if (data.success && data.data && Array.isArray(data.data)) {
                currentOrders = data.data;
                return data.data;
            } else if (Array.isArray(data)) {
                currentOrders = data;
                return data;
            } else {
                console.warn('⚠️ Unexpected orders response format:', data);
                currentOrders = [];
                return [];
            }
        } catch (error) {
            console.error('❌ Error fetching orders:', error);
            currentOrders = [];
            throw error;
        }
    }

    // Orders - CREATE
    static async createOrder(orderData) {
        try {
            console.log('🔄 Creating order:', orderData);
            
            const response = await fetch(`${API_BASE_URL}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            let data;
            try {
                data = responseText ? JSON.parse(responseText) : { success: true };
            } catch (parseError) {
                console.warn('⚠️ Could not parse response as JSON, treating as success');
                data = { success: true };
            }
            
            console.log('✅ Order created successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error creating order:', error);
            throw error;
        }
    }

    // Orders - UPDATE
    static async updateOrder(id, orderData) {
        try {
            console.log('🔄 Updating order:', id, orderData);
            
            const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            const data = responseText ? JSON.parse(responseText) : {};
            console.log('✅ Order updated successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error updating order:', error);
            throw error;
        }
    }

    // Orders - DELETE
    static async deleteOrder(id) {
        try {
            console.log('🔄 Deleting order:', id);
            
            const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
                method: 'DELETE'
            });
            
            console.log('📡 Response status:', response.status);
            const responseText = await response.text();
            console.log('📡 Response body:', responseText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}, body: ${responseText}`);
            }
            
            const data = responseText ? JSON.parse(responseText) : {};
            console.log('✅ Order deleted successfully:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error deleting order:', error);
            throw error;
        }
    }
}

// Validation Functions
class Validator {
    static validateProductForm(formData) {
        const errors = {};
        
        if (!formData.sku || formData.sku.trim() === '') {
            errors.sku = 'SKU is required';
        }
        
        if (!formData.name || formData.name.trim() === '') {
            errors.name = 'Product name is required';
        }
        
        if (!formData.price || formData.price <= 0) {
            errors.price = 'Price must be greater than 0';
        }
        
        if (!formData.stock || formData.stock < 0) {
            errors.stock = 'Stock must be 0 or greater';
        }
        
        return errors;
    }

    static validateSupplierForm(formData) {
        const errors = {};
        
        if (!formData.name || formData.name.trim() === '') {
            errors.name = 'Supplier name is required';
        }
        
        if (!formData.contact?.email || formData.contact.email.trim() === '') {
            errors.email = 'Contact email is required';
        }
        
        if (!formData.contact?.phone || formData.contact.phone.trim() === '') {
            errors.phone = 'Phone number is required';
        }
        
        return errors;
    }

    static validateOrderCreationForm(formData) {
        const errors = {};
        
        if (!formData.supplierId || formData.supplierId.trim() === '') {
            errors.supplierId = 'Supplier is required';
        }
        
        if (!formData.items || !Array.isArray(formData.items) || formData.items.length === 0) {
            errors.items = 'At least one order item is required';
        } else {
            formData.items.forEach((item, index) => {
                if (!item.productId || item.productId.trim() === '') {
                    errors[`item_${index}_product`] = `Product is required for item ${index + 1}`;
                }
                if (!item.quantity || item.quantity <= 0) {
                    errors[`item_${index}_quantity`] = `Quantity must be greater than 0 for item ${index + 1}`;
                }
            });
        }
        
        return errors;
    }
}

// UI Rendering Functions
class UIManager {
    static showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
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
            animation: slideIn 0.3s ease;
        `;
        
        if (type === 'success') {
            notification.style.backgroundColor = '#27ae60';
            notification.style.boxShadow = '0 4px 12px rgba(39, 174, 96, 0.2)';
        } else {
            notification.style.backgroundColor = '#e74c3c';
            notification.style.boxShadow = '0 4px 12px rgba(231, 76, 60, 0.2)';
        }
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
        
        // Add CSS animations
        if (!document.getElementById('notification-styles')) {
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
            `;
            document.head.appendChild(style);
        }
    }

    static getStockLevel(stock) {
        if (stock === 0) return 'low';
        if (stock < 10) return 'low';
        if (stock < 50) return 'medium';
        return 'high';
    }

    static renderProducts(products) {
        console.log('🎨 Rendering products table:', products);
        
        if (!products || !products.length) {
            productsList.innerHTML = `
                <div class="data-table-container">
                    <div class="table-empty">
                        <p>No products found</p>
                        <p><small>There are no products in the database</small></p>
                    </div>
                </div>
            `;
            return;
        }

        productsList.innerHTML = `
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>SKU</th>
                            <th>Product Name</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>ID</th>
                            <th>Created</th>
                            <th>Updated</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${products.map(product => `
                            <tr>
                                <td class="table-cell-sku">${product.sku || 'N/A'}</td>
                                <td class="table-cell-name">${product.name || 'Unnamed Product'}</td>
                                <td class="table-cell-price">$${product.price || 0}</td>
                                <td class="table-cell-stock ${this.getStockLevel(product.stock)}">${product.stock || 0}</td>
                                <td class="table-cell-id">${product._id ? product._id.substring(0, 8) : 'N/A'}</td>
                                <td class="table-cell-date">${product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'N/A'}</td>
                                <td class="table-cell-date">${product.updatedAt ? new Date(product.updatedAt).toLocaleDateString() : 'N/A'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    static renderSuppliers(suppliers) {
        console.log('🎨 Rendering suppliers table:', suppliers);
        
        if (!suppliers || !suppliers.length) {
            suppliersList.innerHTML = `
                <div class="data-table-container">
                    <div class="table-empty">
                        <p>No suppliers found</p>
                        <p><small>There are no suppliers in the database</small></p>
                    </div>
                </div>
            `;
            return;
        }

        suppliersList.innerHTML = `
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Supplier Name</th>
                            <th>Contact Information</th>
                            <th>ID</th>
                            <th>Created</th>
                            <th>Updated</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${suppliers.map(supplier => `
                            <tr>
                                <td class="table-cell-name">${supplier.name || 'Unnamed Supplier'}</td>
                                <td class="table-cell-contact">
                                    <div><span class="table-cell-email">📧 ${supplier.contact?.email || 'N/A'}</span></div>
                                    <div><span class="table-cell-phone">📞 ${supplier.contact?.phone || 'N/A'}</span></div>
                                </td>
                                <td class="table-cell-id">${supplier._id ? supplier._id.substring(0, 8) : 'N/A'}</td>
                                <td class="table-cell-date">${supplier.createdAt ? new Date(supplier.createdAt).toLocaleDateString() : 'N/A'}</td>
                                <td class="table-cell-date">${supplier.updatedAt ? new Date(supplier.updatedAt).toLocaleDateString() : 'N/A'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    static renderOrders(orders) {
        console.log('🎨 Rendering orders table:', orders);
        
        if (!orders || !orders.length) {
            ordersList.innerHTML = `
                <div class="data-table-container">
                    <div class="table-empty">
                        <p>No orders found</p>
                        <p><small>There are no orders in the database</small></p>
                    </div>
                </div>
            `;
            return;
        }

        ordersList.innerHTML = `
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Supplier</th>
                            <th>Items</th>
                            <th>Status</th>
                            <th>Total Amount</th>
                            <th>Created</th>
                            <th>Updated</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map(order => `
                            <tr>
                                <td class="table-cell-id">${order._id ? order._id.substring(0, 8) : 'N/A'}</td>
                                <td class="table-cell-name">
                                    ${order.supplierId?.name || 'N/A'}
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
                                <td class="table-cell-price">$${order.totalAmount || 0}</td>
                                <td class="table-cell-date">${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</td>
                                <td class="table-cell-date">${order.updatedAt ? new Date(order.updatedAt).toLocaleDateString() : 'N/A'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
}

// Event Handlers
async function loadProducts() {
    try {
        productsList.innerHTML = '<div class="loading">Loading products...</div>';
        console.log('🚀 Starting products load...');
        
        const products = await InventoryAPI.getProducts();
        console.log('✅ Products loaded successfully:', products);
        
        UIManager.renderProducts(products);
        updateSidebarStats();
    } catch (error) {
        console.error('💥 Products load failed:', error);
        productsList.innerHTML = `
            <div class="error">
                <p>Error loading products</p>
                <p><small>${error.message}</small></p>
            </div>
        `;
    }
}

async function loadSuppliers() {
    try {
        suppliersList.innerHTML = '<div class="loading">Loading suppliers...</div>';
        const suppliers = await InventoryAPI.getSuppliers();
        UIManager.renderSuppliers(suppliers);
        updateSidebarStats();
    } catch (error) {
        console.error('💥 Suppliers load failed:', error);
        suppliersList.innerHTML = `
            <div class="error">
                <p>Error loading suppliers</p>
                <p><small>${error.message}</small></p>
            </div>
        `;
    }
}

async function loadOrders() {
    try {
        ordersList.innerHTML = '<div class="loading">Loading orders...</div>';
        const orders = await InventoryAPI.getOrders();
        UIManager.renderOrders(orders);
        updateSidebarStats();
    } catch (error) {
        console.error('💥 Orders load failed:', error);
        ordersList.innerHTML = `
            <div class="error">
                <p>Error loading orders</p>
                <p><small>${error.message}</small></p>
            </div>
        `;
    }
}

// Form Management Functions
function hideForm(formId) {
    const formPanel = document.getElementById(formId);
    if (formPanel) {
        formPanel.classList.add('hidden');
    }
    resetActionButtons();
}

function hideAllForms() {
    const currentSection = document.querySelector('.section.active');
    if (currentSection) {
        const forms = currentSection.querySelectorAll('.form-panel');
        forms.forEach(form => form.classList.add('hidden'));
    }
}

// Update sidebar statistics
function updateSidebarStats() {
    document.getElementById('totalProductsSidebar').textContent = currentProducts.length;
    document.getElementById('totalSuppliersSidebar').textContent = currentSuppliers.length;
    document.getElementById('totalOrdersSidebar').textContent = currentOrders.length;
}

// Initialize ALL form event listeners
function initializeFormListeners() {
    console.log('🔄 Initializing ALL form event listeners...');
    
    // Product CREATE form handler
    const productForm = document.getElementById('product-form');
    if (productForm) {
        productForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const productData = {
                sku: document.getElementById('product-sku').value.trim(),
                name: document.getElementById('product-name').value.trim(),
                price: parseFloat(document.getElementById('product-price').value),
                stock: parseInt(document.getElementById('product-stock').value)
            };

            console.log('📤 Form submitting product data:', productData);

            const errors = Validator.validateProductForm(productData);
            if (Object.keys(errors).length > 0) {
                UIManager.showNotification('Please fix validation errors', 'error');
                return;
            }

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Creating...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.createProduct(productData);
                console.log('✅ Create product result:', result);
                
                UIManager.showNotification('Product created successfully!');
                productForm.reset();
                hideForm('create-product-form');
                
                // Reload products after creation
                await loadProducts();
                
            } catch (error) {
                console.error('💥 Create product failed:', error);
                UIManager.showNotification('Error creating product: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Create Product';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Product UPDATE form handler
    const updateProductForm = document.querySelector('#update-product-form form');
    if (updateProductForm) {
        updateProductForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const productId = document.getElementById('update-product-select').value;
            const productData = {
                sku: document.getElementById('update-product-sku').value.trim(),
                name: document.getElementById('update-product-name').value.trim(),
                price: parseFloat(document.getElementById('update-product-price').value),
                stock: parseInt(document.getElementById('update-product-stock').value)
            };

            console.log('📤 Form updating product:', productId, productData);

            const errors = Validator.validateProductForm(productData);
            if (Object.keys(errors).length > 0) {
                UIManager.showNotification('Please fix validation errors', 'error');
                return;
            }

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Updating...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.updateProduct(productId, productData);
                console.log('✅ Update product result:', result);
                
                UIManager.showNotification('Product updated successfully!');
                hideForm('update-product-form');
                await loadProducts();
                
            } catch (error) {
                console.error('💥 Update product failed:', error);
                UIManager.showNotification('Error updating product: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Update Product';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Product DELETE form handler
    const deleteProductForm = document.querySelector('#delete-product-form form');
    if (deleteProductForm) {
        deleteProductForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const productId = document.getElementById('delete-product-select').value;
            
            if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
                return;
            }

            console.log('🗑️ Form deleting product:', productId);

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Deleting...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.deleteProduct(productId);
                console.log('✅ Delete product result:', result);
                
                UIManager.showNotification('Product deleted successfully!');
                hideForm('delete-product-form');
                await loadProducts();
                
            } catch (error) {
                console.error('💥 Delete product failed:', error);
                UIManager.showNotification('Error deleting product: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Delete Product';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Supplier CREATE form handler
    const supplierForm = document.getElementById('supplier-form');
    if (supplierForm) {
        supplierForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const supplierData = {
                name: document.getElementById('supplier-name').value.trim(),
                contact: {
                    email: document.getElementById('supplier-email').value.trim(),
                    phone: document.getElementById('supplier-phone').value.trim()
                }
            };

            console.log('📤 Form submitting supplier data:', supplierData);

            const errors = Validator.validateSupplierForm(supplierData);
            if (Object.keys(errors).length > 0) {
                UIManager.showNotification('Please fix validation errors', 'error');
                return;
            }

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Creating...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.createSupplier(supplierData);
                console.log('✅ Create supplier result:', result);
                
                UIManager.showNotification('Supplier created successfully!');
                supplierForm.reset();
                hideForm('create-supplier-form');
                
                // Reload suppliers after creation
                await loadSuppliers();
                
            } catch (error) {
                console.error('💥 Create supplier failed:', error);
                UIManager.showNotification('Error creating supplier: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Create Supplier';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Supplier UPDATE form handler
    const updateSupplierForm = document.querySelector('#update-supplier-form form');
    if (updateSupplierForm) {
        updateSupplierForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const supplierId = document.getElementById('update-supplier-select').value;
            const supplierData = {
                name: document.getElementById('update-supplier-name').value.trim(),
                contact: {
                    email: document.getElementById('update-supplier-email').value.trim(),
                    phone: document.getElementById('update-supplier-phone').value.trim()
                }
            };

            console.log('📤 Form updating supplier:', supplierId, supplierData);

            const errors = Validator.validateSupplierForm(supplierData);
            if (Object.keys(errors).length > 0) {
                UIManager.showNotification('Please fix validation errors', 'error');
                return;
            }

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Updating...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.updateSupplier(supplierId, supplierData);
                console.log('✅ Update supplier result:', result);
                
                UIManager.showNotification('Supplier updated successfully!');
                hideForm('update-supplier-form');
                await loadSuppliers();
                
            } catch (error) {
                console.error('💥 Update supplier failed:', error);
                UIManager.showNotification('Error updating supplier: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Update Supplier';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Supplier DELETE form handler
    const deleteSupplierForm = document.querySelector('#delete-supplier-form form');
    if (deleteSupplierForm) {
        deleteSupplierForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const supplierId = document.getElementById('delete-supplier-select').value;
            
            if (!confirm('Are you sure you want to delete this supplier? This action cannot be undone.')) {
                return;
            }

            console.log('🗑️ Form deleting supplier:', supplierId);

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Deleting...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.deleteSupplier(supplierId);
                console.log('✅ Delete supplier result:', result);
                
                UIManager.showNotification('Supplier deleted successfully!');
                hideForm('delete-supplier-form');
                await loadSuppliers();
                
            } catch (error) {
                console.error('💥 Delete supplier failed:', error);
                UIManager.showNotification('Error deleting supplier: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Delete Supplier';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Order CREATE form handler
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const orderData = {
                supplierId: document.getElementById('order-supplier').value,
                items: [
                    {
                        productId: document.getElementById('order-product').value,
                        quantity: parseInt(document.getElementById('order-quantity').value)
                    }
                ],
                status: document.getElementById('order-status').value || 'pending'
            };

            console.log('📤 Form submitting order data:', orderData);

            const errors = Validator.validateOrderCreationForm(orderData);
            if (Object.keys(errors).length > 0) {
                UIManager.showNotification('Please fix validation errors', 'error');
                return;
            }

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Creating...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.createOrder(orderData);
                console.log('✅ Create order result:', result);
                
                UIManager.showNotification('Order created successfully!');
                orderForm.reset();
                hideForm('create-order-form');
                
                // Reload orders after creation
                await loadOrders();
                
            } catch (error) {
                console.error('💥 Create order failed:', error);
                UIManager.showNotification('Error creating order: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Create Order';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Order UPDATE form handler
    const updateOrderForm = document.querySelector('#update-order-form form');
    if (updateOrderForm) {
        updateOrderForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const orderId = document.getElementById('update-order-select').value;
            const orderData = {
                status: document.getElementById('update-order-status').value
            };

            console.log('📤 Form updating order status:', orderId, orderData);

            if (!orderData.status) {
                UIManager.showNotification('Please select a status', 'error');
                return;
            }

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Updating...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.updateOrder(orderId, orderData);
                console.log('✅ Update order result:', result);
                
                UIManager.showNotification('Order status updated successfully!');
                hideForm('update-order-form');
                await loadOrders();
                
            } catch (error) {
                console.error('💥 Update order failed:', error);
                UIManager.showNotification('Error updating order: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Update Order';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Order DELETE form handler
    const deleteOrderForm = document.querySelector('#delete-order-form form');
    if (deleteOrderForm) {
        deleteOrderForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const orderId = document.getElementById('delete-order-select').value;
            
            if (!confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
                return;
            }

            console.log('🗑️ Form deleting order:', orderId);

            try {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Deleting...';
                submitBtn.disabled = true;

                const result = await InventoryAPI.deleteOrder(orderId);
                console.log('✅ Delete order result:', result);
                
                UIManager.showNotification('Order deleted successfully!');
                hideForm('delete-order-form');
                await loadOrders();
                
            } catch (error) {
                console.error('💥 Delete order failed:', error);
                UIManager.showNotification('Error deleting order: ' + error.message, 'error');
            } finally {
                const submitBtn = e.target.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.textContent = 'Delete Order';
                    submitBtn.disabled = false;
                }
            }
        });
    }
}

// Search functionality
function initializeSearchListeners() {
    document.getElementById('search-products')?.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredProducts = currentProducts.filter(product => 
            product.name?.toLowerCase().includes(searchTerm) ||
            product.sku?.toLowerCase().includes(searchTerm)
        );
        UIManager.renderProducts(filteredProducts);
    });

    document.getElementById('search-suppliers')?.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredSuppliers = currentSuppliers.filter(supplier => 
            supplier.name?.toLowerCase().includes(searchTerm) ||
            supplier.contact?.email?.toLowerCase().includes(searchTerm) ||
            supplier.contact?.phone?.toLowerCase().includes(searchTerm)
        );
        UIManager.renderSuppliers(filteredSuppliers);
    });

    document.getElementById('search-orders')?.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredOrders = currentOrders.filter(order => 
            order._id?.toLowerCase().includes(searchTerm) ||
            order.supplierId?.name?.toLowerCase().includes(searchTerm) ||
            order.status?.toLowerCase().includes(searchTerm) ||
            order.items?.some(item => 
                item.productId?.name?.toLowerCase().includes(searchTerm)
            )
        );
        UIManager.renderOrders(filteredOrders);
    });
}

// Dropdown loading functions
async function loadDropdownData(type, action) {
    try {
        let data;
        if (type === 'product') {
            data = currentProducts;
        } else if (type === 'supplier') {
            data = currentSuppliers;
        } else if (type === 'order') {
            data = currentOrders;
        }

        const selectElement = document.getElementById(`${action}-${type}-select`);
        
        if (selectElement && data && Array.isArray(data)) {
            selectElement.innerHTML = `<option value="">Choose a ${type}</option>`;
            data.forEach(item => {
                const option = document.createElement('option');
                option.value = item._id;
                option.textContent = item.name || item.sku || `Order ${item._id?.substring(0, 8)}` || item._id;
                selectElement.appendChild(option);
            });
            
            // Add event listener to populate form when selection changes
            selectElement.addEventListener('change', (e) => {
                if (e.target.value && action === 'update') {
                    populateUpdateForm(type, e.target.value);
                }
            });
        }
    } catch (error) {
        console.error('Error loading dropdown data:', error);
    }
}

// Populate update form fields
async function populateUpdateForm(type, id) {
    try {
        let data;
        if (type === 'product') {
            data = currentProducts.find(p => p._id === id);
            
            if (data) {
                document.getElementById('update-product-sku').value = data.sku || '';
                document.getElementById('update-product-name').value = data.name || '';
                document.getElementById('update-product-price').value = data.price || '';
                document.getElementById('update-product-stock').value = data.stock || '';
            }
        } else if (type === 'supplier') {
            data = currentSuppliers.find(s => s._id === id);
            
            if (data) {
                document.getElementById('update-supplier-name').value = data.name || '';
                document.getElementById('update-supplier-email').value = data.contact?.email || '';
                document.getElementById('update-supplier-phone').value = data.contact?.phone || '';
            }
        } else if (type === 'order') {
            data = currentOrders.find(o => o._id === id);
            
            if (data) {
                document.getElementById('update-order-status').value = data.status || 'pending';
            }
        }
    } catch (error) {
        console.error('Error populating update form:', error);
    }
}

async function loadOrderCreationDropdowns() {
    try {
        const productSelect = document.getElementById('order-product');
        const supplierSelect = document.getElementById('order-supplier');
        
        if (productSelect && currentProducts) {
            productSelect.innerHTML = '<option value="">Choose a product</option>';
            currentProducts.forEach(product => {
                const option = document.createElement('option');
                option.value = product._id;
                option.textContent = `${product.name} (${product.sku})`;
                productSelect.appendChild(option);
            });
        }
        
        if (supplierSelect && currentSuppliers) {
            supplierSelect.innerHTML = '<option value="">Choose a supplier</option>';
            currentSuppliers.forEach(supplier => {
                const option = document.createElement('option');
                option.value = supplier._id;
                option.textContent = supplier.name;
                supplierSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading order creation dropdowns:', error);
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 Frontend application starting...');
    console.log('🌐 API Base URL:', API_BASE_URL);
    
    // Check API status
    InventoryAPI.checkAPIStatus();
    
    // Initialize all listeners
    initializeFormListeners();
    initializeSearchListeners();
    
    // Load initial data
    loadProducts();
    loadSuppliers();
    loadOrders();
    
    // Set up periodic status checks
    setInterval(InventoryAPI.checkAPIStatus, 30000);
    
    console.log('✅ Frontend application initialized');
});