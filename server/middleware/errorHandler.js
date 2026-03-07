const multer = require('multer');

/**
 * Central error handler middleware.
 * Must be registered LAST in server.js (after all routes).
 */
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    // Mongoose validation errors → 400
    if (err.name === 'ValidationError') {
        statusCode = 400;
        const messages = Object.values(err.errors).map((e) => e.message);
        message = messages.join(', ');
    }

    // Mongoose duplicate key → 409 'Already exists'
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue || {})[0] || 'field';
        message = `${field} already exists`;
    }

    // Mongoose cast error (invalid ObjectId) → 400
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
    }

    // JWT errors → 401
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token';
    }
    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired';
    }

    // Multer file errors → 400
    if (err instanceof multer.MulterError) {
        statusCode = 400;
        const multerMessages = {
            LIMIT_FILE_SIZE: 'File too large. Maximum size is 10 MB.',
            LIMIT_FILE_COUNT: 'Too many files. Maximum is 5 files.',
            LIMIT_UNEXPECTED_FILE: 'Unexpected field name in file upload.',
        };
        message = multerMessages[err.code] || `File upload error: ${err.message}`;
    }

    if (process.env.NODE_ENV === 'development') {
        console.error('[ERROR]', err);
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

module.exports = errorHandler;