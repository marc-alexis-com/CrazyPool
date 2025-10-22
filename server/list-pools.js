// server/list-pools.js
const { pool } = require("./models/db");

async function listPools() {
	try {
		console.log("Connecting to database...");
		const [pools] = await pool.query("SELECT id, name FROM Pools ORDER BY id");

		console.log("\n==== Available Pools ====");
		if (pools.length === 0) {
			console.log("No pools found in database");
		} else {
			pools.forEach((p) => {
				console.log(`ID: ${p.id} - Name: ${p.name}`);
			});
		}

		console.log("\nTotal pools:", pools.length);
	} catch (err) {
		console.error("Database error:", err);
	} finally {
		// Close connection pool
		await pool.end();
	}
}

listPools().catch(console.error);
