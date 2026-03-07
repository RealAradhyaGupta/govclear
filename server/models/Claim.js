const mongoose = require('mongoose');
const { customAlphabet } = require('nanoid');

const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);

const claimSchema = new mongoose.Schema(
  {
    claimId: {
      type: String,
      unique: true,
    },

    citizenName: {
      type: String,
      required: [true, 'Citizen name is required'],
      minlength: [2, 'Citizen name must be at least 2 characters'],
      maxlength: [100, 'Citizen name must be at most 100 characters'],
      trim: true,
    },

    citizenEmail: {
      type: String,
      required: [true, 'Citizen email is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },

    citizenPhone: {
      type: String,
      required: [true, 'Citizen phone is required'],
      validate: {
        validator: (v) => /^[6-9]\d{9}$/.test(v),
        message: 'Please enter a valid 10-digit Indian mobile number',
      },
    },

    incidentType: {
      type: String,
      required: [true, 'Incident type is required'],
      enum: {
        values: ['Road Damage', 'Water Supply', 'Electricity', 'Sanitation', 'Other'],
        message: '{VALUE} is not a valid incident type',
      },
    },

    date: {
      type: Date,
      required: [true, 'Incident date is required'],
      validate: {
        validator: (v) => v <= new Date(),
        message: 'Incident date cannot be in the future',
      },
    },

    location: {
      address: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      pincode: { type: String, trim: true },
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [2000, 'Description must be at most 2000 characters'],
      trim: true,
    },

    evidenceFiles: [
      {
        filename: { type: String },
        originalname: { type: String },
        mimetype: { type: String },
        size: { type: Number },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],

    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Pending',
    },

    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Official',
      default: null,
    },

    adminNotes: [
      {
        note: { type: String },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Official' },
        addedAt: { type: Date, default: Date.now },
      },
    ],

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate claimId with nanoid before saving if not present
claimSchema.pre('save', function (next) {
  if (!this.claimId) {
    this.claimId = nanoid();
  }
  next();
});

// Indexes for common query patterns
claimSchema.index({ status: 1 });
claimSchema.index({ incidentType: 1 });
claimSchema.index({ citizenEmail: 1 });
claimSchema.index({ createdAt: -1 });
claimSchema.index({ assignedTo: 1 });

module.exports = mongoose.model('Claim', claimSchema);