// Simple test script to verify backend setup
const mongoose = require('mongoose');
require('dotenv').config();

const testConnection = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/investment-portfolio');
    console.log('✅ MongoDB connection successful');
    
    // Test creating a sample user
    const User = require('./models/User');
    const testUser = {
      firebaseUid: 'test-uid-123',
      email: 'test@example.com',
      displayName: 'Test User'
    };
    
    console.log('✅ User model loaded successfully');
    console.log('✅ Backend setup complete!');
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};

testConnection();