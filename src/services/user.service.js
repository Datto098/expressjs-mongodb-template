const UserModel = require('../models/user.model.js');
const { BadRequestError } = require('../cores/error.repsone.js');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const generateTokens = (userId) => {
	const payload = { sub: userId, role: 'user' };

	const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
		expiresIn: '15m',
	});

	const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
		expiresIn: '7d',
	});

	return { accessToken, refreshToken };
};

class UserService {
	async login(email, password) {
		// Find user by email
		const user = await UserModel.findOne({ email });
		if (!user) {
			throw new BadRequestError('Invalid email or password');
		}

		// Compare passwords
		const isPasswordValid = await bcrypt.compare(password, user.password);
		if (!isPasswordValid) {
			throw new BadRequestError('Invalid email or password');
		}

		// Generate access token & refresh token
		const { accessToken, refreshToken } = generateTokens(user._id);

		// Update refresh token in DB
		user.refreshToken = refreshToken;
		await user.save();
		return {
			accessToken,
			refreshToken,
			user: {
				id: user._id,
				name: user.name,
				email: user.email,
			},
		};
	}

	async register(name, password, email) {
		// Check if user already exists
		const existingUser = await UserModel.findOne({ email });
		if (existingUser) {
			throw new BadRequestError('User with this email already exists');
		}

		// Hash password and create new user
		const hashedPassword = await bcrypt.hash(password, 10);
		const newUser = new UserModel({
			name: name,
			password: hashedPassword,
			email,
		});

		// Generate access token & refresh token from the user's real _id
		const { accessToken, refreshToken } = generateTokens(newUser._id);

		// Persist refresh token to DB so it can be validated/revoked later
		newUser.refreshToken = refreshToken;
		await newUser.save();

		return {
			accessToken,
			refreshToken,
			user: {
				id: newUser._id,
				name: newUser.name,
				email: newUser.email,
			},
		};
	}

	async profile(userId) {
		const user = await UserModel.findById(userId).select(
			'-password -refreshToken'
		);
		return user;
	}

	async getUsers({ page = 1, limit = 10, search = '' }) {
		const pageNum = Math.max(1, parseInt(page));
		const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // cap at 100
		const skip = (pageNum - 1) * limitNum;

		// Build filter: optional search by name or email
		const filter = search
			? {
					$or: [
						{ name: new RegExp(search, 'i') },
						{ email: new RegExp(search, 'i') },
					],
				}
			: {};

		// Run count and find in parallel for efficiency
		const [total, users] = await Promise.all([
			UserModel.countDocuments(filter),
			UserModel.find(filter)
				.select('-password -refreshToken')
				.skip(skip)
				.limit(limitNum)
				.sort({ createdAt: -1 }),
		]);

		return {
			users,
			pagination: {
				total,
				page: pageNum,
				limit: limitNum,
				totalPages: Math.ceil(total / limitNum),
			},
		};
	}

	async refreshToken(refreshToken) {
		if (!refreshToken) {
			throw new BadRequestError('Refresh token is required');
		}

		// Verify the refresh token signature first
		let decoded;
		try {
			decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
		} catch (err) {
			throw new BadRequestError('Invalid or expired refresh token');
		}

		// Check it matches what is stored in DB (allows revocation)
		const user = await UserModel.findById(decoded.sub);
		if (!user || user.refreshToken !== refreshToken) {
			throw new BadRequestError('Refresh token has been revoked');
		}

		// Issue new access token
		const accessToken = jwt.sign(
			{ sub: user._id, role: 'user' },
			process.env.JWT_SECRET,
			{ expiresIn: '15m' }
		);
		return { accessToken };
	}

	async uploadAvatar(userId, file) {
		if (!file) {
			throw new BadRequestError('No file uploaded');
		}

		// Store the relative path; prepend your CDN/domain in the response
		const avatarPath = `uploads/${file.filename}`;

		const user = await UserModel.findByIdAndUpdate(
			userId,
			{ avatar: avatarPath },
			{ new: true }
		).select('-password -refreshToken');

		return user;
	}
}
module.exports = new UserService();
