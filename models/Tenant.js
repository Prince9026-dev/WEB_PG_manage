
const db = require("../config/db");

class Tenant {

    // Get all tenants
    static async getAll() {
        const sql = `
            SELECT
                t.tenant_id,
                t.phone,
                t.emergency_contact,
                t.address,
                t.check_in,
                t.status,
                u.name,
                u.email,
                b.bed_id,
                b.bed_number,
                r.room_id,
                r.room_number,
                r.monthly_rent
            FROM tenants t
            JOIN users u ON t.user_id = u.user_id
            LEFT JOIN beds b ON t.bed_id = b.bed_id
            LEFT JOIN rooms r ON b.room_id = r.room_id
            ORDER BY t.tenant_id DESC
        `;

        const [rows] = await db.execute(sql);
        return rows;
    }

    // Get available beds
    static async getAvailableBeds() {
        const sql = `
            SELECT
                b.bed_id,
                b.bed_number,
                r.room_id,
                r.room_number,
                r.room_type,
                r.monthly_rent
            FROM beds b
            JOIN rooms r ON b.room_id = r.room_id
            WHERE b.status = 'available'
            ORDER BY r.room_number, b.bed_id
        `;

        const [rows] = await db.execute(sql);
        return rows;
    }

    // Get users without an existing tenant profile
    static async getRegisteredUsers() {
        const sql = `
            SELECT
                u.user_id,
                u.name,
                u.email
            FROM users u
            LEFT JOIN tenants t ON u.user_id = t.user_id
            WHERE u.role = 'tenant'
            AND t.tenant_id IS NULL
            ORDER BY u.name
        `;

        const [rows] = await db.execute(sql);
        return rows;
    }

    // Create tenant and allocate bed
    static async createTenant(tenantData) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            // Lock bed while checking availability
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

            // Verify user account
            const [users] = await connection.execute(
                `SELECT user_id
                 FROM users
                 WHERE user_id = ? AND role = 'tenant'`,
                [tenantData.user_id]
            );

            if (users.length === 0) {
                throw new Error("INVALID_TENANT_USER");
            }

            // Check existing tenant profile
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
                (user_id, bed_id, phone, emergency_contact,
                 address, check_in, status)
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

            // Mark bed occupied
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

module.exports = Tenant;
