const jwt = require('jsonwebtoken');
const Official = require('../models/Official');

/**
 * Protect route – requires valid JWT in Authorization header.
 * Attaches the official document to req.official.
 */
const protect = async (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if (!header || !header.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const official = await Official.findById(decoded.id).select('-passwordHash');
        if (!official || !official.isActive) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        req.official = official;
        next();
    } catch (err) {
        next(err);
    }
};

/**
 * Restrict route to admins only (must be used after protect).
 */
const adminOnly = (req, res, next) => {
    if (req.official?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    next();
};

module.exports = { protect, adminOnly };