
import express from 'express';
import protect from '../middleware/authMiddleware.js';

import {
  getTeamMembers,
  addTeamMember,
  removeTeamMember,
} from '../controllers/teamController.js';

const router = express.Router();

router.use(protect);

router.get('/:projectId', getTeamMembers);
router.post('/:projectId', addTeamMember);
router.delete('/:projectId/:memberId', removeTeamMember);

export default router;
