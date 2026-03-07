const Joi = require('joi');

// ─── Claim schema ────────────────────────────────────────────────────────────
const claimSchema = Joi.object({
    citizenName: Joi.string().min(2).max(100).required(),
    citizenEmail: Joi.string().email().required(),
    citizenPhone: Joi.string()
        .pattern(/^[6-9]\d{9}$/)
        .required()
        .messages({ 'string.pattern.base': 'Please enter a valid 10-digit Indian mobile number' }),
    incidentType: Joi.string()
        .valid('Road Damage', 'Water Supply', 'Electricity', 'Sanitation', 'Other')
        .required(),
    date: Joi.date().max('now').required().messages({
        'date.max': 'Incident date cannot be in the future',
    }),
    description: Joi.string().min(20).max(2000).required(),
    location: Joi.object({
        address: Joi.string().allow('', null),
        city: Joi.string().allow('', null),
        state: Joi.string().allow('', null),
        pincode: Joi.string().allow('', null),
    }).optional(),
}).options({ abortEarly: false, stripUnknown: true });

// ─── Login schema ────────────────────────────────────────────────────────────
const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(1).required(),
}).options({ abortEarly: false });

// ─── Schemas map (exported for ad-hoc use) ───────────────────────────────────
const schemas = { claimSchema, loginSchema };

/**
 * validateBody(schema) — Express middleware factory.
 *
 * Validates req.body against the supplied Joi schema.
 * On failure responds 400 with:
 *   { success: false, message: "...", errors: ["field: reason", ...] }
 * On success, replaces req.body with the sanitised/coerced value and calls next().
 *
 * @param {import('joi').Schema} schema
 * @returns {import('express').RequestHandler}
 */
const validateBody = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    if (error) {
        const errors = error.details.map((d) => d.message);
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors,
        });
    }
    req.body = value;
    return next();
};

module.exports = { validateBody, schemas };