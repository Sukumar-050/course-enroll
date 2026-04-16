import { motion } from 'framer-motion';
import { Clock3, Layers3, Sparkles } from 'lucide-react';
import Button from '../common/Button.jsx';
import GlassCard from '../common/GlassCard.jsx';

export default function CourseCard({ course, actionLabel, onAction, onSelect, trailing }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}>
      <GlassCard className="flex h-full flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex rounded-full border border-emerald-100/20 bg-emerald-100/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-100">
                {course.category}
              </div>
              <h3 className="mt-4 font-display text-xl text-white">{course.title}</h3>
            </div>
            {trailing}
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-300">{course.summary}</p>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-amber-200" />
              <span>{course.durationHours} hours</span>
            </div>
            <div className="flex items-center gap-2">
              <Layers3 className="h-4 w-4 text-amber-200" />
              <span className="capitalize">{course.level}</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-200" />
              <span>{course.enrolledCount || 0} enrolled</span>
            </div>
            <div className="text-right text-slate-400">By {course.instructor?.name}</div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {(course.tags || []).slice(0, 4).map((tag) => (
              <span key={tag} className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => onSelect?.(course)}>
            View details
          </Button>
          {actionLabel ? (
            <Button className="flex-1" onClick={() => onAction?.(course)}>
              {actionLabel}
            </Button>
          ) : null}
        </div>
      </GlassCard>
    </motion.div>
  );
}
