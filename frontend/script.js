const API_URL = 'http://127.0.0.1:8000/items/';

const itemsGrid = document.getElementById('itemsGrid');
const itemModal = document.getElementById('itemModal');
const newItemBtn = document.getElementById('newItemBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const itemForm = document.getElementById('itemForm');
const modalTitle = document.getElementById('modalTitle');
const loading = document.getElementById('loading');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const logoutBtn = document.getElementById('logoutBtn');

let allItems = [];

// Auth Check
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html';
}

const getHeaders = () => {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

const handleAuthError = (response) => {
    if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
        return true;
    }
    return false;
};

// Logout
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
});

// Utils
const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
};

// Fetch Items
const fetchItems = async () => {
    loading.classList.remove('hidden');
    itemsGrid.innerHTML = '';
    
    try {
        const response = await fetch(API_URL, {
            headers: getHeaders()
        });

        if (handleAuthError(response)) return;

        const data = await response.json();
        allItems = data;
        renderItems(data);
    } catch (error) {
        console.error('Error fetching items:', error);
        alert('Erro ao carregar itens. Verifique se a API está rodando.');
    } finally {
        loading.classList.add('hidden');
    }
};

// Render Items
const renderItems = (items) => {
    itemsGrid.innerHTML = '';
    
    if (items.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    } else {
        emptyState.classList.add('hidden');
    }

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <div class="status-badge ${item.status ? 'status-active' : 'status-inactive'}">
                ${item.status ? 'Ativo' : 'Inativo'}
            </div>
            <div class="card-header">
                <div>
                    <h3 class="item-title">${item.title}</h3>
                </div>
            </div>
            <div class="item-price">${formatCurrency(item.price)}</div>
            <p class="item-desc">${item.description || 'Sem descrição.'}</p>
            
            <div class="card-meta">
                <span><i class="fa-solid fa-boxes-stacked"></i> ${item.stock} un.</span>
                <span><i class="fa-regular fa-calendar"></i> ${formatDate(item.validity)}</span>
            </div>

            <div class="card-actions">
                <button class="btn-icon btn-edit" onclick="openEditModal(${item.id})">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn-icon btn-delete" onclick="deleteItem(${item.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        itemsGrid.appendChild(card);
    });
};

// Search Filter
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allItems.filter(item => 
        item.title.toLowerCase().includes(term) || 
        (item.description && item.description.toLowerCase().includes(term))
    );
    renderItems(filtered);
});

// Modal Logic
// Mask for Price Input
const priceInput = document.getElementById('price');
priceInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    value = (Number(value) / 100).toFixed(2) + '';
    e.target.value = value;
});

// Enforce Integer for Stock Input
const stockInput = document.getElementById('stock');
stockInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^0-9]/g, '');
});

newItemBtn.addEventListener('click', () => {
    itemForm.reset();
    document.getElementById('itemId').value = '';
    modalTitle.textContent = 'Novo Item';
    itemModal.classList.add('active');
});

closeModalBtn.addEventListener('click', () => {
    itemModal.classList.remove('active');
});

itemModal.addEventListener('click', (e) => {
    if (e.target === itemModal) {
        itemModal.classList.remove('active');
    }
});

// Handle Form Submit (Create/Update)
itemForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('itemId').value;
    const itemData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        price: parseFloat(document.getElementById('price').value),
        stock: parseInt(document.getElementById('stock').value),
        validity: document.getElementById('validity').value,
        status: document.getElementById('status').checked
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `${API_URL}${id}` : API_URL;

        const response = await fetch(url, {
            method: method,
            headers: getHeaders(), // Auth Header
            body: JSON.stringify(itemData)
        });

        if (handleAuthError(response)) return;

        if (response.ok) {
            itemModal.classList.remove('active');
            fetchItems();
        } else {
            alert('Erro ao salvar item');
        }
    } catch (error) {
        console.error('Error saving item:', error);
    }
});

// Edit Item (Global)
window.openEditModal = (id) => {
    const item = allItems.find(i => i.id === id);
    if (!item) return;

    document.getElementById('itemId').value = item.id;
    document.getElementById('title').value = item.title;
    document.getElementById('description').value = item.description;
    document.getElementById('price').value = item.price;
    document.getElementById('stock').value = item.stock;
    document.getElementById('validity').value = item.validity;
    document.getElementById('status').checked = item.status;

    modalTitle.textContent = 'Editar Item';
    itemModal.classList.add('active');
};

// Delete Item (Global)
window.deleteItem = async (id) => {
    if (confirm('Tem certeza que deseja excluir este item?')) {
        try {
            const response = await fetch(`${API_URL}${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });

            if (handleAuthError(response)) return;

            if (response.ok) {
                fetchItems();
            } else {
                alert('Erro ao excluir item');
            }
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    }
};

// Initial Load
fetchItems();
