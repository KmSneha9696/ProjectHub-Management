const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/user');

// Get email and password from command line arguments
const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.log('Usage: node testPassword.js <email> <password>');
  process.exit(1);
}

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://root:12345@cluster1.gp2uprs.mongodb.net/project-management?retryWrites=true&w=majority');

async function testPassword() {
  try {
    // Find the user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('User not found with email:', email);
      process.exit(1);
    }
    
    console.log('User found:');
    console.log('Email:', user.email);
    console.log('Stored password hash:', user.password);
    
    // Test bcrypt comparison directly
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Direct bcrypt comparison result:', isMatch);
    
    // Test using the model method
    const isPasswordValid = await user.comparePassword(password);
    console.log('Model method comparison result:', isPasswordValid);
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error testing password:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

testPassword();