const mongoose = require('mongoose');
require('dotenv').config();

const database = () => {
	mongoose
		.connect(process.env.MONGODB_URL, {
			useNewUrlParser: true,
			useUnifiedTopology: true,
		})
		.then(() => {
			console.log('Connected to MongoDB');
		})
		.catch((err) => {
			console.error('Connection Error:', err);
		});
};

module.exports = database;
