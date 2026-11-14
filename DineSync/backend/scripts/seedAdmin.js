require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../src/models/User');
const { ROLES } = require('../src/config/constants');

const seedAdmin = async () => {
  const adminName = process.env.ADMIN_NAME || 'Platform Administrator';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@dinesync.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@DineSync2026!';

  if (!adminEmail || !adminPassword) {
    console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be configured in .env');
    process.exit(1);
  }

  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dinesync';
    await mongoose.connect(mongoUri);
    console.log(`Connected to database for admin provisioning...`);

    let admin = await User.findOne({ email: adminEmail.toLowerCase() });

    if (admin) {
      admin.role = ROLES.ADMIN;
      admin.name = adminName;
      admin.password = adminPassword; // Will be hashed by pre('save') hook
      admin.isActive = true;
      await admin.save();
      console.log(`[Success] Existing user with email "${adminEmail}" was updated to Platform Administrator.`);
    } else {
      admin = await User.create({
        name: adminName,
        email: adminEmail.toLowerCase(),
        password: adminPassword,
        role: ROLES.ADMIN,
        phone: '+1 (555) 000-0199',
        isActive: true
      });
      console.log(`[Success] Provisioned new Platform Administrator: ${adminEmail}`);
    }

    console.log(`Role: ${admin.role}`);
    console.log(`Status: Active`);
    await mongoose.disconnect();
    console.log('Database disconnected cleanly.');
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed administrator:', error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    process.exit(1);
  }
};

seedAdmin();
