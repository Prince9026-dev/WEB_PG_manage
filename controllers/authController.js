const User = require("../models/user");
const bcrypt = require("bcrypt");

exports.showRegister = (req, res) => {
    res.render("auth/register");
};

exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).send("All fields are required.");
        }

        if (password.length < 8) {
            return res.status(400).send("Password must be at least 8 characters.");
        }

        const existingUser = await User.findByEmail(email);

        if (existingUser) {
            return res.status(409).send("Email already registered.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        // Public registration always creates a tenant.
        await User.create(
            name.trim(),
            email.trim().toLowerCase(),
            hashedPassword,
            "tenant"
        );

        res.redirect("/login");

    } catch (error) {
        console.error(error);
        res.status(500).send("Registration failed.");
    }
};

exports.showLogin = (req, res) => {
    res.render("auth/login");
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).send("Email and password are required.");
        }

        const user = await User.findByEmail(email.trim().toLowerCase());

        if (!user) {
            return res.status(401).send("Invalid email or password.");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).send("Invalid email or password.");
        }

        req.session.regenerate((err) => {
            if (err) {
                return res.status(500).send("Login failed.");
            }

            req.session.user = {
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role
            };

            if (user.role === "admin") {
                return res.redirect("/admin/dashboard");
            }

            return res.redirect("/tenant/dashboard");
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Login failed.");
    }
};

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send("Logout failed.");
        }

        res.clearCookie("connect.sid");
        res.redirect("/login");
    });
};
