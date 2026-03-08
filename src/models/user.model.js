const mongoose = require('mongoose');

// Define the Schema
const UserSchema = new mongoose.Schema({
	name: {
		type: String,
		required: true,
	},
	email: {
		type: String,
		required: true,
		unique: true, // Ensures no duplicate emails
	},
	password: {
		type: String,
		required: true,
	},
	refreshToken: {
		type: String,
	},
	avatar: {
		type: String,
		default: null,
	},
	createdAt: {
		type: Date,
		default: Date.now, // Sets default value
	},
});

// Create and Export the Model
module.exports = mongoose.model('User', UserSchema);
