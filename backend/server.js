// server.js
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const PDFDocument = require('pdfkit');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// Database Configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'general_store'
};

// Create Connection Pool
const pool = mysql.createPool(dbConfig);

// ============ PRODUCTS API ============

// Get all products
app.get('/api/products', async (req, res) => {
    try {
        const [products] = await pool.query('SELECT * FROM products ORDER BY item_name');
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Search products (for autocomplete)
app.get('/api/products/search', async (req, res) => {
    try {
        const { q } = req.query;
        const [products] = await pool.query(
            'SELECT * FROM products WHERE item_name LIKE ? ORDER BY item_name LIMIT 10',
            [`%${q}%`]
        );
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add new product
app.post('/api/products', async (req, res) => {
    try {
        const { item_name, rate, unit, tax } = req.body;
        const [result] = await pool.query(
            'INSERT INTO products (item_name, rate, unit, tax) VALUES (?, ?, ?, ?)',
            [item_name, rate, unit || 'unit', tax || 0]
        );
        res.json({ id: result.insertId, item_name, rate, unit, tax });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update product
app.put('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { item_name, rate, unit, tax } = req.body;
        await pool.query(
            'UPDATE products SET item_name = ?, rate = ?, unit = ?, tax = ? WHERE id = ?',
            [item_name, rate, unit || 'unit', tax || 0, id]
        );
        res.json({ id, item_name, rate, unit, tax });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete product
app.delete('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM products WHERE id = ?', [id]);
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============ BILLS API ============

// Get bills by date
app.get('/api/bills', async (req, res) => {
    try {
        const { date } = req.query;
        let query = 'SELECT * FROM bills';
        let params = [];

        if (date) {
            query += ' WHERE bill_date = ?';
            params.push(date);
        }

        query += ' ORDER BY created_at DESC';
        const [bills] = await pool.query(query, params);
        res.json(bills);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get bill details with items
app.get('/api/bills/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [bills] = await pool.query('SELECT * FROM bills WHERE id = ?', [id]);
        const [items] = await pool.query('SELECT * FROM bill_items WHERE bill_id = ?', [id]);

        res.json({ bill: bills[0], items });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Generate new bill number
async function generateBillNumber() {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const [result] = await pool.query(
        'SELECT COUNT(*) as count FROM bills WHERE bill_date = CURDATE()'
    );
    const count = result[0].count + 1;
    return `BILL-${dateStr}-${count.toString().padStart(4, '0')}`;
}

// Create new bill
app.post('/api/bills', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { customer_name, customer_phone, bill_date, items } = req.body;

        // Calculate total
        const total_amount = items.reduce((sum, item) => sum + item.total_price, 0);

        // Generate bill number
        const bill_number = await generateBillNumber();

        // Insert bill
        const [billResult] = await connection.query(
            'INSERT INTO bills (bill_number, customer_name, customer_phone, bill_date, total_amount) VALUES (?, ?, ?, ?, ?)',
            [bill_number, customer_name, customer_phone, bill_date, total_amount]
        );

        const bill_id = billResult.insertId;

        // Insert bill items
        for (const item of items) {
            await connection.query(
                'INSERT INTO bill_items (bill_id, product_id, item_name, quantity, unit, rate, tax, total_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [bill_id, item.product_id, item.item_name, item.quantity, item.unit, item.rate, item.tax, item.total_price]
            );
        }

        await connection.commit();

        res.json({
            id: bill_id,
            bill_number,
            customer_name,
            total_amount
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
});

// ============ WhatsApp Integration ============

// Send bill via WhatsApp
app.post('/api/bills/:id/send-whatsapp', async (req, res) => {
    try {
        const { id } = req.params;
        const [bills] = await pool.query('SELECT * FROM bills WHERE id = ?', [id]);
        const [items] = await pool.query('SELECT * FROM bill_items WHERE bill_id = ?', [id]);

        const bill = bills[0];

        // Format bill text
        let message = `*${bill.customer_name}*\n`;
        message += `Bill No: ${bill.bill_number}\n`;
        message += `Date: ${bill.bill_date}\n`;
        message += `━━━━━━━━━━━━━━━━━\n`;

        items.forEach((item, index) => {
            message += `${index + 1}. ${item.item_name}\n`;
            message += `   ${item.quantity} × ₹${item.rate} = ₹${item.total_price}\n`;
        });

        message += `━━━━━━━━━━━━━━━━━\n`;
        message += `*Total: ₹${bill.total_amount}*\n`;
        message += `\nThank you for shopping with us!`;

        // WhatsApp API URL (using official WhatsApp Business API)
        // You need to setup WhatsApp Business API or use services like Twilio
        const phone = bill.customer_phone.replace(/\D/g, '');
        const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

        res.json({
            success: true,
            message: 'WhatsApp link generated',
            url: whatsappUrl,
            text: message
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get dashboard stats
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const [todayBills] = await pool.query(
            'SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total FROM bills WHERE bill_date = CURDATE()'
        );
        const [totalProducts] = await pool.query('SELECT COUNT(*) as count FROM products');
        const [monthBills] = await pool.query(
            'SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as total FROM bills WHERE MONTH(bill_date) = MONTH(CURDATE()) AND YEAR(bill_date) = YEAR(CURDATE())'
        );

        res.json({
            today: todayBills[0],
            month: monthBills[0],
            products: totalProducts[0].count
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
