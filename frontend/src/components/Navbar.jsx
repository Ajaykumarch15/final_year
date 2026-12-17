import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaBars,
  FaChevronDown,
  FaMoon,
  FaSignOutAlt,
  FaSun,
} from "react-icons/fa";

import logo from "../assets/nexthire-logo.png";
import { useTheme } from "../context/ThemeContext";

const Navbar = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const role = localStorage.getItem("role");
  const name = localStorage.getItem("name");

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-50 flex w-full items-center justify-between gap-4 border-b border-sky/60 bg-white/80 px-4 py-3 backdrop-blur-xl md:px-8 dark:border-slate-800 dark:bg-slate-950/80"
    >
      {/* LEFT */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-sky/30 hover:text-navy dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <FaBars />
        </button>

        <div
          className="flex cursor-pointer items-center gap-2.5"
          onClick={() => navigate("/")}
        >
          <img src={logo} alt="Next Hire logo" className="h-9" />
          <span className="hidden text-lg font-bold tracking-tight text-navy sm:block dark:text-white">
            Next Hire
          </span>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* THEME TOGGLE */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className="rounded-xl border border-sky/60 p-2.5 text-slate-500 transition hover:border-teal hover:text-navy dark:border-slate-700 dark:text-slate-400 dark:hover:border-sky dark:hover:text-white"
        >
          {theme === "dark" ? <FaSun /> : <FaMoon />}
        </button>

        {/* USER MENU */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center gap-2 rounded-full border border-sky/60 bg-white py-1.5 pl-1.5 pr-3 text-sm transition hover:border-teal dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white dark:bg-sky dark:text-navy">
              {(name || role || "U").charAt(0).toUpperCase()}
            </span>

            <span className="hidden max-w-32 truncate capitalize sm:block">
              {name || role}
            </span>

            <FaChevronDown className="text-[10px] text-slate-400" />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-3 w-48 overflow-hidden rounded-xl border border-sky/60 bg-white p-1.5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold text-navy dark:text-white">
                    {name || "User"}
                  </p>
                  <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                    {role}
                  </p>
                </div>

                <div className="my-1 h-px bg-sky/60 dark:bg-slate-800" />

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                >
                  <FaSignOutAlt />
                  Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  );
};

export default Navbar;
