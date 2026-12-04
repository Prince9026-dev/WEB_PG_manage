
const express = require("express");
const router = express.Router();

const tenantController = require("../controllers/tenantController");
const { isAuthenticated, isAdmin } = require("../middlewares/auth");

router.get("/", isAuthenticated, isAdmin, tenantController.getTenants);

router.get("/add", isAuthenticated, isAdmin, tenantController.showAddTenant);

router.post("/add", isAuthenticated, isAdmin, tenantController.createTenant);

module.exports = router;
