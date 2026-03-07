const express = require('express');
const router = express.Router();
const {
    listOfficers,
    createOfficer,
    updateOfficer,
    deleteOfficer,
} = require('../controllers/officerController');
const { protect, adminOnly } = require('../middleware/auth');

// All officer routes require admin
router.use(protect, adminOnly);

// GET /api/officers
router.get('/', listOfficers);

// POST /api/officers
router.post('/', createOfficer);

// PATCH /api/officers/:id
router.patch('/:id', updateOfficer);

// DELETE /api/officers/:id  (soft delete)
router.delete('/:id', deleteOfficer);

module.exports = router;