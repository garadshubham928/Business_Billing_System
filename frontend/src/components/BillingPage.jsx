// src/components/BillingPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './BillingPage.css';

const API_URL = 'http://localhost:5000/api';

function BillingPage() {
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [billDate, setBillDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState([]);
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState({});
    const [searchResults, setSearchResults] = useState({});

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await axios.get(`${API_URL}/products`);
            setProducts(response.data);
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const searchProducts = async (index, query) => {
        if (query.length < 2) {
            setSearchResults({ ...searchResults, [index]: [] });
            return;
        }

        try {
            const response = await axios.get(`${API_URL}/products/search?q=${query}`);
            setSearchResults({ ...searchResults, [index]: response.data });
        } catch (error) {
            console.error('Error searching products:', error);
        }
    };

    const addItem = () => {
        setItems([
            ...items,
            {
                id: Date.now(),
                product_id: null,
                item_name: '',
                quantity: 1,
                rate: 0,
                unit: 'unit',
                tax: 0,
                total_price: 0
            }
        ]);
    };

    const removeItem = (id) => {
        setItems(items.filter(item => item.id !== id));
    };

    const selectProduct = (index, product) => {
        const newItems = [...items];
        newItems[index] = {
            ...newItems[index],
            product_id: product.id,
            item_name: product.item_name,
            rate: product.rate,
            unit: product.unit || 'unit',
            tax: product.tax || 0,
            total_price: product.rate * newItems[index].quantity
        };
        setItems(newItems);
        setSearchResults({ ...searchResults, [index]: [] });
        setSearchTerm({ ...searchTerm, [index]: '' });
    };

    const updateQuantity = (index, delta) => {
        const newItems = [...items];
        const newQuantity = Math.max(0.01, newItems[index].quantity + delta);
        newItems[index].quantity = newQuantity;
        newItems[index].total_price = newQuantity * newItems[index].rate;
        setItems(newItems);
    };

    const handleQuantityChange = (index, value) => {
        const newItems = [...items];
        const newQuantity = parseFloat(value) || 0;
        newItems[index].quantity = newQuantity;
        newItems[index].total_price = newQuantity * newItems[index].rate;
        setItems(newItems);
    };

    const calculateTotal = () => {
        return items.reduce((sum, item) => sum + item.total_price, 0).toFixed(2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!customerName || items.length === 0) {
            alert('Please fill customer name and add at least one item');
            return;
        }

        if (items.some(item => !item.product_id)) {
            alert('Please select products for all items');
            return;
        }

        try {
            const response = await axios.post(`${API_URL}/bills`, {
                customer_name: customerName,
                customer_phone: customerPhone,
                bill_date: billDate,
                items: items.map(item => ({
                    product_id: item.product_id,
                    item_name: item.item_name,
                    quantity: item.quantity,
                    unit: item.unit,
                    rate: item.rate,
                    tax: item.tax,
                    total_price: item.total_price
                }))
            });

            alert(`Bill created successfully! Bill Number: ${response.data.bill_number}`);

            // Ask if user wants to send via WhatsApp
            if (customerPhone && window.confirm('Do you want to send this bill via WhatsApp?')) {
                const whatsappResponse = await axios.post(`${API_URL}/bills/${response.data.id}/send-whatsapp`);
                window.open(whatsappResponse.data.url, '_blank');
            }

            // Reset form
            setCustomerName('');
            setCustomerPhone('');
            setItems([]);
        } catch (error) {
            console.error('Error creating bill:', error);
            alert('Error creating bill. Please try again.');
        }
    };

    return (
        <div className="billing-page">
            <h2>Create New Bill</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Customer Name *</label>
                    <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Customer Phone (for WhatsApp)</label>
                    <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91XXXXXXXXXX"
                    />
                </div>

                <div className="form-group">
                    <label>Bill Date *</label>
                    <input
                        type="date"
                        value={billDate}
                        onChange={(e) => setBillDate(e.target.value)}
                        required
                    />
                </div>

                <div className="items-section">
                    <div className="items-header">
                        <h3>Items</h3>
                        <button type="button" onClick={addItem} className="add-item-btn">
                            + Add Item
                        </button>
                    </div>

                    {items.map((item, index) => (
                        <div key={item.id} className="item-row">
                            <div className="item-number">{index + 1}</div>

                            <div className="item-search">
                                <input
                                    type="text"
                                    placeholder="Search product..."
                                    value={searchTerm[index] || item.item_name}
                                    onChange={(e) => {
                                        setSearchTerm({ ...searchTerm, [index]: e.target.value });
                                        searchProducts(index, e.target.value);
                                    }}
                                />
                                {searchResults[index] && searchResults[index].length > 0 && (
                                    <div className="search-dropdown">
                                        {searchResults[index].map(product => (
                                            <div
                                                key={product.id}
                                                className="search-item"
                                                onClick={() => selectProduct(index, product)}
                                            >
                                                {product.item_name} - ₹{product.rate}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="item-details">
                                <div className="quantity-control">
                                    <button
                                        type="button"
                                        onClick={() => updateQuantity(index, -1)}
                                        disabled={!item.product_id}
                                    >
                                        −
                                    </button>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        value={item.quantity}
                                        onChange={(e) => handleQuantityChange(index, e.target.value)}
                                        disabled={!item.product_id}
                                        className="quantity-input"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => updateQuantity(index, 1)}
                                        disabled={!item.product_id}
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="item-rate">
                                    <span>₹{Number(item.rate).toFixed(2)}</span>
                                </div>

                                <div className="item-total">
                                    <span>₹{item.total_price.toFixed(2)}</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeItem(item.id)}
                                    className="remove-btn"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    ))}

                    {items.length === 0 && (
                        <p className="no-items">Click "Add Item" to start adding items to the bill</p>
                    )}
                </div>

                <div className="bill-total">
                    <h3>Total Amount: ₹{calculateTotal()}</h3>
                </div>

                <div className="form-actions">
                    <button type="submit" className="submit-btn">
                        Generate Bill
                    </button>
                </div>
            </form>
        </div>
    );
}

export default BillingPage;
