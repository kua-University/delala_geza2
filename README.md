Delelaገዛ - Home Rental & Property Platform

A full-stack home rental and property management platform built for the Ethiopian market. Users can browse, rent, buy, and list properties with real-time features, offline support, and role-based dashboards.

📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

🌟 Overview

**Delala 7H** is a comprehensive property platform that connects:
- 🏠 **Renters** looking for homes
- 🏪 **Sellers** listing properties
- 💰 **Buyers** searching to purchase
- 👑 **Admins** managing the platform

Built with performance in mind for Ethiopian network conditions (3G/4G), the platform features offline support, fuzzy search, geo-spatial queries, and real-time notifications.



 ✨ Features

👤 User Management
- ✅ JWT Authentication with refresh tokens
- ✅ Role-based access control (Renter, Seller, Buyer, Admin)
- ✅ Email verification (optional for development)
- ✅ Secure password hashing (bcrypt)

🏠 Property Management
- ✅ Create, read, update, delete properties
- ✅ Image upload with WebP optimization
- ✅ Geo-spatial location support (PostGIS)
- ✅ Property status tracking (active, pending, rented, sold)
- ✅ Amenities and specifications

🔍 Search & Discovery
- ✅ **Fuzzy Search** - Handles typos (e.g., "Mekele" vs "Mekelle")
- ✅ **Geo-spatial Search** - Find properties within 5-50km radius
- ✅ Advanced filters (price, bedrooms, property type)
- ✅ Autocomplete suggestions
- ✅ Map view integration

📅 Booking System
- ✅ Request to book properties
- ✅ View booking history
- ✅ Booking status tracking
- ✅ Email notifications (configurable)

💳 Payments
- ✅ Multiple payment gateways (Telebirr, Chapa, Card)
- ✅ Idempotent payment processing
- ✅ Transaction history

📱 Offline Mode
- ✅ Service Worker for offline support
- ✅ Cache property listings for offline viewing
- ✅ Queue actions when offline
- ✅ Auto-sync when back online

🔔 Real-time Features
- ✅ WebSocket notifications
- ✅ Live viewer count on properties
- ✅ Instant chat alerts

📊 Admin Features
- ✅ User management dashboard
- ✅ Audit logs (non-deletable for compliance)
- ✅ Platform analytics
- ✅ System health monitoring

🎨 Modern UI
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Role-specific dashboards with unique themes
- ✅ Dark/Light mode support
- ✅ Loading states and error boundaries

---

## 🛠 Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2.0 | UI Framework |
| React Router DOM | 6.20.0 | Routing |
| Redux Toolkit | 1.9.7 | State Management |
| Axios | 1.6.2 | HTTP Client |
| Socket.IO Client | 4.5.4 | WebSockets |
| LocalForage | 1.10.0 | Offline Storage |
| React Hook Form | 7.48.2 | Form Handling |
| Yup | 1.3.3 | Validation |
| React Toastify | 9.1.3 | Notifications |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18.x | Runtime |
| Express.js | 4.18.2 | Web Framework |
| PostgreSQL | 15 | Primary Database |
| PostGIS | 3.4 | Geo-spatial Queries |
| Redis | 7.x | Caching & Sessions |
| Elasticsearch | 8.9 | Search Engine |
| RabbitMQ | 3.12 | Message Queue |
| JWT | 9.0.1 | Authentication |
| Bcrypt | 5.1.1 | Password Hashing |
| Multer | 1.4.5 | File Uploads |
| Sharp | 0.32.5 | Image Optimization |

### DevOps
| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Kubernetes | Orchestration |
| Terraform | Infrastructure as Code |
| GitHub Actions | CI/CD |
| Prometheus | Metrics |
| Grafana | Visualization |
| ELK Stack | Logging |
| Nginx | Reverse Proxy |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Browser                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  React SPA  │  │ Service     │  │ IndexedDB (Offline) │ │
│  │  (Port 3000)│  │ Worker      │  │                     │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      CDN / API Gateway                       │
│                    (Cloudflare / Nginx)                      │
│              Rate Limiting · SSL · Caching                   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend (Port 5000)                     │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────┐ │
│  │   Auth     │ │  Property  │ │  Booking   │ │ Payment  │ │
│  │  Service   │ │  Service   │ │  Service   │ │ Service  │ │
│  └────────────┘ └────────────┘ └────────────┘ └──────────┘ │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────┐ │
│  │  Search    │ │Notification│ │   Audit    │ │   User   │ │
│  │  Service   │ │  Service   │ │  Service   │ │ Service  │ │
│  └────────────┘ └────────────┘ └────────────┘ └──────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ PostgreSQL  │     │ Elasticsearch│    │    Redis    │
│  + PostGIS  │     │  (Search)   │     │   (Cache)   │
└─────────────┘     └─────────────┘     └─────────────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              ▼
                    ┌─────────────┐
                    │  RabbitMQ   │
                    │ (Message Queue)│
                    └─────────────┘
```

### Design Patterns Used
- **CQRS** - Separate read/write paths for search
- **Saga Pattern** - Distributed transactions for bookings
- **Strategy Pattern** - Multiple payment gateways
- **Repository Pattern** - Data access abstraction
- **Circuit Breaker** - Fault tolerance
- **Idempotent Consumer** - Duplicate request handling

---

## 💻 Installation

### Prerequisites

| Requirement | Version | Download |
|-------------|---------|----------|
| Node.js | 18.x or higher | [nodejs.org](https://nodejs.org/) |
| PostgreSQL | 15.x | [postgresql.org](https://www.postgresql.org/) |
| Redis | 7.x | [redis.io](https://redis.io/) |
| Git | Latest | [git-scm.com](https://git-scm.com/) |
| Docker (Optional) | Latest | [docker.com](https://www.docker.com/) |

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/home-rental-platform.git
cd home-rental-platform
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 4: Set Up PostgreSQL Database

```bash
# Start PostgreSQL service
# Windows:
net start postgresql-x64-15

# Mac/Linux:
sudo service postgresql start

# Create database
psql -U postgres
CREATE DATABASE rental_platform;
\q
```

### Step 5: Run Database Migrations

```bash
cd ../backend
npm run migrate
npm run seed
```

### Step 6: Configure Environment Variables

Create `.env` files (see [Configuration](#configuration) section)

---

## ⚙️ Configuration

### Backend `.env` (Create in `backend/` folder)

```env
# Server
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rental_platform
DB_USER=postgres
DB_PASSWORD=your_password_here

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_refresh_secret_key

# Redis
REDIS_URL=redis://localhost:6379

# Elasticsearch
ELASTICSEARCH_URL=http://localhost:9200

# RabbitMQ
RABBITMQ_URL=amqp://localhost:5672

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# Payment Gateways (Optional)
TELEBIRR_API_KEY=your_key
TELEBIRR_API_SECRET=your_secret
CHAPA_API_KEY=your_key
```

### Frontend `.env` (Create in `frontend/` folder)

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_WS_URL=ws://localhost:5000
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

---

## 🚀 Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

**Expected output:**
```
Server running on port 5000
✅ Database connected
```

### Start Frontend Server (New Terminal)

```bash
cd frontend
npm start
```

**Expected output:**
```
Compiled successfully!
You can now view frontend in the browser.
  Local:            http://localhost:3000
```

### Access the Application

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| Health Check | http://localhost:5000/health |

---

## 📡 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| POST | `/api/auth/refresh-token` | Refresh JWT token |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |

### Property Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/properties` | Get all properties | Public |
| GET | `/api/properties/:id` | Get single property | Public |
| GET | `/api/properties/nearby` | Geo-spatial search | Public |
| GET | `/api/properties/my-properties` | Get user's properties | Seller |
| POST | `/api/properties` | Create property | Seller |
| PUT | `/api/properties/:id` | Update property | Seller |
| DELETE | `/api/properties/:id` | Delete property | Seller |
| POST | `/api/properties/:id/save` | Save property | User |
| DELETE | `/api/properties/:id/save` | Unsave property | User |

### Search Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/search` | Fuzzy + geo-spatial search |
| GET | `/api/search/autocomplete` | Autocomplete suggestions |

### Booking Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/bookings` | Create booking | Renter |
| GET | `/api/bookings/my-bookings` | Get user bookings | User |
| PUT | `/api/bookings/:id/cancel` | Cancel booking | Renter |

### Payment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments` | Process payment |
| GET | `/api/payments/booking/:bookingId` | Get payment by booking |
| POST | `/api/payments/webhook/telebirr` | Telebirr webhook |
| POST | `/api/payments/webhook/chapa` | Chapa webhook |

### Admin Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/users` | Get all users | Admin |
| GET | `/api/admin/audit-logs` | Get audit logs | Admin |

---

## 👥 User Roles

### 🏠 Renter
- **Dashboard**: View bookings, saved properties
- **Features**: Search properties, book rentals, leave reviews
- **Redirect after login**: `/dashboard`

### 🏪 Seller
- **Dashboard**: Manage properties, view earnings
- **Features**: List properties, upload images, manage bookings
- **Redirect after login**: `/listing`

### 💰 Buyer
- **Dashboard**: Browse properties for sale
- **Features**: Search properties, contact sellers
- **Redirect after login**: `/browse`

### 👑 Admin
- **Dashboard**: User management, system analytics
- **Features**: View all users, audit logs, platform settings
- **Redirect after login**: `/admin`

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Renter | renter@test.com | password123 |
| Seller | seller@test.com | password123 |
| Buyer | buyer@test.com | password123 |
| Admin | admin@test.com | password123 |

---

## 🧪 Testing

### Run Backend Tests

```bash
cd backend
npm test
```

### Run Frontend Tests

```bash
cd frontend
npm test
```

### Run Load Testing (K6)

```bash
cd tests/load
k6 run search-test.js
```

### Run Security Scan

```bash
# SAST (Static Analysis)
npm run security:scan

# DAST (Dynamic Analysis)
npm run security:dast
```

---

## 🚢 Deployment

### Docker Deployment

```bash
# Build images
docker build -t rental-backend ./backend
docker build -t rental-frontend ./frontend

# Run with Docker Compose
docker-compose up -d
```

### Kubernetes Deployment

```bash
# Apply configurations
kubectl apply -f infrastructure/kubernetes/namespace.yaml
kubectl apply -f infrastructure/kubernetes/configmap.yaml
kubectl apply -f infrastructure/kubernetes/secrets.yaml
kubectl apply -f infrastructure/kubernetes/deployments/
kubectl apply -f infrastructure/kubernetes/services/
kubectl apply -f infrastructure/kubernetes/ingress/
```

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Enable SSL/TLS
- [ ] Configure rate limiting
- [ ] Set up database backups
- [ ] Configure monitoring (Prometheus + Grafana)
- [ ] Set up logging (ELK Stack)
- [ ] Enable CDN (Cloudflare/AWS CloudFront)
- [ ] Configure auto-scaling
- [ ] Set up CI/CD pipeline

---

## 📁 Project Structure

```
home-rental-platform/
│
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── gateway/          # API Gateway config
│   │   │   ├── middleware/       # Auth, rate limiting, etc.
│   │   │   └── routes/           # API route handlers
│   │   ├── config/               # DB, Redis, Elasticsearch config
│   │   ├── models/               # Database models
│   │   ├── repositories/         # Data access layer
│   │   ├── services/             # Business logic
│   │   │   ├── auth-service/     # Authentication
│   │   │   ├── property-service/ # Property management
│   │   │   ├── booking-service/  # Booking & Saga
│   │   │   ├── payment-service/  # Payment processing
│   │   │   ├── search-service/   # Elasticsearch
│   │   │   └── notification-service/ # Email, WebSocket
│   │   ├── utils/                # Helpers, image optimization
│   │   ├── workers/              # Background jobs
│   │   └── app.js                # Main entry
│   ├── package.json
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── service-worker.js     # Offline support
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   │   ├── common/           # Button, Input, Modal
│   │   │   ├── layout/           # Header, Sidebar
│   │   │   └── property/         # PropertyCard, ImageGallery
│   │   ├── contexts/             # Auth, WebSocket, Offline
│   │   ├── pages/                # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── BuyerBrowsePage.jsx
│   │   │   ├── SellerListingPage.jsx
│   │   │   ├── RenterDashboardPage.jsx
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── PropertyDetailPage.jsx
│   │   │   └── SearchResultsPage.jsx
│   │   ├── services/             # API calls
│   │   ├── store/                # Redux store
│   │   ├── styles/               # Global CSS
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── Dockerfile
│
├── database/
│   ├── migrations/               # SQL migration files
│   └── seeds/                    # Test data
│
├── infrastructure/
│   ├── kubernetes/               # K8s manifests
│   ├── terraform/                # Infrastructure as Code
│   ├── monitoring/               # Prometheus, Grafana, ELK
│   └── nginx/                    # Nginx config
│
├── tests/
│   ├── unit/                     # Unit tests
│   ├── integration/              # Integration tests
│   ├── e2e/                      # End-to-end tests
│   └── load/                     # Load testing (K6)
│
├── scripts/
│   ├── deploy.sh
│   ├── backup-database.sh
│   └── health-check.sh
│
├── .github/workflows/            # CI/CD pipelines
├── docker-compose.yml
├── docker-compose.prod.yml
└── README.md
```

---

## 🔧 Troubleshooting

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| `ECONNREFUSED` PostgreSQL | Start PostgreSQL: `net start postgresql` (Windows) or `sudo service postgresql start` (Linux/Mac) |
| `password authentication failed` | Check `DB_PASSWORD` in `.env` or reset PostgreSQL password |
| `Cannot find module` | Run `npm install` in the affected directory |
| `Port 3000 already in use` | Kill process: `netstat -ano \| findstr :3000` then `taskkill /PID <PID> /F` |
| `WebSocket connection failed` | Ensure backend is running on port 5000 |
| `White screen on frontend` | Check browser console for errors, ensure `index.html` has `<div id="root">` |

### Quick Fixes

```bash
# Reset backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Reset frontend
cd ../frontend
rm -rf node_modules package-lock.json
npm install

# Reset database
cd ../backend
npm run migrate:reset
npm run migrate
npm run seed

# Clear browser cache
# Press Ctrl+Shift+Delete in browser
```

---

## 📊 Monitoring

### Health Check Endpoints

| Endpoint | Purpose |
|----------|---------|
| `/health` | Basic health check |
| `/metrics` | Prometheus metrics |
| `/health/db` | Database connectivity |
| `/health/redis` | Redis connectivity |
| `/health/es` | Elasticsearch connectivity |

### Monitoring Dashboards

| Tool | URL | Credentials |
|------|-----|-------------|
| Grafana | http://localhost:3001 | admin / admin |
| Kibana | http://localhost:5601 | - |
| Prometheus | http://localhost:9090 | - |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request


## 🎯 Roadmap

- [ ] Mobile app (React Native)
- [ ] AI-powered property recommendations
- [ ] Virtual tours (3D/360°)
- [ ] Integration with more payment gateways
- [ ] Multi-language support (Amharic, English)
- [ ] Advanced analytics dashboard
- [ ] Document verification system



This README includes:
- ✅ Complete project overview
- ✅ Installation instructions
- ✅ API documentation
- ✅ User roles and test accounts
- ✅ Architecture diagram
- ✅ Troubleshooting guide
- ✅ Deployment instructions
- ✅ Project structure
