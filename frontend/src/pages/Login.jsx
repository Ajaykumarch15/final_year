import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaMoon,
  FaSun,
} from "react-icons/fa";

import API from "../services/api";
import logo from "../assets/nexthire-logo.png";
import Button from "../components/ui/Button";
import { useTheme } from "../context/ThemeContext";

const Login = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const res = await API.post("/auth/login", { email, password });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("userId", res.data.userId);
      localStorage.setItem("name", res.data.name);

      if (res.data.role === "admin") navigate("/admin/dashboard");
      else if (res.data.role === "staff") navigate("/staff/dashboard");
      else navigate("/student/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-beige px-4 py-12 dark:bg-slate-950">
      {/* BACKGROUND BLOBS */}
      <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-sky/60 blur-3xl dark:bg-teal/10" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-teal/20 blur-3xl dark:bg-navy/40" />

      {/* TOP ACTIONS */}
      <button
        onClick={() => navigate("/")}
        className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-sky/30 hover:text-navy md:left-8 md:top-8 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <FaArrowLeft />
        Back to home
      </button>

      <button
        onClick={toggleTheme}
        aria-label="Toggle dark mode"
        className="absolute right-5 top-5 rounded-xl border border-sky/60 p-2.5 text-slate-500 transition hover:border-teal hover:text-navy md:right-8 md:top-8 dark:border-slate-700 dark:text-slate-400 dark:hover:border-sky dark:hover:text-white"
      >
        {theme === "dark" ? <FaSun /> : <FaMoon />}
      </button>

      {/* CARD */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-sky/60 bg-white shadow-soft md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
      >
        {/* BRAND PANEL */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy via-navy to-teal p-10 text-white md:flex">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -left-10 bottom-10 h-40 w-40 rounded-full bg-sky/20 blur-2xl" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Next Hire logo" className="h-10" />
              <span className="text-xl font-bold tracking-tight">Next Hire</span>
            </div>

            <h2 className="mt-14 text-3xl font-extrabold leading-tight">
              Your campus placements,
              <br />
              on autopilot.
            </h2>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-sky/90">
              AI matching, automated job ingestion and analytics for students,
              staff and admins.
            </p>
          </div>

          <ul className="relative mt-12 space-y-3 text-sm text-sky/90">
            {[
              "Personalized AI job matches",
              "Live coding profile sync",
              "Placement analytics & reports",
            ].map((point) => (
              <li key={point} className="flex items-center gap-3">
                <FaCheckCircle className="text-sky" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* FORM PANEL */}
        <div className="p-8 md:p-12">
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <img src={logo} alt="Next Hire logo" className="h-9" />
            <span className="text-lg font-bold tracking-tight text-navy dark:text-white">
              Next Hire
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-navy dark:text-white">
            Welcome back
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Sign in to continue to your dashboard.
          </p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            {/* EMAIL */}
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
                Email
              </span>

              <div className="relative">
                <FaEnvelope className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@college.edu"
                  className="w-full rounded-xl border border-sky bg-white py-2.5 pl-11 pr-4 text-sm text-navy placeholder:text-slate-400 transition focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky dark:focus:ring-sky/20"
                />
              </div>
            </label>

            {/* PASSWORD */}
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-navy dark:text-slate-200">
                Password
              </span>

              <div className="relative">
                <FaLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-sky bg-white py-2.5 pl-11 pr-11 text-sm text-navy placeholder:text-slate-400 transition focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky dark:focus:ring-sky/20"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-navy dark:hover:text-white"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </label>

            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="w-full"
            >
              {loading ? "Signing in..." : "Login"}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
            Access is managed by your placement cell admin.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
