import asyncHandler from '../utils/asyncHandler.js';
import {
  completeLesson,
  enrollInCourse,
  getCertificatePdf,
  getCourseStudents,
  getEnrollmentDetails,
  getStudentEnrollments,
  submitAssessment
} from '../services/enrollment.service.js';

export const enroll = asyncHandler(async (req, res) => {
  const enrollment = await enrollInCourse(req.params.courseId, req.user);

  res.status(201).json({
    success: true,
    data: enrollment
  });
});

export const myEnrollments = asyncHandler(async (req, res) => {
  const items = await getStudentEnrollments(req.user._id);

  res.status(200).json({
    success: true,
    data: items
  });
});

export const getEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await getEnrollmentDetails(req.params.enrollmentId, req.user);

  res.status(200).json({
    success: true,
    data: enrollment
  });
});

export const markLessonComplete = asyncHandler(async (req, res) => {
  const enrollment = await completeLesson(req.params.enrollmentId, req.params.lessonId, req.user);

  res.status(200).json({
    success: true,
    data: enrollment
  });
});

export const submitCourseAssessment = asyncHandler(async (req, res) => {
  const result = await submitAssessment(
    req.params.enrollmentId,
    req.params.assessmentId,
    req.body.answers,
    req.user
  );

  res.status(200).json({
    success: true,
    data: result
  });
});

export const downloadCertificate = asyncHandler(async (req, res) => {
  const pdfBuffer = await getCertificatePdf(req.params.enrollmentId, req.user);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename=course-certificate.pdf');
  res.status(200).send(pdfBuffer);
});

export const enrolledStudents = asyncHandler(async (req, res) => {
  const items = await getCourseStudents(req.params.courseId, req.user);

  res.status(200).json({
    success: true,
    data: items
  });
});

