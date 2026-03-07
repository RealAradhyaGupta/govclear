const Claim = require('../models/Claim');
const Citizen = require('../models/Citizen');
const Official = require('../models/Official');
const sendEmail = require('../utils/sendEmail');
const {
    claimSubmitted,
    statusUpdated,
    claimResolved,
    claimRejected,
    officerAssigned,
} = require('../utils/emailTemplates');



// ─── POST /api/claims ───────────────────────────────────────────────────────
/**
 * Submit a new claim (multipart/form-data via Multer).
 * After save: sends confirmation email to citizen.
 */
const submitClaim = async (req, res, next) => {
    try {
        const {
            citizenName,
            citizenEmail,
            citizenPhone,
            incidentType,
            date,
            description,
        } = req.body;

        // Support both bracket-notation FormData (location[address]) and flat fields
        const loc = req.body.location || {};
        const address = loc.address ?? req.body.address ?? '';
        const city = loc.city ?? req.body.city ?? '';
        const state = loc.state ?? req.body.state ?? '';
        const pincode = loc.pincode ?? req.body.pincode ?? '';

        // Build evidenceFiles array from multer req.files
        const evidenceFiles = (req.files || []).map((f) => ({
            filename: f.filename,
            originalname: f.originalname,
            mimetype: f.mimetype,
            size: f.size,
        }));

        const claim = new Claim({
            citizenName,
            citizenEmail,
            citizenPhone,
            incidentType,
            date,
            location: { address, city, state, pincode },
            description,
            evidenceFiles,
        });

        await claim.save();

        // Upsert citizen record and increment claimsCount
        await Citizen.findOneAndUpdate(
            { email: citizenEmail.toLowerCase().trim() },
            { $inc: { claimsCount: 1 } },
            { upsert: true, new: true }
        );

        // Send claim submission email (non-blocking)
        const sub = claimSubmitted(claim);
        sendEmail({ to: claim.citizenEmail, subject: sub.subject, html: sub.html });

        res.status(201).json({ success: true, claim });
    } catch (err) {
        next(err);
    }
};

// ─── GET /api/claims ────────────────────────────────────────────────────────
/**
 * List all claims (admin only).
 * Query params: status, type, priority, page (default 1), limit (default 20)
 * Sorted by createdAt desc.
 */
const getAllClaims = async (req, res, next) => {
    try {
        const { status, type, priority, page = 1, limit = 20 } = req.query;

        const filter = {};
        if (status) filter.status = status;
        if (type) filter.incidentType = type;
        if (priority) filter.priority = priority;

        const skip = (Number(page) - 1) * Number(limit);

        const [claims, total] = await Promise.all([
            Claim.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit))
                .populate('assignedTo', 'name email designation department'),
            Claim.countDocuments(filter),
        ]);

        res.json({
            success: true,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            claims,
        });
    } catch (err) {
        next(err);
    }
};

// ─── GET /api/claims/track/email ────────────────────────────────────────────
/**
 * Get all claims for a citizen by email address.
 */
const trackByEmail = async (req, res, next) => {
    try {
        const { email } = req.query;
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email query param required' });
        }

        const claims = await Claim.find({ citizenEmail: email.toLowerCase().trim() })
            .sort({ createdAt: -1 })
            .populate('assignedTo', 'name department designation');

        res.json({ success: true, claims });
    } catch (err) {
        next(err);
    }
};

// ─── GET /api/claims/:claimId ───────────────────────────────────────────────
/**
 * Get a single claim by its nanoid claimId (not MongoDB _id).
 */
const getClaimById = async (req, res, next) => {
    try {
        const claim = await Claim.findOne({ claimId: req.params.claimId }).populate(
            'assignedTo',
            'name email designation department'
        );

        if (!claim) {
            return res.status(404).json({ success: false, message: 'Claim not found' });
        }

        res.json({ success: true, claim });
    } catch (err) {
        next(err);
    }
};

// ─── PATCH /api/claims/:claimId/status ──────────────────────────────────────
/**
 * Update claim status (admin only). Triggers status email to citizen.
 */
const updateStatus = async (req, res, next) => {
    try {
        const { status, note } = req.body;
        const validStatuses = ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];

        if (!status || !validStatuses.includes(status)) {
            return res
                .status(400)
                .json({ success: false, message: `status must be one of: ${validStatuses.join(', ')}` });
        }

        const claim = await Claim.findOne({ claimId: req.params.claimId })
            .populate('assignedTo', 'name department designation');
        if (!claim) {
            return res.status(404).json({ success: false, message: 'Claim not found' });
        }

        const previousStatus = claim.status;
        claim.status = status;
        if (status === 'Resolved') claim.resolvedAt = new Date();

        // Persist note if provided
        if (note && note.trim()) {
            claim.adminNotes.push({ note: note.trim(), addedBy: req.official._id });
        }

        await claim.save();

        // Re-populate adminNotes for template (needed for lastNote helper)
        await claim.populate('adminNotes.addedBy', 'name');

        // Send appropriate email based on new status
        let tmpl;
        if (status === 'Resolved') {
            tmpl = claimResolved(claim);
        } else if (status === 'Rejected') {
            tmpl = claimRejected(claim);
        } else {
            tmpl = statusUpdated(claim, previousStatus);
        }
        sendEmail({ to: claim.citizenEmail, subject: tmpl.subject, html: tmpl.html });

        res.json({ success: true, claim });
    } catch (err) {
        next(err);
    }
};

// ─── PATCH /api/claims/:claimId/assign ──────────────────────────────────────
/**
 * Assign an officer to a claim (admin only).
 */
const assignOfficer = async (req, res, next) => {
    try {
        const { officerId } = req.body;
        if (!officerId) {
            return res.status(400).json({ success: false, message: 'officerId is required' });
        }

        const claim = await Claim.findOneAndUpdate(
            { claimId: req.params.claimId },
            { assignedTo: officerId },
            { new: true }
        ).populate('assignedTo', 'name email designation department');

        if (!claim) {
            return res.status(404).json({ success: false, message: 'Claim not found' });
        }

        // Email the assigned officer
        const officer = await Official.findById(officerId).select('name email department designation');
        if (officer && officer.email) {
            const tmpl = officerAssigned(claim, officer);
            sendEmail({ to: officer.email, subject: tmpl.subject, html: tmpl.html });
        }

        res.json({ success: true, claim });
    } catch (err) {
        next(err);
    }
};

// ─── PATCH /api/claims/:claimId/notes ───────────────────────────────────────
/**
 * Add an admin note to a claim.
 */
const addNote = async (req, res, next) => {
    try {
        const { note } = req.body;
        if (!note || !note.trim()) {
            return res.status(400).json({ success: false, message: 'note text is required' });
        }

        const claim = await Claim.findOne({ claimId: req.params.claimId });
        if (!claim) {
            return res.status(404).json({ success: false, message: 'Claim not found' });
        }

        claim.adminNotes.push({ note: note.trim(), addedBy: req.official._id });
        await claim.save();

        res.json({ success: true, adminNotes: claim.adminNotes });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    submitClaim,
    getAllClaims,
    trackByEmail,
    getClaimById,
    updateStatus,
    assignOfficer,
    addNote,
};