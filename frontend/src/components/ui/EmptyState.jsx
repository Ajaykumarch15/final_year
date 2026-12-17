import { FaInbox } from "react-icons/fa";

const EmptyState = ({
  icon = <FaInbox />,
  illustration,
  title = "Nothing here yet",
  message,
  action,
}) => (
  <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
    {illustration ? (
      <div className="mb-1 w-56 max-w-full">{illustration}</div>
    ) : (
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky/40 text-2xl text-teal dark:bg-slate-800 dark:text-sky">
        {icon}
      </div>
    )}

    <h3 className="text-lg font-semibold text-navy dark:text-white">
      {title}
    </h3>

    {message && (
      <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
        {message}
      </p>
    )}

    {action}
  </div>
);

export default EmptyState;
