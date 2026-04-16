import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { buildCaseInsensitiveSearch, getPagination } from '../utils/pagination.js';

export async function listUsers(query) {
  const { page, limit, skip } = getPagination(query);
  const filter = {};
  const search = buildCaseInsensitiveSearch(query.search);

  if (query.role) {
    filter.role = query.role;
  }

  if (typeof query.isActive !== 'undefined') {
    filter.isActive = query.isActive === 'true';
  }

  if (search) {
    filter.$or = [{ name: search }, { email: search }, { interests: search }];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter)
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

export async function updateUser(userId, payload) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (payload.role) {
    user.role = payload.role;
  }

  if (typeof payload.isActive === 'boolean') {
    user.isActive = payload.isActive;
  }

  await user.save();

  return user.toObject();
}

export async function getLeaderboard(limit = 10) {
  return User.find({ role: 'student', isActive: true })
    .sort({ points: -1, 'stats.coursesCompleted': -1, updatedAt: 1 })
    .limit(limit)
    .select('name points badges stats avatar headline')
    .lean();
}

