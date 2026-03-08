const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('../cores/error.repsone.js');

const authenticate = (req, res, next) => {
	// Expect header:  Authorization: Bearer <token>
	const authHeader = req.headers['authorization'];
	const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"

	if (!token) {
		return next(new UnauthorizedError('Access token is missing'));
	}

	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		req.user = decoded; // { sub: userId, role: 'user', iat, exp }
		next();
	} catch (err) {
		if (err.name === 'TokenExpiredError') {
			return next(new UnauthorizedError('Access token has expired'));
		}
		return next(new UnauthorizedError('Invalid access token'));
	}
};

module.exports = { authenticate };
