const rateLimit = require('express-rate-limit');

/**
 * Global limiter: 100 requests per 15 minutes.
 * Applied to all routes in server.js.
 */
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
});

/**
 * Auth limiter: 5 login attempts per 15 minutes.
 * Applied directly on POST /api/auth/login in authRoutes.js.
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many login attempts, please try again later.' },
});

module.exports = { globalLimiter, authLimiter };
