
import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    status: {
      type: String,
      enum: ['Active', 'On Hold', 'Completed'],
      default: 'Active',
    },
    startDate: Date,
    dueDate: Date,
  },
  { timestamps: true }
);

const Project = mongoose.model('Project', projectSchema);

export default Project;
