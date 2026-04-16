import { Link } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <GlassCard className="max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-emerald-200/70">404</p>
        <h1 className="mt-3 font-display text-4xl text-white">This learning path does not exist.</h1>
        <p className="mt-3 text-sm text-slate-300">
          The page you requested is missing, moved, or no longer part of this workspace.
        </p>
        <Link to="/">
          <Button className="mt-6">Return to dashboard</Button>
        </Link>
      </GlassCard>
    </div>
  );
}
