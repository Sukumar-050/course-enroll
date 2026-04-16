import { Router } from 'express';
import {
  createNewCourse,
  getCourse,
  listAllCourses,
  publishAnnouncement,
  removeCourse,
  roster,
  updateExistingCourse
} from '../controllers/course.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  announcementSchema,
  createCourseSchema,
  updateCourseSchema
} from '../utils/validation.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(listAllCourses)
  .post(authorize('instructor', 'admin'), validate(createCourseSchema), createNewCourse);

router.get('/:courseId', getCourse);
router.patch('/:courseId', authorize('instructor', 'admin'), validate(updateCourseSchema), updateExistingCourse);
router.delete('/:courseId', authorize('instructor', 'admin'), removeCourse);
router.post(
  '/:courseId/announcements',
  authorize('instructor', 'admin'),
  validate(announcementSchema),
  publishAnnouncement
);
router.get('/:courseId/roster', authorize('instructor', 'admin'), roster);

export default router;

