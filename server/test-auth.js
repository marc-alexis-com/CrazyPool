// server/test-auth.js
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const mysql = require("mysql2/promise");
require("dotenv").config();

// Créer l'application Express
const app = express();

// Middlewares essentiels
app.use(express.json());
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());

// Configurer la pool de connexion MySQL
const pool = mysql.createPool({
	host: process.env.DB_HOST || "localhost",
	user: process.env.DB_USER || "root",
	password: process.env.DB_PASSWORD || "MotFort123!",
	database: process.env.DB_NAME || "crazypool",
	port: process.env.DB_PORT || 3306,
	waitForConnections: true,
	connectionLimit: 10,
	queueLimit: 0,
});

// Secret pour JWT
const SECRET = "crazypool-secret-key";

// Route de test simple
app.get("/api/test", (req, res) => {
	console.log("Test route hit");
	res.json({ message: "API test successful", timestamp: new Date().toISOString() });
});

// Route de login simplifiée
app.post("/api/auth/login", async (req, res) => {
	console.log("Login route hit with data:", { ...req.body, password: req.body.password ? "********" : null });

	try {
		const { username, password } = req.body;

		// Vérification de base
		if (!username || !password) {
			return res.status(400).json({ message: "Username and password are required" });
		}

		// Solution rapide pour admin (hardcodé)
		if (username === "admin" && password === "admin123") {
			console.log("Admin credentials match, generating token");

			const token = jwt.sign({ id: 1, username: "admin", role: "admin" }, SECRET, { expiresIn: "24h" });

			return res.status(200).json({
				message: "Login successful",
				user: {
					id: 1,
					username: "admin",
					email: "admin@crazypool.com",
					firstName: "Admin",
					lastName: "User",
					photoId: 1,
					userType: "admin",
				},
				accessToken: token,
			});
		}

		// Chercher l'utilisateur dans la BD
		const [users] = await pool.execute("SELECT id, username, password, email, first_name, last_name, photo_id, user_type FROM Users WHERE username = ?", [username]);

		console.log("Database query executed, found users:", users.length);

		if (users.length === 0) {
			return res.status(401).json({ message: "Invalid username or password" });
		}

		const user = users[0];

		// Vérifier le mot de passe
		const isPasswordValid = await bcrypt.compare(password, user.password);

		if (!isPasswordValid) {
			return res.status(401).json({ message: "Invalid username or password" });
		}

		// Générer le token
		const token = jwt.sign({ id: user.id, username: user.username, role: user.user_type }, SECRET, { expiresIn: "24h" });

		// Envoyer la réponse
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
		res.status(500).json({ message: "An error occurred during login", error: error.message });
	}
});

// Route d'enregistrement simplifiée
app.post("/api/auth/register", async (req, res) => {
	console.log("Register route hit with data:", { ...req.body, password: req.body.password ? "********" : null });

	try {
		const { username, email, password, firstName, lastName, dateOfBirth, photoId } = req.body;

		// Vérification de base
		if (!username || !email || !password || !firstName || !lastName || !dateOfBirth) {
			return res.status(400).json({ message: "All fields are required" });
		}

		// Hacher le mot de passe
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);

		// Insérer l'utilisateur
		const [result] = await pool.execute(
			`INSERT INTO Users 
       (username, password, email, first_name, last_name, date_of_birth, photo_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
			[username, hashedPassword, email, firstName, lastName, dateOfBirth, photoId || 1]
		);

		if (result.affectedRows === 1) {
			// Générer le token
			const token = jwt.sign({ id: result.insertId, username, role: "member" }, SECRET, { expiresIn: "24h" });

			// Envoyer la réponse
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

		// Gérer les erreurs de duplicata
		if (error.code === "ER_DUP_ENTRY") {
			if (error.message.includes("username")) {
				return res.status(400).json({ message: "Username is already taken" });
			} else if (error.message.includes("email")) {
				return res.status(400).json({ message: "Email is already in use" });
			} else {
				return res.status(400).json({ message: "Username or email already exists" });
			}
		}

		res.status(500).json({ message: "An error occurred during registration", error: error.message });
	}
});

// Lancer le serveur
const PORT = 3001;
app.listen(PORT, async () => {
	console.log(`Test auth server running on port ${PORT}`);

	try {
		const connection = await pool.getConnection();
		console.log("Database connection successful");
		connection.release();
	} catch (error) {
		console.error("Database connection failed:", error);
	}
});
