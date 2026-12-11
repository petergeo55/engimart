# 🔧 EngiMart — Engineering Tools Marketplace

A full-stack mobile marketplace application for buying and selling engineering tools, built with Node.js, Express, MongoDB, and React Native (Expo).

---

## 📁 Project Structure

```
engimart/
├── engimart-backend/        ← Node.js + Express + MongoDB API
└── engimart-frontend/       ← React Native (Expo) mobile app
```

---

## ⚙️ Backend Setup

### 1. Install dependencies
```bash
cd engimart-backend
npm install
```

### 2. Configure environment
Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/engimart
JWT_SECRET=engimart_super_secret_jwt_key_2024
JWT_EXPIRE=30d
```

> For MongoDB Atlas (cloud), replace `MONGO_URI` with your Atlas connection string.

### 3. Seed the database
```bash
npm run seed
```
This creates 8 categories, 22 products, 3 users, and 1 sample order.

**Login credentials after seeding:**
| Role   | Email                    | Password   |
|--------|--------------------------|------------|
| Admin  | admin@engimart.com       | admin123   |
| Vendor | vendor@engimart.com      | vendor123  |
| User   | user@engimart.com        | user1234   |

### 4. Start the server
```bash
npm run dev        # development (nodemon)
npm start          # production
```
Server runs on: `http://localhost:5000`

### Clear database
```bash
npm run seed:clear
```

---

## 📱 Frontend Setup

### 1. Install dependencies
```bash
cd engimart-frontend
npm install
```

### 2. Set your backend IP
Open `src/api/api.js` and update `BASE_URL`:

```js
// For Android emulator:
const BASE_URL = 'http://10.0.2.2:5000/api';

// For iOS simulator:
const BASE_URL = 'http://localhost:5000/api';

// For physical device (use your machine's local IP):
const BASE_URL = 'http://192.168.1.XXX:5000/api';
```

To find your local IP:
- **Windows:** `ipconfig` → look for IPv4
- **Mac/Linux:** `ifconfig` → look for `inet`

### 3. Start Expo
```bash
npx expo start
```
Scan the QR code with **Expo Go** (Android/iOS) from the terminal.

---

## 🔌 API Reference

### Auth
| Method | Endpoint              | Auth     | Description        |
|--------|-----------------------|----------|--------------------|
| POST   | /api/auth/register    | Public   | Register user      |
| POST   | /api/auth/login       | Public   | Login              |
| GET    | /api/auth/profile     | 🔒 User  | Get profile        |
| PUT    | /api/auth/profile     | 🔒 User  | Update profile     |

### Categories
| Method | Endpoint              | Auth       | Description        |
|--------|-----------------------|------------|--------------------|
| GET    | /api/categories       | Public     | Get all            |
| POST   | /api/categories       | 🔒 Admin   | Create category    |
| PUT    | /api/categories/:id   | 🔒 Admin   | Update category    |
| DELETE | /api/categories/:id   | 🔒 Admin   | Delete category    |

### Products
| Method | Endpoint                          | Auth          | Description           |
|--------|-----------------------------------|---------------|-----------------------|
| GET    | /api/products                     | Public        | Get all (with search) |
| GET    | /api/products/:id                 | Public        | Get single product    |
| GET    | /api/products/category/:id        | Public        | By category           |
| GET    | /api/products/vendor/mine         | 🔒 Vendor     | Own products          |
| POST   | /api/products                     | 🔒 Vendor     | Create product        |
| PUT    | /api/products/:id                 | 🔒 Vendor     | Update product        |
| DELETE | /api/products/:id                 | 🔒 Vendor     | Delete product        |

**Query params for GET /api/products:**
- `search=drill` — full-text search
- `category=<id>` — filter by category
- `minPrice=100&maxPrice=500` — price range
- `page=1&limit=20` — pagination

### Orders
| Method | Endpoint               | Auth       | Description        |
|--------|------------------------|------------|--------------------|
| POST   | /api/orders            | 🔒 User    | Place order        |
| GET    | /api/orders/myorders   | 🔒 User    | Order history      |
| GET    | /api/orders/:id        | 🔒 User    | Order detail       |
| PUT    | /api/orders/:id/cancel | 🔒 User    | Cancel order       |
| GET    | /api/orders            | 🔒 Admin   | All orders         |
| PUT    | /api/orders/:id/status | 🔒 Admin   | Update status      |

---

## 📱 App Screens

| Screen           | Description                                  |
|------------------|----------------------------------------------|
| Login            | Email + password login with validation       |
| Register         | Sign up as Buyer or Vendor                   |
| Home             | Categories grid + featured products + search |
| Product Details  | Full product info, qty selector, add to cart |
| Cart             | Manage items, set address, place order       |
| Orders           | Full order history with status badges        |
| Order Detail     | Progress tracker, item list, cancel button   |
| Profile          | View/edit info, role badge, logout           |
| Add Product      | Vendor-only form to list new products        |

---

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs password hashing

**Frontend:**
- React Native (Expo SDK 50)
- React Navigation (Stack + Bottom Tabs)
- Axios for HTTP requests
- Expo SecureStore (token + cart persistence)
- @expo/vector-icons (Ionicons)

---

## 📦 Dependencies

### Backend
```json
"express": "^4.18.2",
"mongoose": "^8.0.3",
"jsonwebtoken": "^9.0.2",
"bcryptjs": "^2.4.3",
"dotenv": "^16.3.1",
"cors": "^2.8.5"
```

### Frontend
```json
"expo": "~50.0.6",
"react-native": "0.73.4",
"@react-navigation/native": "^6.1.9",
"@react-navigation/bottom-tabs": "^6.5.11",
"@react-navigation/native-stack": "^6.9.17",
"axios": "^1.6.2",
"expo-secure-store": "~12.8.1",
"@expo/vector-icons": "^14.0.0"
```

---

## 🎓 University Project Notes

- Full MVC architecture on the backend
- JWT-based stateless authentication
- Role-based access control (user / vendor / admin)
- RESTful API design
- Persistent cart using SecureStore
- Real-time stock validation on order placement
- Automatic stock deduction when orders are placed
- Stock restoration when orders are cancelled
