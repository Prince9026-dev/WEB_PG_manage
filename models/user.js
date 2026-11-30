const db = require("../config/db");

class User {static async create(name, email, password, role = "tenant") {
        const sql = `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`;
        const [result] = await db.execute(sql, [name, email, password, role]);
        return result;
    }
    static async findByEmail(email) {
        const sql = "SELECT * FROM users WHERE email = ?";
        const [rows] = await db.execute(sql, [email]);
        return rows[0];
    }
    static async findById(userId) {
        const sql = `SELECT user_id, name, email, role FROM users WHERE user_id = ?`;
        const [rows] = await db.execute(sql, [userId]);
        return rows[0];
    }
}

module.exports = User;
