const express = require('express');
const User = require('../models/user');
const Project = require('../models/project');
const Task = require('../models/task');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/team/project/:projectId - Get all team members of a project
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId).populate('teamMembers', 'name email role');
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    
    res.json({ success: true, data: project.teamMembers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/team/add-member - Admin can add a team member to a project
router.post('/add-member', protect, adminOnly, async (req, res) => {
  try {
    const { projectId, name, email, role } = req.body;

    if (!projectId || !name || !email || !role) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Check if user already exists
    let user = await User.findOne({ email });
    if (!user) {
      // Create new user with default password
      user = await User.create({
        name,
        email,
        password: 'defaultpass123',
        role
      });
    }

    // Add user to project team
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (!project.teamMembers.includes(user._id)) {
      project.teamMembers.push(user._id);
      if (!project.teamMembersEmails.includes(email)) {
        project.teamMembersEmails.push(email);
      }
      await project.save();
    }

    // Return updated team members
    const updatedProject = await Project.findById(projectId).populate('teamMembers', 'name email role');
    res.json({ success: true, data: updatedProject.teamMembers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/team/remove-member - Admin can remove a member from a project
router.delete('/remove-member', protect, adminOnly, async (req, res) => {
  try {
    const { projectId, userId } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Remove user from project team
    project.teamMembers = project.teamMembers.filter(id => !id.equals(userId));
    project.teamMembersEmails = project.teamMembersEmails.filter(email => email !== user.email);
    await project.save();

    // Remove user from all tasks in this project
    await Task.updateMany(
      { project: projectId },
      { $pull: { assignedTo: userId } }
    );

    // Return updated team members
    const updatedProject = await Project.findById(projectId).populate('teamMembers', 'name email role');
    res.json({ success: true, data: updatedProject.teamMembers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/team/assign-task - Admin can assign existing tasks to multiple team members
router.put('/assign-task', protect, adminOnly, async (req, res) => {
  try {
    const { taskId, userIds } = req.body;

    if (!taskId || !Array.isArray(userIds)) {
      return res.status(400).json({ success: false, message: 'Task ID and user IDs array are required' });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Update task with new assignees
    task.assignedTo = userIds;
    await task.save();

    const updatedTask = await Task.findById(taskId).populate('assignedTo', 'name email role');
    res.json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;