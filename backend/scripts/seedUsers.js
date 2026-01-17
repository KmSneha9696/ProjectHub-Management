require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/user');

const seedUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Default users
    const defaultUsers = [
      {
        name: 'Admin User',
        email: 'admin@projecthub.com',
        password: 'Admin@123',
        role: 'Admin'
      },
      {
        name: 'Manager User',
        email: 'manager@projecthub.com',
        password: 'Manager@123',
        role: 'Manager'
      },
      {
        name: 'Regular User',
        email: 'user@projecthub.com',
        password: 'User@123',
        role: 'User'
      }
    ];

    // Create users
    for (const userData of defaultUsers) {
      const user = await User.create(userData);
      console.log(`✅ Created ${user.role}: ${user.email}`);
    }

    console.log('🎉 Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@projecthub.com / Admin@123');
    console.log('Manager: manager@projecthub.com / Manager@123');
    console.log('User: user@projecthub.com / User@123');

    process.exit(0);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedUsers();