import { getDB } from '../db/connection.js';

class User {
    static async findById(id) {
        const db = getDB();
        const [rows] = await db.execute(
            'SELECT id, username, email, role, is_active, created_at, updated_at FROM users WHERE id = ? AND is_active = TRUE',
            [id]
        );
        return rows[0] || null;
    }

    static async findByUsername(username) {
        const db = getDB();
        const [rows] = await db.execute(
            'SELECT * FROM users WHERE username = ? AND is_active = TRUE',
            [username]
        );
        return rows[0] || null;
    }

    static async findByEmail(email) {
        const db = getDB();
        const [rows] = await db.execute(
            'SELECT * FROM users WHERE email = ? AND is_active = TRUE',
            [email]
        );
        return rows[0] || null;
    }

    static async create(userData) {
        const db = getDB();
        const { username, email, password, role = 'staff' } = userData;
        
        const [result] = await db.execute(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [username, email, password, role]
        );
        
        return this.findById(result.insertId);
    }

    static async updateById(id, userData) {
        const db = getDB();
        const updates = [];
        const values = [];
        
        Object.keys(userData).forEach(key => {
            if (userData[key] !== undefined) {
                updates.push(`${key} = ?`);
                values.push(userData[key]);
            }
        });
        
        if (updates.length === 0) return null;
        
        values.push(id);
        await db.execute(
            `UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            values
        );
        
        return this.findById(id);
    }

    static async deleteById(id) {
        const db = getDB();
        await db.execute(
            'UPDATE users SET is_active = FALSE WHERE id = ?',
            [id]
        );
        return true;
    }

    static async getAll(limit = 50, offset = 0) {
        const db = getDB();
        const [rows] = await db.execute(
            'SELECT id, username, email, role, is_active, created_at, updated_at FROM users WHERE is_active = TRUE LIMIT ? OFFSET ?',
            [limit, offset]
        );
        return rows;
    }
}

export { User };