const mongoose = require('mongoose');
const User = require('../models/user');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://root:12345@cluster1.gp2uprs.mongodb.net/project-management?retryWrites=true&w=majority');

async function resetAdminPassword() {
  try {
    // Find the admin user
    const user = await User.findOne({ email: 'admin@projecthub.com' });
    
    if (!user) {
      console.log('Admin user not found');
      process.exit(1);
    }
    
    // Set new password (this will be hashed by the pre-save middleware)
    user.password = 'Admin@123';
    await user.save();
    
    console.log('Admin password reset successfully');
    console.log('User ID:', user._id);
    console.log('Email:', user.email);
    console.log('Name:', user.name);
    console.log('Role:', user.role);
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error resetting admin password:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

resetAdminPassword();