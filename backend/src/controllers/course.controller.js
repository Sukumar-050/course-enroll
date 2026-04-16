import asyncHandler from '../utils/asyncHandler.js';
import {
  addCourseAnnouncement,
  createCourse,
  deleteCourse,
  getCourseById,
  getCourseRoster,
  listCourses,
  updateCourse
} from '../services/course.service.js';

export const listAllCourses = asyncHandler(async (req, res) => {
  const result = await listCourses(req.query, req.user);

  res.status(200).json({
    success: true,
    data: result
  });
});

export const getCourse = asyncHandler(async (req, res) => {
  const result = await getCourseById(req.params.courseId, req.user);

  res.status(200).json({
    success: true,
    data: result
  });
});

export const createNewCourse = asyncHandler(async (req, res) => {
  const course = await createCourse(req.body, req.user);

  res.status(201).json({
    success: true,
    data: course
  });
});

export const updateExistingCourse = asyncHandler(async (req, res) => {
  const course = await updateCourse(req.params.courseId, req.body, req.user);

  res.status(200).json({
    success: true,
    data: course
  });
});

export const removeCourse = asyncHandler(async (req, res) => {
  await deleteCourse(req.params.courseId, req.user);

  res.status(200).json({
    success: true,
    message: 'Course deleted successfully'
  });
});

export const publishAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await addCourseAnnouncement(req.params.courseId, req.body, req.user);

  res.status(201).json({
    success: true,
    data: announcement
  });
});

export const roster = asyncHandler(async (req, res) => {
  const items = await getCourseRoster(req.params.courseId, req.user);

  res.status(200).json({
    success: true,
    data: items
  });
});

