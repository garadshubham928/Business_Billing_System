# 🛒 Business Billing System (General Store Billing System)

A powerful and efficient full-stack invoicing and billing solution designed for small to medium-sized general stores. This application simplifies product management, billing, and invoice history tracking with a modern React frontend and a robust Node.js/MySQL backend.

## 🚀 Overview

BizBilling System helps store owners manage their inventory and generate bills quickly. With an intuitive interface, users can add products, handle tax calculations automatically, and generate professional invoices in seconds.

## 🛠️ Tech Stack

### Frontend
- **Framework:** [React 19](https://react.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Styling:** CSS3 / responsive design
- **Routing:** React Router DOM v7
- **HTTP Client:** Axios
- **PDF Generation:** jsPDF / html2canvas

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL (using `mysql2` driver)
- **PDF Generation:** PDFKit
- **CORS:** Cross-Origin Resource Sharing enabled

## ✨ Key Features

- **Store Dashboard:** Easily manage products (add, update, view, delete).
- **Billing Interface:** Fast and user-friendly interface for creating new bills.
- **Auto-Calculation:** Automatic calculation of totals, taxes, and grand totals.
- **One-Click Invoicing:** Generate and download professional PDF invoices instantly.
- **WhatsApp Sharing:** Direct integration to send bill details/links via WhatsApp.
- **Bill History:** View past transactions and bill details.
- **Invoice Generation:** Generate and view detailed invoices for every transaction.
- **Data Persistence:** Robust MySQL database storage for all products and bills.

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v18+ recommended)
- MySQL Server installed and running

### 1. Database Setup
1. Open your MySQL client (e.g., Workbench, Command Line).
2. Create the database and tables using the provided schema:
   ```bash
   mysql -u root -p < backend/schema.sql
   ```
   *Alternatively, copy-paste the contents of `backend/schema.sql` into your SQL query editor.*

### 2. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```
Start the backend server:
```bash
node server.js
```
*The server typically runs on port 5000 or as configured.*

### 3. Frontend Setup
Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```
Start the development server:
```bash
npm run dev
```

## 📂 Project Structure

- **frontend/**: React application source code.
  - `src/components/`: Reusable UI components (Dashboard, BillingPage, etc).
  - `src/App.jsx`: Main application routing and layout.
- **backend/**: Node.js Express server.
  - `server.js`: API endpoints and server logic.
  - `schema.sql`: Database schema definition.

## 📝 API Endpoints

- `GET /api/products` - Fetch all products
- `POST /api/products` - Add a new product
- `POST /api/bills` - Create a new bill
- `GET /api/bills` - Fetch bill history
- `GET /api/bills/:id` - Fetch specific bill details

## 🤝 Contributing
1. Fork the repository.
2. Create a new feature branch (`git checkout -b feature-branch`).
3. Commit your changes (`git commit -m 'Add new feature'`).
4. Push to the branch (`git push origin feature-branch`).
5. Open a Pull Request.

---
Developed by : **Shubham Garad**
