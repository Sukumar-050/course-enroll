export default function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-emerald-200/80">{eyebrow}</p>
        ) : null}
        <h2 className="mt-2 font-display text-2xl text-white">{title}</h2>
        {description ? <p className="mt-2 max-w-2xl text-sm text-slate-300">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

