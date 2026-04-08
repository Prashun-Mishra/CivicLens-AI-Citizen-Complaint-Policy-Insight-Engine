const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        enum: ['Road', 'Water', 'Electricity', 'Garbage', 'Other'],
        default: 'Other',
    },
    severity: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Low',
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
        default: 'Pending',
    },
    location: {
        type: { type: String, default: 'Point' },
        coordinates: [Number], // [longitude, latitude]
        address: String,
    },
    assignedDepartment: {
        type: String,
        default: 'General Administration',
    },
    slaDueAt: Date,
    images: [String],
    audio: String,
    aiAnalysis: {
        sentimentScore: Number,
        sentimentLabel: String,
        clusterId: Number,
        policyInsight: String,
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    approvedAt: Date,
    approvalNote: String,
    statusHistory: [
        {
            status: {
                type: String,
                enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
                required: true,
            },
            note: String,
            changedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
            changedAt: {
                type: Date,
                default: Date.now,
            },
        }
    ],
}, { timestamps: true });

ComplaintSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Complaint', ComplaintSchema);
