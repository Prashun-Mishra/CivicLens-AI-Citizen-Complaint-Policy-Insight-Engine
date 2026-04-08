const express = require('express');
const { createComplaint, getComplaints, getMyComplaints, getComplaintById, updateComplaintStatus, deleteComplaint } = require('../controllers/complaintController');
const { protect, admin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const router = express.Router();

router.route('/')
    .post(protect, upload.fields([{ name: 'images', maxCount: 3 }, { name: 'audio', maxCount: 1 }]), createComplaint)
    .get(protect, getComplaints);

router.route('/my').get(protect, getMyComplaints);

router.route('/:id').get(protect, getComplaintById);

router.route('/:id/status').put(protect, admin, updateComplaintStatus);

router.route('/:id').delete(protect, admin, deleteComplaint);

module.exports = router;
