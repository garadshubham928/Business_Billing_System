import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import './InvoiceView.css';

const API_URL = 'http://localhost:5000/api';

function InvoiceView() {
    const { id } = useParams();
    const navigate = useNavigate();
    const invoiceRef = useRef();
    const [billData, setBillData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBillDetails();
    }, [id]);

    const fetchBillDetails = async () => {
        try {
            const response = await axios.get(`${API_URL}/bills/${id}`);
            setBillData(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching bill details:', error);
            setLoading(false);
        }
    };

    const downloadPDF = async () => {
        const element = invoiceRef.current;
        const canvas = await html2canvas(element, {
            scale: 2,
            logging: false,
            useCORS: true
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`invoice-${billData.bill.bill_number}.pdf`);
    };

    const sendWhatsApp = async () => {
        try {
            const response = await axios.post(`${API_URL}/bills/${id}/send-whatsapp`);
            window.open(response.data.url, '_blank');
        } catch (error) {
            console.error('Error sending WhatsApp:', error);
            alert('Error sending bill via WhatsApp');
        }
    };

    if (loading) return <div className="loading">Loading invoice...</div>;
    if (!billData) return <div className="error">Invoice not found</div>;

    const { bill, items } = billData;

    return (
        <div className="invoice-wrapper">
            <div className="invoice-container" ref={invoiceRef}>
                <div className="invoice-header">
                    <div className="invoice-title">TAX INVOICE</div>
                    <div className="company-details">
                        <h2>BizBilling</h2>
                        <div className="company-address">
                            40 Feet road, Pune, Maharashtra 411001
                        </div>
                        <div className="company-meta">
                            Phone: +91 9022990320 &nbsp;|&nbsp; GSTIN: 08AALCR2857A1ZD &nbsp;|&nbsp; PAN: AVHPC9999A
                        </div>
                    </div>
                </div>

                <div className="bill-to-section">
                    <div className="customer-details">
                        <h3>BILL TO</h3>
                        <div><strong>{bill.customer_name}</strong></div>
                        <div>Phone: {bill.customer_phone || 'N/A'}</div>
                    </div>
                    <div className="invoice-meta">
                        <div>
                            <label>Invoice No</label>
                            <span>{bill.bill_number}</span>
                        </div>
                        <div>
                            <label>Invoice Date</label>
                            <span>{new Date(bill.bill_date).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric'
                            })}</span>
                        </div>
                    </div>
                </div>

                <table className="invoice-table">
                    <thead>
                        <tr>
                            <th>Sr. No.</th>
                            <th>Items</th>
                            <th>Quantity</th>
                            <th>Price / Unit</th>
                            <th>Tax / Unit</th>
                            <th className="text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <tr key={item.id}>
                                <td>{index + 1}</td>
                                <td>{item.item_name}</td>
                                <td>{Number(item.quantity).toFixed(2)} {item.unit ? item.unit.toUpperCase() : ''}</td>
                                <td>Rs. {Number(item.rate).toFixed(2)}</td>
                                <td>Rs. 0.00 (0%)</td>
                                <td className="text-right">Rs. {Number(item.total_price).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="invoice-summary">

                    <div className="summary-row total">
                        <span className="summary-label">Total</span>
                        <span className="summary-value">Rs. {Number(bill.total_amount).toFixed(2)}</span>
                    </div>
                </div>

                <div className="invoice-footer">
                    <div className="notes-section">
                        <h3>Notes</h3>
                        <p>Temp try</p>

                        <h3>Terms & Conditions</h3>
                        <div className="terms">
                            <ol>
                                <li>Customer will pay the GST</li>
                                <li>Customer will pay the Delivery charges</li>
                            </ol>
                        </div>
                    </div>
                    <div className="signature">
                        <h4>Authorised Signatory For</h4>
                        <h3 className="signature1">BizBilling</h3>

                    </div>
                </div>
            </div>

            <div className="actions-bar">
                <button onClick={() => navigate('/history')} className="action-btn back-btn">
                    Back
                </button>
                <button onClick={downloadPDF} className="action-btn download-btn">
                    Download PDF
                </button>
                <button onClick={sendWhatsApp} className="action-btn whatsapp-btn">
                    Share on WhatsApp
                </button>
            </div>
        </div>
    );
}

export default InvoiceView;
