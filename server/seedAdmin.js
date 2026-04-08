const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/civiclens';

const seedUsers = [
    {
        name: 'Admin User',
        email: 'admin@civiclens.com',
        password: 'admin123',
        role: 'Admin',
        department: 'Municipal Administration'
    },
    {
        name: 'Citizen User',
        email: 'citizen@civiclens.com',
        password: 'citizen123',
        role: 'Citizen'
    },
    {
        name: 'Super Admin',
        email: 'superadmin@civiclens.com',
        password: 'super123',
        role: 'SuperAdmin',
        department: 'City Government'
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected for seeding...');

        for (const userData of seedUsers) {
            const existing = await User.findOne({ email: userData.email });
            if (existing) {
                console.log(`User ${userData.email} already exists, skipping...`);
            } else {
                await User.create(userData);
                console.log(`✅ Created user: ${userData.email} (${userData.role})`);
            }
        }

        console.log('\n=== Default Credentials ===');
        console.log('Admin:      admin@civiclens.com / admin123');
        console.log('Citizen:    citizen@civiclens.com / citizen123');
        console.log('SuperAdmin: superadmin@civiclens.com / super123');
        console.log('===========================\n');

        await mongoose.disconnect();
        console.log('Seeding complete!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedDatabase();
