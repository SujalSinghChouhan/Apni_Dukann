# 🛒 Apni Dukann

A full-stack e-commerce web application like Amazon/Flipkart built with React.js, Node.js, Express.js and MongoDB. It allows shopkeepers to manage their products and customers to browse, add to cart, and place orders.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, React Router DOM, Context API |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Styling | Inline CSS (React) |

---

## 📁 Project Structure

```
apni-dukann/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   └── notifications.js
│   ├── .env
│   ├── seed.js
│   └── server.js
└── frontend/
    └── src/
        ├── components/
        │   ├── Navbar.js
        │   └── ProductCard.js
        ├── context/
        │   ├── AuthContext.js
        │   └── CartContext.js
        └── pages/
            ├── Home.js
            ├── Login.js
            ├── Register.js
            ├── Cart.js
            ├── Orders.js
            ├── Profile.js
            ├── ProductDetail.js
            ├── AllUsers.js
            ├── ShopkeeperDashboard.js
            └── Notifications.js
```

---

## ⚙️ Prerequisites

Make sure you have these installed on your system:

- [Node.js](https://nodejs.org/) (v16 or above)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- [MongoDB Compass](https://www.mongodb.com/try/download/compass) (optional - to view database)

---

## 🛠️ Installation & Setup

### Step 1 — Clone or Download the project

```bash
cd "c:\Users\sujal\OneDrive\Desktop\Sem 6 project\apni-dukann"
```

### Step 2 — Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3 — Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 4 — Start MongoDB Service

Open Command Prompt as **Administrator** and run:

```bash
net start MongoDB
```

### Step 5 — Seed the Database (First time only)

```bash
cd backend
node seed.js
```

You should see:
```
✅ MongoDB connected
✅ Seeded 4 shopkeepers
✅ Seeded 10 customers
✅ Seeded 80 products
✅ Seeding complete!
```

---

## ▶️ Running the Application

You need **2 terminals open at the same time**:

**Terminal 1 — Backend:**
```bash
cd "c:\Users\sujal\OneDrive\Desktop\Sem 6 project\apni-dukann\backend"
node server.js
```

Expected output:
```
✅ MongoDB connected successfully
🚀 Apni Dukann backend running on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd "c:\Users\sujal\OneDrive\Desktop\Sem 6 project\apni-dukann\frontend"
npm start
```

Then open Chrome and go to:
```
http://localhost:3000
```

---

## 🔑 Default Login Credentials

### 🏪 Shopkeeper Accounts (password: `shop123`)

| Name | Email |
|---|---|
| Ramesh Electronics | ramesh@shop.com |
| Priya Fashion Store | priya@shop.com |
| Suresh Grocery Mart | suresh@shop.com |
| Anita Home Decor | anita@shop.com |

### 👤 Customer Accounts (password: `user123`)

| Name | Email |
|---|---|
| Aarav Sharma | aarav@gmail.com |
| Sneha Patel | sneha@gmail.com |
| Rohit Verma | rohit@gmail.com |
| Pooja Singh | pooja@gmail.com |
| Karan Mehta | karan@gmail.com |
| Divya Nair | divya@gmail.com |
| Amit Joshi | amit@gmail.com |
| Neha Gupta | neha@gmail.com |
| Vikas Yadav | vikas@gmail.com |
| Riya Kapoor | riya@gmail.com |

---

## ✨ Features

### Customer Features
- 📝 Register and Login
- 🏠 Browse all products on Home page
- 🔍 Search products by name
- 🏷️ Filter products by category
- 🛒 Add to Cart
- ⚡ Buy Now
- 📦 View product details
- 💳 Place orders
- 📋 View order history
- 👤 View profile

### Shopkeeper Features
- 📝 Register and Login
- 🏪 Dashboard to manage products
- ➕ Add new products
- ✏️ Edit existing products
- 🗑️ Delete products
- 🔔 Receive order notifications
- ✅ Mark notifications as read

### General Features
- 👥 View all users (customers + shopkeepers)
- 🔐 Role-based access (customer / shopkeeper)

---

## 🌐 API Endpoints

### Auth Routes (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/users` | Get all users |

### Product Routes (`/api/products`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| POST | `/api/products` | Add new product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| GET | `/api/products/:id` | Get single product |
| GET | `/api/products/shopkeeper/:id` | Get shopkeeper's products |

### Order Routes (`/api/orders`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Place new order |
| GET | `/api/orders/customer/:id` | Get customer's orders |

### Notification Routes (`/api/notifications`)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications/:shopkeeperId` | Get shopkeeper notifications |
| PUT | `/api/notifications/:id/read` | Mark notification as read |

---

## 🗄️ Database

MongoDB database name: `apni-dukann`

| Collection | Description |
|---|---|
| users | All registered customers and shopkeepers |
| products | All 80 products across 4 categories |
| orders | All placed orders |
| notifications | Order notifications for shopkeepers |

---

## 📸 Pages

| Page | URL |
|---|---|
| Home | `http://localhost:3000/` |
| Login | `http://localhost:3000/login` |
| Register | `http://localhost:3000/register` |
| Cart | `http://localhost:3000/cart` |
| My Orders | `http://localhost:3000/orders` |
| Profile | `http://localhost:3000/profile` |
| All Users | `http://localhost:3000/users` |
| Product Detail | `http://localhost:3000/product/:id` |
| Shopkeeper Dashboard | `http://localhost:3000/shopkeeper/dashboard` |
| Notifications | `http://localhost:3000/shopkeeper/notifications` |

---

## 👨‍💻 Developed By

**Sujal Chouhan**
Semester 6 Project — Full Stack Web Development

---

## 📄 License

This project is for educational purposes only.
