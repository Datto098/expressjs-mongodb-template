const express = require('express');
const router = express.Router();
const authRouter = require('./auth');

// Public routes — no token required
router.use('/auth', authRouter);

module.exports = router;
