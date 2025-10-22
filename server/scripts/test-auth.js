// server/scripts/test-auth.js
const bcrypt = require("bcrypt");
const mysql = require("mysql2/promise");
require("dotenv").config();

async function testAuth() {
	try {
		console.log("Connecting to database...");
		const connection = await mysql.createConnection({
			host: process.env.DB_HOST || "localhost",
			user: process.env.DB_USER || "root",
			password: process.env.DB_PASSWORD || "",
			database: process.env.DB_NAME || "crazypool",
			port: process.env.DB_PORT || 3306,
		});

		console.log("Connected to database.");

		// Test 1: Get admin user
		console.log("\nTest 1: Fetching admin user from database...");
		const [users] = await connection.execute("SELECT id, username, password FROM Users WHERE username = ?", ["admin"]);

		if (users.length === 0) {
			console.log("Error: Admin user not found.");
			return;
		}

		console.log("Admin user found:", {
			id: users[0].id,
			username: users[0].username,
			passwordHash: users[0].password,
		});

		// Test 2: Verify password
		console.log("\nTest 2: Verifying password...");
		const isValid = await bcrypt.compare("admin123", users[0].password);
		console.log("Password 'admin123' is valid:", isValid);

		await connection.end();
		console.log("\nTests completed.");
	} catch (error) {
		console.error("Test error:", error);
	}
}

testAuth();
