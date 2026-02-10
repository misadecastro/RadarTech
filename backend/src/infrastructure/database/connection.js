const mongoose = require('mongoose');

async function connect(uri) {
  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected successfully.');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
}

async function disconnect() {
  await mongoose.disconnect();
}

module.exports = { connect, disconnect };
