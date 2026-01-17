const express = require('express');
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject
} = require('../controllers/projectController');
const { protect, managerOrAdmin, allRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/projects - Get all projects (All roles)
router.get('/', allRoles, getProjects);

// GET /api/projects/:id - Get project by ID (All roles)
router.get('/:id', allRoles, getProject);

// POST /api/projects - Create project (Admin/Manager only)
router.post('/', managerOrAdmin, createProject);

// PUT /api/projects/:id - Update project (Admin/Manager only)
router.put('/:id', managerOrAdmin, updateProject);

// DELETE /api/projects/:id - Delete project (Admin/Manager only)
router.delete('/:id', managerOrAdmin, deleteProject);

module.exports = router;