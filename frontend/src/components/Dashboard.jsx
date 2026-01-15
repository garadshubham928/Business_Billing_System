// src/components/Dashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const API_URL = 'http://localhost:5000/api';

function Dashboard() {
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        item_name: '',
        rate: '',
        unit: 'unit',
        tax: '0'
    });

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

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingProduct) {
                await axios.put(`${API_URL}/products/${editingProduct.id}`, formData);
                alert('Product updated successfully!');
            } else {
                await axios.post(`${API_URL}/products`, formData);
                alert('Product added successfully!');
            }

            setShowModal(false);
            setEditingProduct(null);
            setFormData({ item_name: '', rate: '', unit: 'unit', tax: '0' });
            fetchProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Error saving product. Please try again.');
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            item_name: product.item_name,
            rate: product.rate,
            unit: product.unit || 'unit',
            tax: product.tax || '0'
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await axios.delete(`${API_URL}/products/${id}`);
                alert('Product deleted successfully!');
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Error deleting product. It may be used in existing bills.');
            }
        }
    };

    const openAddModal = () => {
        setEditingProduct(null);
        setFormData({ item_name: '', rate: '', unit: 'unit', tax: '0' });
        setShowModal(true);
    };

    const filteredProducts = products.filter(product =>
        product.item_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h2>Manage Products</h2>
                <div className="header-actions">
                    <div className="search-filter">
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button onClick={openAddModal} className="add-product-btn">
                        + Add New Product
                    </button>
                </div>
            </div>

            <div className="products-table">
                <table>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>Item Name</th>
                            <th>Rate (₹)</th>
                            <th>Unit</th>
                            <th>Tax (%)</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map((product, index) => (
                            <tr key={product.id}>
                                <td>{index + 1}</td>
                                <td>{product.item_name}</td>
                                <td>₹{product.rate}</td>
                                <td>{product.unit || 'unit'}</td>
                                <td>{product.tax || 0}%</td>
                                <td>
                                    <button
                                        onClick={() => handleEdit(product)}
                                        className="edit-btn"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        className="delete-btn"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredProducts.length === 0 && (
                    <p className="no-products">
                        {searchQuery
                            ? `No products found for "${searchQuery}"`
                            : 'No products available. Add your first product!'}
                    </p>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Item Name *</label>
                                <input
                                    type="text"
                                    value={formData.item_name}
                                    onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                                    required
                                    placeholder="e.g., Rice, Sugar, Oil"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Rate (₹) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.rate}
                                        onChange={(e) => setFormData({ ...formData, rate: e.target.value })}
                                        required
                                        placeholder="0.00"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Unit *</label>
                                    <select
                                        value={formData.unit}
                                        onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                        required
                                    >
                                        <option value="unit">Unit</option>
                                        <option value="kg">KG</option>
                                        <option value="ltr">Liter</option>
                                        <option value="gm">Gram</option>
                                        <option value="ml">ML</option>
                                        <option value="box">Box</option>
                                        <option value="pkt">Packet</option>
                                        <option value="dz">Dozen</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Tax (%) *</label>
                                <select
                                    value={formData.tax}
                                    onChange={(e) => setFormData({ ...formData, tax: e.target.value })}
                                    required
                                >
                                    <option value="0">0% (No Tax)</option>
                                    <option value="5">5% (GST)</option>
                                    <option value="12">12% (GST)</option>
                                    <option value="18">18% (GST)</option>
                                    <option value="28">28% (GST)</option>
                                </select>
                            </div>

                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="save-btn">
                                    {editingProduct ? 'Update' : 'Add'} Product
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;