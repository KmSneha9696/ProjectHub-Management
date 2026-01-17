const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/user');

// Get email and new password from command line arguments
const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.log('Usage: node updatePassword.js <email> <newPassword>');
  process.exit(1);
}

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://root:12345@cluster1.gp2uprs.mongodb.net/project-management?retryWrites=true&w=majority');

async function updatePassword() {
  try {
    // Find the user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('User not found with email:', email);
      process.exit(1);
    }
    
    // Hash the new password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Update the user's password
    user.password = hashedPassword;
    await user.save();
    
    console.log('Password updated successfully for user:', email);
    console.log('New hashed password:', hashedPassword);
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error updating password:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

updatePassword();