import User from '../models/User.js';
import { createNotification } from './notification.service.js';

const rewardCatalog = {
  enrollment: {
    points: 15,
    stats: { enrollments: 1 }
  },
  lessonCompleted: {
    points: 5,
    stats: {}
  },
  assessmentPassed: {
    points: 30,
    stats: { assessmentsCompleted: 1 }
  },
  courseCompleted: {
    points: 120,
    stats: { coursesCompleted: 1 }
  }
};

const badgeRules = [
  {
    key: 'first-steps',
    label: 'First Steps',
    qualifies: (user) => user.stats.enrollments >= 1
  },
  {
    key: 'quiz-cracker',
    label: 'Quiz Cracker',
    qualifies: (user) => user.stats.assessmentsCompleted >= 3
  },
  {
    key: 'course-finisher',
    label: 'Course Finisher',
    qualifies: (user) => user.stats.coursesCompleted >= 1
  },
  {
    key: 'leaderboard-riser',
    label: 'Leaderboard Riser',
    qualifies: (user) => user.points >= 250
  }
];

export async function applyReward(userId, rewardKey) {
  const reward = rewardCatalog[rewardKey];

  if (!reward) {
    return null;
  }

  const user = await User.findById(userId);

  if (!user) {
    return null;
  }

  user.points += reward.points;
  user.stats.enrollments += reward.stats.enrollments || 0;
  user.stats.assessmentsCompleted += reward.stats.assessmentsCompleted || 0;
  user.stats.coursesCompleted += reward.stats.coursesCompleted || 0;

  const newBadges = [];

  badgeRules.forEach((rule) => {
    const alreadyHasBadge = user.badges.some((badge) => badge.key === rule.key);

    if (!alreadyHasBadge && rule.qualifies(user)) {
      user.badges.push({
        key: rule.key,
        label: rule.label,
        awardedAt: new Date()
      });
      newBadges.push(rule);
    }
  });

  await user.save();

  await Promise.all(
    newBadges.map((badge) =>
      createNotification({
        recipient: user._id,
        title: `Badge unlocked: ${badge.label}`,
        message: `You earned the ${badge.label} badge through your recent learning activity.`,
        type: 'system',
        metadata: { badgeKey: badge.key }
      })
    )
  );

  return {
    user,
    newBadges
  };
}

