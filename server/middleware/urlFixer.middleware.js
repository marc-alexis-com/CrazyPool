// server/middleware/urlFixer.middleware.js
const urlFixer = (req, res, next) => {
	// Store the original res.json function
	const originalJson = res.json;

	// Override the res.json function
	res.json = function (data) {
		// Process the data to replace URLs
		const processData = (obj) => {
			if (!obj || typeof obj !== "object") return obj;

			// Process arrays
			if (Array.isArray(obj)) {
				return obj.map((item) => processData(item));
			}

			// Process objects
			const result = { ...obj };
			for (const key in result) {
				if (typeof result[key] === "string" && (key === "image_path" || key === "imagePath") && result[key].includes("http://146.59.147.72:3000/images/")) {
					// Replace with relative URL
					result[key] = result[key].replace("http://146.59.147.72:3000", "");

					// Or replace with full HTTPS URL
					// result[key] = result[key].replace('http://146.59.147.72:3000', 'https://marc-alexis.world');
				} else if (typeof result[key] === "object") {
					result[key] = processData(result[key]);
				}
			}
			return result;
		};

		// Process the data
		const processedData = processData(data);

		// Call the original json function with the processed data
		return originalJson.call(this, processedData);
	};

	// Continue to the next middleware
	next();
};

module.exports = urlFixer;
