import { Router } from 'express';
import {
  listNotifications,
  readAllNotifications,
  readNotification
} from '../controllers/notification.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);

router.get('/', listNotifications);
router.patch('/read-all', readAllNotifications);
router.patch('/:notificationId/read', readNotification);

export default router;

