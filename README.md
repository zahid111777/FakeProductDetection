# VERITY - Fake Product Detection System

A web application that uses **QR codes** and **blockchain technology** to verify the authenticity of products and prevent counterfeit goods from reaching consumers.

## 🎯 Overview

VERITY is a comprehensive product authentication platform featuring multiple user roles, real-time QR code verification, and blockchain-based product history tracking.

### Three User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Manages manufacturer accounts (create, enable/disable, delete), views system dashboard with statistics |
| **Manufacturer** | Adds products, generates QR codes, manages inventory, views scan history via blockchain |
| **Customer** | Scans product QR codes to verify authenticity instantly |

---

## 🚀 Key Features

- ✅ **Secure Authentication** - JWT-based authentication with bcrypt password hashing
- ✅ **QR Code Generation** - Server-side QR code generation for products
- ✅ **Blockchain Tracking** - Custom SHA-256 linked-block chain for product history
- ✅ **Role-Based Access Control** - Different dashboards and permissions for each user type
- ✅ **Real-time Verification** - Instant product authenticity checks
- ✅ **Product Management** - Full CRUD operations for manufacturers
- ✅ **Audit Trail** - Complete blockchain record of all product scans and movements

---

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **ORM**: SQLAlchemy
- **Database**: SQLite
- **Authentication**: JWT + bcrypt
- **QR Code**: qrcode library with PIL
- **Server**: Uvicorn

### Frontend
- **HTML5 / CSS3 / Vanilla JavaScript**
- **Responsive Design** with dark navy theme
- **QR Scanner Integration** for mobile scanning

### Alternative Backend (Node.js)
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT + bcrypt
- **Dependencies**: CORS, dotenv

---

## 📁 Project Structure

```
FakeProductDetection/
├── README.md                          # This file
├── DOCUMENTATION.md                   # Detailed documentation
├── .gitignore
│
├── backend/                           # Python FastAPI Backend
│   ├── requirements.txt               # Python dependencies
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app entry point
│   │   ├── config.py                  # Configuration settings
│   │   ├── database.py                # Database setup
│   │   ├── blockchain.py              # Blockchain implementation
│   │   ├── models/                    # SQLAlchemy models
│   │   │   ├── user.py
│   │   │   └── product.py
│   │   ├── routers/                   # API endpoints
│   │   │   ├── auth.py               # Authentication routes
│   │   │   ├── admin.py              # Admin routes
│   │   │   ├── manufacturer.py       # Manufacturer routes
│   │   │   └── customer.py           # Customer routes
│   │   ├── schemas/                   # Pydantic schemas
│   │   └── utils/
│   │       ├── qr.py                 # QR code generation
│   │       └── security.py           # Security utilities
│   └── qr_codes/                      # Generated QR code storage
│
├── AdminInterface/                    # Admin Dashboard Frontend
│   ├── LoginPage.html / .css / .js
│   └── DashboardPage.html / .css / .js
│
├── ManufacturerInterface/             # Manufacturer Dashboard Frontend
│   ├── LoginManu.html / .css / .js
│   └── DashboardManu.html / .css / .js
│
├── CustomerInterface/                 # Customer Scanning Frontend
│   ├── LandingPage1.html / .css
│   ├── QrScannerPage2.html / .css
│   └── qr-scan.js
│
├── CommonInterface/                   # Shared Role Selector
│   └── Common_interface.html / .css / .js
│
└── FakeProSysBackend/                 # Node.js Alternative Backend
    ├── package.json
    ├── server.js
    └── config/
        └── db.js                      # MySQL connection
```

---

## ⚙️ Prerequisites

Before setting up the project, ensure you have:

| Software | Version | Purpose |
|----------|---------|---------|
| **Python** | 3.11+ | Backend runtime |
| **pip** | Latest | Python package manager |
| **Node.js** (optional) | 18+ | For alternative backend |
| **npm** (optional) | Latest | For Node.js dependencies |
| **Web Browser** | Latest Chrome/Edge/Firefox | Frontend |

### Verify Installations

```bash
python --version      # Should print Python 3.11+
pip --version         # Should print pip 23+
node --version        # (Optional) Should print 18+
npm --version         # (Optional) Should print 8+
```

---

## 📦 Installation

### 1. Clone the Repository

```bash
cd c:\Users\user\Desktop\FakeProductDetection
```

### 2. Set Up Python Backend

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt
```

### 3. Set Up Node.js Backend (Optional)

```bash
# Navigate to Node backend directory
cd FakeProSysBackend

# Install Node dependencies
npm install
```

---

## 🚀 Running the Project

### Start Python Backend

```bash
cd backend

# Run the FastAPI server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

The API will be available at: **http://localhost:8001**
- Swagger UI: **http://localhost:8001/docs**
- ReDoc: **http://localhost:8001/redoc**

### Start Node.js Backend (Optional)

```bash
cd FakeProSysBackend

# Run the server
node server.js
```

### Access Frontend

1. Open `CommonInterface/Common_interface.html` in your browser to select your role
2. Or navigate directly to:
   - **Admin**: `AdminInterface/LoginPage.html`
   - **Manufacturer**: `ManufacturerInterface/LoginManu.html`
   - **Customer**: `CustomerInterface/LandingPage1.html`

---

## 🔑 Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Manufacturer | manu | manu123 |

> ⚠️ **Important**: Change these credentials in production!

---

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh JWT token

### Admin Operations
- `GET /api/admin/manufacturers` - List all manufacturers
- `POST /api/admin/manufacturers` - Create manufacturer
- `PUT /api/admin/manufacturers/{id}` - Update manufacturer
- `DELETE /api/admin/manufacturers/{id}` - Delete manufacturer

### Manufacturer Operations
- `POST /api/manufacturer/products` - Add product
- `GET /api/manufacturer/products` - List products
- `DELETE /api/manufacturer/products/{id}` - Remove product
- `GET /api/manufacturer/blockchain` - View blockchain history

### Customer Operations
- `GET /api/customer/verify/{product_id}` - Verify product authenticity
- `GET /api/customer/history/{product_id}` - View product scan history

### QR Code
- `GET /api/qr/{product_id}` - Get QR code image

---

## 🔐 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt with salting
- **Role-Based Access Control** - Different permissions per role
- **Blockchain Integrity** - SHA-256 linked blocks for tamper detection
- **CORS Protection** - Cross-origin request handling

---

## 📊 Database Schema

### Users Table
```
id, username, email, hashed_password, role, created_at, updated_at
```

### Products Table
```
id, name, manufacturer_id, qr_code_path, created_at, scan_count
```

### Blockchain Blocks Table
```
id, block_hash, previous_hash, data, timestamp
```

---

## 🛠️ Development

### Adding New Features

1. Create a new router in `backend/app/routers/`
2. Define data models in `backend/app/models/`
3. Create Pydantic schemas in `backend/app/schemas/`
4. Update frontend to call new endpoints

### Testing API
Use the Swagger UI at `http://localhost:8001/docs` to test endpoints interactively.

---

## 📖 Documentation

See [DOCUMENTATION.md](DOCUMENTATION.md) for:
- Detailed system architecture
- Complete blockchain implementation guide
- API reference with examples
- Frontend structure details
- Troubleshooting guide

---

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit pull request

---

## 📝 License

This project is licensed under the ISC License.

---

## 📞 Support

For issues, questions, or suggestions, please refer to the DOCUMENTATION.md file or create an issue in the repository.

---

## 🎓 How It Works

### Product Verification Flow

```
1. Manufacturer generates QR code → Embedded in/on product
2. Customer scans QR code → Smartphone camera
3. QR Scanner fetches product details from server
4. Blockchain validates product history
5. Result displayed: ✅ GENUINE or ❌ COUNTERFEIT
```

### Blockchain Security

Each scan creates a new block containing:
- Product ID
- Scan timestamp
- Location data (if available)
- Previous block hash (for integrity)

This creates an immutable audit trail of every product interaction.

---

**Version**: 1.0.0  
**Last Updated**: May 2026  
**Status**: Active Development
