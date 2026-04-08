const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/civiclens';

async function reset() {
    await mongoose.connect(MONGO_URI);
    await User.deleteMany({ email: { $in: ['admin@civiclens.com', 'superadmin@civiclens.com', 'citizen@civiclens.com'] } });
    console.log("DELETED EXISTING USERS");
    await mongoose.disconnect();
}
reset();
