import { getDB } from '../db/connection.js';

class Bill {
    static async findById(id) {
        const db = getDB();
        const [rows] = await db.execute(`
            SELECT b.*, u.username as created_by_name 
            FROM bills b 
            LEFT JOIN users u ON b.created_by = u.id 
            WHERE b.id = ?
        `, [id]);
        
        if (rows.length === 0) return null;
        
        const bill = rows[0];
        // Parse JSON items
        if (bill.items) {
            bill.items = JSON.parse(bill.items);
        }
        
        return bill;
    }

    static async findByBillNumber(billNumber) {
        const db = getDB();
        const [rows] = await db.execute(`
            SELECT b.*, u.username as created_by_name 
            FROM bills b 
            LEFT JOIN users u ON b.created_by = u.id 
            WHERE b.bill_number = ?
        `, [billNumber]);
        
        if (rows.length === 0) return null;
        
        const bill = rows[0];
        if (bill.items) {
            bill.items = JSON.parse(bill.items);
        }
        
        return bill;
    }

    static async getAll(filters = {}, limit = 50, offset = 0) {
        const db = getDB();
        let query = `
            SELECT b.*, u.username as created_by_name 
            FROM bills b 
            LEFT JOIN users u ON b.created_by = u.id 
            WHERE 1=1
        `;
        const values = [];

        // Apply filters
        if (filters.status) {
            query += ' AND b.status = ?';
            values.push(filters.status);
        }

        if (filters.payment_method) {
            query += ' AND b.payment_method = ?';
            values.push(filters.payment_method);
        }

        if (filters.created_by) {
            query += ' AND b.created_by = ?';
            values.push(filters.created_by);
        }

        if (filters.date_from) {
            query += ' AND DATE(b.created_at) >= ?';
            values.push(filters.date_from);
        }

        if (filters.date_to) {
            query += ' AND DATE(b.created_at) <= ?';
            values.push(filters.date_to);
        }

        if (filters.min_amount) {
            query += ' AND b.total_amount >= ?';
            values.push(filters.min_amount);
        }

        if (filters.max_amount) {
            query += ' AND b.total_amount <= ?';
            values.push(filters.max_amount);
        }

        query += ' ORDER BY b.created_at DESC LIMIT ? OFFSET ?';
        values.push(limit, offset);

        const [rows] = await db.execute(query, values);
        
        // Parse JSON items for each bill
        return rows.map(bill => ({
            ...bill,
            items: bill.items ? JSON.parse(bill.items) : []
        }));
    }

    static async create(billData) {
        const db = getDB();
        const {
            bill_number,
            customer_name,
            items,
            subtotal,
            tax_amount = 0,
            discount_amount = 0,
            total_amount,
            payment_method = 'cash',
            status = 'pending',
            created_by
        } = billData;

        const [result] = await db.execute(`
            INSERT INTO bills (
                bill_number, customer_name, items, subtotal, tax_amount, 
                discount_amount, total_amount, payment_method, status, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            bill_number,
            customer_name || null,
            JSON.stringify(items),
            subtotal,
            tax_amount,
            discount_amount,
            total_amount,
            payment_method,
            status,
            created_by || null
        ]);

        return this.findById(result.insertId);
    }

    static async updateById(id, billData) {
        const db = getDB();
        const updates = [];
        const values = [];

        Object.keys(billData).forEach(key => {
            if (billData[key] !== undefined) {
                if (key === 'items') {
                    updates.push(`${key} = ?`);
                    values.push(JSON.stringify(billData[key]));
                } else {
                    updates.push(`${key} = ?`);
                    values.push(billData[key]);
                }
            }
        });

        if (updates.length === 0) return null;

        values.push(id);
        await db.execute(
            `UPDATE bills SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            values
        );

        return this.findById(id);
    }

    static async deleteById(id) {
        const db = getDB();
        await db.execute('DELETE FROM bills WHERE id = ?', [id]);
        return true;
    }

    static async updateStatus(id, status) {
        const db = getDB();
        await db.execute(
            'UPDATE bills SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, id]
        );
        return this.findById(id);
    }

    static async generateBillNumber() {
        const now = new Date();
        const date = now.toISOString().slice(0, 10).replace(/-/g, '');
        const time = now.toISOString().slice(11, 19).replace(/:/g, '');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `BILL-${date}-${time}-${random}`;
    }

    static async getStats(filters = {}) {
        const db = getDB();
        let query = `
            SELECT 
                COUNT(*) as total_bills,
                SUM(total_amount) as total_revenue,
                AVG(total_amount) as average_bill,
                SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid_bills,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_bills,
                SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_bills
            FROM bills WHERE 1=1
        `;
        const values = [];

        if (filters.date_from) {
            query += ' AND DATE(created_at) >= ?';
            values.push(filters.date_from);
        }

        if (filters.date_to) {
            query += ' AND DATE(created_at) <= ?';
            values.push(filters.date_to);
        }

        const [rows] = await db.execute(query, values);
        return rows[0];
    }

    static async getDailyStats(days = 30) {
        const db = getDB();
        const [rows] = await db.execute(`
            SELECT 
                DATE(created_at) as date,
                COUNT(*) as bills_count,
                SUM(total_amount) as revenue,
                AVG(total_amount) as average_bill
            FROM bills 
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
            GROUP BY DATE(created_at)
            ORDER BY date DESC
        `, [days]);
        return rows;
    }

    static async count(filters = {}) {
        const db = getDB();
        let query = 'SELECT COUNT(*) as total FROM bills WHERE 1=1';
        const values = [];

        if (filters.status) {
            query += ' AND status = ?';
            values.push(filters.status);
        }

        if (filters.date_from) {
            query += ' AND DATE(created_at) >= ?';
            values.push(filters.date_from);
        }

        if (filters.date_to) {
            query += ' AND DATE(created_at) <= ?';
            values.push(filters.date_to);
        }

        const [rows] = await db.execute(query, values);
        return rows[0].total;
    }
}

export { Bill };