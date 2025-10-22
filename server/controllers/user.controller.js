// server/controllers/user.controller.js
const bcrypt = require("bcrypt");
const { pool } = require("../models/db");
const { formatDate } = require("../utils/helpers");

// Get user profile
exports.getProfile = async (req, res) => {
	try {
		const userId = req.userId; // From auth middleware

		// Get user data
		const [users] = await pool.execute(
			`SELECT id, username, email, first_name, last_name, 
       date_of_birth, photo_id, user_type, creation_date 
       FROM Users WHERE id = ?`,
			[userId]
		);

		if (users.length === 0) {
			return res.status(404).json({
				message: "User not found",
			});
		}

		const user = users[0];

		// Format the response
		res.json({
			id: user.id,
			username: user.username,
			email: user.email,
			firstName: user.first_name,
			lastName: user.last_name,
			dateOfBirth: formatDate(user.date_of_birth),
			photoId: user.photo_id,
			userType: user.user_type,
			creationDate: user.creation_date,
		});
	} catch (error) {
		console.error("Error fetching user profile:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching user profile",
		});
	}
};

// Update user profile
exports.updateProfile = async (req, res) => {
	try {
		const userId = req.userId; // From auth middleware
		const { firstName, lastName, email, photoId, dateOfBirth } = req.body;

		// Validate required fields
		if (!firstName || !lastName || !email || !dateOfBirth) {
			return res.status(400).json({
				message: "All fields are required",
			});
		}

		// Check if email is already in use by another user
		const [emailUsers] = await pool.execute("SELECT id FROM Users WHERE email = ? AND id != ?", [email, userId]);

		if (emailUsers.length > 0) {
			return res.status(400).json({
				message: "Email is already in use by another user",
			});
		}

		// Update user data
		const [result] = await pool.execute(
			`UPDATE Users SET first_name = ?, last_name = ?, email = ?, 
       photo_id = ?, date_of_birth = ? WHERE id = ?`,
			[firstName, lastName, email, photoId, dateOfBirth, userId]
		);

		if (result.affectedRows === 0) {
			return res.status(404).json({
				message: "User not found",
			});
		}

		// Get updated user data
		const [users] = await pool.execute(
			`SELECT id, username, email, first_name, last_name, 
       date_of_birth, photo_id, user_type, creation_date 
       FROM Users WHERE id = ?`,
			[userId]
		);

		const user = users[0];

		// Format the response
		res.json({
			message: "Profile updated successfully",
			user: {
				id: user.id,
				username: user.username,
				email: user.email,
				firstName: user.first_name,
				lastName: user.last_name,
				dateOfBirth: formatDate(user.date_of_birth),
				photoId: user.photo_id,
				userType: user.user_type,
				creationDate: user.creation_date,
			},
		});
	} catch (error) {
		console.error("Error updating user profile:", error);
		res.status(500).json({
			message: error.message || "Error occurred while updating user profile",
		});
	}
};

// Update user password
exports.updatePassword = async (req, res) => {
	try {
		const userId = req.userId; // From auth middleware
		const { currentPassword, newPassword } = req.body;

		// Validate required fields
		if (!currentPassword || !newPassword) {
			return res.status(400).json({
				message: "Current password and new password are required",
			});
		}

		// Validate new password
		if (newPassword.length < 6) {
			return res.status(400).json({
				message: "New password must be at least 6 characters long",
			});
		}

		// Get user's current password hash
		const [users] = await pool.execute("SELECT password FROM Users WHERE id = ?", [userId]);

		if (users.length === 0) {
			return res.status(404).json({
				message: "User not found",
			});
		}

		const user = users[0];

		// Verify current password
		const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

		if (!isPasswordValid) {
			return res.status(401).json({
				message: "Current password is incorrect",
			});
		}

		// Hash the new password
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(newPassword, salt);

		// Update the password
		const [result] = await pool.execute("UPDATE Users SET password = ? WHERE id = ?", [hashedPassword, userId]);

		if (result.affectedRows === 0) {
			return res.status(404).json({
				message: "User not found",
			});
		}

		res.json({
			message: "Password updated successfully",
		});
	} catch (error) {
		console.error("Error updating user password:", error);
		res.status(500).json({
			message: error.message || "Error occurred while updating password",
		});
	}
};

// Get user's test results
exports.getTestResults = async (req, res) => {
	try {
		const userId = req.userId; // From auth middleware

		// Get test results
		const [results] = await pool.execute(
			`SELECT tr.id, tr.score, tr.level_determined, tr.preferences, tr.completion_date
       FROM TestResults tr
       WHERE tr.user_id = ?
       ORDER BY tr.completion_date DESC
       LIMIT 1`,
			[userId]
		);

		if (results.length === 0) {
			return res.json({
				hasCompletedTest: false,
				message: "No test results found",
			});
		}

		const result = results[0];

		// Get membership information if available
		const [memberCards] = await pool.execute(
			`SELECT mc.id, mc.card_number, mc.issue_date, mc.expiry_date,
       p.id as pool_id, p.name as pool_name, p.address as pool_address, 
       p.description as pool_description,
       l.id as locker_id, l.locker_number
       FROM MemberCards mc
       JOIN Pools p ON mc.pool_id = p.id
       JOIN Lockers l ON mc.locker_id = l.id
       WHERE mc.user_id = ?
       LIMIT 1`,
			[userId]
		);

		// Format the response
		res.json({
			hasCompletedTest: true,
			testResult: {
				id: result.id,
				score: result.score,
				levelDetermined: result.level_determined,
				preferences: result.preferences ? JSON.parse(result.preferences) : {},
				completionDate: result.completion_date,
			},
			membershipInfo:
				memberCards.length > 0
					? {
							poolId: memberCards[0].pool_id,
							poolName: memberCards[0].pool_name,
							poolAddress: memberCards[0].pool_address,
							poolDescription: memberCards[0].pool_description,
							lockerId: memberCards[0].locker_id,
							lockerNumber: memberCards[0].locker_number,
							cardNumber: memberCards[0].card_number,
							issueDate: memberCards[0].issue_date,
							expiryDate: memberCards[0].expiry_date,
					  }
					: null,
		});
	} catch (error) {
		console.error("Error fetching test results:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching test results",
		});
	}
};

// Get user's membership card
exports.getMembershipCard = async (req, res) => {
	try {
		const userId = req.userId; // From auth middleware

		const [hasTest] = await pool.execute(`SELECT 1 FROM TestResults WHERE user_id = ? LIMIT 1`, [userId]);
		if (hasTest.length === 0) {
			return res.status(403).json({
				message: "Veuillez d'abord compléter le quiz pour accéder à votre carte.",
			});
		}

		// Get membership card data
		const [cards] = await pool.execute(
			`SELECT mc.id, mc.card_number, mc.issue_date, mc.expiry_date,
       p.id as pool_id, p.name as pool_name, p.address as pool_address,
       l.id as locker_id, l.locker_number,
       u.first_name, u.last_name, u.photo_id, u.creation_date,
       tr.level_determined
       FROM MemberCards mc
       JOIN Pools p ON mc.pool_id = p.id
       JOIN Lockers l ON mc.locker_id = l.id
       JOIN Users u ON mc.user_id = u.id
       LEFT JOIN TestResults tr ON tr.user_id = mc.user_id
       WHERE mc.user_id = ?
       ORDER BY tr.completion_date DESC
       LIMIT 1`,
			[userId]
		);

		if (cards.length === 0) {
			return res.status(404).json({
				message: "Membership card not found",
			});
		}

		const card = cards[0];

		// Format the response
		res.json({
			id: card.id,
			cardNumber: card.card_number,
			issueDate: card.issue_date,
			expiryDate: card.expiry_date,
			pool: {
				id: card.pool_id,
				name: card.pool_name,
				address: card.pool_address,
			},
			locker: {
				id: card.locker_id,
				number: card.locker_number,
			},
			user: {
				firstName: card.first_name,
				lastName: card.last_name,
				photoId: card.photo_id,
				memberSince: formatDate(card.creation_date),
			},
			swimmerType: card.level_determined || "Not determined",
		});
	} catch (error) {
		console.error("Error fetching membership card:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching membership card",
		});
	}
};
