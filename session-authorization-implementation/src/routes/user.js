const express = require("express");

const users = require("../modals/user");
const { isAuthenticated, authorizeRole } = require("../middleware/auth");

const router = express.Router();

// role user - access user list
router.get("/", isAuthenticated, (req, res) => {
    res.json({
        message: "User data",
        users,
    });
});

// admin delete users
router.delete("/:id", isAuthenticated, authorizeRole("admin"), (req, res) => {
    const id = Number(req.params.id);

    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
        return res.status(404).json({
            message: "User not found"
        });
    }

    const deletedUser = users.splice(userIndex, 1)[0];

    res.json({
        message: "User deleted successfully",
        user: deletedUser,
    });
});

// admin or manager add user
router.post("/", isAuthenticated, authorizeRole("admin", "manager"), (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Name, email and password are required"
        });
    }

    if (!["admin", "manager", "user"].includes(role)) {
        return res.status(400).json({
            message: "Invalid role"
        });
    }

    const newUser = {
        id: users.length
            ? Math.max(...users.map(u => u.id)) + 1
            : 1,
        name,
        email,
        password,
        role,
    }

    users.push(newUser);

    res.status(201).json({
        message: "User created successfully",
        user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
        }
    });
});

module.exports = router;