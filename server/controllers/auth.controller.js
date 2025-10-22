// server/controllers/auth.controller.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { pool } = require("../models/db");
const { secret, jwtExpiration, cookieOptions } = require("../config/auth.config");

// Register a new user
exports.register = async (req, res) => {
	try {
		const { username, email, password, firstName, lastName, dateOfBirth, photoId } = req.body;

		// Check if username already exists
		const [usernameRows] = await pool.execute("SELECT * FROM Users WHERE username = ?", [username]);

		if (usernameRows.length > 0) {
			return res.status(400).json({
				message: "Username is already taken",
			});
		}

		// Check if email already exists
		const [emailRows] = await pool.execute("SELECT * FROM Users WHERE email = ?", [email]);

		if (emailRows.length > 0) {
			return res.status(400).json({
				message: "Email is already in use",
			});
		}

		// Hash the password
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);

		// Create new user
		const [result] = await pool.execute(
			`INSERT INTO Users 
       (username, password, email, first_name, last_name, date_of_birth, photo_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
			[username, hashedPassword, email, firstName, lastName, dateOfBirth, photoId || 1]
		);

		if (result.affectedRows === 1) {
			// Generate JWT token
			const token = jwt.sign({ id: result.insertId, role: "member" }, secret, { expiresIn: jwtExpiration });

			// Set cookie with token
			res.cookie("token", token, cookieOptions);

			// Return user data (without password)
			res.status(201).json({
				message: "User registered successfully",
				user: {
					id: result.insertId,
					username,
					email,
					firstName,
					lastName,
					photoId: photoId || 1,
					userType: "member",
				},
				accessToken: token,
			});
		} else {
			throw new Error("Failed to register user");
		}
	} catch (error) {
		console.error("Registration error:", error);
		console.error("Full error details:", JSON.stringify(error, null, 2));

		if (error.code === "ER_DUP_ENTRY") {
			return res.status(400).json({
				message: "Username or email already exists",
			});
		}

		res.status(500).json({
			message: error.message || "Error occurred while registering user",
		});
	}
};

// Login user
exports.login = async (req, res) => {
	try {
		const { username, password } = req.body;

		// Validate request
		if (!username || !password) {
			return res.status(400).json({
				message: "Username and password are required",
			});
		}

		// Find user
		const [users] = await pool.execute("SELECT id, username, email, password, first_name, last_name, photo_id, user_type FROM Users WHERE username = ?", [username]);

		if (users.length === 0) {
			return res.status(401).json({
				message: "Invalid username or password",
			});
		}

		const user = users[0];

		// Check password
		const passwordIsValid = await bcrypt.compare(password, user.password);

		if (!passwordIsValid) {
			return res.status(401).json({
				message: "Invalid username or password",
			});
		}

		// Generate JWT token
		const token = jwt.sign({ id: user.id, role: user.user_type }, secret, { expiresIn: jwtExpiration });

		// Set cookie with token
		res.cookie("token", token, cookieOptions);

		// Return user info (without password)
		res.status(200).json({
			message: "Login successful",
			user: {
				id: user.id,
				username: user.username,
				email: user.email,
				firstName: user.first_name,
				lastName: user.last_name,
				photoId: user.photo_id,
				userType: user.user_type,
			},
			accessToken: token,
		});
	} catch (error) {
		console.error("Login error:", error);
		res.status(500).json({
			message: error.message || "Error occurred while logging in",
		});
	}
};

// Logout user
exports.logout = (req, res) => {
	try {
		// Clear the token cookie
		res.clearCookie("token");

		// Send success response
		res.status(200).json({
			message: "Logout successful",
		});
	} catch (error) {
		console.error("Logout error:", error);
		res.status(500).json({
			message: error.message || "Error occurred while logging out",
		});
	}
};
