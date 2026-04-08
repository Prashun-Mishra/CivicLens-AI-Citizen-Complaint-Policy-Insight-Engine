const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/civiclens';

async function debug() {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to DB:', MONGO_URI.split('@')[1]); // hide credentials

    const users = await User.find({});
    console.log(`\nTotal users in database: ${users.length}`);
    
    for (const u of users) {
        console.log(`  - ${u.email} | role: ${u.role} | password hash starts: ${u.password?.substring(0, 15)}...`);
        
        // Test password matching
        const testPassword = u.email === 'admin@civiclens.com' ? 'admin123' :
                             u.email === 'superadmin@civiclens.com' ? 'super123' :
                             u.email === 'citizen@civiclens.com' ? 'citizen123' : null;
        
        if (testPassword) {
            const match = await u.matchPassword(testPassword);
            console.log(`    -> Password "${testPassword}" matches: ${match}`);
        }
    }

    await mongoose.disconnect();
}
debug();
