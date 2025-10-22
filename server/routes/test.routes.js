// server/routes/test.routes.js
const express = require("express");
const router = express.Router();
const testController = require("../controllers/test.controller");
const { verifyToken, isAdmin } = require("../middleware/auth.middleware");
const { validateQuizSubmission } = require("../middleware/validator");

// Apply authentication middleware to all routes
router.use(verifyToken);

// Get quiz questions
router.get("/questions", testController.getQuestions);

// Submit quiz results
router.post("/submit", validateQuizSubmission, testController.submitResults);

// Get a user's test history
router.get("/history", testController.getTestHistory);

// Reset test (allows user to retake the test)
router.delete("/reset/:userId", testController.resetTest);

module.exports = router;
