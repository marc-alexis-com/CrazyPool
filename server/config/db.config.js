// server/config/db.config.js
require("dotenv").config();

module.exports = {
	HOST: process.env.DB_HOST || "localhost",
	USER: process.env.DB_USER || "root",
	PASSWORD: process.env.DB_PASSWORD || "",
	DB: process.env.DB_NAME || "crazypool",
	PORT: process.env.DB_PORT || 3306,
	pool: {
		max: 5, // maximum number of connections in the pool
		min: 0, // minimum number of connections in the pool
		acquire: 30000, // maximum time (in ms) that a request can wait for a connection
		idle: 10000, // maximum time (in ms) that a connection can be idle before being released
	},
};
