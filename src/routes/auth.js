// users.js
const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller.js');
const { authenticate } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { upload } = require('../middlewares/upload.middleware');
const {
	registerSchema,
	loginSchema,
	refreshTokenSchema,
	getUsersSchema,
} = require('../validations/user.validation');

// Define a route specific to this router
router.post('/login', validate(loginSchema), UserController.login);
router.post('/register', validate(registerSchema), UserController.register);
router.get('/me', authenticate, UserController.profile);
// Refresh token does NOT use authenticate — it works even when access token is expired
router.post(
	'/refresh-token',
	validate(refreshTokenSchema),
	UserController.refreshToken
);

// Protected: require valid access token
router.get(
	'/users',
	authenticate,
	validate(getUsersSchema, 'query'),
	UserController.getUsers
);

// Upload avatar — single file, field name must be 'avatar'
router.post(
	'/me/avatar',
	authenticate,
	upload.single('avatar'),
	UserController.uploadAvatar
);

module.exports = router;
