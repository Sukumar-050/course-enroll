import GlassCard from './GlassCard.jsx';

export default function EmptyState({ title, description }) {
  return (
    <GlassCard className="text-center">
      <h3 className="font-display text-xl text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-300">{description}</p>
    </GlassCard>
  );
}

