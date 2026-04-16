import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';
import { navigationByRole } from '../../utils/navigation.js';
import Button from '../common/Button.jsx';

export default function Sidebar() {
  const { logout, user } = useAuth();
  const navigation = navigationByRole[user.role] || [];

  return (
    <aside className="glass-panel hidden w-72 flex-col rounded-[32px] p-5 lg:flex">
      <div className="rounded-[28px] border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.28em] text-emerald-200/70">LMS Console</p>
        <h1 className="mt-3 font-display text-2xl text-white">Learning that moves with the learner.</h1>
        <p className="mt-3 text-sm text-slate-300">
          Real-time progress, smarter course guidance, and classroom-grade visibility.
        </p>
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-2">
        {navigation.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.to}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-200/20 to-amber-300/10 text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            </motion.div>
          );
        })}
      </nav>

      <Button variant="secondary" className="mt-6 w-full justify-between" onClick={logout}>
        Sign out
        <LogOut className="h-4 w-4" />
      </Button>
    </aside>
  );
}
