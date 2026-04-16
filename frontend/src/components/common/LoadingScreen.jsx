export default function LoadingScreen({ message = 'Preparing your workspace...' }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel flex w-full max-w-md flex-col items-center gap-4 rounded-[32px] px-8 py-10 text-center">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-emerald-200/20 border-t-amber-300" />
        <div>
          <p className="font-display text-xl text-white">Course Enrollment & Progress Tracking</p>
          <p className="mt-2 text-sm text-slate-300">{message}</p>
        </div>
      </div>
    </div>
  );
}

