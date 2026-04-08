const mongoose = require('./node_modules/mongoose');
const dotenv = require('./node_modules/dotenv');
dotenv.config({ path: './.env' });
mongoose.connect(process.env.MONGO_URI).then(async () => {
   const User = mongoose.model('User', new mongoose.Schema({ email: String }), 'users');
   const res = await User.deleteMany({ email: { $in: ['admin@civiclens.com', 'superadmin@civiclens.com', 'citizen@civiclens.com'] } });
   console.log('Deleted records:', res.deletedCount);
   process.exit(0);
});
