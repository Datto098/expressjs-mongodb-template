const UserService = require('../services/user.service.js');
const { OK, CREATED } = require('../cores/success.response.js');

class UserController {
	async login(req, res, next) {
		try {
			return new OK({
				message: 'Login successfully',
				metadata: await UserService.login(
					req.body.email,
					req.body.password
				),
			}).send(res);
		} catch (err) {
			next(err);
		}
	}

	async register(req, res, next) {
		try {
			return new CREATED({
				message: 'Register successfully',
				metadata: await UserService.register(
					req.body.name,
					req.body.password,
					req.body.email
				),
			}).send(res);
		} catch (err) {
			next(err);
		}
	}

	async profile(req, res, next) {
		try {
			return new OK({
				message: 'Profile retrieved successfully',
				metadata: await UserService.profile(req.user.sub),
			}).send(res);
		} catch (err) {
			next(err);
		}
	}

	async getUsers(req, res, next) {
		try {
			return new OK({
				message: 'Users retrieved successfully',
				metadata: await UserService.getUsers(req.query),
			}).send(res);
		} catch (err) {
			next(err);
		}
	}

	async refreshToken(req, res, next) {
		try {
			const { refreshToken } = req.body;
			const tokens = await UserService.refreshToken(refreshToken);
			return new OK({
				message: 'Token refreshed successfully',
				metadata: tokens,
			}).send(res);
		} catch (err) {
			next(err);
		}
	}

	async uploadAvatar(req, res, next) {
		try {
			return new OK({
				message: 'Avatar uploaded successfully',
				metadata: await UserService.uploadAvatar(
					req.user.sub,
					req.file
				),
			}).send(res);
		} catch (err) {
			next(err);
		}
	}
}

module.exports = new UserController();
