const axios = require('axios');

const API_BASE = 'http://localhost:8000';

// Test user credentials (you should have an admin user)
const adminCredentials = {
  email: 'admin@test.com',
  password: 'admin123'
};

let authToken = '';

const testUserCRUD = async () => {
  try {
    console.log('🧪 Testing User CRUD Operations...\n');

    // 1. Login as admin
    console.log('1. Logging in as admin...');
    const loginResponse = await axios.post(`${API_BASE}/api/auth/login`, adminCredentials);
    authToken = loginResponse.data.token;
    console.log('✅ Admin login successful\n');

    // 2. Create a test user
    console.log('2. Creating a test user...');
    const newUser = {
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'testpass123',
      role: 'User'
    };

    const createResponse = await axios.post(`${API_BASE}/api/users`, newUser, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const createdUserId = createResponse.data.data.user._id;
    console.log('✅ User created successfully:', createResponse.data.data.user.name);
    console.log('   User ID:', createdUserId, '\n');

    // 3. Get all users
    console.log('3. Fetching all users...');
    const usersResponse = await axios.get(`${API_BASE}/api/users`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Users fetched successfully. Total users:', usersResponse.data.data.users.length, '\n');

    // 4. Update the user
    console.log('4. Updating the test user...');
    const updateData = {
      name: 'Updated Test User',
      email: 'updated@example.com',
      role: 'Manager'
    };

    const updateResponse = await axios.put(`${API_BASE}/api/users/${createdUserId}`, updateData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ User updated successfully:', updateResponse.data.data.user.name, '\n');

    // 5. Delete the user
    console.log('5. Deleting the test user...');
    const deleteResponse = await axios.delete(`${API_BASE}/api/users/${createdUserId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ User deleted successfully\n');

    console.log('🎉 All CRUD operations completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.message || error.message);
    if (error.response?.data) {
      console.error('Response data:', error.response.data);
    }
  }
};

// Run the test
testUserCRUD();