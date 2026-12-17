import { motion } from "framer-motion";

const tones = {
  navy: "bg-navy text-white dark:bg-sky dark:text-navy",
  teal: "bg-teal text-white",
  sky: "bg-sky text-navy",
  emerald: "bg-emerald-500 text-white",
  amber: "bg-amber-500 text-white",
  rose: "bg-rose-500 text-white",
  violet: "bg-violet-500 text-white",
};

const StatCard = ({ icon, label, value, tone = "navy" }) => (
  <motion.div
    whileHover={{ y: -4 }}
    className="flex items-center gap-4 rounded-2xl border border-sky/60 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
  >
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg ${
        tones[tone] || tones.navy
      }`}
    >
      {icon}
    </div>

    <div className="min-w-0">
      <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="truncate text-xl font-bold text-navy dark:text-white">
        {value}
      </p>
    </div>
  </motion.div>
);

export default StatCard;
