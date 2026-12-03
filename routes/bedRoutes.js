
const express = require("express");
const router = express.Router();

const bedController = require("../controllers/bedController");
const { isAuthenticated, isAdmin } = require("../middlewares/auth");

router.get("/:roomId", isAuthenticated, isAdmin, bedController.getBeds);

module.exports = router;
