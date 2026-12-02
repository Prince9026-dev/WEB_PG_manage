
const express = require("express");
const router = express.Router();

const roomController = require("../controllers/RoomController");
const { isAuthenticated, isAdmin } = require("../middlewares/auth");

// Display all rooms
router.get(
    "/",
    isAuthenticated,
    isAdmin,
    roomController.getRooms
);

// Show add room form
router.get(
    "/add",
    isAuthenticated,
    isAdmin,
    roomController.showAddRoom
);

// Submit new room
router.post(
    "/add",
    isAuthenticated,
    isAdmin,
    roomController.createRoom
);

module.exports = router;
