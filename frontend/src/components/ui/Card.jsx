const Card = ({ children, hover = false, className = "", ...props }) => (
  <div
    className={`rounded-2xl border border-sky/60 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900 ${
      hover
        ? "transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
        : ""
    } ${className}`}
    {...props}
  >
    {children}
  </div>
);

export default Card;
