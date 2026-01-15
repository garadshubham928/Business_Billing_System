// src/components/BillHistory.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './BillHistory.css';

const API_URL = 'http://localhost:5000/api';

function BillHistory() {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [stats, setStats] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchBills();
    fetchStats();
  }, [selectedDate]);

  const fetchBills = async () => {
    try {
      const response = await axios.get(`${API_URL}/bills?date=${selectedDate}`);
      setBills(response.data);
    } catch (error) {
      console.error('Error fetching bills:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const viewBillDetails = (billId) => {
    navigate(`/bill/${billId}`);
  };

  const sendWhatsApp = async (billId) => {
    try {
      const response = await axios.post(`${API_URL}/bills/${billId}/send-whatsapp`);
      window.open(response.data.url, '_blank');
    } catch (error) {
      console.error('Error sending WhatsApp:', error);
      alert('Error sending bill via WhatsApp');
    }
  };

  const filteredBills = bills.filter(bill =>
    bill.customer_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bill-history">
      {stats && (
        <div className="stats-cards">
          <div className="stat-card">
            <h4>Today's Sales</h4>
            <p className="stat-value">₹{stats.today.total}</p>
            <p className="stat-label">{stats.today.count} Bills</p>
          </div>
          <div className="stat-card">
            <h4>This Month</h4>
            <p className="stat-value">₹{stats.month.total}</p>
            <p className="stat-label">{stats.month.count} Bills</p>
          </div>
          <div className="stat-card">
            <h4>Total Products</h4>
            <p className="stat-value">{stats.products}</p>
            <p className="stat-label">In Inventory</p>
          </div>
        </div>
      )}

      <div className="history-header">
        <h2>Bill History</h2>
        <div className="filters">
          <div className="search-filter">
            <label>Search Customer:</label>
            <input
              type="text"
              placeholder="Search by customer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="date-filter">
            <label>Select Date:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bills-list">
        <table>
          <thead>
            <tr>
              <th>Bill Number</th>
              <th>Customer Name</th>
              <th>Phone</th>
              <th>Total Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBills.map((bill) => (
              <tr key={bill.id}>
                <td>{bill.bill_number}</td>
                <td>{bill.customer_name}</td>
                <td>{bill.customer_phone || 'N/A'}</td>
                <td>₹{bill.total_amount}</td>
                <td>
                  <button
                    onClick={() => viewBillDetails(bill.id)}
                    className="view-btn"
                  >
                    View
                  </button>
                  {bill.customer_phone && (
                    <button
                      onClick={() => sendWhatsApp(bill.id)}
                      className="whatsapp-btn"
                    >
                      WhatsApp
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredBills.length === 0 && (
          <p className="no-bills">
            {searchQuery
              ? `No bills found for "${searchQuery}"`
              : `No bills found for ${selectedDate}`}
          </p>
        )}
      </div>
    </div>
  );
}

export default BillHistory;