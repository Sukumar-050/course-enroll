import { Activity, BookCopy, ChartColumnBig, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AnalyticsCharts from '../../components/charts/AnalyticsCharts.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';
import MetricCard from '../../components/common/MetricCard.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import NotificationFeed from '../../components/dashboard/NotificationFeed.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { dashboardService } from '../../services/dashboard.service.js';

export default function AdminDashboardPage() {
  const { notificationVersion } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const [analyticsData, notificationData, userData] = await Promise.all([
          dashboardService.analytics(),
          dashboardService.notifications({ limit: 5 }),
          dashboardService.users({ limit: 6 })
        ]);

        setAnalytics(analyticsData);
        setNotifications(notificationData.items);
        setUsers(userData.items);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load admin analytics.');
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [notificationVersion]);

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Admin Command"
        title="Platform-wide operations and insight"
        description="Oversee users, enrollment movement, and completion health from a single control surface."
      />

      {loading || !analytics ? (
        <EmptyState title="Loading platform analytics" description="Scanning users, courses, and system activity." />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Total Users" value={analytics.metrics.totalUsers} icon={Users} />
            <MetricCard title="Courses" value={analytics.metrics.totalCourses} icon={BookCopy} />
            <MetricCard title="Enrollments" value={analytics.metrics.totalEnrollments} icon={Activity} />
            <MetricCard title="Completion Rate" value={`${analytics.metrics.completionRate}%`} icon={ChartColumnBig} />
          </div>

          <AnalyticsCharts charts={analytics.charts} />

          <div className="grid gap-4 xl:grid-cols-[1.02fr_0.98fr]">
            <GlassCard className="h-full">
              <h3 className="font-display text-xl text-white">Recent User Pulse</h3>
              <p className="mt-1 text-sm text-slate-300">Monitor role distribution and account activity.</p>
              <div className="mt-5 space-y-3">
                {users.map((currentUser) => (
                  <div key={currentUser._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-white">{currentUser.name}</p>
                        <p className="mt-1 text-sm text-slate-300">{currentUser.email}</p>
                      </div>
                      <div className="text-right">
                        <span className="rounded-full bg-emerald-100/10 px-3 py-1 text-xs font-semibold capitalize text-emerald-100">
                          {currentUser.role}
                        </span>
                        <p className="mt-2 text-xs text-slate-400">
                          {currentUser.isActive ? 'Active account' : 'Disabled'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            <NotificationFeed items={notifications} compact />
          </div>
        </>
      )}
    </div>
  );
}
