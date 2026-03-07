const bcrypt = require('bcrypt');
const Official = require('../models/Official');

/**
 * GET /api/officers
 * List all active officers (admin only).
 */
const listOfficers = async (req, res, next) => {
    try {
        const officers = await Official.find({ isActive: true }).select('-passwordHash').sort({ name: 1 });
        res.json({ success: true, officers });
    } catch (err) {
        next(err);
    }
};

/**
 * POST /api/officers
 * Create a new officer (admin only). Hashes password with bcrypt rounds=10.
 */
const createOfficer = async (req, res, next) => {
    try {
        const { name, email, password, role, department, designation } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'name, email and password are required' });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const official = await Official.create({
            name,
            email,
            passwordHash,
            role: role || 'officer',
            department,
            designation,
        });

        const response = official.toObject();
        delete response.passwordHash;

        res.status(201).json({ success: true, official: response });
    } catch (err) {
        next(err);
    }
};

/**
 * PATCH /api/officers/:id
 * Update officer details (admin only).
 */
const updateOfficer = async (req, res, next) => {
    try {
        const { name, department, designation, role } = req.body;

        const official = await Official.findByIdAndUpdate(
            req.params.id,
            { name, department, designation, role },
            { new: true, runValidators: true }
        ).select('-passwordHash');

        if (!official) {
            return res.status(404).json({ success: false, message: 'Officer not found' });
        }

        res.json({ success: true, official });
    } catch (err) {
        next(err);
    }
};

/**
 * DELETE /api/officers/:id
 * Soft delete – sets isActive to false (admin only).
 */
const deleteOfficer = async (req, res, next) => {
    try {
        const official = await Official.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        ).select('-passwordHash');

        if (!official) {
            return res.status(404).json({ success: false, message: 'Officer not found' });
        }

        res.json({ success: true, message: 'Officer deactivated', official });
    } catch (err) {
        next(err);
    }
};

module.exports = { listOfficers, createOfficer, updateOfficer, deleteOfficer };