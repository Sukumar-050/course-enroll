import { Router } from 'express';
import {
  downloadCertificate,
  enroll,
  enrolledStudents,
  getEnrollment,
  markLessonComplete,
  myEnrollments,
  submitCourseAssessment
} from '../controllers/enrollment.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { submitAssessmentSchema } from '../utils/validation.js';

const router = Router();

router.use(protect);

router.get('/me', authorize('student'), myEnrollments);
router.post('/course/:courseId', authorize('student'), enroll);
router.get('/course/:courseId/students', authorize('instructor', 'admin'), enrolledStudents);
router.get('/:enrollmentId', getEnrollment);
router.patch('/:enrollmentId/lessons/:lessonId/complete', authorize('student'), markLessonComplete);
router.post(
  '/:enrollmentId/assessments/:assessmentId/submit',
  authorize('student'),
  validate(submitAssessmentSchema),
  submitCourseAssessment
);
router.get('/:enrollmentId/certificate', authorize('student'), downloadCertificate);

export default router;

