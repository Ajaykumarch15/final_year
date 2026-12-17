import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaInfoCircle,
  FaTimes,
} from "react-icons/fa";

const ToastContext = createContext(null);

let idCounter = 0;

const toastStyles = {
  success: {
    icon: <FaCheckCircle />,
    accent: "text-emerald-500",
    bar: "bg-emerald-500",
  },
  error: {
    icon: <FaExclamationCircle />,
    accent: "text-red-500",
    bar: "bg-red-500",
  },
  info: {
    icon: <FaInfoCircle />,
    accent: "text-teal dark:text-sky",
    bar: "bg-teal dark:bg-sky",
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (message, type = "success", duration = 3500) => {
      const id = ++idCounter;
      setToasts((current) => [...current, { id, message, type }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}

      <div className="pointer-events-none fixed bottom-6 right-6 z-[100] flex w-80 max-w-[calc(100vw-3rem)] flex-col gap-3">
        <AnimatePresence>
          {toasts.map((item) => {
            const style = toastStyles[item.type] || toastStyles.info;

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 48 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border border-sky/60 bg-white p-4 pr-10 shadow-soft dark:border-slate-700 dark:bg-slate-900"
              >
                <span className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} />

                <span className={`mt-0.5 text-lg ${style.accent}`}>
                  {style.icon}
                </span>

                <p className="text-sm font-medium text-navy dark:text-slate-100">
                  {item.message}
                </p>

                <button
                  onClick={() => removeToast(item.id)}
                  className="absolute right-3 top-3 text-xs text-slate-400 transition hover:text-navy dark:hover:text-white"
                  aria-label="Dismiss notification"
                >
                  <FaTimes />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

export default ToastProvider;
