const Complaint = require('../models/Complaint');
const aiService = require('../services/aiService');
const { sendComplaintCreatedNotification, sendStatusUpdateNotification } = require('../services/notificationService');

const departmentByCategory = {
    Road: 'Public Works Department',
    Water: 'Water Supply Department',
    Electricity: 'Electricity Board',
    Garbage: 'Sanitation Department',
    Other: 'General Administration',
};

const slaHoursBySeverity = {
    Critical: 24,
    High: 48,
    Medium: 72,
    Low: 120,
};

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private
const createComplaint = async (req, res) => {
    const { title, description, category, location, address } = req.body;

    let images = [];
    let audio = '';

    if (req.files) {
        if (req.files.images) {
            images = req.files.images.map(file => file.path.replace(/\\/g, '/'));
        }
        if (req.files.audio) {
            audio = req.files.audio[0].path.replace(/\\/g, '/');
        }
    }

    try {
        let parsedLocation = location;
        if (typeof location === 'string') {
            try {
                parsedLocation = JSON.parse(location);
            } catch (e) {
                // fallback
            }
        }

        if (!Array.isArray(parsedLocation)) {
            parsedLocation = [0, 0];
        }

        // AI Analysis
        const aiAnalysis = await aiService.analyzeComplaint(description, category);
        const finalCategory = category || aiAnalysis.suggestedCategory;
        const assignedDepartment = departmentByCategory[finalCategory] || departmentByCategory.Other;
        const slaDueAt = new Date(Date.now() + (slaHoursBySeverity[aiAnalysis.severity] || 72) * 60 * 60 * 1000);

        const complaint = new Complaint({
            user: req.user._id,
            title,
            description,
            category: finalCategory,
            severity: aiAnalysis.severity,
            location: {
                type: 'Point',
                coordinates: parsedLocation,
                address
            },
            assignedDepartment,
            slaDueAt,
            images,
            audio,
            aiAnalysis: {
                sentimentScore: aiAnalysis.sentimentScore,
                sentimentLabel: aiAnalysis.sentimentLabel,
                clusterId: aiAnalysis.clusterId,
                policyInsight: ''
            },
            statusHistory: [{
                status: 'Pending',
                note: 'Complaint submitted by citizen',
                changedBy: req.user._id,
                changedAt: new Date(),
            }],
        });

        const createdComplaint = await complaint.save();
        sendComplaintCreatedNotification(createdComplaint, req.user).catch(() => {});
        res.status(201).json(createdComplaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all complaints
// @route   GET /api/complaints
// @access  Private
const getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({})
            .populate('user', 'name email')
            .populate('approvedBy', 'name email role')
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user complaints
// @route   GET /api/complaints/my
// @access  Private
const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ user: req.user._id })
            .populate('approvedBy', 'name email role')
            .sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id)
            .populate('user', 'name email')
            .populate('approvedBy', 'name email role')
            .populate('statusHistory.changedBy', 'name email role');
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }
        res.json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private (Admin)
const updateComplaintStatus = async (req, res) => {
    try {
        const { status, approvalNote } = req.body;
        const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }

        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        complaint.status = status;
        complaint.approvalNote = approvalNote || '';

        // Resolution/Rejection is treated as final approval by admin.
        if (status === 'Resolved' || status === 'Rejected') {
            complaint.approvedBy = req.user._id;
            complaint.approvedAt = new Date();
        } else {
            complaint.approvedBy = undefined;
            complaint.approvedAt = undefined;
        }

        complaint.statusHistory.push({
            status,
            note: approvalNote || `Status changed to ${status}`,
            changedBy: req.user._id,
            changedAt: new Date(),
        });

        const updatedComplaint = await complaint.save();
        const populated = await updatedComplaint
            .populate('approvedBy', 'name email role')
            .populate('user', 'name email phone');
        sendStatusUpdateNotification(populated, req.user).catch(() => {});
        res.json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a complaint
// @route   DELETE /api/complaints/:id
// @access  Private (Admin)
const deleteComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }
        await Complaint.deleteOne({ _id: req.params.id });
        res.json({ message: 'Complaint removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createComplaint, getComplaints, getMyComplaints, getComplaintById, updateComplaintStatus, deleteComplaint };
