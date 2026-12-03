
const db = require("../config/db");

class Room {

    // Get all rooms with their bed counts
    static async getAll() {
        const sql = `
            SELECT
                r.room_id,
                r.room_number,
                r.room_type,
                r.monthly_rent,
                r.description,
                r.status,
                COUNT(b.bed_id) AS total_beds,
                SUM(
                    CASE WHEN b.status = 'available'
                    THEN 1 ELSE 0 END
                ) AS available_beds,
                SUM(
                    CASE WHEN b.status = 'occupied'
                    THEN 1 ELSE 0 END
                ) AS occupied_beds
            FROM rooms r
            LEFT JOIN beds b ON r.room_id = b.room_id
            GROUP BY r.room_id
            ORDER BY r.room_number
        `;

        const [rows] = await db.execute(sql);
        return rows;
    }

    // Add a new room and its beds
    static async create(roomData) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const [roomResult] = await connection.execute(
                `INSERT INTO rooms
                (room_number, room_type, monthly_rent, description)
                VALUES (?, ?, ?, ?)`,
                [
                    roomData.room_number,
                    roomData.room_type,
                    roomData.monthly_rent,
                    roomData.description || null
                ]
            );

            const roomId = roomResult.insertId;

            for (let i = 1; i <= roomData.capacity; i++) {
                await connection.execute(
                    `INSERT INTO beds (room_id, bed_number)
                     VALUES (?, ?)`,
                    [roomId, `Bed ${i}`]
                );
            }

            await connection.commit();

            return roomId;

        } catch (error) {
            await connection.rollback();
            throw error;

        } finally {
            connection.release();
        }
    }

    static async getBedsByRoomId(roomId) {
    const sql = `
        SELECT
            bed_id,
            room_id,
            bed_number,
            status
        FROM beds
        WHERE room_id = ?
        ORDER BY bed_id
    `;

    const [rows] = await db.execute(sql, [roomId]);

    return rows;
}

}

module.exports = Room;
