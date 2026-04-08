const express = require('express');
const { getInsightsByCategory, getAllInsights, getDashboardStats, getAllUsers, updateUserRole } = require('../controllers/adminController');
const { protect, admin, superAdmin } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/stats').get(protect, admin, getDashboardStats);
router.route('/insights').get(protect, admin, getAllInsights);
router.route('/insights/:category').get(protect, admin, getInsightsByCategory);
router.route('/users').get(protect, superAdmin, getAllUsers);
router.route('/users/:id/role').put(protect, superAdmin, updateUserRole);

module.exports = router;
