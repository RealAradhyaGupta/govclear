const mongoose = require('mongoose');

const officialSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
        },

        passwordHash: {
            type: String,
            required: [true, 'Password is required'],
            select: false,
        },

        role: {
            type: String,
            enum: {
                values: ['admin', 'officer'],
                message: '{VALUE} is not a valid role',
            },
            default: 'officer',
        },

        department: {
            type: String,
            trim: true,
        },

        designation: {
            type: String,
            trim: true,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Official', officialSchema);