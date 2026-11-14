require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');

const connectTestDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dinesync_test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
};

const disconnectTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

const clearTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  }
};

module.exports = {
  connectTestDB,
  disconnectTestDB,
  clearTestDB
};
