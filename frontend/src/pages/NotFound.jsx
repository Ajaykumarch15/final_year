import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Button from "../components/ui/Button";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-beige px-6 dark:bg-slate-950">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p className="text-gradient text-8xl font-extrabold md:text-9xl">404</p>

        <h1 className="mt-4 text-2xl font-bold text-navy dark:text-white">
          Page not found
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={() => navigate("/")}>Back to home</Button>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            Go back
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
