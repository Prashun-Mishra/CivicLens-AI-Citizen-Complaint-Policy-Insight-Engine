const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Complaint = require('./models/Complaint');
const User = require('./models/User');
const { analyzeComplaint } = require('./services/aiService');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/civiclens';

const samples = [
    {
        title: 'Large pothole near main market',
        description: 'A dangerous pothole has formed near the market crossing and bikes are slipping.',
        category: 'Road',
        address: 'Main Market Circle',
        location: [77.5946, 12.9716],
    },
    {
        title: 'No water supply in sector 9',
        description: 'There has been no water supply for two days in sector 9 and residents are suffering.',
        category: 'Water',
        address: 'Sector 9 Residential Block',
        location: [77.6012, 12.9751],
    },
    {
        title: 'Street lights not working',
        description: 'Multiple street lights are not working on park road causing safety risks at night.',
        category: 'Electricity',
        address: 'Park Road',
        location: [77.5898, 12.9688],
    },
];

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

const run = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        const citizen = await User.findOne({ role: 'Citizen' });
        if (!citizen) {
            console.log('No citizen user found. Create a citizen first.');
            process.exit(1);
        }

        const existingCount = await Complaint.countDocuments();
        if (existingCount > 0) {
            console.log(`Complaints already exist (${existingCount}), skipping demo seeding.`);
            process.exit(0);
        }

        for (const entry of samples) {
            const ai = await analyzeComplaint(entry.description, entry.category);
            const complaint = await Complaint.create({
                user: citizen._id,
                title: entry.title,
                description: entry.description,
                category: entry.category,
                severity: ai.severity,
                status: 'Pending',
                location: {
                    type: 'Point',
                    coordinates: entry.location,
                    address: entry.address,
                },
                assignedDepartment: departmentByCategory[entry.category] || departmentByCategory.Other,
                slaDueAt: new Date(Date.now() + (slaHoursBySeverity[ai.severity] || 72) * 60 * 60 * 1000),
                aiAnalysis: {
                    sentimentScore: ai.sentimentScore,
                    sentimentLabel: ai.sentimentLabel,
                    clusterId: ai.clusterId,
                    policyInsight: '',
                },
                statusHistory: [{
                    status: 'Pending',
                    note: 'Demo complaint seeded',
                    changedBy: citizen._id,
                    changedAt: new Date(),
                }],
            });
            console.log(`Created complaint: ${complaint.title}`);
        }

        console.log('Demo complaints seeded successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Failed to seed complaints:', error.message);
        process.exit(1);
    }
};

run();
