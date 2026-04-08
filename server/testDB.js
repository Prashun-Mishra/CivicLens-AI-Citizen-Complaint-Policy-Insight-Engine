const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: 'server/.env' });
mongoose.connect(process.env.MONGO_URI).then(async () => {
   const User = mongoose.model('User', new mongoose.Schema({ email: String, password: String, role: String }));
   const u = await User.findOne({ email: 'test12345@test.com' });
   console.log('Found test12345@test.com:', !!u);
   process.exit(0);
});
