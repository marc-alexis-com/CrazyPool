const mysql = require("mysql2/promise");
const dbConfig = require("../config/db.config");

// Create a connection pool
const pool = mysql.createPool({
	host: dbConfig.HOST,
	user: dbConfig.USER,
	password: dbConfig.PASSWORD,
	database: dbConfig.DB,
	port: dbConfig.PORT,
	waitForConnections: true,
	connectionLimit: dbConfig.pool.max,
	queueLimit: 0,
});

// Function to test database connection
async function testConnection() {
	try {
		const connection = await pool.getConnection();
		console.log("Database connection established successfully");
		connection.release();
		return true;
	} catch (error) {
		console.error("Database connection error:", error);
		return false;
	}
}

module.exports = {
	pool,
	testConnection,
};
