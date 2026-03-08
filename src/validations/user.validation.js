const Joi = require('joi');

const registerSchema = Joi.object({
	name: Joi.string().min(2).max(50).required().messages({
		'string.min': 'Name must be at least 2 characters',
		'string.max': 'Name must be at most 50 characters',
		'any.required': 'Name is required',
	}),
	email: Joi.string().email().required().messages({
		'string.email': 'Email must be a valid email address',
		'any.required': 'Email is required',
	}),
	password: Joi.string().min(6).max(100).required().messages({
		'string.min': 'Password must be at least 6 characters',
		'any.required': 'Password is required',
	}),
});

const loginSchema = Joi.object({
	email: Joi.string().email().required().messages({
		'string.email': 'Email must be a valid email address',
		'any.required': 'Email is required',
	}),
	password: Joi.string().required().messages({
		'any.required': 'Password is required',
	}),
});

const refreshTokenSchema = Joi.object({
	refreshToken: Joi.string().required().messages({
		'any.required': 'Refresh token is required',
	}),
});

const getUsersSchema = Joi.object({
	page: Joi.number().integer().min(1).default(1).messages({
		'number.min': 'Page must be at least 1',
		'number.integer': 'Page must be an integer',
	}),
	limit: Joi.number().integer().min(1).max(100).default(10).messages({
		'number.min': 'Limit must be at least 1',
		'number.max': 'Limit must be at most 100',
		'number.integer': 'Limit must be an integer',
	}),
	search: Joi.string().max(100).allow('').default(''),
});

module.exports = {
	registerSchema,
	loginSchema,
	refreshTokenSchema,
	getUsersSchema,
};
