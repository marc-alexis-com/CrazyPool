// server/middleware/auth.middleware.js
const jwt = require("jsonwebtoken");
const { secret } = require("../config/auth.config");

// Verify JWT token
verifyToken = (req, res, next) => {
	// Get token from cookies, headers or query parameters
	const token = req.cookies.token || req.headers["x-access-token"] || req.headers.authorization?.split(" ")[1] || req.query.token;

	if (!token) {
		return res.status(403).json({
			message: "No token provided",
		});
	}

	jwt.verify(token, secret, (err, decoded) => {
		if (err) {
			return res.status(401).json({
				message: "Unauthorized: Invalid token",
			});
		}

		// Store user info in request for later use
		req.userId = decoded.id;
		req.userRole = decoded.role;
		next();
	});
};

// Check if user is admin
isAdmin = (req, res, next) => {
	if (req.userRole !== "admin") {
		return res.status(403).json({
			message: "Admin role required",
		});
	}
	next();
};

// Check if user is accessing their own data or is admin
isSelfOrAdmin = (req, res, next) => {
	const requestedUserId = parseInt(req.params.userId || req.params.id);

	if (isNaN(requestedUserId)) {
		return res.status(400).json({
			message: "Invalid user ID",
		});
	}

	// Allow if admin or if user is accessing own data
	if (req.userRole === "admin" || req.userId === requestedUserId) {
		next();
		return;
	}

	return res.status(403).json({
		message: "Access denied: You can only access your own data",
	});
};

const authMiddleware = {
	verifyToken,
	isAdmin,
	isSelfOrAdmin,
};

module.exports = authMiddleware;
