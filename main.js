// Customer Management System - Main JavaScript File
class CustomerManager {
    constructor() {
        this.customers = JSON.parse(localStorage.getItem('customers')) || [];
        this.currentEditId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderCustomers();
        this.updateStatistics();
        this.setCurrentDate();
    }

    setupEventListeners() {
        // Add Customer Button
        document.getElementById('addCustomerBtn').addEventListener('click', () => {
            this.openModal();
        });

        // Search Functionality
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.searchCustomers();
        });

        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchCustomers();
            }
        });

        // Customer Form
        document.getElementById('customerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCustomer();
        });

        // Modal Close
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });

        // Confirm Delete
        document.getElementById('confirmDeleteBtn').addEventListener('click', () => {
            this.deleteCustomerConfirmed();
        });
    }

    // CRUD Operations
    createCustomer(customerData) {
        const customer = {
            id: Date.now().toString(),
            ...customerData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.customers.push(customer);
        this.saveToLocalStorage();
        this.renderCustomers();
        this.updateStatistics();
        this.showMessage('تم إضافة العميل بنجاح!', 'success');
    }

    readCustomers() {
        return this.customers;
    }

    readCustomerById(id) {
        return this.customers.find(customer => customer.id === id);
    }

    updateCustomer(id, updatedData) {
        const index = this.customers.findIndex(customer => customer.id === id);
        if (index !== -1) {
            this.customers[index] = {
                ...this.customers[index],
                ...updatedData,
                updatedAt: new Date().toISOString()
            };
            this.saveToLocalStorage();
            this.renderCustomers();
            this.updateStatistics();
            this.showMessage('تم تحديث بيانات العميل بنجاح!', 'success');
            return true;
        }
        return false;
    }

    deleteCustomer(id) {
        this.currentEditId = id;
        this.openConfirmModal();
    }

    deleteCustomerConfirmed() {
        const index = this.customers.findIndex(customer => customer.id === this.currentEditId);
        if (index !== -1) {
            this.customers.splice(index, 1);
            this.saveToLocalStorage();
            this.renderCustomers();
            this.updateStatistics();
            this.showMessage('تم حذف العميل بنجاح!', 'success');
        }
        this.closeConfirmModal();
    }

    searchCustomers() {
        const searchTerm = document.getElementById('searchInput').value.trim().toLowerCase();
        if (!searchTerm) {
            this.renderCustomers();
            return;
        }

        const filteredCustomers = this.customers.filter(customer => 
            customer.name.toLowerCase().includes(searchTerm) ||
            customer.phone.includes(searchTerm) ||
            customer.email.toLowerCase().includes(searchTerm)
        );

        this.renderCustomers(filteredCustomers);
    }

    // UI Operations
    openModal(customer = null) {
        const modal = document.getElementById('customerModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('customerForm');

        if (customer) {
            // Edit Mode
            modalTitle.textContent = 'تعديل بيانات العميل';
            this.currentEditId = customer.id;
            this.populateForm(customer);
        } else {
            // Add Mode
            modalTitle.textContent = 'إضافة عميل جديد';
            this.currentEditId = null;
            form.reset();
            this.setCurrentDate();
        }

        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.getElementById('customerModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        this.currentEditId = null;
    }

    openConfirmModal() {
        const modal = document.getElementById('confirmModal');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    closeConfirmModal() {
        const modal = document.getElementById('confirmModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        this.currentEditId = null;
    }

    populateForm(customer) {
        document.getElementById('customerName').value = customer.name || '';
        document.getElementById('customerPhone').value = customer.phone || '';
        document.getElementById('customerEmail').value = customer.email || '';
        document.getElementById('customerAddress').value = customer.address || '';
        document.getElementById('orderDetails').value = customer.orderDetails || '';
        document.getElementById('orderDuration').value = customer.orderDuration || '';
        document.getElementById('orderDate').value = customer.orderDate || '';
        document.getElementById('customerNotes').value = customer.notes || '';
    }

    saveCustomer() {
        const formData = {
            name: document.getElementById('customerName').value.trim(),
            phone: document.getElementById('customerPhone').value.trim(),
            email: document.getElementById('customerEmail').value.trim(),
            address: document.getElementById('customerAddress').value.trim(),
            orderDetails: document.getElementById('orderDetails').value.trim(),
            orderDuration: parseFloat(document.getElementById('orderDuration').value) || 0,
            orderDate: document.getElementById('orderDate').value,
            notes: document.getElementById('customerNotes').value.trim()
        };

        // Validation
        if (!formData.name || !formData.phone) {
            this.showMessage('يرجى ملء الحقول المطلوبة (الاسم ورقم التليفون)', 'error');
            return;
        }

        if (this.currentEditId) {
            // Update existing customer
            this.updateCustomer(this.currentEditId, formData);
        } else {
            // Create new customer
            this.createCustomer(formData);
        }

        this.closeModal();
    }

    renderCustomers(customersToRender = null) {
        const tbody = document.getElementById('customersTableBody');
        const customers = customersToRender || this.customers;

        if (customers.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="empty-state">
                            <i class="fas fa-users"></i>
                            <h3>لا يوجد عملاء</h3>
                            <p>ابدأ بإضافة عميل جديد</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = customers.map(customer => `
            <tr>
                <td>
                    <strong>${this.escapeHtml(customer.name)}</strong>
                    ${customer.notes ? `<br><small class="text-muted">${this.escapeHtml(customer.notes)}</small>` : ''}
                </td>
                <td dir="ltr">${this.escapeHtml(customer.phone)}</td>
                <td dir="ltr">${customer.email ? this.escapeHtml(customer.email) : '-'}</td>
                <td>${customer.orderDetails ? this.escapeHtml(customer.orderDetails) : '-'}</td>
                <td>${customer.orderDuration ? `${customer.orderDuration} ساعة` : '-'}</td>
                <td>${customer.orderDate ? this.formatDate(customer.orderDate) : '-'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="edit-btn" onclick="customerManager.editCustomer('${customer.id}')" title="تعديل">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-btn" onclick="customerManager.deleteCustomer('${customer.id}')" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    editCustomer(id) {
        const customer = this.readCustomerById(id);
        if (customer) {
            this.openModal(customer);
        }
    }

    updateStatistics() {
        const totalCustomers = this.customers.length;
        const totalHours = this.customers.reduce((sum, customer) => sum + (customer.orderDuration || 0), 0);
        const todayOrders = this.customers.filter(customer => {
            if (!customer.orderDate) return false;
            const orderDate = new Date(customer.orderDate);
            const today = new Date();
            return orderDate.toDateString() === today.toDateString();
        }).length;

        document.getElementById('totalCustomers').textContent = totalCustomers;
        document.getElementById('totalHours').textContent = totalHours.toFixed(1);
        document.getElementById('todayOrders').textContent = todayOrders;
    }

    // Utility Functions
    saveToLocalStorage() {
        localStorage.setItem('customers', JSON.stringify(this.customers));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    setCurrentDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('orderDate').value = today;
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        // Insert message after header
        const header = document.querySelector('.header');
        header.parentNode.insertBefore(messageDiv, header.nextSibling);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    // Export/Import functionality
    exportData() {
        const dataStr = JSON.stringify(this.customers, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `customers_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }

    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedCustomers = JSON.parse(e.target.result);
                if (Array.isArray(importedCustomers)) {
                    this.customers = importedCustomers;
                    this.saveToLocalStorage();
                    this.renderCustomers();
                    this.updateStatistics();
                    this.showMessage('تم استيراد البيانات بنجاح!', 'success');
                } else {
                    this.showMessage('ملف غير صالح', 'error');
                }
            } catch (error) {
                this.showMessage('خطأ في قراءة الملف', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Global functions for HTML onclick events
function closeModal() {
    customerManager.closeModal();
}

function closeConfirmModal() {
    customerManager.closeConfirmModal();
}

// Initialize the application
let customerManager;

document.addEventListener('DOMContentLoaded', () => {
    customerManager = new CustomerManager();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + N to add new customer
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            customerManager.openModal();
        }
        
        // Ctrl/Cmd + F to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            document.getElementById('searchInput').focus();
        }
        
        // Escape to close modals
        if (e.key === 'Escape') {
            customerManager.closeModal();
            customerManager.closeConfirmModal();
        }
    });

    // Add sample data button (for testing)
    const sampleDataBtn = document.createElement('button');
    sampleDataBtn.innerHTML = '<i class="fas fa-database"></i> إضافة بيانات تجريبية';
    sampleDataBtn.className = 'add-btn';
    sampleDataBtn.style.marginLeft = '10px';
    sampleDataBtn.onclick = () => addSampleData();
    
    document.querySelector('.search-container').appendChild(sampleDataBtn);
});

// Function to add sample data for testing
function addSampleData() {
    const sampleCustomers = [
        {
            id: '1',
            name: 'أحمد محمد',
            phone: '01012345678',
            email: 'ahmed@example.com',
            address: 'القاهرة - مصر الجديدة',
            orderDetails: 'طلب كوفي شوب مع كيك',
            orderDuration: 2.5,
            orderDate: '2024-01-15',
            notes: 'عميل VIP',
            createdAt: '2024-01-15T10:00:00.000Z',
            updatedAt: '2024-01-15T10:00:00.000Z'
        },
        {
            id: '2',
            name: 'فاطمة علي',
            phone: '01234567890',
            email: 'fatima@example.com',
            address: 'الإسكندرية - سموحة',
            orderDetails: 'طلب عصير طبيعي',
            orderDuration: 1.0,
            orderDate: '2024-01-16',
            notes: 'تفضل العصائر الطازجة',
            createdAt: '2024-01-16T14:30:00.000Z',
            updatedAt: '2024-01-16T14:30:00.000Z'
        },
        {
            id: '3',
            name: 'محمد أحمد',
            phone: '01123456789',
            email: 'mohamed@example.com',
            address: 'الجيزة - الدقي',
            orderDetails: 'طلب شاي تركي مع حلويات',
            orderDuration: 3.0,
            orderDate: '2024-01-17',
            notes: 'عميل منتظم',
            createdAt: '2024-01-17T16:45:00.000Z',
            updatedAt: '2024-01-17T16:45:00.000Z'
        }
    ];

    customerManager.customers = [...customerManager.customers, ...sampleCustomers];
    customerManager.saveToLocalStorage();
    customerManager.renderCustomers();
    customerManager.updateStatistics();
    customerManager.showMessage('تم إضافة البيانات التجريبية بنجاح!', 'success');
}
