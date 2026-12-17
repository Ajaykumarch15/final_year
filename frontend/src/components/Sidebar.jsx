import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaBriefcase,
  FaChartBar,
  FaCode,
  FaFileExcel,
  FaFilePdf,
  FaHome,
  FaSearch,
  FaTimes,
  FaTrophy,
  FaUser,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";

const linksByRole = {
  student: [
    { to: "/student/dashboard", label: "Dashboard", icon: <FaHome /> },
    { to: "/student/matches", label: "My Matches", icon: <FaBriefcase /> },
    { to: "/student/jobs", label: "Job Board", icon: <FaSearch /> },
    { to: "/student/dsa", label: "DSA Plan", icon: <FaCode /> },
    { to: "/student/profile", label: "My Profile", icon: <FaUser /> },
  ],
  staff: [
    { to: "/staff/dashboard", label: "Dashboard", icon: <FaChartBar /> },
    { to: "/staff/leaderboard", label: "Leaderboard", icon: <FaTrophy /> },
    { to: "/staff/reports", label: "Reports", icon: <FaFilePdf /> },
  ],
  admin: [
    { to: "/admin/dashboard", label: "Dashboard", icon: <FaUserShield /> },
    { to: "/admin/users", label: "Manage Users", icon: <FaUsers /> },
    { to: "/admin/jobs", label: "Job Postings", icon: <FaBriefcase /> },
    { to: "/admin/upload-cgpa", label: "Upload CGPA", icon: <FaFileExcel /> },
  ],
};

const Sidebar = ({ role, onClose, onNavigate }) => {
  const links = linksByRole[role] || [];
  const name = localStorage.getItem("name");

  const linkStyle = ({ isActive }) =>
    `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
      isActive
        ? "bg-navy text-white shadow-md dark:bg-sky dark:text-navy"
        : "text-slate-500 hover:bg-sky/30 hover:text-navy dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
    }`;

  return (
    <motion.aside
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex h-full min-h-screen w-64 flex-col border-r border-sky/60 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* HEADER */}
      <div className="mb-6 flex items-start justify-between">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal dark:text-sky">
          Next Hire
        </p>

        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-sky/30 hover:text-navy lg:hidden dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <FaTimes />
          </button>
        )}
      </div>

      {/* USER CARD */}
      <div className="mb-6 flex items-center gap-3 rounded-xl bg-beige p-3 dark:bg-slate-950">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white dark:bg-sky dark:text-navy">
          {(name || role || "U").charAt(0).toUpperCase()}
        </span>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-navy dark:text-white">
            {name || "User"}
          </p>
          <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
            {role} account
          </p>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="flex flex-1 flex-col gap-1.5">
        <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Menu
        </p>

        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={linkStyle}
            onClick={onNavigate}
          >
            <span className="text-base">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* FOOTNOTE */}
      <div className="mt-6 rounded-xl bg-beige p-4 text-xs text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        <p className="font-semibold text-navy dark:text-slate-200">Next Hire</p>
        <p className="mt-1">AI-driven placement platform</p>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
