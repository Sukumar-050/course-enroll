import {
  Bell,
  BookOpen,
  ChartColumnBig,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Trophy,
  Users
} from 'lucide-react';

export const navigationByRole = {
  student: [
    { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Explore Courses', to: '/student/courses', icon: Compass },
    { label: 'My Learning', to: '/student/learning', icon: BookOpen },
    { label: 'Notifications', to: '/notifications', icon: Bell },
    { label: 'Leaderboard', to: '/leaderboard', icon: Trophy }
  ],
  instructor: [
    { label: 'Dashboard', to: '/instructor/dashboard', icon: ChartColumnBig },
    { label: 'Manage Courses', to: '/instructor/courses', icon: GraduationCap },
    { label: 'Notifications', to: '/notifications', icon: Bell },
    { label: 'Leaderboard', to: '/leaderboard', icon: Trophy }
  ],
  admin: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: ChartColumnBig },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Notifications', to: '/notifications', icon: Bell },
    { label: 'Leaderboard', to: '/leaderboard', icon: Trophy }
  ]
};

export function getDefaultRoute(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'instructor') return '/instructor/dashboard';
  return '/student/dashboard';
}

