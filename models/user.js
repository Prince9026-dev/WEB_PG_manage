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
    static async getRegisteredUsers() {
    const sql = `
        SELECT u.user_id, u.name, u.email
        FROM users u
        LEFT JOIN tenants t ON u.user_id = t.user_id
        WHERE u.role = 'tenant'
        AND t.tenant_id IS NULL
        ORDER BY u.name
    `;

    const [rows] = await db.execute(sql);
    return rows;
}

static async createTenant(tenantData) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Lock the selected bed to prevent double allocation
        const [beds] = await connection.execute(
            `SELECT bed_id, status
             FROM beds
             WHERE bed_id = ?
             FOR UPDATE`,
            [tenantData.bed_id]
        );

        if (beds.length === 0 || beds[0].status !== "available") {
            throw new Error("BED_NOT_AVAILABLE");
        }

        // Check that the user does not already have a tenant profile
        const [existing] = await connection.execute(
            `SELECT tenant_id
             FROM tenants
             WHERE user_id = ?`,
            [tenantData.user_id]
        );

        if (existing.length > 0) {
            throw new Error("TENANT_ALREADY_EXISTS");
        }

        // Create tenant profile
        await connection.execute(
            `INSERT INTO tenants
            (user_id, bed_id, phone, emergency_contact, address, check_in, status)
            VALUES (?, ?, ?, ?, ?, ?, 'active')`,
            [
                tenantData.user_id,
                tenantData.bed_id,
                tenantData.phone,
                tenantData.emergency_contact || null,
                tenantData.address || null,
                tenantData.check_in
            ]
        );

        // Update bed status
        await connection.execute(
            `UPDATE beds
             SET status = 'occupied'
             WHERE bed_id = ?`,
            [tenantData.bed_id]
        );

        await connection.commit();

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

}

module.exports = User;
