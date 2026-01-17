const mongoose = require('mongoose');
const User = require('../models/user');

// Get email from command line arguments
const email = process.argv[2];

if (!email) {
  console.log('Usage: node checkUser.js <email>');
  process.exit(1);
}

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://root:12345@cluster1.gp2uprs.mongodb.net/project-management?retryWrites=true&w=majority');

async function checkUser() {
  try {
    // Find the user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log('User not found with email:', email);
      process.exit(1);
    }
    
    console.log('User found:');
    console.log('ID:', user._id);
    console.log('Name:', user.name);
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('Password (hashed):', user.password);
    console.log('Created at:', user.createdAt);
    console.log('Updated at:', user.updatedAt);
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error checking user:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

checkUser();