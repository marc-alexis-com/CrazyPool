// server/routes/pool.routes.js
const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const { verifyToken, isAdmin } = require("../middleware/auth.middleware");

// Apply authentication middleware to all routes
router.use(verifyToken);

// Public pool endpoints (for members)
router.get("/", adminController.getPools);
router.get("/:id", adminController.getPoolById);

module.exports = router;
