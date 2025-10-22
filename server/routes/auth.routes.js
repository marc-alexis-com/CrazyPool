// server/routes/auth.routes.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { validateRegistration } = require("../middleware/validator");

// Register a new user
router.post("/register", validateRegistration, authController.register);

// Login user (will be implemented in Phase 2.2)
router.post("/login", authController.login);

// Logout user (will be implemented in Phase 2.2)
router.post("/logout", authController.logout);

module.exports = router;
