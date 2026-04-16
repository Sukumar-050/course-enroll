import { Router } from 'express';
import { myRecommendations } from '../controllers/recommendation.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/me', authorize('student'), myRecommendations);

export default router;

