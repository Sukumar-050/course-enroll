import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { generateCertificateBuffer } from './certificate.service.js';
import { applyReward } from './gamification.service.js';
import { createNotification } from './notification.service.js';

function countTrackableItems(course) {
  const lessonCount = course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
  const assessmentCount = course.assessments.length;

  return {
    total: lessonCount + assessmentCount
  };
}

function recalculateProgress(enrollment, course) {
  const { total } = countTrackableItems(course);
  const completedLessons = new Set(
    enrollment.completedLessons.map((item) => item.lessonId.toString())
  ).size;
  const passedAssessments = new Set(
    enrollment.assessmentSubmissions
      .filter((submission) => submission.passed)
      .map((submission) => submission.assessmentId.toString())
  ).size;

  const progress = total === 0 ? 0 : Math.round(((completedLessons + passedAssessments) / total) * 100);
  enrollment.progressPercentage = Math.min(progress, 100);

  return enrollment.progressPercentage;
}

function stripAssessmentAnswers(course) {
  const data = course.toObject();
  data.assessments = data.assessments.map((assessment) => ({
    ...assessment,
    questions: assessment.questions.map((question) => ({
      _id: question._id,
      prompt: question.prompt,
      options: question.options
    }))
  }));

  return data;
}

async function handleCompletion(enrollment, course) {
  if (enrollment.status === 'completed' || enrollment.progressPercentage < 100) {
    return enrollment;
  }

  enrollment.status = 'completed';
  enrollment.completedAt = new Date();
  enrollment.unlockedCertificate = true;
  await enrollment.save();
  await applyReward(enrollment.student, 'courseCompleted');
  await createNotification({
    recipient: enrollment.student,
    title: `Course complete: ${course.title}`,
    message: 'Your certificate is ready and your leaderboard points have been updated.',
    type: 'completion',
    metadata: { courseId: course._id.toString(), enrollmentId: enrollment._id.toString() }
  });

  return enrollment;
}

async function getEnrollmentForStudent(enrollmentId, userId) {
  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    student: userId
  }).populate({
    path: 'course',
    populate: {
      path: 'instructor',
      select: 'name email headline'
    }
  });

  if (!enrollment) {
    throw new AppError('Enrollment not found', 404);
  }

  return enrollment;
}

export async function enrollInCourse(courseId, user) {
  const course = await Course.findById(courseId).populate('instructor', 'name');

  if (!course || course.status !== 'published') {
    throw new AppError('Course is not open for enrollment', 404);
  }

  const existing = await Enrollment.findOne({ student: user._id, course: courseId });

  if (existing) {
    throw new AppError('You are already enrolled in this course', 409);
  }

  const enrollment = await Enrollment.create({
    student: user._id,
    course: courseId
  });

  await Promise.all([
    Course.findByIdAndUpdate(courseId, { $inc: { enrolledCount: 1 } }),
    applyReward(user._id, 'enrollment'),
    createNotification({
      recipient: user._id,
      title: `Enrolled in ${course.title}`,
      message: 'Your course is ready. Start learning and track your progress in real time.',
      type: 'enrollment',
      metadata: { courseId: course._id.toString(), enrollmentId: enrollment._id.toString() }
    }),
    createNotification({
      recipient: course.instructor._id,
      title: 'New course enrollment',
      message: `${user.name} joined ${course.title}.`,
      type: 'enrollment',
      metadata: { courseId: course._id.toString(), studentId: user._id.toString() }
    })
  ]);

  return {
    _id: enrollment._id,
    course: {
      _id: course._id,
      title: course.title
    },
    progressPercentage: enrollment.progressPercentage,
    status: enrollment.status
  };
}

export async function getStudentEnrollments(userId) {
  return Enrollment.find({ student: userId })
    .populate({
      path: 'course',
      select: 'title summary category thumbnail durationHours instructor',
      populate: {
        path: 'instructor',
        select: 'name headline'
      }
    })
    .sort({ updatedAt: -1 })
    .lean();
}

export async function getEnrollmentDetails(enrollmentId, user) {
  if (user.role === 'student') {
    const enrollment = await getEnrollmentForStudent(enrollmentId, user._id);

    return {
      ...enrollment.toObject(),
      course: stripAssessmentAnswers(enrollment.course)
    };
  }

  const enrollment = await Enrollment.findById(enrollmentId)
    .populate('student', 'name email points badges stats')
    .populate({
      path: 'course',
      populate: {
        path: 'instructor',
        select: 'name email headline'
      }
    });

  if (!enrollment) {
    throw new AppError('Enrollment not found', 404);
  }

  if (
    user.role === 'instructor' &&
    enrollment.course.instructor._id.toString() !== user._id.toString()
  ) {
    throw new AppError('You cannot access this enrollment', 403);
  }

  return enrollment.toObject();
}

export async function completeLesson(enrollmentId, lessonId, user) {
  const enrollment = await getEnrollmentForStudent(enrollmentId, user._id);

  const lessonExists = enrollment.course.modules.some((module) =>
    module.lessons.some((lesson) => lesson._id.toString() === lessonId)
  );

  if (!lessonExists) {
    throw new AppError('Lesson not found in this course', 404);
  }

  const alreadyCompleted = enrollment.completedLessons.some(
    (lesson) => lesson.lessonId.toString() === lessonId
  );

  if (!alreadyCompleted) {
    enrollment.completedLessons.push({ lessonId });
    enrollment.lastAccessedAt = new Date();
    recalculateProgress(enrollment, enrollment.course);
    await enrollment.save();
    await applyReward(user._id, 'lessonCompleted');
  }

  await handleCompletion(enrollment, enrollment.course);

  const refreshed = await getEnrollmentForStudent(enrollment._id, user._id);
  return {
    ...refreshed.toObject(),
    course: stripAssessmentAnswers(refreshed.course)
  };
}

export async function submitAssessment(enrollmentId, assessmentId, answers, user) {
  const enrollment = await getEnrollmentForStudent(enrollmentId, user._id);
  const assessment = enrollment.course.assessments.id(assessmentId);

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  const scoreRaw = assessment.questions.reduce((score, question) => {
    const response = answers.find((answer) => answer.questionId === question._id.toString());
    return response && response.selectedOption === question.correctOption ? score + 1 : score;
  }, 0);

  const scorePercentage = Math.round((scoreRaw / assessment.questions.length) * 100);
  const passed = scorePercentage >= assessment.passingScore;
  const previousSubmission = enrollment.assessmentSubmissions.find(
    (submission) => submission.assessmentId.toString() === assessmentId
  );
  const wasPreviouslyPassed = previousSubmission?.passed;

  enrollment.assessmentSubmissions = enrollment.assessmentSubmissions.filter(
    (submission) => submission.assessmentId.toString() !== assessmentId
  );
  enrollment.assessmentSubmissions.push({
    assessmentId,
    score: scorePercentage,
    totalQuestions: assessment.questions.length,
    passed,
    answers: answers.map((answer) => ({
      questionId: answer.questionId,
      selectedOption: answer.selectedOption
    }))
  });
  enrollment.lastAccessedAt = new Date();
  recalculateProgress(enrollment, enrollment.course);
  await enrollment.save();

  if (passed && !wasPreviouslyPassed) {
    await applyReward(user._id, 'assessmentPassed');
  }

  await handleCompletion(enrollment, enrollment.course);

  return {
    score: scorePercentage,
    passed,
    passingScore: assessment.passingScore,
    progressPercentage: enrollment.progressPercentage
  };
}

export async function getCertificatePdf(enrollmentId, user) {
  const enrollment = await getEnrollmentForStudent(enrollmentId, user._id);

  if (enrollment.status !== 'completed') {
    throw new AppError('Complete the course to unlock your certificate', 400);
  }

  const student = await User.findById(user._id).lean();

  return generateCertificateBuffer({
    studentName: student.name,
    courseTitle: enrollment.course.title,
    instructorName: enrollment.course.instructor.name,
    completionDate: enrollment.completedAt
  });
}

export async function getCourseStudents(courseId, user) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  if (user.role === 'instructor' && course.instructor.toString() !== user._id.toString()) {
    throw new AppError('You cannot view learners for this course', 403);
  }

  return Enrollment.find({ course: courseId })
    .populate('student', 'name email points badges stats')
    .sort({ progressPercentage: -1, updatedAt: -1 })
    .lean();
}
