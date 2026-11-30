
exports.isAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect("/login");
    }

    next();
};

exports.isAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== "admin") {
        return res.status(403).send("Access denied.");
    }

    next();
};

exports.isTenant = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== "tenant") {
        return res.status(403).send("Access denied.");
    }

    next();
};
