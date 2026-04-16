import slugify from 'slugify';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import AppError from '../utils/AppError.js';
import { buildCaseInsensitiveSearch, buildSort, getPagination } from '../utils/pagination.js';
import { createBulkNotifications } from './notification.service.js';

async function createUniqueSlug(title, courseId = null) {
  const baseSlug = slugify(title, { lower: true, strict: true });
  let slug = baseSlug;
  let counter = 1;

  while (
    await Course.exists({
      slug,
      ...(courseId ? { _id: { $ne: courseId } } : {})
    })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return slug;
}

function sanitizeCourse(course, { fullAccess = false, includeAnswers = false } = {}) {
  const data = typeof course.toObject === 'function' ? course.toObject() : { ...course };

  data.modules = (data.modules || []).map((module) => ({
    ...module,
    lessons: (module.lessons || []).map((lesson) => ({
      ...lesson,
      content: fullAccess || lesson.isPreview ? lesson.content : '',
      videoUrl: fullAccess || lesson.isPreview ? lesson.videoUrl : '',
      resourceUrl: fullAccess || lesson.isPreview ? lesson.resourceUrl : ''
    }))
  }));

  data.assessments = (data.assessments || []).map((assessment) => ({
    ...assessment,
    questions: fullAccess
      ? (assessment.questions || []).map((question) =>
          includeAnswers
            ? question
            : {
                _id: question._id,
                prompt: question.prompt,
                options: question.options
              }
        )
      : []
  }));

  return data;
}

function hasOwnerAccess(user, instructorId) {
  return Boolean(user && (user.role === 'admin' || user._id.toString() === instructorId.toString()));
}

export async function listCourses(query, user) {
  const { page, limit, skip } = getPagination(query);
  const search = buildCaseInsensitiveSearch(query.search);
  const filter = {};

  if (!user || user.role === 'student') {
    filter.status = 'published';
  } else if (query.status) {
    filter.status = query.status;
  }

  if (query.category) {
    filter.category = new RegExp(`^${query.category}$`, 'i');
  }

  if (query.level) {
    filter.level = query.level;
  }

  if (query.instructor) {
    filter.instructor = query.instructor;
  }

  if (search) {
    filter.$or = [{ title: search }, { summary: search }, { category: search }, { tags: search }];
  }

  const [items, total] = await Promise.all([
    Course.find(filter)
      .select('title slug summary category tags level price thumbnail durationHours instructor status enrolledCount')
      .populate('instructor', 'name role headline avatar')
      .sort(buildSort(query.sortBy, query.order))
      .skip(skip)
      .limit(limit)
      .lean(),
    Course.countDocuments(filter)
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function getCourseById(courseId, user) {
  const course = await Course.findById(courseId).populate('instructor', 'name role headline avatar');

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  const ownerAccess = hasOwnerAccess(user, course.instructor._id);
  const enrolledAccess =
    user?.role === 'student'
      ? await Enrollment.exists({ student: user._id, course: course._id })
      : false;

  if (!ownerAccess && !enrolledAccess && course.status !== 'published') {
    throw new AppError('Course is not available', 403);
  }

  return {
    hasAccess: Boolean(ownerAccess || enrolledAccess),
    course: sanitizeCourse(course, {
      fullAccess: Boolean(ownerAccess || enrolledAccess),
      includeAnswers: ownerAccess
    })
  };
}

export async function createCourse(payload, user) {
  const slug = await createUniqueSlug(payload.title);
  const course = await Course.create({
    ...payload,
    slug,
    instructor: user._id
  });

  return Course.findById(course._id).populate('instructor', 'name role headline avatar');
}

export async function updateCourse(courseId, payload, user) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  if (!hasOwnerAccess(user, course.instructor)) {
    throw new AppError('Only the course owner can update this course', 403);
  }

  if (payload.title && payload.title !== course.title) {
    payload.slug = await createUniqueSlug(payload.title, course._id);
  }

  Object.assign(course, payload);
  await course.save();

  const recipientIds = await Enrollment.distinct('student', { course: course._id });
  await createBulkNotifications(recipientIds, () => ({
    title: `Course updated: ${course.title}`,
    message: 'New materials or course details were published. Open your workspace to review changes.',
    type: 'course-update',
    metadata: { courseId: course._id.toString() }
  }));

  return Course.findById(course._id).populate('instructor', 'name role headline avatar');
}

export async function deleteCourse(courseId, user) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  if (!hasOwnerAccess(user, course.instructor)) {
    throw new AppError('Only the course owner can delete this course', 403);
  }

  await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();
}

export async function addCourseAnnouncement(courseId, payload, user) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  if (!hasOwnerAccess(user, course.instructor)) {
    throw new AppError('Only the course owner can post announcements', 403);
  }

  course.announcements.unshift(payload);
  await course.save();

  const recipientIds = await Enrollment.distinct('student', { course: course._id });
  await createBulkNotifications(recipientIds, () => ({
    title: payload.title,
    message: payload.message,
    type: 'announcement',
    metadata: { courseId: course._id.toString() }
  }));

  return course.announcements[0];
}

export async function getCourseRoster(courseId, user) {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new AppError('Course not found', 404);
  }

  if (!hasOwnerAccess(user, course.instructor)) {
    throw new AppError('Only the course owner can view roster details', 403);
  }

  return Enrollment.find({ course: courseId })
    .populate('student', 'name email points badges stats')
    .sort({ updatedAt: -1 })
    .lean();
}
