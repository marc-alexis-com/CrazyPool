// server/routes/admin.routes.js
const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const { verifyToken, isAdmin } = require("../middleware/auth.middleware");
const { upload, handleUploadErrors } = require("../middleware/upload.middleware");

// Apply authentication middleware to all routes
router.use(verifyToken);
router.use(isAdmin);

// Dashboard statistics
router.get("/dashboard/stats", adminController.getDashboardStats);

// User management
router.get("/users", adminController.getUsers);
router.get("/users/:id", adminController.getUserById);
router.post("/users", adminController.createUser);
router.put("/users/:id", adminController.updateUser);
router.delete("/users/:id", adminController.deleteUser);
router.post("/users/:id/reset-password", adminController.resetUserPassword);

// Pool management
router.get("/pools", adminController.getPools);
router.get("/pools/:id", adminController.getPoolById);
router.post("/pools", adminController.createPool);
router.put("/pools/:id", adminController.updatePool);
router.delete("/pools/:id", adminController.deletePool);
router.get("/pools/:id/members", adminController.getPoolMembers);

// Pool image upload
router.post("/pools/:id/upload-image", upload.single("image"), handleUploadErrors, adminController.uploadPoolImage);

// Locker management
router.get("/pools/:id/lockers", adminController.getPoolLockers);
router.post("/pools/:id/lockers", adminController.addPoolLockers);
router.post("/lockers/:id/assign", adminController.assignLocker);
router.post("/lockers/:id/unassign", adminController.unassignLocker);
// New simple locker endpoint
router.post("/pools/:id/simple-lockers", adminController.addSimpleLockers);

// Recent activities
router.get("/activities", adminController.getRecentActivities);

// Test management
router.get("/tests/results", adminController.getTestResults);
router.put("/tests/results/:userId", adminController.updateTestResult);
router.delete("/users/:userId/test", adminController.resetUserTest);
router.post("/users/:userId/reassign", adminController.reassignUserPool);

module.exports = router;
