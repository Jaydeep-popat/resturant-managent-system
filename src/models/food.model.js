import { getDB } from '../db/connection.js';

class Food {
    static async findById(id) {
        const db = getDB();
        const [rows] = await db.execute(`
            SELECT f.*, c.name as category_name 
            FROM foods f 
            LEFT JOIN categories c ON f.category_id = c.id 
            WHERE f.id = ?
        `, [id]);
        return rows[0] || null;
    }

    static async getAll(filters = {}, limit = 50, offset = 0) {
        const db = getDB();
        let query = `
            SELECT f.*, c.name as category_name 
            FROM foods f 
            LEFT JOIN categories c ON f.category_id = c.id 
            WHERE 1=1
        `;
        const values = [];

        // Apply filters
        if (filters.category_id) {
            query += ' AND f.category_id = ?';
            values.push(filters.category_id);
        }

        if (filters.is_available !== undefined) {
            query += ' AND f.is_available = ?';
            values.push(filters.is_available);
        }

        if (filters.search) {
            query += ' AND (f.name LIKE ? OR f.description LIKE ?)';
            const searchTerm = `%${filters.search}%`;
            values.push(searchTerm, searchTerm);
        }

        if (filters.min_price) {
            query += ' AND f.price >= ?';
            values.push(filters.min_price);
        }

        if (filters.max_price) {
            query += ' AND f.price <= ?';
            values.push(filters.max_price);
        }

        query += ' ORDER BY f.name LIMIT ? OFFSET ?';
        values.push(limit, offset);

        const [rows] = await db.execute(query, values);
        return rows;
    }

    static async create(foodData) {
        const db = getDB();
        const { 
            name, 
            description, 
            price, 
            category_id, 
            image_url, 
            is_available = true, 
            quantity = 0 
        } = foodData;
        
        const [result] = await db.execute(`
            INSERT INTO foods (name, description, price, category_id, image_url, is_available, quantity) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [name, description || null, price, category_id || null, image_url || null, is_available, quantity]);
        
        return this.findById(result.insertId);
    }

    static async updateById(id, foodData) {
        const db = getDB();
        const updates = [];
        const values = [];
        
        Object.keys(foodData).forEach(key => {
            if (foodData[key] !== undefined) {
                updates.push(`${key} = ?`);
                values.push(foodData[key]);
            }
        });
        
        if (updates.length === 0) return null;
        
        values.push(id);
        await db.execute(
            `UPDATE foods SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            values
        );
        
        return this.findById(id);
    }

    static async deleteById(id) {
        const db = getDB();
        await db.execute('DELETE FROM foods WHERE id = ?', [id]);
        return true;
    }

    static async updateQuantity(id, quantity) {
        const db = getDB();
        await db.execute(
            'UPDATE foods SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [quantity, id]
        );
        return this.findById(id);
    }

    static async incrementQuantity(id, amount = 1) {
        const db = getDB();
        await db.execute(
            'UPDATE foods SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [amount, id]
        );
        return this.findById(id);
    }

    static async decrementQuantity(id, amount = 1) {
        const db = getDB();
        await db.execute(
            'UPDATE foods SET quantity = GREATEST(0, quantity - ?), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [amount, id]
        );
        return this.findById(id);
    }

    static async getByCategoryId(categoryId, limit = 50, offset = 0) {
        const db = getDB();
        const [rows] = await db.execute(`
            SELECT f.*, c.name as category_name 
            FROM foods f 
            LEFT JOIN categories c ON f.category_id = c.id 
            WHERE f.category_id = ? AND f.is_available = TRUE 
            ORDER BY f.name 
            LIMIT ? OFFSET ?
        `, [categoryId, limit, offset]);
        return rows;
    }

    static async getAvailable(limit = 50, offset = 0) {
        const db = getDB();
        const [rows] = await db.execute(`
            SELECT f.*, c.name as category_name 
            FROM foods f 
            LEFT JOIN categories c ON f.category_id = c.id 
            WHERE f.is_available = TRUE 
            ORDER BY c.name, f.name 
            LIMIT ? OFFSET ?
        `, [limit, offset]);
        return rows;
    }

    static async count(filters = {}) {
        const db = getDB();
        let query = 'SELECT COUNT(*) as total FROM foods WHERE 1=1';
        const values = [];

        if (filters.category_id) {
            query += ' AND category_id = ?';
            values.push(filters.category_id);
        }

        if (filters.is_available !== undefined) {
            query += ' AND is_available = ?';
            values.push(filters.is_available);
        }

        const [rows] = await db.execute(query, values);
        return rows[0].total;
    }

    static async findMultipleByIds(ids) {
        if (!ids || ids.length === 0) return [];
        
        const db = getDB();
        const placeholders = ids.map(() => '?').join(',');
        const [rows] = await db.execute(`
            SELECT f.*, c.name as category_name 
            FROM foods f 
            LEFT JOIN categories c ON f.category_id = c.id 
            WHERE f.id IN (${placeholders})
        `, ids);
        return rows;
    }
}

export { Food };