import { Bell, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';
import { initials } from '../../utils/formatters.js';

const pageTitles = {
  '/student/dashboard': 'Student Dashboard',
  '/student/courses': 'Course Catalog',
  '/student/learning': 'My Learning',
  '/instructor/dashboard': 'Instructor Dashboard',
  '/instructor/courses': 'Course Studio',
  '/admin/dashboard': 'Platform Analytics',
  '/admin/users': 'User Management',
  '/notifications': 'Notifications',
  '/leaderboard': 'Leaderboard'
};

export default function Topbar() {
  const location = useLocation();
  const { liveNotifications, user } = useAuth();

  const title =
    pageTitles[location.pathname] ||
    (location.pathname.includes('/student/learning/') ? 'Course Workspace' : 'Learning Dashboard');

  return (
    <div className="glass-panel flex flex-col gap-4 rounded-[28px] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-emerald-200/70">Operational View</p>
        <h2 className="mt-2 font-display text-2xl text-white">{title}</h2>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-400 md:flex">
          <Search className="h-4 w-4" />
          <span>Live learning data connected</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative rounded-2xl border border-white/10 bg-white/5 p-3 text-slate-200">
            <Bell className="h-4 w-4" />
            {liveNotifications.length ? (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-bold text-slate-900">
                {liveNotifications.length}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-200/30 to-amber-300/30 font-display text-sm text-white">
              {initials(user.name)}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs capitalize text-slate-300">{user.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
