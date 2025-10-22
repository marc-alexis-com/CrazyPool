// server/middleware/validator.js

// Basic validation middleware
const validateRegistration = (req, res, next) => {
	const { username, email, password, firstName, lastName, dateOfBirth } = req.body;

	// Check required fields
	if (!username || !email || !password || !firstName || !lastName || !dateOfBirth) {
		return res.status(400).json({
			message: "All fields are required",
		});
	}

	// Validate username (3-20 characters, alphanumeric and underscore)
	if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
		return res.status(400).json({
			message: "Username must be 3-20 characters and can contain only letters, numbers, and underscores",
		});
	}

	// Validate email
	if (!/^\S+@\S+\.\S+$/.test(email)) {
		return res.status(400).json({
			message: "Please provide a valid email address",
		});
	}

	// Validate password (minimum 6 characters)
	if (password.length < 6) {
		return res.status(400).json({
			message: "Password must be at least 6 characters long",
		});
	}

	// Validate date of birth (must be a valid date)
	const birthDate = new Date(dateOfBirth);
	if (isNaN(birthDate.getTime())) {
		return res.status(400).json({
			message: "Please provide a valid date of birth",
		});
	}

	next();
};

// Validate quiz submission
const validateQuizSubmission = (req, res, next) => {
	const { answers, score, swimmerType } = req.body;

	// Vérifier que score et swimmerType sont présents
	if (score === undefined || !swimmerType) {
		return res.status(400).json({
			message: "Score and swimmer type are required",
		});
	}

	// Vérifier que score est un nombre entre 0 et 45
	if (typeof score !== "number" || score < 0 || score > 45) {
		return res.status(400).json({
			message: "Score must be a number between 0 and 45",
		});
	}

	// Vérifier que les réponses sont présentes
	if (!answers || !Array.isArray(answers)) {
		return res.status(400).json({
			message: "Answers must be provided as an array",
		});
	}

	next();
};

module.exports = {
	validateRegistration,
	validateQuizSubmission,
};
