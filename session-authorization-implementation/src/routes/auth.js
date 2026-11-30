const users = require("../modals/user");
const express = require("express");

const router = express.Router();

router.post("/login", (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        return res.status(401).json({
            message: "Invalid credential"
        });
    }

    // Regenerate session after successful login
    req.session.regenerate(err => {
        if (err) {
            return next(err);
        }

        req.session.user = {
            id: user.id,
            email: user.email,
            role: user.role
        };

        req.session.save(err => {
            if (err) {
                return next(err);
            }

            res.json({
                message: "Login successful",
                user: req.session.user
            });
        });
    });
});

router.post("/logout", (req, res, next) => {
    if (!req.session) {
        return res.status(401).json({
            message: "No active session"
        });
    }

    req.session.destroy(err => {
        if (err) {
            return next(err);
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logout successful"
        });
    });
});

module.exports = router;