import { Router } from 'express';
import {
  leaderboard,
  listPlatformUsers,
  updatePlatformUser
} from '../controllers/user.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { updateUserSchema } from '../utils/validation.js';

const router = Router();

router.use(protect);

router.get('/leaderboard', leaderboard);
router.get('/', authorize('admin'), listPlatformUsers);
router.patch('/:userId', authorize('admin'), validate(updateUserSchema), updatePlatformUser);

export default router;

