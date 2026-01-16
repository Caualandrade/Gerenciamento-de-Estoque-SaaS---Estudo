# InventoryPro - SaaS Inventory Management System

InventoryPro is a modern, multi-tenant inventory management system built with Python (FastAPI) and Vanilla JavaScript. It is designed as a SaaS (Software as a Service) platform where multiple companies can register, manage their own isolated stock, and control user access within their organization.

## 🚀 Features

### Core Functionality

- **Restful API**: Built with high-performance FastAPI framewok.
- **CRUD Operations**: Complete management of inventory items (Create, Read, Update, Delete).
- **Multi-Tenancy**: Complete data isolation. One company cannot see another company's data.

### Authentication & Security

- **JWT Authentication**: Secure login system with token-based authentication.
- **Role-Based Access Control (RBAC)**:
  - **ADMIN**: Can manage items and create/manage other users.
  - **USER**: Can only view and manage stock items.
- **Password Hashing**: Secure password storage using Bcrypt.

### SaaS Workflow

- **Company Registration**: Public registration page for new companies.
- **Approval System**: Workflow for support staff to approve new tenant registrations (simulated).
- **User Management**: Admins can invite/create accounts for their employees.

### Frontend

- **Modern UI**: "Premium Dark Mode" design with glassmorphism effects.
- **Responsive**: Works on desktop and mobile.
- **Interactive**: Real-time search, masks for currency inputs, and modal forms.

## 🛠️ Technology Stack

- **Backend**: Python 3.x, FastAPI, SQLAlchemy, Pydantic, Python-Jose (JWT), Passlib.
- **Database**: SQLite (can be easily switched to PostgreSQL/MySQL).
- **Frontend**: HTML5, CCS3 (Custom properties, Flexbox/Grid), Vanilla JavaScript (ES6+).

## 📂 Project Structure

```
crud/
├── app/
│   ├── api/            # API Routes and dependencies
│   ├── core/           # Configs, DB connection, Security
│   ├── crud/           # Database Query logic
│   ├── models/         # SQLAlchemy Database Models
│   └── schemas/        # Pydantic Data Schemas
├── frontend/           # Static Frontend Files
│   ├── index.html      # Dashboard
│   ├── login.html      # Login Page
│   ├── register.html   # Registration Page
│   └── users.html      # User Management Page
├── main.py             # Application Entry Point
└── requirements.txt    # Python Dependencies
```

## ⚙️ Installation & Setup

1.  **Clone the repository** (or navigate to the project folder):

    ```bash
    cd c:\Users\user\Documents\Projetos_Softwell\caua\crud
    ```

2.  **Create a Virtual Environment**:

    ```bash
    python -m venv venv
    .\venv\Scripts\activate
    ```

3.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

## 🏃 Running the Application

1.  **Start the Backend Server**:

    ```bash
    uvicorn main:app --reload
    ```

    The API will run at `http://127.0.0.1:8000`.

2.  **Access the Frontend**:
    Open the `frontend/index.html` file in your browser, or if you want to test the full flow, start at `frontend/login.html`.

    _Note: Ensure the API is running before accessing the frontend._

## 📖 Usage Guide

### 1. Initial Setup (Admin)

The system creates a default super-admin on first run:

- **Email**: `admin@example.com`
- **Password**: `password123`
- **Tenant**: Default Workspace

### 2. Registering a New Company (SaaS Flow)

1.  Go to `frontend/register.html`.
2.  Fill in the company details.
3.  **Approval**: Check the terminal console for the "Email to Support" log containing the Tenant ID.
4.  Call the approval endpoint (or use Swagger at `/docs`) to set status to `ACTIVE`.
5.  Login with the new company admin credentials.

### 3. Dashboard

- View all items in your stock.
- Use the "Novo Item" button to add products.
- Use the search bar to filter items instantly.

### 4. User Management

- Click on "Gerenciar Usuários" in the header.
- Create new users with `USER` or `ADMIN` roles.
- These users can log in and will be linked specifically to your company.

## 📄 License

This project is for educational purposes as part of a coding assistance demonstration.
