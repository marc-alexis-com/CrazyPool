// server/controllers/admin.controller.js
const bcrypt = require("bcrypt");
const { pool } = require("../models/db");
const { formatDate, generateRandomString } = require("../utils/helpers");
const { getImageUrl } = require("../middleware/upload.middleware");

// Dashboard Statistics
exports.getDashboardStats = async (req, res) => {
	try {
		// Get users statistics
		const [usersStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalUsers,
        SUM(CASE WHEN user_type = 'member' THEN 1 ELSE 0 END) as regularUsers,
        SUM(CASE WHEN user_type = 'admin' THEN 1 ELSE 0 END) as adminUsers,
        SUM(CASE WHEN creation_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as newUsers
      FROM 
        Users
    `);

		// Get pools statistics
		const [poolsStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalPools,
        SUM(capacity) as totalCapacity
      FROM 
        Pools
    `);

		// Get member cards (users with pool assignments)
		const [memberStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalMembers,
        COUNT(DISTINCT pool_id) as poolsWithMembers
      FROM 
        MemberCards
    `);

		// Get test statistics
		const [testStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalTests,
        AVG(score) as averageScore,
        SUM(CASE WHEN level_determined = 'Turtle' THEN 1 ELSE 0 END) as turtleCount,
        SUM(CASE WHEN level_determined = 'Dolphin' THEN 1 ELSE 0 END) as dolphinCount,
        SUM(CASE WHEN level_determined = 'Shark' THEN 1 ELSE 0 END) as sharkCount,
        SUM(CASE WHEN level_determined = 'Whale' THEN 1 ELSE 0 END) as whaleCount
      FROM 
        TestResults
    `);

		// Get locker statistics
		const [lockerStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalLockers,
        SUM(CASE WHEN is_assigned = 0 THEN 1 ELSE 0 END) as availableLockers
      FROM 
        Lockers
    `);

		// Get pool occupancy data
		const [poolsData] = await pool.query(`
      SELECT 
        p.id, 
        p.name, 
        p.capacity,
        COUNT(mc.id) as members
      FROM 
        Pools p
      LEFT JOIN 
        MemberCards mc ON p.id = mc.pool_id
      GROUP BY 
        p.id, p.name, p.capacity
    `);

		// Calculate occupancy percentage
		const totalMembers = memberStats[0].totalMembers || 0;
		const totalCapacity = poolsStats[0].totalCapacity || 1; // Avoid division by zero
		const averageOccupancy = Math.round((totalMembers / totalCapacity) * 100);

		// Format swimmer types for chart
		const swimmerTypes = {
			Turtle: testStats[0].turtleCount || 0,
			Dolphin: testStats[0].dolphinCount || 0,
			Shark: testStats[0].sharkCount || 0,
			Whale: testStats[0].whaleCount || 0,
		};

		// Return formatted statistics
		res.json({
			userStats: {
				totalUsers: usersStats[0].totalUsers || 0,
				regularUsers: usersStats[0].regularUsers || 0,
				adminUsers: usersStats[0].adminUsers || 0,
				newUsers: usersStats[0].newUsers || 0,
			},
			poolStats: {
				totalPools: poolsStats[0].totalPools || 0,
				totalCapacity: poolsStats[0].totalCapacity || 0,
				averageOccupancy,
				availableLockers: lockerStats[0].availableLockers || 0,
			},
			testStats: {
				totalTests: testStats[0].totalTests || 0,
				averageScore: parseFloat(testStats[0].averageScore || 0).toFixed(1),
				swimmerTypes,
			},
			poolsData: poolsData.map((pool) => ({
				id: pool.id,
				name: pool.name,
				capacity: pool.capacity,
				members: pool.members || 0,
			})),
			totalMembers,
		});
	} catch (error) {
		console.error("Error fetching dashboard statistics:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching dashboard statistics",
		});
	}
};

// User Management
exports.getUsers = async (req, res) => {
	try {
		// Get all users with their pool assignment
		const [users] = await pool.query(`
      SELECT 
        u.id, u.username, u.email, u.first_name, u.last_name, 
        u.date_of_birth, u.photo_id, u.user_type, u.creation_date,
        mc.pool_id, p.name as pool_name
      FROM 
        Users u
      LEFT JOIN 
        MemberCards mc ON u.id = mc.user_id
      LEFT JOIN 
        Pools p ON mc.pool_id = p.id
      ORDER BY 
        u.creation_date DESC
    `);

		// Format user data
		const formattedUsers = users.map((user) => ({
			id: user.id,
			username: user.username,
			email: user.email,
			firstName: user.first_name,
			lastName: user.last_name,
			dateOfBirth: formatDate(user.date_of_birth),
			photoId: user.photo_id,
			userType: user.user_type,
			creationDate: user.creation_date,
			poolId: user.pool_id,
			pool: user.pool_name,
		}));

		res.json(formattedUsers);
	} catch (error) {
		console.error("Error fetching users:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching users",
		});
	}
};

exports.getUserById = async (req, res) => {
	try {
		const userId = req.params.id;

		// Get user data
		const [users] = await pool.query(
			`
      SELECT 
        u.id, u.username, u.email, u.first_name, u.last_name, 
        u.date_of_birth, u.photo_id, u.user_type, u.creation_date
      FROM 
        Users u
      WHERE 
        u.id = ?
    `,
			[userId]
		);

		if (users.length === 0) {
			return res.status(404).json({
				message: "User not found",
			});
		}

		const user = users[0];

		// Get user's test results
		const [testResults] = await pool.query(
			`
      SELECT 
        id, score, level_determined, preferences, completion_date
      FROM 
        TestResults
      WHERE 
        user_id = ?
      ORDER BY 
        completion_date DESC
      LIMIT 1
    `,
			[userId]
		);

		// Get membership information if available
		const [memberCards] = await pool.query(
			`
      SELECT 
        mc.id, mc.card_number, mc.issue_date, mc.expiry_date,
        p.id as pool_id, p.name as pool_name, 
        l.id as locker_id, l.locker_number
      FROM 
        MemberCards mc
      JOIN 
        Pools p ON mc.pool_id = p.id
      JOIN 
        Lockers l ON mc.locker_id = l.id
      WHERE 
        mc.user_id = ?
      LIMIT 1
    `,
			[userId]
		);

		// Format response
		const userData = {
			id: user.id,
			username: user.username,
			email: user.email,
			firstName: user.first_name,
			lastName: user.last_name,
			dateOfBirth: formatDate(user.date_of_birth),
			photoId: user.photo_id,
			userType: user.user_type,
			creationDate: user.creation_date,
			testResult:
				testResults.length > 0
					? {
							id: testResults[0].id,
							score: testResults[0].score,
							levelDetermined: testResults[0].level_determined,
							preferences: testResults[0].preferences ? JSON.parse(testResults[0].preferences) : {},
							completionDate: testResults[0].completion_date,
					  }
					: null,
			membershipInfo:
				memberCards.length > 0
					? {
							id: memberCards[0].id,
							cardNumber: memberCards[0].card_number,
							issueDate: memberCards[0].issue_date,
							expiryDate: memberCards[0].expiry_date,
							poolId: memberCards[0].pool_id,
							poolName: memberCards[0].pool_name,
							lockerId: memberCards[0].locker_id,
							lockerNumber: memberCards[0].locker_number,
					  }
					: null,
		};

		res.json(userData);
	} catch (error) {
		console.error("Error fetching user details:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching user details",
		});
	}
};

exports.createUser = async (req, res) => {
	try {
		const { username, email, password, firstName, lastName, dateOfBirth, photoId, userType } = req.body;

		// Validate required fields
		if (!username || !email || !password || !firstName || !lastName || !dateOfBirth) {
			return res.status(400).json({
				message: "All fields are required",
			});
		}

		// Check if username already exists
		const [existingUsers] = await pool.query("SELECT id FROM Users WHERE username = ?", [username]);

		if (existingUsers.length > 0) {
			return res.status(400).json({
				message: "Username is already taken",
			});
		}

		// Check if email already exists
		const [existingEmails] = await pool.query("SELECT id FROM Users WHERE email = ?", [email]);

		if (existingEmails.length > 0) {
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
       (username, password, email, first_name, last_name, date_of_birth, photo_id, user_type) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
			[username, hashedPassword, email, firstName, lastName, dateOfBirth, photoId || 1, userType || "member"]
		);

		if (result.affectedRows === 1) {
			// Return user data (without password)
			res.status(201).json({
				message: "User created successfully",
				user: {
					id: result.insertId,
					username,
					email,
					firstName,
					lastName,
					dateOfBirth: formatDate(dateOfBirth),
					photoId: photoId || 1,
					userType: userType || "member",
					creationDate: new Date(),
				},
			});
		} else {
			throw new Error("Failed to create user");
		}
	} catch (error) {
		console.error("Error creating user:", error);
		res.status(500).json({
			message: error.message || "Error occurred while creating user",
		});
	}
};

exports.updateUser = async (req, res) => {
	try {
		const userId = req.params.id;
		const { firstName, lastName, email, dateOfBirth, photoId, userType } = req.body;

		// Validate required fields
		if (!firstName || !lastName || !email || !dateOfBirth) {
			return res.status(400).json({
				message: "Required fields are missing",
			});
		}

		// Check if email is already in use by another user
		const [emailUsers] = await pool.query("SELECT id FROM Users WHERE email = ? AND id != ?", [email, userId]);

		if (emailUsers.length > 0) {
			return res.status(400).json({
				message: "Email is already in use by another user",
			});
		}

		// Update user
		const [result] = await pool.execute(
			`UPDATE Users 
       SET first_name = ?, last_name = ?, email = ?, date_of_birth = ?, photo_id = ?, user_type = ? 
       WHERE id = ?`,
			[firstName, lastName, email, dateOfBirth, photoId, userType, userId]
		);

		if (result.affectedRows === 0) {
			return res.status(404).json({
				message: "User not found",
			});
		}

		// Get updated user data
		const [users] = await pool.query(
			`SELECT id, username, email, first_name, last_name, date_of_birth, photo_id, user_type, creation_date 
       FROM Users WHERE id = ?`,
			[userId]
		);

		res.json({
			message: "User updated successfully",
			user: {
				id: users[0].id,
				username: users[0].username,
				email: users[0].email,
				firstName: users[0].first_name,
				lastName: users[0].last_name,
				dateOfBirth: formatDate(users[0].date_of_birth),
				photoId: users[0].photo_id,
				userType: users[0].user_type,
				creationDate: users[0].creation_date,
			},
		});
	} catch (error) {
		console.error("Error updating user:", error);
		res.status(500).json({
			message: error.message || "Error occurred while updating user",
		});
	}
};

exports.deleteUser = async (req, res) => {
	try {
		const userId = req.params.id;

		// Start a transaction
		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Check if user exists
			const [users] = await connection.query("SELECT id, username FROM Users WHERE id = ?", [userId]);

			if (users.length === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "User not found",
				});
			}

			// Get user's locker
			const [memberCards] = await connection.query("SELECT locker_id FROM MemberCards WHERE user_id = ?", [userId]);

			// Free up assigned locker if any
			if (memberCards.length > 0) {
				await connection.query("UPDATE Lockers SET is_assigned = FALSE, user_id = NULL WHERE id = ?", [memberCards[0].locker_id]);

				// Delete membership card
				await connection.query("DELETE FROM MemberCards WHERE user_id = ?", [userId]);
			}

			// Delete test results
			await connection.query("DELETE FROM TestResults WHERE user_id = ?", [userId]);

			// Delete user
			const [result] = await connection.query("DELETE FROM Users WHERE id = ?", [userId]);

			if (result.affectedRows === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "User not found",
				});
			}

			await connection.commit();
			connection.release();

			res.json({
				message: `User ${users[0].username} has been deleted successfully`,
			});
		} catch (error) {
			await connection.rollback();
			connection.release();
			throw error;
		}
	} catch (error) {
		console.error("Error deleting user:", error);
		res.status(500).json({
			message: error.message || "Error occurred while deleting user",
		});
	}
};

exports.resetUserPassword = async (req, res) => {
	try {
		const userId = req.params.id;
		const { newPassword } = req.body;

		if (!newPassword || newPassword.length < 6) {
			return res.status(400).json({
				message: "New password must be at least 6 characters long",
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
			message: "Password has been reset successfully",
		});
	} catch (error) {
		console.error("Error resetting password:", error);
		res.status(500).json({
			message: error.message || "Error occurred while resetting password",
		});
	}
};

// Pool Management
exports.getPools = async (req, res) => {
	try {
		// Get all pools with membership counts
		const [pools] = await pool.query(`
      SELECT 
        p.id, p.name, p.address, p.description, p.capacity, p.image_path, p.level_required,
        COUNT(DISTINCT mc.id) as current_members,
        (SELECT COUNT(*) FROM Lockers l WHERE l.pool_id = p.id AND l.is_assigned = FALSE) as available_lockers
      FROM 
        Pools p
      LEFT JOIN 
        MemberCards mc ON p.id = mc.pool_id
      GROUP BY 
        p.id, p.name, p.address, p.description, p.capacity, p.image_path, p.level_required
      ORDER BY 
        p.name
    `);

		// Format pool data
		const formattedPools = pools.map((pool) => ({
			id: pool.id,
			name: pool.name,
			address: pool.address,
			description: pool.description,
			capacity: pool.capacity,
			imagePath: pool.image_path,
			levelRequired: pool.level_required,
			currentMembers: parseInt(pool.current_members) || 0,
			availableLockers: parseInt(pool.available_lockers) || 0,
		}));

		res.json(formattedPools);
	} catch (error) {
		console.error("Error fetching pools:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching pools",
		});
	}
};

exports.getPoolById = async (req, res) => {
	try {
		const poolId = req.params.id;

		// Get pool data - rename the database connection variable to avoid conflict
		const [pools] = await pool.query(
			`
      SELECT 
        p.id, p.name, p.address, p.description, p.capacity, p.image_path, p.level_required,
        COUNT(DISTINCT mc.id) as current_members,
        (SELECT COUNT(*) FROM Lockers l WHERE l.pool_id = p.id AND l.is_assigned = FALSE) as available_lockers
      FROM 
        Pools p
      LEFT JOIN 
        MemberCards mc ON p.id = mc.pool_id
      WHERE 
        p.id = ?
      GROUP BY 
        p.id, p.name, p.address, p.description, p.capacity, p.image_path, p.level_required
    `,
			[poolId]
		);

		if (pools.length === 0) {
			return res.status(404).json({
				message: "Pool not found",
			});
		}

		// Use a different variable name here to avoid the naming conflict
		const poolData = pools[0];

		// Format response
		const response = {
			id: poolData.id,
			name: poolData.name,
			address: poolData.address,
			description: poolData.description,
			capacity: poolData.capacity,
			imagePath: poolData.image_path,
			levelRequired: poolData.level_required,
			currentMembers: parseInt(poolData.current_members) || 0,
			availableLockers: parseInt(poolData.available_lockers) || 0,
		};

		res.json(response);
	} catch (error) {
		console.error("Error fetching pool details:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching pool details",
		});
	}
};

exports.createPool = async (req, res) => {
	try {
		const { name, address, description, capacity, levelRequired, imagePath } = req.body;

		// Validate required fields
		if (!name || !address || !description || !capacity) {
			return res.status(400).json({
				message: "Name, address, description, and capacity are required",
			});
		}

		// Create new pool
		const [result] = await pool.execute(
			`INSERT INTO Pools 
       (name, address, description, capacity, level_required, image_path) 
       VALUES (?, ?, ?, ?, ?, ?)`,
			[name, address, description, capacity, levelRequired || 0, imagePath || null]
		);

		if (result.affectedRows === 1) {
			// Return pool data
			res.status(201).json({
				message: "Pool created successfully",
				pool: {
					id: result.insertId,
					name,
					address,
					description,
					capacity,
					levelRequired: levelRequired || 0,
					imagePath: imagePath || null,
					currentMembers: 0,
					availableLockers: 0,
				},
			});
		} else {
			throw new Error("Failed to create pool");
		}
	} catch (error) {
		console.error("Error creating pool:", error);
		res.status(500).json({
			message: error.message || "Error occurred while creating pool",
		});
	}
};

exports.updatePool = async (req, res) => {
	try {
		const poolId = req.params.id;
		const { name, address, description, capacity, levelRequired, imagePath } = req.body;

		// Validate required fields
		if (!name || !address || !description || !capacity) {
			return res.status(400).json({
				message: "Name, address, description, and capacity are required",
			});
		}

		// First check if pool exists
		const [existingPools] = await pool.query("SELECT id FROM Pools WHERE id = ?", [poolId]);

		if (existingPools.length === 0) {
			return res.status(404).json({
				message: "Pool not found",
			});
		}

		// Update pool with explicit conversion of numeric values
		const [result] = await pool.execute(
			`UPDATE Pools 
       SET name = ?, address = ?, description = ?, capacity = ?, level_required = ?, image_path = ? 
       WHERE id = ?`,
			[name, address, description, parseInt(capacity) || 0, parseInt(levelRequired) || 0, imagePath, poolId]
		);

		if (result.affectedRows === 0) {
			return res.status(404).json({
				message: "Pool not found",
			});
		}

		// Get updated pool data
		const [pools] = await pool.query(`SELECT * FROM Pools WHERE id = ?`, [poolId]);

		const updatedPool = pools[0];

		res.json({
			message: "Pool updated successfully",
			pool: {
				id: updatedPool.id,
				name: updatedPool.name,
				address: updatedPool.address,
				description: updatedPool.description,
				capacity: updatedPool.capacity,
				imagePath: updatedPool.image_path,
				levelRequired: updatedPool.level_required,
			},
		});
	} catch (error) {
		console.error("Error updating pool:", error);
		res.status(500).json({
			message: error.message || "Error occurred while updating pool",
		});
	}
};

exports.deletePool = async (req, res) => {
	try {
		const poolId = req.params.id;

		// Start a transaction
		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Check if pool exists
			const [pools] = await connection.query("SELECT id, name FROM Pools WHERE id = ?", [poolId]);

			if (pools.length === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "Pool not found",
				});
			}

			// Check if pool has members
			const [memberCards] = await connection.query("SELECT COUNT(*) as memberCount FROM MemberCards WHERE pool_id = ?", [poolId]);

			const memberCount = memberCards[0].memberCount;

			if (memberCount > 0) {
				// Pool has members, cannot delete
				await connection.rollback();
				connection.release();
				return res.status(400).json({
					message: `Cannot delete pool: ${memberCount} members are currently assigned to this pool. Please reassign them first.`,
				});
			}

			// Delete lockers
			await connection.query("DELETE FROM Lockers WHERE pool_id = ?", [poolId]);

			// Delete pool
			const [result] = await connection.query("DELETE FROM Pools WHERE id = ?", [poolId]);

			if (result.affectedRows === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "Pool not found",
				});
			}

			await connection.commit();
			connection.release();

			res.json({
				message: `Pool ${pools[0].name} has been deleted successfully`,
			});
		} catch (error) {
			await connection.rollback();
			connection.release();
			throw error;
		}
	} catch (error) {
		console.error("Error deleting pool:", error);
		res.status(500).json({
			message: error.message || "Error occurred while deleting pool",
		});
	}
};

exports.getPoolMembers = async (req, res) => {
	try {
		const poolId = req.params.id;

		// Check if pool exists
		const [pools] = await pool.query("SELECT id FROM Pools WHERE id = ?", [poolId]);

		if (pools.length === 0) {
			return res.status(404).json({
				message: "Pool not found",
			});
		}

		// Get members assigned to this pool
		const [members] = await pool.query(
			`
      SELECT 
        u.id, u.username, u.email, u.first_name, u.last_name, u.photo_id, u.creation_date,
        mc.card_number, mc.issue_date, mc.expiry_date,
        l.locker_number,
        tr.level_determined as swimmer_type
      FROM 
        MemberCards mc
      JOIN 
        Users u ON mc.user_id = u.id
      JOIN 
        Lockers l ON mc.locker_id = l.id
      LEFT JOIN 
        (SELECT user_id, level_determined FROM TestResults ORDER BY completion_date DESC LIMIT 1) tr 
        ON u.id = tr.user_id
      WHERE 
        mc.pool_id = ?
      ORDER BY 
        u.last_name, u.first_name
    `,
			[poolId]
		);

		// Format member data
		const formattedMembers = members.map((member) => ({
			id: member.id,
			username: member.username,
			email: member.email,
			firstName: member.first_name,
			lastName: member.last_name,
			photoId: member.photo_id,
			cardNumber: member.card_number,
			lockerNumber: member.locker_number,
			swimmerType: member.swimmer_type || "Not determined",
			issueDate: member.issue_date,
			expiryDate: member.expiry_date,
			memberSince: member.creation_date,
		}));

		res.json(formattedMembers);
	} catch (error) {
		console.error("Error fetching pool members:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching pool members",
		});
	}
};

// Locker Management
exports.getPoolLockers = async (req, res) => {
	try {
		const poolId = req.params.id;

		// Check if pool exists
		const [pools] = await pool.query("SELECT id FROM Pools WHERE id = ?", [poolId]);

		if (pools.length === 0) {
			return res.status(404).json({
				message: "Pool not found",
			});
		}

		// Get lockers for this pool
		const [lockers] = await pool.query(
			`
      SELECT 
        l.id, l.locker_number, l.is_assigned, l.user_id,
        u.username, u.first_name, u.last_name
      FROM 
        Lockers l
      LEFT JOIN 
        Users u ON l.user_id = u.id
      WHERE 
        l.pool_id = ?
      ORDER BY 
        l.locker_number
    `,
			[poolId]
		);

		// Format locker data
		const formattedLockers = lockers.map((locker) => ({
			id: locker.id,
			lockerNumber: locker.locker_number,
			isAssigned: locker.is_assigned === 1,
			userId: locker.user_id,
			username: locker.username,
			userFullName: locker.first_name && locker.last_name ? `${locker.first_name} ${locker.last_name}` : null,
		}));

		res.json(formattedLockers);
	} catch (error) {
		console.error("Error fetching pool lockers:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching pool lockers",
		});
	}
};

exports.addPoolLockers = async (req, res) => {
	try {
		const poolId = req.params.id;
		console.log(`Adding lockers to pool ID: ${poolId}`, req.body);

		const { startNumber, count, prefix } = req.body;

		// Validate required fields
		if (startNumber === undefined || count === undefined) {
			return res.status(400).json({
				message: "Start number and count are required",
			});
		}

		// Parse values with defaults
		const startNum = parseInt(startNumber) || 1;
		const countNum = parseInt(count) || 0;
		const prefixStr = prefix || "";

		if (countNum <= 0 || countNum > 100) {
			return res.status(400).json({
				message: "Count must be between 1 and 100",
			});
		}

		// Check if pool exists
		const [pools] = await pool.query("SELECT id, name FROM Pools WHERE id = ?", [poolId]);

		if (pools.length === 0) {
			console.log(`Pool with ID ${poolId} not found in database`);
			return res.status(404).json({
				message: "Pool not found",
			});
		}

		console.log(`Found pool: ${pools[0].name} (ID: ${pools[0].id})`);

		// Add lockers - simplified approach without transaction for reliability
		const addedLockers = [];

		for (let i = 0; i < countNum; i++) {
			const lockerNumber = `${prefixStr}${startNum + i}`;

			try {
				// Check if locker number already exists
				const [existingLockers] = await pool.query("SELECT id FROM Lockers WHERE pool_id = ? AND locker_number = ?", [poolId, lockerNumber]);

				if (existingLockers.length > 0) {
					console.log(`Locker ${lockerNumber} already exists for pool ${poolId}, skipping`);
					continue;
				}

				// Add new locker
				const [result] = await pool.execute("INSERT INTO Lockers (pool_id, locker_number, is_assigned) VALUES (?, ?, FALSE)", [poolId, lockerNumber]);

				if (result.affectedRows === 1) {
					console.log(`Added locker ${lockerNumber} to pool ${poolId}`);
					addedLockers.push({
						id: result.insertId,
						lockerNumber,
						isAssigned: false,
						userId: null,
						username: null,
						userFullName: null,
					});
				}
			} catch (err) {
				console.error(`Error adding locker ${lockerNumber}:`, err.message);
				// Continue with the next locker instead of failing completely
			}
		}

		// Always return a success message
		const message = addedLockers.length > 0 ? `${addedLockers.length} lockers added successfully` : "No new lockers were added";

		res.status(200).json({
			message,
			lockers: addedLockers,
		});
	} catch (error) {
		console.error("Error adding lockers:", error);
		res.status(500).json({
			message: error.message || "Error occurred while adding lockers",
		});
	}
};

exports.assignLocker = async (req, res) => {
	try {
		const lockerId = req.params.id;
		const { userId } = req.body;

		if (!userId) {
			return res.status(400).json({
				message: "User ID is required",
			});
		}

		// Check if locker exists
		const [lockers] = await pool.query("SELECT id, pool_id, is_assigned FROM Lockers WHERE id = ?", [lockerId]);

		if (lockers.length === 0) {
			return res.status(404).json({
				message: "Locker not found",
			});
		}

		const locker = lockers[0];

		if (locker.is_assigned) {
			return res.status(400).json({
				message: "Locker is already assigned",
			});
		}

		// Check if user exists
		const [users] = await pool.query("SELECT id FROM Users WHERE id = ?", [userId]);

		if (users.length === 0) {
			return res.status(404).json({
				message: "User not found",
			});
		}

		// Check if user already has a membership card
		const [memberCards] = await pool.query("SELECT id FROM MemberCards WHERE user_id = ?", [userId]);

		if (memberCards.length > 0) {
			return res.status(400).json({
				message: "User already has a membership card. Please remove it first.",
			});
		}

		// Start a transaction
		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Assign locker to user
			await connection.execute("UPDATE Lockers SET is_assigned = TRUE, user_id = ? WHERE id = ?", [userId, lockerId]);

			// Generate a unique card number
			const cardNumber = "CP-" + generateRandomString(6).toUpperCase();

			// Create a membership card
			await connection.execute("INSERT INTO MemberCards (user_id, pool_id, locker_id, card_number) VALUES (?, ?, ?, ?)", [userId, locker.pool_id, lockerId, cardNumber]);

			await connection.commit();
			connection.release();

			res.json({
				message: "Locker assigned successfully and membership card created",
				lockerAssignment: {
					lockerId,
					userId,
					cardNumber,
				},
			});
		} catch (error) {
			await connection.rollback();
			connection.release();
			throw error;
		}
	} catch (error) {
		console.error("Error assigning locker:", error);
		res.status(500).json({
			message: error.message || "Error occurred while assigning locker",
		});
	}
};

exports.unassignLocker = async (req, res) => {
	try {
		const lockerId = req.params.id;

		// Check if locker exists
		const [lockers] = await pool.query("SELECT id, user_id, is_assigned FROM Lockers WHERE id = ?", [lockerId]);

		if (lockers.length === 0) {
			return res.status(404).json({
				message: "Locker not found",
			});
		}

		const locker = lockers[0];

		if (!locker.is_assigned || !locker.user_id) {
			return res.status(400).json({
				message: "Locker is not assigned to any user",
			});
		}

		// Start a transaction
		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Delete membership card associated with this locker
			await connection.execute("DELETE FROM MemberCards WHERE user_id = ? AND locker_id = ?", [locker.user_id, lockerId]);

			// Unassign locker
			await connection.execute("UPDATE Lockers SET is_assigned = FALSE, user_id = NULL WHERE id = ?", [lockerId]);

			await connection.commit();
			connection.release();

			res.json({
				message: "Locker unassigned successfully and membership card removed",
			});
		} catch (error) {
			await connection.rollback();
			connection.release();
			throw error;
		}
	} catch (error) {
		console.error("Error unassigning locker:", error);
		res.status(500).json({
			message: error.message || "Error occurred while unassigning locker",
		});
	}
};

// Recent Activities
exports.getRecentActivities = async (req, res) => {
	try {
		// D'abord, vérifiez si la table Activities existe
		const [tables] = await pool.query(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'Activities'
    `);

		// Si la table n'existe pas, retournez des données fictives
		if (tables.length === 0) {
			console.warn("Activities table does not exist. Returning mock data.");

			// Créer des activités fictives pour le développement
			const mockActivities = [
				{
					type: "registration",
					userId: 1,
					userName: "Admin User",
					userInitials: "AU",
					userPhotoId: 1,
					description: "Registered as new member",
					poolName: null,
					date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
				},
				{
					type: "quiz",
					userId: 2,
					userName: "John Doe",
					userInitials: "JD",
					userPhotoId: 2,
					description: "Completed test with score: 35, Level: Shark",
					poolName: "Olympic Pool",
					date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
				},
				{
					type: "assignment",
					userId: 3,
					userName: "Jane Smith",
					userInitials: "JS",
					userPhotoId: 3,
					description: "Assigned to Family Aquatic Center with locker #B005",
					poolName: "Family Aquatic Center",
					date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
				},
				{
					type: "admin",
					userId: 1,
					userName: "Admin User",
					userInitials: "AU",
					userPhotoId: 1,
					description: "Added new pool: Municipal Aquatic Center",
					poolName: "Municipal Aquatic Center",
					date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
				},
			];

			return res.json(mockActivities);
		}

		// Si la table existe, récupérez les vraies activités
		const [activities] = await pool.query(`
      SELECT 
        a.id,
        a.user_id,
        a.activity_type,
        a.description,
        a.timestamp,
        a.pool_id,
        u.username,
        u.first_name,
        u.last_name,
        u.photo_id,
        p.name as pool_name
      FROM 
        Activities a
      JOIN 
        Users u ON a.user_id = u.id
      LEFT JOIN 
        Pools p ON a.pool_id = p.id
      ORDER BY 
        a.timestamp DESC
      LIMIT 10
    `);

		// Formatez les activités pour le frontend
		const formattedActivities = activities.map((activity) => ({
			type: activity.activity_type,
			userId: activity.user_id,
			userName: `${activity.first_name} ${activity.last_name}`,
			userInitials: `${activity.first_name.charAt(0)}${activity.last_name.charAt(0)}`,
			userPhotoId: activity.photo_id,
			description: activity.description,
			poolName: activity.pool_name,
			poolId: activity.pool_id,
			date: activity.timestamp,
		}));

		res.json(formattedActivities);
	} catch (error) {
		console.error("Error fetching recent activities:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching recent activities",
		});
	}
};

// server/controllers/admin.controller.js
// Add the new test management methods to the existing controller

// Add these new methods to the admin.controller.js file

// Test Management - Update or create test results for a user
exports.updateTestResult = async (req, res) => {
	try {
		const userId = req.params.userId;
		const { testData, poolReassignment } = req.body;

		// Start a transaction
		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Check if user exists
			const [users] = await connection.query("SELECT id FROM Users WHERE id = ?", [userId]);

			if (users.length === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "User not found",
				});
			}

			// Check if user already has test results
			const [existingResults] = await connection.query("SELECT id FROM TestResults WHERE user_id = ? ORDER BY completion_date DESC LIMIT 1", [userId]);

			// Update or insert test results
			if (existingResults.length > 0) {
				// Update existing test result
				await connection.query(
					`UPDATE TestResults 
           SET score = ?, level_determined = ?, preferences = ?
           WHERE id = ?`,
					[testData.score, testData.swimmerType, JSON.stringify(testData.preferences || {}), existingResults[0].id]
				);
			} else {
				// Insert new test result
				await connection.query(
					`INSERT INTO TestResults 
           (user_id, score, level_determined, preferences)
           VALUES (?, ?, ?, ?)`,
					[userId, testData.score, testData.swimmerType, JSON.stringify(testData.preferences || {})]
				);
			}

			// Handle pool reassignment if requested
			if (poolReassignment) {
				// Get user's current membership card if any
				const [memberCards] = await connection.query("SELECT id, locker_id FROM MemberCards WHERE user_id = ?", [userId]);

				// If user has a membership card
				if (memberCards.length > 0) {
					// Free up the currently assigned locker
					await connection.query("UPDATE Lockers SET is_assigned = FALSE, user_id = NULL WHERE id = ?", [memberCards[0].locker_id]);

					// Delete current membership card
					await connection.query("DELETE FROM MemberCards WHERE id = ?", [memberCards[0].id]);
				}

				// Find an available locker - either specified or auto-assigned
				let lockerId;
				if (poolReassignment.lockerId) {
					// Use specified locker
					lockerId = poolReassignment.lockerId;

					// Mark locker as assigned
					await connection.query("UPDATE Lockers SET is_assigned = TRUE, user_id = ? WHERE id = ?", [userId, lockerId]);
				} else {
					// Find available locker automatically
					const [lockers] = await connection.query("SELECT id FROM Lockers WHERE pool_id = ? AND is_assigned = FALSE LIMIT 1", [poolReassignment.poolId]);

					if (lockers.length === 0) {
						await connection.rollback();
						connection.release();
						return res.status(409).json({
							message: "No available lockers in the selected pool",
						});
					}

					lockerId = lockers[0].id;

					// Mark locker as assigned
					await connection.query("UPDATE Lockers SET is_assigned = TRUE, user_id = ? WHERE id = ?", [userId, lockerId]);
				}

				// Generate a unique card number
				const cardNumber = "CP-" + generateRandomString(6).toUpperCase();

				// Create new membership card
				await connection.query(
					`INSERT INTO MemberCards 
           (user_id, pool_id, locker_id, card_number) 
           VALUES (?, ?, ?, ?)`,
					[userId, poolReassignment.poolId, lockerId, cardNumber]
				);
			}

			await connection.commit();
			connection.release();

			res.status(200).json({
				message: "Test results updated successfully",
			});
		} catch (error) {
			await connection.rollback();
			connection.release();
			throw error;
		}
	} catch (error) {
		console.error("Error updating test results:", error);
		res.status(500).json({
			message: error.message || "Error occurred while updating test results",
		});
	}
};

// Test Management - Reset test results for a user
exports.resetUserTest = async (req, res) => {
	try {
		const userId = req.params.userId;

		// Start a transaction
		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Check if user exists
			const [users] = await connection.query("SELECT id FROM Users WHERE id = ?", [userId]);

			if (users.length === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "User not found",
				});
			}

			// Get user's membership card and locker
			const [cards] = await connection.query("SELECT id, locker_id FROM MemberCards WHERE user_id = ?", [userId]);

			// Free up the assigned locker if any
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

// Ajoutez ces fonctions manquantes dans server/controllers/admin.controller.js

// Get all test results
exports.getTestResults = async (req, res) => {
	try {
		const [results] = await pool.query(`
      SELECT 
        tr.id, tr.user_id, tr.score, tr.level_determined, 
        tr.completion_date, u.first_name, u.last_name, u.username
      FROM 
        TestResults tr
      JOIN 
        Users u ON tr.user_id = u.id
      ORDER BY 
        tr.completion_date DESC
    `);

		// Format results
		const formattedResults = results.map((result) => ({
			id: result.id,
			userId: result.user_id,
			userName: `${result.first_name} ${result.last_name}`,
			username: result.username,
			score: result.score,
			swimmerType: result.level_determined,
			testDate: result.completion_date,
		}));

		res.json(formattedResults);
	} catch (error) {
		console.error("Error fetching test results:", error);
		res.status(500).json({
			message: error.message || "Error occurred while fetching test results",
		});
	}
};

// Reassign user to a different pool
exports.reassignUserPool = async (req, res) => {
	try {
		const userId = req.params.userId;
		const { poolId, lockerId } = req.body;

		if (!userId || !poolId) {
			return res.status(400).json({
				message: "User ID and Pool ID are required",
			});
		}

		// Start a transaction
		const connection = await pool.getConnection();
		await connection.beginTransaction();

		try {
			// Check if user exists
			const [users] = await connection.query("SELECT id FROM Users WHERE id = ?", [userId]);

			if (users.length === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "User not found",
				});
			}

			// Check if pool exists
			const [pools] = await connection.query("SELECT id FROM Pools WHERE id = ?", [poolId]);

			if (pools.length === 0) {
				await connection.rollback();
				connection.release();
				return res.status(404).json({
					message: "Pool not found",
				});
			}

			// Get user's current membership card if any
			const [memberCards] = await connection.query("SELECT id, locker_id FROM MemberCards WHERE user_id = ?", [userId]);

			// If user has a membership card
			if (memberCards.length > 0) {
				// Free up the currently assigned locker
				await connection.query("UPDATE Lockers SET is_assigned = FALSE, user_id = NULL WHERE id = ?", [memberCards[0].locker_id]);

				// Delete current membership card
				await connection.query("DELETE FROM MemberCards WHERE id = ?", [memberCards[0].id]);
			}

			// Find an available locker - either specified or auto-assigned
			let selectedLockerId;
			if (lockerId) {
				// Use specified locker
				const [lockerCheck] = await connection.query("SELECT id, is_assigned FROM Lockers WHERE id = ? AND pool_id = ?", [lockerId, poolId]);

				if (lockerCheck.length === 0) {
					await connection.rollback();
					connection.release();
					return res.status(404).json({
						message: "Specified locker not found in the selected pool",
					});
				}

				if (lockerCheck[0].is_assigned) {
					await connection.rollback();
					connection.release();
					return res.status(409).json({
						message: "Specified locker is already assigned to another user",
					});
				}

				selectedLockerId = lockerId;
			} else {
				// Find available locker automatically
				const [lockers] = await connection.query("SELECT id FROM Lockers WHERE pool_id = ? AND is_assigned = FALSE LIMIT 1", [poolId]);

				if (lockers.length === 0) {
					await connection.rollback();
					connection.release();
					return res.status(409).json({
						message: "No available lockers in the selected pool",
					});
				}

				selectedLockerId = lockers[0].id;
			}

			// Mark locker as assigned
			await connection.query("UPDATE Lockers SET is_assigned = TRUE, user_id = ? WHERE id = ?", [userId, selectedLockerId]);

			// Generate a unique card number
			const cardNumber = "CP-" + Math.random().toString(36).substring(2, 8).toUpperCase();

			// Create new membership card
			await connection.query(
				`INSERT INTO MemberCards 
         (user_id, pool_id, locker_id, card_number) 
         VALUES (?, ?, ?, ?)`,
				[userId, poolId, selectedLockerId, cardNumber]
			);

			await connection.commit();
			connection.release();

			res.status(200).json({
				message: "User successfully reassigned to new pool",
				reassignment: {
					userId,
					poolId,
					lockerId: selectedLockerId,
					cardNumber,
				},
			});
		} catch (error) {
			await connection.rollback();
			connection.release();
			throw error;
		}
	} catch (error) {
		console.error("Error reassigning user:", error);
		res.status(500).json({
			message: error.message || "Error occurred while reassigning user",
		});
	}
};

exports.uploadPoolImage = async (req, res) => {
	try {
		const poolId = req.params.id;

		// Check if pool exists
		const [pools] = await pool.query("SELECT id FROM Pools WHERE id = ?", [poolId]);

		if (pools.length === 0) {
			return res.status(404).json({
				message: "Pool not found",
			});
		}

		// Check if file exists
		if (!req.file) {
			return res.status(400).json({
				message: "No image file provided",
			});
		}

		// Get image URL to save in database
		const imagePath = getImageUrl(req, req.file.filename, "pools");

		// Update pool with new image path
		await pool.query("UPDATE Pools SET image_path = ? WHERE id = ?", [imagePath, poolId]);

		res.status(200).json({
			message: "Pool image uploaded successfully",
			imagePath,
		});
	} catch (error) {
		console.error("Error uploading pool image:", error);
		res.status(500).json({
			message: error.message || "Error occurred while uploading pool image",
		});
	}
};

// Simple locker adder - alternative implementation
exports.addSimpleLockers = async (req, res) => {
	try {
		const poolId = req.params.id;
		const lockerData = req.body;

		// Log everything for debugging
		console.log("Simple locker add request received:", {
			poolId,
			body: lockerData,
		});

		// Basic validation
		if (!poolId || !lockerData || !lockerData.startNumber || !lockerData.count) {
			return res.status(400).json({
				success: false,
				message: "Missing required data",
			});
		}

		// Parse inputs
		const startNum = parseInt(lockerData.startNumber);
		const count = parseInt(lockerData.count);
		const prefix = lockerData.prefix || "";

		if (isNaN(startNum) || isNaN(count) || count <= 0 || count > 100) {
			return res.status(400).json({
				success: false,
				message: "Invalid number values",
			});
		}

		// Simply insert the requested number of lockers
		const addedLockers = [];

		for (let i = 0; i < count; i++) {
			const lockerNumber = `${prefix}${startNum + i}`;

			try {
				const [result] = await pool.execute("INSERT INTO Lockers (pool_id, locker_number, is_assigned) VALUES (?, ?, FALSE)", [poolId, lockerNumber]);

				if (result.affectedRows === 1) {
					addedLockers.push({
						id: result.insertId,
						lockerNumber,
						isAssigned: false,
					});
				}
			} catch (err) {
				// Log insertion errors but continue with the loop
				console.log(`Error adding locker ${lockerNumber}:`, err.message);
			}
		}

		// Return results
		return res.status(200).json({
			success: true,
			message: `${addedLockers.length} lockers added successfully`,
			addedCount: addedLockers.length,
			lockers: addedLockers,
		});
	} catch (error) {
		console.error("Simple locker adder error:", error);
		return res.status(500).json({
			success: false,
			message: "Server error while adding lockers",
		});
	}
};

module.exports = exports;
