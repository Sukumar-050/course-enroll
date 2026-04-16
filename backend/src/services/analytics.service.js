import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import User from '../models/User.js';

function buildDateMap(days = 7) {
  const map = [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));

  for (let index = 0; index < days; index += 1) {
    const current = new Date(start);
    current.setDate(start.getDate() + index);
    const key = current.toISOString().slice(0, 10);
    map.push({
      key,
      label: current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      enrollments: 0,
      completions: 0,
      interactions: 0
    });
  }

  return map;
}

function mergeTrendData(base, aggregateRows, metric) {
  aggregateRows.forEach((row) => {
    const target = base.find((item) => item.key === row._id);
    if (target) {
      target[metric] = row.count;
    }
  });
}

async function buildTrend(enrollmentMatch) {
  const trend = buildDateMap(7);
  const startDate = new Date(trend[0].key);

  const [enrollmentRows, completionRows, interactionRows] = await Promise.all([
    Enrollment.aggregate([
      { $match: { ...enrollmentMatch, createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      }
    ]),
    Enrollment.aggregate([
      { $match: { ...enrollmentMatch, completedAt: { $ne: null, $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
          count: { $sum: 1 }
        }
      }
    ]),
    Enrollment.aggregate([
      { $match: { ...enrollmentMatch, updatedAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } },
          count: { $sum: 1 }
        }
      }
    ])
  ]);

  mergeTrendData(trend, enrollmentRows, 'enrollments');
  mergeTrendData(trend, completionRows, 'completions');
  mergeTrendData(trend, interactionRows, 'interactions');

  return trend.map(({ key, ...rest }) => rest);
}

export async function getDashboardAnalytics(user) {
  const courseFilter = user.role === 'admin' ? {} : { instructor: user._id };
  const courses = await Course.find(courseFilter).lean();
  const courseIds = courses.map((course) => course._id);
  const enrollmentMatch = courseIds.length ? { course: { $in: courseIds } } : { course: null };
  const enrollments = courseIds.length ? await Enrollment.find(enrollmentMatch).lean() : [];

  const completedCount = enrollments.filter((enrollment) => enrollment.status === 'completed').length;
  const completionRate =
    enrollments.length === 0 ? 0 : Math.round((completedCount / enrollments.length) * 100);

  const progressByCourse = courses
    .map((course) => {
      const related = enrollments.filter((enrollment) => enrollment.course.toString() === course._id.toString());
      const averageProgress =
        related.length === 0
          ? 0
          : Math.round(
              related.reduce((sum, enrollment) => sum + enrollment.progressPercentage, 0) / related.length
            );

      return {
        name: course.title.length > 24 ? `${course.title.slice(0, 24)}...` : course.title,
        averageProgress
      };
    })
    .sort((a, b) => b.averageProgress - a.averageProgress)
    .slice(0, 6);

  const completionBreakdown = [
    { name: 'Completed', value: completedCount },
    { name: 'In Progress', value: Math.max(enrollments.length - completedCount, 0) }
  ];

  const topCourses = courses
    .map((course) => {
      const related = enrollments.filter((enrollment) => enrollment.course.toString() === course._id.toString());
      const courseCompletionRate =
        related.length === 0
          ? 0
          : Math.round(
              (related.filter((enrollment) => enrollment.status === 'completed').length / related.length) * 100
            );

      return {
        title: course.title,
        enrolledCount: course.enrolledCount,
        completionRate: courseCompletionRate
      };
    })
    .sort((a, b) => b.enrolledCount - a.enrolledCount)
    .slice(0, 5);

  const metrics =
    user.role === 'admin'
      ? {
          totalUsers: await User.countDocuments(),
          totalCourses: courses.length,
          totalEnrollments: enrollments.length,
          completionRate,
          activeLearners: await User.countDocuments({
            role: 'student',
            lastActiveAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
          })
        }
      : {
          totalUsers: new Set(enrollments.map((enrollment) => enrollment.student.toString())).size,
          totalCourses: courses.length,
          totalEnrollments: enrollments.length,
          completionRate,
          activeLearners: new Set(
            enrollments
              .filter(
                (enrollment) =>
                  new Date(enrollment.updatedAt).getTime() >= Date.now() - 30 * 24 * 60 * 60 * 1000
              )
              .map((enrollment) => enrollment.student.toString())
          ).size
        };

  return {
    scope: user.role,
    metrics,
    charts: {
      progressByCourse,
      completionBreakdown,
      userActivityTrend: await buildTrend(enrollmentMatch)
    },
    topCourses
  };
}

