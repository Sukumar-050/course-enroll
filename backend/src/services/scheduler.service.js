import cron from 'node-cron';
import Course from '../models/Course.js';
import Notification from '../models/Notification.js';
import Enrollment from '../models/Enrollment.js';
import logger from '../config/logger.js';
import { createNotification } from './notification.service.js';

async function processUpcomingDeadlines() {
  const now = new Date();
  const upcoming = new Date(Date.now() + 48 * 60 * 60 * 1000);
  const courses = await Course.find({
    status: 'published',
    'assessments.dueDate': { $gte: now, $lte: upcoming }
  }).select('title assessments');

  for (const course of courses) {
    const dueAssessments = course.assessments.filter(
      (assessment) => assessment.dueDate && assessment.dueDate >= now && assessment.dueDate <= upcoming
    );

    if (!dueAssessments.length) {
      continue;
    }

    const enrollments = await Enrollment.find({ course: course._id, status: 'active' }).select('student');

    for (const enrollment of enrollments) {
      for (const assessment of dueAssessments) {
        const alreadySent = await Notification.exists({
          recipient: enrollment.student,
          type: 'deadline',
          'metadata.assessmentId': assessment._id.toString(),
          createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        });

        if (!alreadySent) {
          await createNotification({
            recipient: enrollment.student,
            title: `Upcoming deadline: ${assessment.title}`,
            message: `${assessment.title} for ${course.title} is due on ${assessment.dueDate.toLocaleString()}.`,
            type: 'deadline',
            metadata: {
              courseId: course._id.toString(),
              assessmentId: assessment._id.toString()
            }
          });
        }
      }
    }
  }
}

export function startDeadlineScheduler() {
  cron.schedule('0 * * * *', async () => {
    try {
      await processUpcomingDeadlines();
      logger.info('Deadline notification scheduler executed');
    } catch (error) {
      logger.error(`Deadline scheduler failed: ${error.message}`);
    }
  });
}
