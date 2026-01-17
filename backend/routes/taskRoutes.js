const express = require('express');
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getTasksByProject
} = require('../controllers/taskController');
const { protect, managerOrAdmin, allRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/tasks - Get all tasks (All roles)
router.get('/', allRoles, getTasks);

// GET /api/tasks/project/:projectId - Get tasks by project ID (All roles)
router.get('/project/:projectId', allRoles, getTasksByProject);

// GET /api/tasks/:id - Get task by ID (All roles)
router.get('/:id', allRoles, getTask);

// POST /api/tasks - Create task (Admin/Manager only)
router.post('/', managerOrAdmin, createTask);

// PUT /api/tasks/:id - Update task (All roles - with restrictions)
router.put('/:id', allRoles, updateTask);

// DELETE /api/tasks/:id - Delete task (Admin/Manager only)
router.delete('/:id', managerOrAdmin, deleteTask);

module.exports = router;