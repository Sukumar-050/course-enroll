import clsx from 'clsx';

const variants = {
  primary:
    'bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-slate-900 shadow-lg shadow-amber-500/20 hover:scale-[1.01]',
  secondary:
    'border border-white/10 bg-white/5 text-slate-100 hover:border-emerald-100/30 hover:bg-white/10',
  ghost: 'text-slate-200 hover:bg-white/10'
};

export default function Button({
  children,
  className,
  variant = 'primary',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
