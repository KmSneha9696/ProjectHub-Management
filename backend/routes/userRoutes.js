const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// Routes accessible by Admin and Manager
router.get('/', authorize('Admin', 'Manager'), getUsers);
// Only Admin can create users
router.post('/', authorize('Admin'), createUser);

// Profile routes (all authenticated users) - must come before /:id routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);

// Routes accessible by all authenticated users (with restrictions in controller)
router.get('/:id', getUser);
router.put('/:id', updateUser);

// Admin only routes
router.delete('/:id', authorize('Admin'), deleteUser);

module.exports = router;