
const express = require("express");
const router = express.Router();

const {
    isAuthenticated,
    isTenant
} = require("../middlewares/auth");

router.get("/dashboard", isAuthenticated, isTenant, (req, res) => {
    res.render("tenant/dashboard", {
        user: req.session.user
    });
});

module.exports = router;
