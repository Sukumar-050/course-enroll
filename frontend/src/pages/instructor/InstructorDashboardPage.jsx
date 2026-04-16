import { ChartColumnBig, GraduationCap, UserRoundCheck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AnalyticsCharts from '../../components/charts/AnalyticsCharts.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';
import MetricCard from '../../components/common/MetricCard.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import NotificationFeed from '../../components/dashboard/NotificationFeed.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { courseService } from '../../services/course.service.js';
import { dashboardService } from '../../services/dashboard.service.js';

export default function InstructorDashboardPage() {
  const { notificationVersion, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const [analyticsData, notificationData, courseData] = await Promise.all([
          dashboardService.analytics(),
          dashboardService.notifications({ limit: 5 }),
          courseService.list({ instructor: user._id, limit: 8 })
        ]);

        setAnalytics(analyticsData);
        setNotifications(notificationData.items);
        setCourses(courseData.items);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load instructor analytics.');
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [notificationVersion, user._id]);

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Instructor View"
        title="Classroom performance at a glance"
        description="Track course health, learner activity, and completion movement across your catalog."
      />

      {loading || !analytics ? (
        <EmptyState title="Loading instructor dashboard" description="Aggregating roster and progress analytics." />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Active Learners" value={analytics.metrics.activeLearners} icon={Users} />
            <MetricCard title="Courses Managed" value={analytics.metrics.totalCourses} icon={GraduationCap} />
            <MetricCard title="Enrollments" value={analytics.metrics.totalEnrollments} icon={UserRoundCheck} />
            <MetricCard title="Completion Rate" value={`${analytics.metrics.completionRate}%`} icon={ChartColumnBig} />
          </div>

          <AnalyticsCharts charts={analytics.charts} />

          <div className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
            <GlassCard className="h-full">
              <h3 className="font-display text-xl text-white">Top Courses</h3>
              <p className="mt-1 text-sm text-slate-300">Your highest-traffic courses and completion ratio.</p>
              <div className="mt-5 space-y-3">
                {analytics.topCourses.map((course) => (
                  <div key={course.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-white">{course.title}</p>
                        <p className="mt-1 text-sm text-slate-300">{course.enrolledCount} learners enrolled</p>
                      </div>
                      <span className="rounded-full bg-emerald-100/10 px-3 py-1 text-xs font-semibold text-emerald-100">
                        {course.completionRate}% completion
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            <div className="space-y-4">
              <NotificationFeed items={notifications} compact />
              <GlassCard>
                <h3 className="font-display text-xl text-white">Course Catalog Snapshot</h3>
                <div className="mt-5 space-y-3">
                  {courses.map((course) => (
                    <div key={course._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="font-semibold text-white">{course.title}</p>
                      <p className="mt-1 text-sm text-slate-300">{course.category}</p>
                      <div className="mt-3 flex items-center justify-between text-xs uppercase tracking-[0.22em] text-slate-400">
                        <span>{course.status}</span>
                        <span>{course.enrolledCount} enrolled</span>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

