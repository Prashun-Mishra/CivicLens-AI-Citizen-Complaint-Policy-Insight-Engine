const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { generatePolicyInsight } = require('../services/aiService');

// @desc    Get insights by category
// @route   GET /api/admin/insights/:category
// @access  Private (Admin)
const getInsightsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const complaints = await Complaint.find({ category, status: { $ne: 'Resolved' } });

        if (complaints.length === 0) {
            return res.json({
                category,
                count: 0,
                insight: 'No active complaints in this category.'
            });
        }

        const policyInsight = await generatePolicyInsight(complaints, category);

        const clusterCounts = {};
        complaints.forEach(c => {
            const clusterId = c.aiAnalysis?.clusterId || 0;
            clusterCounts[clusterId] = (clusterCounts[clusterId] || 0) + 1;
        });

        const avgSentiment = complaints.reduce((sum, c) =>
            sum + (c.aiAnalysis?.sentimentScore || 0.5), 0) / complaints.length;

        res.json({
            category,
            count: complaints.length,
            policyInsight,
            clusters: clusterCounts,
            averageSentiment: avgSentiment.toFixed(2),
            severityBreakdown: {
                Critical: complaints.filter(c => c.severity === 'Critical').length,
                High: complaints.filter(c => c.severity === 'High').length,
                Medium: complaints.filter(c => c.severity === 'Medium').length,
                Low: complaints.filter(c => c.severity === 'Low').length,
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all category insights
// @route   GET /api/admin/insights
// @access  Private (Admin)
const getAllInsights = async (req, res) => {
    try {
        const categories = ['Road', 'Water', 'Electricity', 'Garbage', 'Other'];
        const insights = [];

        for (const category of categories) {
            const complaints = await Complaint.find({ category, status: { $ne: 'Resolved' } });

            if (complaints.length > 0) {
                const policyInsight = await generatePolicyInsight(complaints, category);
                insights.push({
                    category,
                    count: complaints.length,
                    policyInsight,
                    avgSentiment: (complaints.reduce((sum, c) =>
                        sum + (c.aiAnalysis?.sentimentScore || 0.5), 0) / complaints.length).toFixed(2)
                });
            }
        }

        res.json(insights);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
    try {
        const totalComplaints = await Complaint.countDocuments();
        const pendingCount = await Complaint.countDocuments({ status: 'Pending' });
        const inProgressCount = await Complaint.countDocuments({ status: 'In Progress' });
        const resolvedCount = await Complaint.countDocuments({ status: 'Resolved' });
        const rejectedCount = await Complaint.countDocuments({ status: 'Rejected' });

        const criticalCount = await Complaint.countDocuments({ severity: 'Critical' });
        const highCount = await Complaint.countDocuments({ severity: 'High' });
        const mediumCount = await Complaint.countDocuments({ severity: 'Medium' });
        const lowCount = await Complaint.countDocuments({ severity: 'Low' });

        // Category breakdown
        const categories = ['Road', 'Water', 'Electricity', 'Garbage', 'Other'];
        const categoryBreakdown = {};
        for (const cat of categories) {
            categoryBreakdown[cat] = await Complaint.countDocuments({ category: cat });
        }

        // Trend data — complaints per day for last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const trendData = await Complaint.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Average sentiment
        const sentimentData = await Complaint.aggregate([
            { $match: { 'aiAnalysis.sentimentScore': { $exists: true } } },
            {
                $group: {
                    _id: null,
                    avgSentiment: { $avg: '$aiAnalysis.sentimentScore' }
                }
            }
        ]);

        const totalUsers = await User.countDocuments();
        const totalAdmins = await User.countDocuments({ role: { $in: ['Admin', 'SuperAdmin'] } });
        const now = new Date();
        const slaBreachedCount = await Complaint.countDocuments({
            status: { $nin: ['Resolved', 'Rejected'] },
            slaDueAt: { $lt: now }
        });

        const departments = ['Public Works Department', 'Water Supply Department', 'Electricity Board', 'Sanitation Department', 'General Administration'];
        const departmentBreakdown = {};
        for (const dept of departments) {
            departmentBreakdown[dept] = await Complaint.countDocuments({ assignedDepartment: dept });
        }

        res.json({
            totalComplaints,
            statusBreakdown: {
                Pending: pendingCount,
                'In Progress': inProgressCount,
                Resolved: resolvedCount,
                Rejected: rejectedCount
            },
            severityBreakdown: {
                Critical: criticalCount,
                High: highCount,
                Medium: mediumCount,
                Low: lowCount
            },
            categoryBreakdown,
            trendData,
            avgSentiment: sentimentData[0]?.avgSentiment?.toFixed(2) || '0.50',
            totalUsers,
            totalAdmins,
            slaBreachedCount,
            departmentBreakdown,
            resolutionRate: totalComplaints > 0 ? ((resolvedCount / totalComplaints) * 100).toFixed(1) : '0.0'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin)
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const validRoles = ['Citizen', 'Admin', 'SuperAdmin'];

        if (!validRoles.includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.role = role;
        await user.save();
        res.json({ _id: user._id, name: user.name, email: user.email, role: user.role });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getInsightsByCategory, getAllInsights, getDashboardStats, getAllUsers, updateUserRole };
