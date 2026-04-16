import { WandSparkles } from 'lucide-react';
import Button from '../common/Button.jsx';
import GlassCard from '../common/GlassCard.jsx';

export default function RecommendationPanel({ items = [], onExplore }) {
  return (
    <GlassCard className="h-full">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-emerald-100">
          <WandSparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-xl text-white">Personalized Picks</h3>
          <p className="text-sm text-slate-300">Rule-based recommendations, ready for future ML upgrades.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {items.length ? (
          items.map((item) => (
            <div key={item._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{item.title}</p>
                  <p className="text-xs uppercase tracking-[0.22em] text-emerald-200/80">
                    {item.category}
                  </p>
                </div>
                <span className="rounded-full bg-amber-300/20 px-3 py-1 text-xs font-semibold text-amber-200">
                  {Math.round(item.recommendationScore || 0)} score
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-300">{item.rationale}</p>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-400">
            Recommendations will appear once learning activity begins.
          </div>
        )}
      </div>

      {onExplore ? (
        <Button variant="secondary" className="mt-5 w-full" onClick={onExplore}>
          Explore all courses
        </Button>
      ) : null}
    </GlassCard>
  );
}
