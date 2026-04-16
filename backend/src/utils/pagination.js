export function getPagination(query) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export function buildSort(sortBy = 'createdAt', order = 'desc') {
  const allowed = new Set([
    'createdAt',
    'updatedAt',
    'title',
    'category',
    'points',
    'progressPercentage'
  ]);
  const safeSortBy = allowed.has(sortBy) ? sortBy : 'createdAt';
  const safeOrder = order === 'asc' ? 1 : -1;

  return { [safeSortBy]: safeOrder };
}

export function buildCaseInsensitiveSearch(search) {
  if (!search) return null;
  return new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

