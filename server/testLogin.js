const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

async function test() {
    await mongoose.connect(process.env.MONGO_URI);
    
    const UserSchema = new mongoose.Schema({ email: String, password: String, role: String });
    const User = mongoose.model('TestUser', UserSchema, 'users');
    
    const admin = await User.findOne({ email: 'admin@civiclens.com' });
    console.log('Found admin:', !!admin);
    console.log('Hash:', admin.password.substring(0, 25));
    
    const result = await bcrypt.compare('admin123', admin.password);
    console.log('bcrypt.compare("admin123"):', result);
    
    // Check bcrypt version/format
    console.log('Hash format check - starts with $2:', admin.password.startsWith('$2'));
    console.log('Hash length:', admin.password.length);
    
    await mongoose.disconnect();
}
test();
