
const Room = require("../models/Room");

// Show all rooms
exports.getRooms = async (req, res) => {
    try {
        const rooms = await Room.getAll();

        res.render("admin/rooms", {
            user: req.session.user,
            rooms
        });

    } catch (error) {
        console.error("Get rooms error:", error);
        res.status(500).send("Unable to load rooms.");
    }
};

// Show add room form
exports.showAddRoom = (req, res) => {
    res.render("admin/add-room", {
        user: req.session.user
    });
};

// Create a room
exports.createRoom = async (req, res) => {
    try {
        const {
            room_number,
            room_type,
            monthly_rent,
            description,
            capacity
        } = req.body;

        // Validate input
        if (
            !room_number ||
            !room_type ||
            !monthly_rent ||
            !capacity
        ) {
            return res.status(400).send("All required fields must be filled.");
        }

        if (
            !Number.isFinite(Number(monthly_rent)) ||
            Number(monthly_rent) <= 0 ||
            !Number.isInteger(Number(capacity)) ||
            Number(capacity) < 1 ||
            Number(capacity) > 20
        ) {
            return res.status(400).send("Invalid rent or bed capacity.");
        }

        await Room.create({
            room_number: room_number.trim(),
            room_type,
            monthly_rent: Number(monthly_rent),
            description,
            capacity: Number(capacity)
        });

        res.redirect("/admin/rooms");

    } catch (error) {
        console.error("Create room error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).send("Room number already exists.");
        }

        res.status(500).send("Unable to create room.");
    }
};
