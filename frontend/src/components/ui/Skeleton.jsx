const Skeleton = ({ className = "" }) => (
  <div
    className={`animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800 ${className}`}
  />
);

export const SkeletonCard = () => (
  <div className="rounded-2xl border border-sky/60 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-center gap-4">
      <Skeleton className="h-12 w-12 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-16" />
      </div>
    </div>
  </div>
);

export default Skeleton;
