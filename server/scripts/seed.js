// server/scripts/seed.js
require("dotenv").config();
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");

const { HOST, USER, PASSWORD, DB, PORT } = require("../config/db.config");

async function seed() {
	let connection;

	try {
		// Create connection to MySQL server (without database)
		connection = await mysql.createConnection({
			host: HOST,
			user: USER,
			password: PASSWORD,
			port: PORT,
		});

		console.log("Connected to MySQL server");

		// Create database if it doesn't exist
		await connection.query(`CREATE DATABASE IF NOT EXISTS ${DB}`);
		console.log(`Database ${DB} created or already exists`);

		// Use the database
		await connection.query(`USE ${DB}`);

		// Read and execute SQL schema file
		const schemaPath = path.join(__dirname, "../../database/schema.sql");

		if (!fs.existsSync(schemaPath)) {
			throw new Error(`Schema file not found at ${schemaPath}`);
		}

		const schemaSql = fs.readFileSync(schemaPath, "utf8");
		const statements = schemaSql.split(";").filter((statement) => statement.trim() !== "");

		for (const statement of statements) {
			await connection.query(statement);
		}

		console.log("Schema executed successfully");

		// Create admin user if not exists
		const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || "admin123";
		const hashedPassword = await bcrypt.hash(adminPassword, 10);

		await connection.query(
			`
      INSERT IGNORE INTO Users 
      (username, password, email, first_name, last_name, date_of_birth, user_type) 
      VALUES 
      ('admin', ?, 'admin@crazypool.com', 'Admin', 'User', '1990-01-01', 'admin')
    `,
			[hashedPassword]
		);

		console.log("Admin user created or already exists");

		console.log("Seed completed successfully");
	} catch (error) {
		console.error("Seed error:", error);
	} finally {
		if (connection) {
			await connection.end();
			console.log("Database connection closed");
		}
	}
}

// Run the seed function
seed();
