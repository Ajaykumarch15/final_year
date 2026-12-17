const baseField =
  "w-full rounded-xl border border-sky bg-white px-4 py-2.5 text-sm text-navy placeholder:text-slate-400 transition focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky dark:focus:ring-sky/20 dark:disabled:bg-slate-900";

const errorField =
  "border-red-400 focus:border-red-400 focus:ring-red-200 dark:border-red-500/60 dark:focus:border-red-500 dark:focus:ring-red-500/20";

export const Label = ({ children }) => (
  <span className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
    {children}
  </span>
);

export const Input = ({ label, error, className = "", ...props }) => (
  <label className="block">
    {label && <Label>{label}</Label>}
    <input
      className={`${baseField} ${error ? errorField : ""} ${className}`}
      {...props}
    />
    {error && <span className="mt-1 block text-xs text-red-500">{error}</span>}
  </label>
);

export const Select = ({ label, children, className = "", ...props }) => (
  <label className="block">
    {label && <Label>{label}</Label>}
    <select className={`${baseField} ${className}`} {...props}>
      {children}
    </select>
  </label>
);

export const Textarea = ({ label, className = "", ...props }) => (
  <label className="block">
    {label && <Label>{label}</Label>}
    <textarea className={`${baseField} min-h-24 ${className}`} {...props} />
  </label>
);

export default Input;
