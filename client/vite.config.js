// client/vite.config.js
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  base: "/", build: { outDir: "/var/www/crazypool/client-dist", emptyOutDir: true },
	plugins: [vue(), tailwindcss()],
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
	server: {
		port: 5173, // Port par défaut de Vite
		host: "0.0.0.0",
		proxy: {
			// Proxy des requêtes API vers le backend pendant le développement
			"/api": {
				target: "http://localhost:3000",
				changeOrigin: true,
				secure: false,
			},
		},
		allowedHosts: ["marc-alexis.world", "www.marc-alexis.world"],
	},
});
