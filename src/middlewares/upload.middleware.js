const multer = require('multer');
const path = require('path');
const { BadRequestError } = require('../cores/error.repsone.js');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, 'uploads/');
	},
	filename: (req, file, cb) => {
		// <userId>-<timestamp>.<ext>  → no collision, no user-controlled filenames
		const ext = path.extname(file.originalname).toLowerCase();
		const safeName = `${req.user.sub}-${Date.now()}${ext}`;
		cb(null, safeName);
	},
});

const fileFilter = (req, file, cb) => {
	if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
		return cb(
			new BadRequestError('Only JPEG, PNG and WebP images are allowed')
		);
	}
	cb(null, true);
};

const upload = multer({
	storage,
	limits: { fileSize: MAX_FILE_SIZE },
	fileFilter,
});

module.exports = { upload };
