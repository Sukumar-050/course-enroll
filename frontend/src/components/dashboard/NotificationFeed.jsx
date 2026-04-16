import { BellDot } from 'lucide-react';
import GlassCard from '../common/GlassCard.jsx';
import { formatDateTime } from '../../utils/formatters.js';

export default function NotificationFeed({ items = [], title = 'Live Notifications', compact = false }) {
  return (
    <GlassCard className={compact ? '' : 'h-full'}>
      <div className="flex items-center gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-emerald-100">
          <BellDot className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-xl text-white">{title}</h3>
          <p className="text-sm text-slate-300">Real-time deadlines, announcements, and completions.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {items.length ? (
          items.map((item) => (
            <div key={item._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-sm text-slate-300">{item.message}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-[0.24em] ${
                    item.isRead ? 'bg-white/5 text-slate-400' : 'bg-amber-300/20 text-amber-200'
                  }`}
                >
                  {item.isRead ? 'Read' : 'New'}
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-400">{formatDateTime(item.createdAt)}</p>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-400">
            No notifications yet.
          </div>
        )}
      </div>
    </GlassCard>
  );
}

