const express = require('express');
const router = express.Router();
const {
    submitClaim,
    getAllClaims,
    trackByEmail,
    getClaimById,
    updateStatus,
    assignOfficer,
    addNote,
} = require('../controllers/claimController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// POST /api/claims  – public, multipart/form-data
router.post('/', upload.array('evidenceFiles', 5), submitClaim);

// GET /api/claims/track/email  – public (must be before /:claimId)
router.get('/track/email', trackByEmail);

// GET /api/claims  – admin only, with pagination & filters
router.get('/', protect, adminOnly, getAllClaims);

// GET /api/claims/:claimId  – public (citizens track their own claim)
router.get('/:claimId', getClaimById);

// PATCH /api/claims/:claimId/status  – admin only
router.patch('/:claimId/status', protect, adminOnly, updateStatus);

// PATCH /api/claims/:claimId/assign  – admin only
router.patch('/:claimId/assign', protect, adminOnly, assignOfficer);

// PATCH /api/claims/:claimId/notes  – admin only
router.patch('/:claimId/notes', protect, adminOnly, addNote);

module.exports = router;