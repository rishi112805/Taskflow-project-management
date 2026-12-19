
import Project from '../models/project.js';
import User from '../models/user.js';

// Get project team members
export const getTeamMembers = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      $or: [
        { owner: req.user._id },
        { members: req.user._id },
      ],
    }).populate('members', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or access denied.',
      });
    }

    res.status(200).json({
      success: true,
      count: project.members.length,
      members: project.members,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add a team member by email
export const addTeamMember = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Member email is required.',
      });
    }

    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you are not the owner.',
      });
    }

    const member = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'No registered user found with this email.',
      });
    }

    if (project.members.some(
      (id) => id.toString() === member._id.toString()
    )) {
      return res.status(409).json({
        success: false,
        message: 'This user is already a project member.',
      });
    }

    project.members.push(member._id);
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Team member added successfully.',
      member: {
        id: member._id,
        name: member.name,
        email: member.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove a team member
export const removeTeamMember = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or you are not the owner.',
      });
    }

    const memberId = req.params.memberId;

    if (memberId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'The project owner cannot remove themselves.',
      });
    }

    const isMember = project.members.some(
      (id) => id.toString() === memberId
    );

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: 'Team member not found in this project.',
      });
    }

    project.members = project.members.filter(
      (id) => id.toString() !== memberId
    );

    await project.save();

    res.status(200).json({
      success: true,
      message: 'Team member removed successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
