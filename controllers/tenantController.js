
const Tenant = require("../models/Tenant");

exports.getTenants = async (req, res) => {
    try {
        const tenants = await Tenant.getAll();

        res.render("admin/tenants", {
            user: req.session.user,
            tenants
        });
    } catch (error) {
        console.error("Get tenants error:", error);
        res.status(500).send("Unable to load tenants.");
    }
};


exports.showAddTenant = async (req, res) => {
    try {
        const beds = await Tenant.getAvailableBeds();
        const users = await Tenant.getRegisteredUsers();

        res.render("admin/add-tenant", {
            user: req.session.user,
            beds,
            users
        });
    } catch (error) {
        console.error("Show add tenant error:", error);
        res.status(500).send("Unable to load tenant form.");
    }
};

exports.createTenant = async (req, res) => {
    try {
        const {
            user_id,
            bed_id,
            phone,
            emergency_contact,
            address,
            check_in
        } = req.body;

        if (
            !user_id || !bed_id || !phone ||
            !check_in
        ) {
            return res.status(400).send("Please fill all required fields.");
        }

        if (
            !Number.isInteger(Number(user_id)) ||
            !Number.isInteger(Number(bed_id)) ||
            !/^[0-9+\-\s()]{7,20}$/.test(phone.trim())
        ) {
            return res.status(400).send("Invalid tenant details.");
        }

        await Tenant.createTenant({
            user_id: Number(user_id),
            bed_id: Number(bed_id),
            phone: phone.trim(),
            emergency_contact: emergency_contact?.trim(),
            address: address?.trim(),
            check_in
        });

        res.redirect("/admin/tenants");

    } catch (error) {
        console.error("Create tenant error:", error);

        if (error.message === "BED_NOT_AVAILABLE") {
            return res.status(409).send("This bed is no longer available. Please select another bed.");
        }

        if (error.message === "TENANT_ALREADY_EXISTS") {
            return res.status(409).send("This user already has a tenant profile.");
        }

        res.status(500).send("Unable to create tenant.");
    }
};

