const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/civiclens')
    .then(async () => {
        console.log('MongoDB Connected');
        const adminEmail = 'admin@civiclens.com';
        const adminExists = await User.findOne({ email: adminEmail });

        if (!adminExists) {
            await User.create({
                name: 'Admin User',
                email: adminEmail,
                password: process.env.DEFAULT_ADMIN_PASSWORD || 'admin123',
                role: 'Admin',
                department: 'Municipal Administration',
            });
            console.log('Default admin user created: admin@civiclens.com');
        }
    })
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
const authRoutes = require('./routes/authRoutes');

const complaintRoutes = require('./routes/complaintRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);

// make uploads folder static
app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => {
    res.send('CivicLens AI API Running');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
