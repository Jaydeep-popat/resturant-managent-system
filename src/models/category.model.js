import { getDB } from '../db/connection.js';

class Category {
    static async findById(id) {
        const db = getDB();
        const [rows] = await db.execute(
            'SELECT * FROM categories WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    }

    static async findByName(name) {
        const db = getDB();
        const [rows] = await db.execute(
            'SELECT * FROM categories WHERE name = ?',
            [name]
        );
        return rows[0] || null;
    }

    static async getAll(limit = 50, offset = 0) {
        const db = getDB();
        const [rows] = await db.execute(
            'SELECT * FROM categories ORDER BY name LIMIT ? OFFSET ?',
            [limit, offset]
        );
        return rows;
    }

    static async create(categoryData) {
        const db = getDB();
        const { name, description, image_url } = categoryData;
        
        const [result] = await db.execute(
            'INSERT INTO categories (name, description, image_url) VALUES (?, ?, ?)',
            [name, description || null, image_url || null]
        );
        
        return this.findById(result.insertId);
    }

    static async updateById(id, categoryData) {
        const db = getDB();
        const updates = [];
        const values = [];
        
        Object.keys(categoryData).forEach(key => {
            if (categoryData[key] !== undefined) {
                updates.push(`${key} = ?`);
                values.push(categoryData[key]);
            }
        });
        
        if (updates.length === 0) return null;
        
        values.push(id);
        await db.execute(
            `UPDATE categories SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            values
        );
        
        return this.findById(id);
    }

    static async deleteById(id) {
        const db = getDB();
        
        // Check if category has associated foods
        const [foods] = await db.execute(
            'SELECT id FROM foods WHERE category_id = ? LIMIT 1',
            [id]
        );
        
        if (foods.length > 0) {
            throw new Error('Cannot delete category with associated food items');
        }
        
        await db.execute('DELETE FROM categories WHERE id = ?', [id]);
        return true;
    }

    static async getCategoryWithFoods(id) {
        const db = getDB();
        const [categoryRows] = await db.execute(
            'SELECT * FROM categories WHERE id = ?',
            [id]
        );
        
        if (categoryRows.length === 0) return null;
        
        const [foodRows] = await db.execute(
            'SELECT * FROM foods WHERE category_id = ? AND is_available = TRUE ORDER BY name',
            [id]
        );
        
        return {
            ...categoryRows[0],
            foods: foodRows
        };
    }

    static async count() {
        const db = getDB();
        const [rows] = await db.execute('SELECT COUNT(*) as total FROM categories');
        return rows[0].total;
    }
}

export { Category };