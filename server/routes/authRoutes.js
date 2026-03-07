const express = require('express');
const router = express.Router();
const { login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

// POST /api/auth/login  — tight rate limit: 5 attempts / 15 min
router.post('/login', authLimiter, login);

// GET /api/auth/me  (protected)
router.get('/me', protect, getMe);

module.exports = router;