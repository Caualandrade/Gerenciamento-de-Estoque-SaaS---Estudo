const API_URL = 'http://127.0.0.1:8000';

const usersGrid = document.getElementById('usersGrid');
const userModal = document.getElementById('userModal');
const newUserBtn = document.getElementById('newUserBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const userForm = document.getElementById('userForm');
const loading = document.getElementById('loading');
const emptyState = document.getElementById('emptyState');
const logoutBtn = document.getElementById('logoutBtn');
const userInfo = document.getElementById('userInfo');

// Auth Check
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = 'login.html';
}

// Decode token to get email (simple decode, not verify)
try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    userInfo.textContent = payload.sub;
} catch (e) {
    console.error("Invalid token");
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


// Fetch Users
const fetchUsers = async () => {
    loading.classList.remove('hidden');
    usersGrid.innerHTML = '';
    
    try {
        const response = await fetch(`${API_URL}/users`, {
            headers: getHeaders()
        });

        if (handleAuthError(response)) return;

        if (response.status === 403) {
            alert("Apenas administradores podem ver/criar usuários.");
            window.location.href = 'index.html';
            return;
        }

        const data = await response.json();
        renderUsers(data);
    } catch (error) {
        console.error('Error fetching users:', error);
        alert('Erro ao carregar usuários.');
    } finally {
        loading.classList.add('hidden');
    }
};

// Render Users
const renderUsers = (users) => {
    usersGrid.innerHTML = '';
    
    // Sort to show Me first? Or just list.
    if (users.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    } else {
        emptyState.classList.add('hidden');
    }

    users.forEach(user => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <div class="status-badge ${user.role === 'ADMIN' ? 'status-active' : 'status-inactive'}" style="background: ${user.role === 'ADMIN' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(148, 163, 184, 0.2)'}; color: ${user.role === 'ADMIN' ? '#60a5fa' : '#cbd5e1'}">
                ${user.role}
            </div>
            <div class="card-header">
                <div>
                    <h3 class="item-title" style="font-size: 1rem; word-break: break-all;">${user.email}</h3>
                </div>
            </div>
            
            <div class="card-meta" style="margin-top: 1rem;">
                <span>ID: ${user.id}</span>
            </div>
        `;
        usersGrid.appendChild(card);
    });
};

// Modal Logic
newUserBtn.addEventListener('click', () => {
    userForm.reset();
    userModal.classList.add('active');
});

closeModalBtn.addEventListener('click', () => {
    userModal.classList.remove('active');
});

userModal.addEventListener('click', (e) => {
    if (e.target === userModal) {
        userModal.classList.remove('active');
    }
});

// Create User
userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userData = {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        role: document.getElementById('role').value
    };

    try {
        const response = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(userData)
        });

        if (handleAuthError(response)) return;

        if (response.ok) {
            userModal.classList.remove('active');
            fetchUsers();
            alert("Usuário criado com sucesso!");
        } else {
            const err = await response.json();
            alert(err.detail || 'Erro ao criar usuário');
        }
    } catch (error) {
        console.error('Error saving user:', error);
    }
});

// Initial Load
fetchUsers();
