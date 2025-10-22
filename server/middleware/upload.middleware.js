// server/middleware/upload.middleware.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create storage directories if they don't exist
const createStorageDirs = () => {
	const dirs = [path.join(__dirname, "../public/images"), path.join(__dirname, "../public/images/pools"), path.join(__dirname, "../public/images/uploads")];

	dirs.forEach((dir) => {
		if (!fs.existsSync(dir)) {
			fs.mkdirSync(dir, { recursive: true });
		}
	});
};

// Create directories on startup
createStorageDirs();

// Configure multer storage
const storage = multer.diskStorage({
	destination: function (req, file, cb) {
		// Determine the destination directory based on the file type
		let uploadPath = path.join(__dirname, "../public/images/uploads");

		if (req.path.includes("/pools")) {
			uploadPath = path.join(__dirname, "../public/images/pools");
		}

		cb(null, uploadPath);
	},
	filename: function (req, file, cb) {
		// Create a unique filename - timestamp + original name (sanitized)
		const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
		const fileExt = path.extname(file.originalname);
		const fileName = file.originalname
			.replace(fileExt, "") // Remove extension
			.replace(/[^a-zA-Z0-9]/g, "-") // Replace non-alphanumeric chars with hyphens
			.toLowerCase();

		cb(null, fileName + "-" + uniqueSuffix + fileExt);
	},
});

// File filter function
const fileFilter = (req, file, cb) => {
	// Accept only images
	const allowedMimeTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

	if (allowedMimeTypes.includes(file.mimetype)) {
		cb(null, true);
	} else {
		cb(new Error("Invalid file type. Only JPEG, PNG, GIF and WebP images are allowed."), false);
	}
};

// Create multer instance with configuration
const upload = multer({
	storage: storage,
	fileFilter: fileFilter,
	limits: {
		fileSize: 5 * 1024 * 1024, // 5MB file size limit
	},
});

// Error handling middleware for multer
const handleUploadErrors = (err, req, res, next) => {
	if (err instanceof multer.MulterError) {
		// A Multer error occurred when uploading
		if (err.code === "LIMIT_FILE_SIZE") {
			return res.status(400).json({
				message: "File too large. Maximum size is 5MB.",
			});
		}
		return res.status(400).json({
			message: `Upload error: ${err.message}`,
		});
	} else if (err) {
		// An unknown error occurred
		return res.status(500).json({
			message: err.message || "An error occurred during file upload.",
		});
	}

	// No error, proceed
	next();
};

// Helper function to get public URL path
const getImageUrl = (req, filename, type = "uploads") => {
	if (!filename) return null;

	const baseUrl = process.env.NODE_ENV === "production" ? `https://${req.get("host")}` : `http://${req.get("host")}`;

	return `${baseUrl}/images/${type}/${filename}`;
};

module.exports = {
	upload,
	handleUploadErrors,
	getImageUrl,
};
