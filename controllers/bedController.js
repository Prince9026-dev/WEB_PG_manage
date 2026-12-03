
const Room = require("../models/Room");
const db = require("../config/db");

exports.getBeds = async (req, res) => {
    try {
        const roomId = Number(req.params.roomId);

        if (!Number.isInteger(roomId) || roomId <= 0) {
            return res.status(400).send("Invalid room ID.");
        }

        const [rooms] = await db.execute(
            "SELECT * FROM rooms WHERE room_id = ?",
            [roomId]
        );

        if (rooms.length === 0) {
            return res.status(404).send("Room not found.");
        }

        const beds = await Room.getBedsByRoomId(roomId);

        res.render("admin/beds", {
            user: req.session.user,
            room: rooms[0],
            beds
        });

    } catch (error) {
        console.error("Get beds error:", error);
        res.status(500).send("Unable to load beds.");
    }
};
