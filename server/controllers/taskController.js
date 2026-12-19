
import Task from '../models/task.js';
import Project from '../models/project.js';

// Create a task
export const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      assignedTo,
      priority,
      dueDate,
    } = req.body;

    if (!title || !project) {
      return res.status(400).json({
        success: false,
        message: 'Task title and project are required.',
      });
    }

    const projectExists = await Project.findOne({
      _id: project,
      $or: [
        { owner: req.user._id },
        { members: req.user._id },
      ],
    });

    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or access denied.',
      });
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority,
      dueDate,
    });

    res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all tasks for a project
export const getProjectTasks = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      $or: [
        { owner: req.user._id },
        { members: req.user._id },
      ],
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or access denied.',
      });
    }

    const tasks = await Task.find({
      project: project._id,
    })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update a task
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    const project = await Project.findOne({
      _id: task.project,
      $or: [
        { owner: req.user._id },
        { members: req.user._id },
      ],
    });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: 'Access denied.',
      });
    }

    const allowedFields = [
      'title',
      'description',
      'assignedTo',
      'priority',
      'status',
      'dueDate',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete a task
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    const project = await Project.findOne({
      _id: task.project,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: 'Only the project owner can delete tasks.',
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
