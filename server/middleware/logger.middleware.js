// server/middleware/logger.middleware.js
/**
 * Middleware pour journaliser les requêtes et les réponses HTTP
 * Cela aide à déboguer les problèmes d'API
 */
const logger = (req, res, next) => {
	const start = Date.now();

	console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);

	// Journaliser le corps des requêtes POST et PUT
	if (req.method === "POST" || req.method === "PUT") {
		const safeBody = { ...req.body };
		// Masquer les mots de passe
		if (safeBody.password) safeBody.password = "********";
		console.log("Request body:", safeBody);
	}

	// Intercepter la méthode send pour journaliser la réponse
	const originalSend = res.send;
	res.send = function (data) {
		const duration = Date.now() - start;

		console.log(`[${new Date().toISOString()}] Response for ${req.method} ${req.url} - Status: ${res.statusCode} - Duration: ${duration}ms`);

		// Journaliser les données de réponse (limitées pour éviter de surcharger les logs)
		if (typeof data === "string" && data.length < 1000) {
			try {
				// Tenter de parser JSON pour un affichage plus propre
				const parsed = JSON.parse(data);
				console.log("Response data:", JSON.stringify(parsed, null, 2).substring(0, 200) + (JSON.stringify(parsed).length > 200 ? "..." : ""));
			} catch (e) {
				// Si ce n'est pas du JSON, journaliser le début de la chaîne
				console.log("Response data:", data.substring(0, 100) + (data.length > 100 ? "..." : ""));
			}
		} else {
			console.log("Response data: [Long or non-string response]");
		}

		return originalSend.call(this, data);
	};

	next();
};

module.exports = logger;
