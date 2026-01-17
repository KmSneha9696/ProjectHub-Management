const mongoose = require('mongoose');
const User = require('../models/user');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://root:12345@cluster1.gp2uprs.mongodb.net/project-management?retryWrites=true&w=majority');

// Define credentials for each role
const roleCredentials = {
  admin: {
    email: 'admin@projecthub.com',
    password: 'Admin@123',
    name: 'Admin User'
  },
  manager: {
    email: 'manager@projecthub.com',
    password: 'Manager@123',
    name: 'Manager User'
  },
  user: {
    email: 'user@projecthub.com',
    password: 'User@123',
    name: 'Regular User'
  }
};

async function resetAllRolePasswords() {
  try {
    console.log('Resetting passwords for all roles...\n');
    
    for (const [role, credentials] of Object.entries(roleCredentials)) {
      try {
        // Find or create user
        let user = await User.findOne({ email: credentials.email });
        
        if (!user) {
          // Create user if not exists
          user = await User.create({
            name: credentials.name,
            email: credentials.email,
            password: credentials.password,
            role: role
          });
          console.log(`Created ${role} user: ${credentials.email}`);
        } else {
          // Update existing user's password
          user.password = credentials.password;
          user.name = credentials.name;
          user.role = role;
          await user.save();
          console.log(`Updated ${role} user: ${credentials.email}`);
        }
      } catch (error) {
        console.error(`Error resetting ${role} password:`, error.message);
      }
    }
    
    console.log('\nAll role passwords have been reset successfully!');
    console.log('\nUpdated Credentials:');
    console.log('====================');
    for (const [role, credentials] of Object.entries(roleCredentials)) {
      console.log(`${role.charAt(0).toUpperCase() + role.slice(1)}:`);
      console.log(`  Email: ${credentials.email}`);
      console.log(`  Password: ${credentials.password}\n`);
    }
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error resetting passwords:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

resetAllRolePasswords();