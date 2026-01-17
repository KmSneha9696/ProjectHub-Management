const Project = require('../models/project');
const Task = require('../models/task');

const getDashboardSummary = async (req, res) => {
  try {
    // Get total projects count
    const totalProjects = await Project.countDocuments();

    // Get total tasks count
    const totalTasks = await Task.countDocuments();

    // Get task status counts
    const taskStats = await Task.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Format task stats
    const completedTasks = taskStats.find(stat => stat._id === 'Completed')?.count || 0;
    const pendingTasks = taskStats.find(stat => stat._id === 'Pending')?.count || 0;
    const inProgressTasks = taskStats.find(stat => stat._id === 'In Progress')?.count || 0;

    // Get recent 5 tasks
    const recentTasks = await Task.find()
      .populate('project', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status createdAt project assignedTo');

    res.json({
      success: true,
      data: {
        totalProjects,
        totalTasks,
        taskStats: {
          completed: completedTasks,
          pending: pendingTasks,
          inProgress: inProgressTasks
        },
        recentTasks
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getDashboardSummary };