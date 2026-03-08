require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();
const port = 3000;
const router = require('./routes');
const database = require('./database/connect');

// Connect to the database
database();

// Middleware to parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files as static assets
// e.g. GET http://localhost:3000/uploads/abc-123.jpg
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Routes
app.use('/api', router);

// Global error handler
app.use((err, req, res, next) => {
	const status = err.status || 500;
	return res.status(status).json({
		status: 'error',
		code: status,
		message: err.message || 'Internal Server Error',
	});
});

app.listen(port, () => {
	console.log(`Example app listening on port ${port}`);
});
