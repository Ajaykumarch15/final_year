const tones = {
  neutral:
    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  sky: "bg-sky/40 text-navy dark:bg-sky/15 dark:text-sky",
  teal: "bg-teal/15 text-teal dark:bg-teal/25 dark:text-sky",
  success:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  warning:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  danger: "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-300",
  navy: "bg-navy text-white dark:bg-sky dark:text-navy",
};

const Badge = ({ children, tone = "neutral", className = "" }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${tones[tone] || tones.neutral} ${className}`}
  >
    {children}
  </span>
);

export default Badge;
