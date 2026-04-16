import clsx from 'clsx';

export default function GlassCard({ children, className }) {
  return <div className={clsx('glass-panel rounded-[28px] p-5', className)}>{children}</div>;
}

