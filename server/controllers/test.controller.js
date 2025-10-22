// server/controllers/test.controller.js
const { pool } = require("../models/db");
const { calculateAge, generateRandomString } = require("../utils/helpers");

// Get quiz questions
exports.getQuestions = (req, res) => {
	try {
		// In a real implementation, you would fetch questions from the database
		// For now, we'll return a success message since questions are stored client-side
		res.status(200).json({
			message: "Questions are available client-side",
		});
	} catch (error) {
		console.error("Error fetching questions:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching quiz questions",
		});
	}
};

// Submit quiz results
exports.submitResults = async (req, res) => {
	try {
		const userId = req.userId; // From auth middleware
		const { answers, score, swimmerType, preferences = {} } = req.body;

		// Validate required fields
		if (!answers || !score || !swimmerType) {
			return res.status(400).json({
				message: "Answers, score, and swimmer type are required",
			});
		}

		// Start a database transaction
		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Get user age for pool assignment
			const [users] = await connection.query("SELECT date_of_birth FROM Users WHERE id = ?", [userId]);

			if (users.length === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "User not found",
				});
			}

			const userAge = calculateAge(users[0].date_of_birth);

			// Save test results
			const [resultInsert] = await connection.query(
				`INSERT INTO TestResults 
         (user_id, score, level_determined, preferences) 
         VALUES (?, ?, ?, ?)`,
				[userId, score, swimmerType, JSON.stringify(preferences)]
			);

			// Determine appropriate pool based on score and age
			// This logic should match the client-side assignment rules
			let poolId;
			if (score >= 31 && userAge >= 12) {
				// Olympic Pool - high score, older than 12
				poolId = 1;
			} else if (score >= 16 && userAge >= 8) {
				// Municipal Aquatic Center - medium score, older than 8
				poolId = 3;
			} else if (userAge >= 18) {
				// Aqua Wellness - adults of any level
				poolId = 4;
			} else {
				// Family Aquatic Center - default for beginners and children
				poolId = 2;
			}

			// Find an available locker in the assigned pool
			const [lockers] = await connection.query("SELECT id, locker_number FROM Lockers WHERE pool_id = ? AND is_assigned = FALSE LIMIT 1", [poolId]);

			if (lockers.length === 0) {
				// No available lockers, try to find in another pool
				const [alternativeLockers] = await connection.query("SELECT id, locker_number, pool_id FROM Lockers WHERE is_assigned = FALSE LIMIT 1");

				if (alternativeLockers.length === 0) {
					await connection.rollback();
					connection.release();
					return res.status(409).json({
						message: "No lockers available in any pool. Please contact an administrator.",
					});
				}

				// Use alternative locker and pool
				poolId = alternativeLockers[0].pool_id;
				var lockerId = alternativeLockers[0].id;
				var lockerNumber = alternativeLockers[0].locker_number;
			} else {
				// Use locker from assigned pool
				var lockerId = lockers[0].id;
				var lockerNumber = lockers[0].locker_number;
			}

			// Mark the locker as assigned
			await connection.query("UPDATE Lockers SET is_assigned = TRUE, user_id = ? WHERE id = ?", [userId, lockerId]);

			// Generate a unique card number
			const cardNumber = "CP-" + generateRandomString(6).toUpperCase();

			// Create membership card
			await connection.query(
				`INSERT INTO MemberCards 
         (user_id, pool_id, locker_id, card_number) 
         VALUES (?, ?, ?, ?)`,
				[userId, poolId, lockerId, cardNumber]
			);

			// Get pool details
			const [pools] = await connection.query("SELECT name, address, description FROM Pools WHERE id = ?", [poolId]);

			// Commit the transaction
			await connection.commit();
			connection.release();

			res.status(201).json({
				message: "Test results and membership recorded successfully",
				results: {
					testId: resultInsert.insertId,
					score,
					swimmerType,
					completionDate: new Date(),
				},
				membership: {
					cardNumber,
					pool: {
						id: poolId,
						name: pools[0].name,
						address: pools[0].address,
						description: pools[0].description,
					},
					locker: {
						id: lockerId,
						number: lockerNumber,
					},
					issueDate: new Date(),
					expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
				},
			});
		} catch (error) {
			// Rollback in case of error
			await connection.rollback();
			connection.release();
			throw error;
		}
	} catch (error) {
		console.error("Error submitting test results:", error);
		res.status(500).json({
			message: error.message || "Error occurred while submitting test results",
		});
	}
};

// Get a user's test history
exports.getTestHistory = async (req, res) => {
	try {
		const userId = req.userId; // From auth middleware

		// Get all test results for the user, ordered by completion date
		const [results] = await pool.query(
			`SELECT id, score, level_determined, preferences, completion_date
       FROM TestResults
       WHERE user_id = ?
       ORDER BY completion_date DESC`,
			[userId]
		);

		res.status(200).json({
			message: "Test history retrieved successfully",
			testHistory: results.map((result) => ({
				id: result.id,
				score: result.score,
				swimmerType: result.level_determined,
				preferences: result.preferences ? JSON.parse(result.preferences) : {},
				completionDate: result.completion_date,
			})),
		});
	} catch (error) {
		console.error("Error retrieving test history:", error);
		res.status(500).json({
			message: error.message || "Error occurred while retrieving test history",
		});
	}
};

// Reset test results (allows admin or user to retake the test)
exports.resetTest = async (req, res) => {
	try {
		const { userId } = req.params;
		const requestingUserId = req.userId; // From auth middleware
		const isAdmin = req.userRole === "admin";

		// Only admins can reset other users' tests
		if (parseInt(userId) !== requestingUserId && !isAdmin) {
			return res.status(403).json({
				message: "You can only reset your own test results",
			});
		}

		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Get user's membership card and locker
			const [cards] = await connection.query(
				`SELECT mc.id, mc.locker_id
         FROM MemberCards mc
         WHERE mc.user_id = ?`,
				[userId]
			);

			// Free up assigned locker
			if (cards.length > 0) {
				await connection.query("UPDATE Lockers SET is_assigned = FALSE, user_id = NULL WHERE id = ?", [cards[0].locker_id]);

				// Delete membership card
				await connection.query("DELETE FROM MemberCards WHERE id = ?", [cards[0].id]);
			}

			// Delete test results
			await connection.query("DELETE FROM TestResults WHERE user_id = ?", [userId]);

			await connection.commit();
			connection.release();

			res.status(200).json({
				message: "Test results and membership reset successfully",
			});
		} catch (error) {
			await connection.rollback();
			connection.release();
			throw error;
		}
	} catch (error) {
		console.error("Error resetting test results:", error);
		res.status(500).json({
			message: error.message || "Error occurred while resetting test results",
		});
	}
};
