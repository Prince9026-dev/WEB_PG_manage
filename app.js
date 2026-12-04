const express = require("express");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminroutes");
const roomRoutes = require("./routes/roomRoutes");
const tenantRoutes = require("./routes/tenantRoutes");
const bedRoutes = require("./routes/bedRoutes");
const tenantManagementRoutes = require("./routes/tenantManagementRoutes");


const session = require("express-session");
if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from .env");
}

const app = express();

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}));

const db = require("./config/db");
// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// View engine
app.engine("ejs", require("ejs-mate"));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use("/", authRoutes);

// Homepage
app.get("/", (req, res) => {
    res.render("public/home");
});

// Database test route
app.get("/db-test", async (req, res) => {
    try {
        const [result] = await db.query("SELECT 1 AS connected");

        res.send("MySQL connected successfully!");
    } catch (error) {
        console.error("Database error:", error.message);
        res.status(500).send("Database connection failed.");
    }
});

app.use("/admin", adminRoutes);
app.use("/admin/rooms", roomRoutes);
app.use("/tenant", tenantRoutes);
app.use("/admin/beds", bedRoutes);
app.use("/admin/tenants", tenantManagementRoutes);

// Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`PMS running on port ${PORT}`);
});
