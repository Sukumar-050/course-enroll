import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import { learningService } from '../../services/learning.service.js';
import { formatDate } from '../../utils/formatters.js';

export default function MyLearningPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLearning() {
      try {
        setLoading(true);
        const result = await learningService.mine();
        setItems(result);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load learning paths.');
      } finally {
        setLoading(false);
      }
    }

    loadLearning();
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Workspace"
        title="My Learning"
        description="Track every enrollment, resume your lessons, and measure your completion momentum."
      />

      {loading ? (
        <EmptyState title="Loading your enrollments" description="Progress cards are on the way." />
      ) : items.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {items.map((item) => (
            <GlassCard key={item._id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-emerald-200/80">{item.course.category}</p>
                  <h3 className="mt-2 font-display text-2xl text-white">{item.course.title}</h3>
                  <p className="mt-2 text-sm text-slate-300">Instructor: {item.course.instructor?.name}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    item.status === 'completed'
                      ? 'bg-emerald-100/10 text-emerald-100'
                      : 'bg-amber-300/20 text-amber-200'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Progress</span>
                  <span>{item.progressPercentage}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-white/10">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-emerald-200 to-amber-300"
                    style={{ width: `${item.progressPercentage}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between text-sm text-slate-400">
                <span>Last updated {formatDate(item.updatedAt)}</span>
                <span>{item.completedLessons.length} lessons completed</span>
              </div>

              <div className="mt-6">
                <Link to={`/student/learning/${item._id}`}>
                  <Button className="w-full">{item.status === 'completed' ? 'Review course' : 'Resume course'}</Button>
                </Link>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState title="No enrollments yet" description="Visit the course catalog to start learning." />
      )}
    </div>
  );
}
