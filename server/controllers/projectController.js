
import Project from '../models/project.js';
import Task from '../models/task.js';

// Create project
export const createProject = async (req, res) => {
  try {
    const { name, description, startDate, dueDate } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Project name is required',
      });
    }

    if (startDate && dueDate && new Date(dueDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'Due date cannot be before start date',
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      owner: req.user._id,
      members: [req.user._id],
      startDate,
      dueDate,
    });

    res.status(201).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to create project',
    });
  }
};

// Get all projects for logged-in user
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { members: req.user._id },
      ],
    })
      .populate('owner', 'name email')
      .populate('members', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Unable to fetch projects',
    });
  }
};

// Get single project
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.user._id },
        { members: req.user._id },
      ],
    })
      .populate('owner', 'name email')
      .populate('members', 'name email');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    res.json({ success: true, project });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid project ID',
    });
  }
};

// Update project
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or not authorized',
      });
    }

    const allowedFields = [
      'name', 'description', 'status', 'startDate', 'dueDate',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    }

    if (!project.name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Project name is required',
      });
    }

    if (
      project.startDate &&
      project.dueDate &&
      project.dueDate < project.startDate
    ) {
      return res.status(400).json({
        success: false,
        message: 'Due date cannot be before start date',
      });
    }

    await project.save();

    res.json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Unable to update project',
    });
  }
};

// Delete project (owner only)
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or not authorized',
      });
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({
      success: true,
      message: 'Project and its tasks deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Unable to delete project',
    });
  }
};
