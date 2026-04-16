import { Router } from 'express';
import { getOverviewAnalytics } from '../controllers/analytics.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/overview', authorize('instructor', 'admin'), getOverviewAnalytics);

export default router;

