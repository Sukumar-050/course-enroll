import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import User from '../models/User.js';

async function ruleBasedEngine(userId) {
  const [user, enrollments] = await Promise.all([
    User.findById(userId).lean(),
    Enrollment.find({ student: userId }).populate('course', 'category tags title').lean()
  ]);

  const categoryScores = new Map();
  const tagScores = new Map();
  const enrolledCourseIds = enrollments.map((enrollment) => enrollment.course._id.toString());

  user.interests.forEach((interest) => {
    categoryScores.set(interest.toLowerCase(), (categoryScores.get(interest.toLowerCase()) || 0) + 2);
  });

  enrollments.forEach((enrollment) => {
    const categoryKey = enrollment.course.category.toLowerCase();
    categoryScores.set(categoryKey, (categoryScores.get(categoryKey) || 0) + 4);
    enrollment.course.tags.forEach((tag) => {
      const tagKey = tag.toLowerCase();
      tagScores.set(tagKey, (tagScores.get(tagKey) || 0) + 1);
    });
  });

  const candidateCourses = await Course.find({
    status: 'published',
    _id: { $nin: enrolledCourseIds }
  })
    .populate('instructor', 'name headline')
    .lean();

  const scoredCourses = candidateCourses
    .map((course) => {
      const categoryScore = categoryScores.get(course.category.toLowerCase()) || 0;
      const tagScore = course.tags.reduce(
        (total, tag) => total + (tagScores.get(tag.toLowerCase()) || 0),
        0
      );
      const recommendationScore = categoryScore * 3 + tagScore + Math.min(course.enrolledCount, 20) * 0.2;

      return {
        ...course,
        recommendationScore,
        rationale:
          categoryScore > 0
            ? `Recommended because you engage with ${course.category} learning paths.`
            : 'Recommended because learners with similar activity patterns engage well with this course.'
      };
    })
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, 6);

  return {
    engine: 'ruleBased',
    items: scoredCourses
  };
}

const engines = {
  ruleBased: ruleBasedEngine
};

export async function getRecommendationsForUser(userId, engine = 'ruleBased') {
  const selectedEngine = engines[engine] || engines.ruleBased;
  return selectedEngine(userId);
}

