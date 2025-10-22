// server/config/auth.config.js
require("dotenv").config();

module.exports = {
	secret: process.env.JWT_SECRET || "crazypool-secret-key",
	// Token expiration in seconds (24 hours by default)
	jwtExpiration: 86400,
	// Cookie configuration
	cookieOptions: {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
	},
	// Session configuration
	sessionOptions: {
		secret: process.env.SESSION_SECRET || "crazypool-session-secret",
		resave: false,
		saveUninitialized: false,
		cookie: {
			secure: process.env.NODE_ENV === "production",
			maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
		},
	},
};
