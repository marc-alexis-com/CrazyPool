// server/server.js
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const path = require("path");
require("dotenv").config();

const { testConnection } = require("./models/db");
const authConfig = require("./config/auth.config");
const urlFixer = require("./middleware/urlFixer.middleware");

// Create Express application
const app = express();

// Middleware to parse request body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration to allow requests from frontend
app.use(
	cors({
		origin: ["http://localhost:5173", "http://146.59.147.72:5173", "https://marc-alexis.world"],
		credentials: true,
		methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
	})
);

// Cookie middleware
app.use(cookieParser());

// Session configuration
app.use(session(authConfig.sessionOptions));

// Static folder for images and other files
app.use("/images", express.static(path.join(__dirname, "public/images")));
app.use(urlFixer);

// API routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/tests", require("./routes/test.routes"));
app.use("/api/pools", require("./routes/pool.routes"));
try {
	const adminRoutes = require("./routes/admin.routes");
	app.use("/api/admin", adminRoutes);
} catch (error) {
	console.warn("Admin routes not loaded:", error.message);
}

// Simple test route
app.get("/", (req, res) => {
	res.json({ message: "Welcome to CrazyPool API" });
});

// Health check endpoint
app.get("/health", (req, res) => {
	res.status(200).json({ status: "UP", timestamp: new Date() });
});

// API version endpoint
app.get("/api/version", (req, res) => {
	res.json({
		version: "1.1000000",
		name: "CrazyPool API",
		environment: process.env.NODE_ENV || "development",
	});
});

// Error handling middleware
app.use((err, req, res, next) => {
	console.error("Global error handler:", err);
	res.status(err.status || 500).json({
		error: {
			message: err.message || "Internal Server Error",
			status: err.status || 500,
		},
	});
});

// 404 handler for unmatched routes
app.use((req, res) => {
	res.status(404).json({ error: { message: "Resource not found", status: 404 } });
});

// Define port and start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", async () => {
	console.log(`Server running on port ${PORT} and listening on all interfaces`);

	// Test database connection
	const isConnected = await testConnection();
	if (isConnected) {
		console.log(`Connected to ${process.env.DB_NAME || "database"}`);
	} else {
		console.error("Failed to connect to database");
	}
});

// Handle uncaught errors
process.on("unhandledRejection", (reason, promise) => {
	console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (error) => {
	console.error("Uncaught Exception:", error);
	process.exit(1); // Exit with error
});

module.exports = app;
