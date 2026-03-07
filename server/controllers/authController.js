const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const Official = require('../models/Official');

/**
 * POST /api/auth/login
 * Verify Official email + password, return JWT (8h expiry)
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const official = await Official.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
        if (!official || !official.isActive) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, official.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: official._id, role: official.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
        );

        res.json({
            success: true,
            token,
            official: {
                id: official._id,
                name: official.name,
                email: official.email,
                role: official.role,
                department: official.department,
                designation: official.designation,
            },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * GET /api/auth/me
 * Return current official profile (requires valid JWT via protect middleware)
 */
const getMe = async (req, res, next) => {
    try {
        res.json({ success: true, official: req.official });
    } catch (err) {
        next(err);
    }
};

module.exports = { login, getMe };