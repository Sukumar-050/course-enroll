import { Trophy } from 'lucide-react';
import GlassCard from '../common/GlassCard.jsx';

export default function LeaderboardPanel({ items = [] }) {
  return (
    <GlassCard className="h-full">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-amber-200">
          <Trophy className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-xl text-white">Leaderboard</h3>
          <p className="text-sm text-slate-300">Top learners ranked by points and completions.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {items.map((item, index) => (
          <div
            key={item._id}
            className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
          >
            <div>
              <p className="text-sm text-slate-400">#{index + 1}</p>
              <p className="font-semibold text-white">{item.name}</p>
              <p className="text-xs text-slate-400">
                {item.stats?.coursesCompleted || 0} courses completed
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-2xl text-amber-200">{item.points}</p>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">points</p>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

