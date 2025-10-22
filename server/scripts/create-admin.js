// server/scripts/create-admin.js
const bcrypt = require("bcrypt");
const mysql = require("mysql2/promise");
require("dotenv").config();

async function createAdmin() {
	try {
		// Créer une connexion à la base de données
		const connection = await mysql.createConnection({
			host: process.env.DB_HOST || "localhost",
			user: process.env.DB_USER || "root",
			password: process.env.DB_PASSWORD || "",
			database: process.env.DB_NAME || "crazypool",
			port: process.env.DB_PORT || 3306,
		});

		// Définir un mot de passe simple pour les tests
		const adminPassword = "admin123";

		// Hacher le mot de passe
		const hashedPassword = await bcrypt.hash(adminPassword, 10);

		// Vérifier si l'admin existe déjà
		const [existingAdmins] = await connection.execute("SELECT id FROM Users WHERE username = ?", ["admin"]);

		if (existingAdmins.length > 0) {
			// Mettre à jour le mot de passe
			await connection.execute("UPDATE Users SET password = ? WHERE username = ?", [hashedPassword, "admin"]);
			console.log("Admin password updated successfully");
		} else {
			// Créer un nouvel administrateur
			await connection.execute(
				`INSERT INTO Users 
         (username, password, email, first_name, last_name, date_of_birth, user_type) 
         VALUES 
         ('admin', ?, 'admin@crazypool.com', 'Admin', 'User', '2000-01-01', 'admin')`,
				[hashedPassword]
			);
			console.log("Admin user created successfully");
		}

		console.log("Admin username: admin");
		console.log("Admin password: admin123");

		await connection.end();
	} catch (error) {
		console.error("Error creating admin user:", error);
	}
}

createAdmin();
