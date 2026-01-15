// src/App.js
import React from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import BillingPage from './components/BillingPage';
import BillHistory from './components/BillHistory';
import InvoiceView from './components/InvoiceView';
import './App.css';

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <div className="App">
      <nav className="navbar">
        <h1>General Store Billing System</h1>
        <div className="nav-buttons">
          <button
            className={isActive('/')}
            onClick={() => navigate('/')}
          >
            New Bill
          </button>
          <button
            className={isActive('/history')}
            onClick={() => navigate('/history')}
          >
            Bill History
          </button>
          <button
            className={isActive('/dashboard')}
            onClick={() => navigate('/dashboard')}
          >
            Manage Products
          </button>
        </div>
      </nav>

      <div className="container">
        <Routes>
          <Route path="/" element={<BillingPage />} />
          <Route path="/history" element={<BillHistory />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/bill/:id" element={<InvoiceView />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;