import { Award, BookOpenCheck, ChartNoAxesCombined, Gem } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import EmptyState from '../../components/common/EmptyState.jsx';
import MetricCard from '../../components/common/MetricCard.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import LeaderboardPanel from '../../components/dashboard/LeaderboardPanel.jsx';
import NotificationFeed from '../../components/dashboard/NotificationFeed.jsx';
import RecommendationPanel from '../../components/dashboard/RecommendationPanel.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { dashboardService } from '../../services/dashboard.service.js';
import { learningService } from '../../services/learning.service.js';
import { formatDate } from '../../utils/formatters.js';

export default function StudentDashboardPage() {
  const { notificationVersion, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    enrollments: [],
    notifications: [],
    recommendations: [],
    leaderboard: []
  });

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const [enrollments, notifications, recommendations, leaderboard] = await Promise.all([
          learningService.mine(),
          dashboardService.notifications({ limit: 4 }),
          dashboardService.recommendations(),
          dashboardService.leaderboard()
        ]);

        setData({
          enrollments,
          notifications: notifications.items,
          recommendations: recommendations.items,
          leaderboard
        });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load your dashboard.');
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [notificationVersion]);

  const completedCourses = data.enrollments.filter((item) => item.status === 'completed').length;
  const averageProgress = data.enrollments.length
    ? Math.round(
        data.enrollments.reduce((sum, item) => sum + item.progressPercentage, 0) / data.enrollments.length
      )
    : 0;

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Student Pulse"
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Learner'}`}
        description="Your active courses, recommendations, and momentum are all connected here."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Active Enrollments" value={data.enrollments.length} icon={BookOpenCheck} />
        <MetricCard title="Average Progress" value={`${averageProgress}%`} icon={ChartNoAxesCombined} />
        <MetricCard title="Courses Completed" value={completedCourses} icon={Award} />
        <MetricCard title="Points Balance" value={user?.points || 0} icon={Gem} />
      </div>

      {loading ? (
        <EmptyState title="Loading your learning signal" description="Fetching progress, recommendations, and alerts." />
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <RecommendationPanel items={data.recommendations} onExplore={() => navigate('/student/courses')} />
            <GlassCard className="h-full">
              <h3 className="font-display text-xl text-white">Continue Learning</h3>
              <p className="mt-1 text-sm text-slate-300">Jump back into your most recent enrollments.</p>

              <div className="mt-5 space-y-3">
                {data.enrollments.length ? (
                  data.enrollments.slice(0, 4).map((enrollment) => (
                    <button
                      key={enrollment._id}
                      type="button"
                      onClick={() => navigate(`/student/learning/${enrollment._id}`)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-emerald-100/25 hover:bg-white/10"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">{enrollment.course.title}</p>
                          <p className="mt-1 text-sm text-slate-300">Last accessed {formatDate(enrollment.updatedAt)}</p>
                        </div>
                        <span className="rounded-full bg-emerald-100/10 px-3 py-1 text-xs font-semibold text-emerald-100">
                          {enrollment.progressPercentage}%
                        </span>
                      </div>
                      <div className="mt-4 h-2 rounded-full bg-white/10">
                        <div
                          className="h-2 rounded-full bg-gradient-to-r from-emerald-200 to-amber-300"
                          style={{ width: `${enrollment.progressPercentage}%` }}
                        />
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-400">
                    Start by enrolling in a course from the catalog.
                  </p>
                )}
              </div>
            </GlassCard>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <NotificationFeed items={data.notifications} compact />
            <LeaderboardPanel items={data.leaderboard} />
          </div>
        </>
      )}
    </div>
  );
}
