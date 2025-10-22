module.exports = {
	apps: [
		{
			name: "crazypool-api",
			script: "./server/server.js",
			instances: 1,
			autorestart: true,
			watch: false,
			max_memory_restart: "500M",
			env: {
				NODE_ENV: "production",
				PORT: 3000,
			},
			env_development: {
				NODE_ENV: "development",
				PORT: 3000,
			},
		},
	],
};
