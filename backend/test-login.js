require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/user');

const testLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find admin user
    const user = await User.findOne({ email: 'admin@projecthub.com' }).select('+password');
    
    if (!user) {
      console.log('Admin user not found');
      return;
    }

    console.log('Found user:', {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });

    // Test password
    const isValid = await user.comparePassword('Admin@123');
    console.log('Password valid:', isValid);

    // Test what toJSON returns
    const jsonUser = user.toJSON();
    console.log('toJSON result:', jsonUser);

    // Test manual object creation
    const manualUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    console.log('Manual object:', manualUser);

    process.exit(0);
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
};

testLogin();