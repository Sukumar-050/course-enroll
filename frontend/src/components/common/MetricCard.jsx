import { motion } from 'framer-motion';
import GlassCard from './GlassCard.jsx';

export default function MetricCard({ title, value, tone, icon: Icon, caption }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }}>
      <GlassCard className="relative overflow-hidden">
        <div
          className={`absolute inset-x-0 top-0 h-1 rounded-full ${
            tone || 'bg-gradient-to-r from-emerald-200 to-amber-300'
          }`}
        />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-300">{title}</p>
            <p className="mt-3 font-display text-3xl text-white">{value}</p>
            {caption ? <p className="mt-2 text-xs text-slate-400">{caption}</p> : null}
          </div>
          {Icon ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-emerald-100">
              <Icon className="h-5 w-5" />
            </div>
          ) : null}
        </div>
      </GlassCard>
    </motion.div>
  );
}

