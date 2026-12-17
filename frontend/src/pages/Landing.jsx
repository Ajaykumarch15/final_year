import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaBars,
  FaBolt,
  FaChartLine,
  FaCheckCircle,
  FaFileAlt,
  FaLinkedin,
  FaMoon,
  FaRobot,
  FaShieldAlt,
  FaSun,
  FaTimes,
  FaTwitter,
  FaUsers,
} from "react-icons/fa";

import logo from "../assets/nexthire-logo.png";
import Button from "../components/ui/Button";
import { useTheme } from "../context/ThemeContext";

/* ANIMATION VARIANTS */

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0 },
};

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How It Works" },
  { href: "#stats", label: "Benefits" },
];

const Landing = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-hidden bg-beige text-navy dark:bg-slate-950 dark:text-slate-100">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-sky/60 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Next Hire logo" className="h-10" />
            <h1 className="text-xl font-bold tracking-tight">Next Hire</h1>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-500 md:flex dark:text-slate-400">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition hover:text-navy dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="rounded-xl border border-sky/60 p-2.5 text-slate-500 transition hover:border-teal hover:text-navy dark:border-slate-700 dark:text-slate-400 dark:hover:border-sky dark:hover:text-white"
            >
              {theme === "dark" ? <FaSun /> : <FaMoon />}
            </button>

            <Button
              onClick={() => navigate("/login")}
              className="hidden md:inline-flex"
            >
              Login
            </Button>

            <button
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle menu"
              className="rounded-xl border border-sky/60 p-2.5 text-slate-500 md:hidden dark:border-slate-700 dark:text-slate-400"
            >
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-sky/60 md:hidden dark:border-slate-800"
            >
              <div className="flex flex-col gap-1 px-5 py-4">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-sky/30 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {link.label}
                  </a>
                ))}

                <Button
                  onClick={() => navigate("/login")}
                  className="mt-2 w-full"
                >
                  Login
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden px-5 pb-20 pt-16 md:px-10 md:pt-24">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-sky/60 blur-3xl dark:bg-teal/10" />
        <div className="absolute top-32 -right-24 h-80 w-80 rounded-full bg-teal/20 blur-3xl dark:bg-navy/40" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-sky bg-white/70 px-4 py-1.5 text-xs font-semibold text-teal dark:border-slate-700 dark:bg-slate-900/70 dark:text-sky">
              <FaRobot />
              AI-powered campus placements
            </span>

            <h2 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              AI-Driven Automated
              <br />
              <span className="text-gradient">Placement Platform</span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-500 md:text-lg dark:text-slate-400">
              Next Hire is an intelligent campus placement system that
              automates job ingestion, student profile management, and AI
              powered job matching.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => navigate("/login")}>
                Get Started →
              </Button>

              <Button
                size="lg"
                variant="secondary"
                onClick={() =>
                  document
                    .getElementById("how")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                See how it works
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
              {["Role-based access", "Daily AI matching", "Analytics ready"].map(
                (point) => (
                  <span key={point} className="inline-flex items-center gap-2">
                    <FaCheckCircle className="text-teal dark:text-sky" />
                    {point}
                  </span>
                )
              )}
            </div>
          </motion.div>

          {/* HERO MOCKUP */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative mx-auto w-full max-w-md"
          >
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-sky/70 via-transparent to-teal/20 blur-2xl dark:from-teal/20 dark:to-navy/40" />

            <div className="relative rounded-2xl border border-sky/60 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-teal dark:text-sky">
                  Best AI Match
                </p>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Rank #1
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold">Frontend Developer Intern</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Acme Tech • Bangalore
              </p>

              <div className="mt-5 space-y-3">
                {[
                  { label: "Skill match", value: 92, color: "bg-teal" },
                  { label: "CGPA score", value: 84, color: "bg-emerald-500" },
                  { label: "Branch fit", value: 100, color: "bg-amber-500" },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="mb-1 flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span>{row.label}</span>
                      <span>{row.value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-2 rounded-full ${row.color}`}
                        style={{ width: `${row.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl bg-beige px-4 py-3 dark:bg-slate-950">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Final score
                </span>
                <span className="text-xl font-extrabold text-navy dark:text-white">
                  91.2%
                </span>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -left-6 -bottom-6 hidden rounded-xl border border-sky/60 bg-white px-4 py-3 shadow-card sm:flex sm:items-center sm:gap-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-white">
                <FaCheckCircle />
              </span>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Profiles matched
                </p>
                <p className="text-sm font-bold">1,240 today</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        className="border-y border-sky/40 bg-white/60 px-5 py-20 md:px-10 dark:border-slate-800 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-teal dark:text-sky">
              Features
            </p>

            <h2 className="mx-auto mt-3 max-w-2xl text-center text-3xl font-bold tracking-tight md:text-4xl">
              Powerful features for modern placement
            </h2>

            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Feature
                icon={<FaRobot />}
                title="AI-Powered Matching"
                desc="Match students with the most suitable job opportunities using semantic skill matching and hybrid ranking."
              />
              <Feature
                icon={<FaBolt />}
                title="Automated Job Ingestion"
                desc="Automatically import job postings from multiple sources on a daily schedule."
              />
              <Feature
                icon={<FaUsers />}
                title="Student Profiles"
                desc="Manage academic records, skills, coding profiles and achievements in one place."
              />
              <Feature
                icon={<FaShieldAlt />}
                title="Secure Access"
                desc="JWT authentication with role-based access for admins, staff and students."
              />
              <Feature
                icon={<FaFileAlt />}
                title="Resume Processing"
                desc="Extract information from resumes and academic documents automatically."
              />
              <Feature
                icon={<FaChartLine />}
                title="Analytics Dashboard"
                desc="Visual insights into placement statistics, branch distribution and top performers."
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="px-5 py-20 md:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center text-3xl font-bold tracking-tight md:text-4xl">
            How it works
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-center text-sm text-slate-500 dark:text-slate-400">
            From job ingestion to placement insights, the pipeline runs
            automatically every day.
          </p>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="mt-14 grid gap-6 md:grid-cols-4"
          >
            <Step number="01" title="Import Jobs" desc="Jobs are scraped and stored automatically." />
            <Step number="02" title="AI Processing" desc="Skills are normalized and embedded." />
            <Step number="03" title="Student Matching" desc="Hybrid ranking scores every eligible job." />
            <Step number="04" title="Track Placements" desc="Staff review analytics and export reports." />
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section id="stats" className="px-5 pb-20 md:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-navy to-teal px-6 py-14 text-white shadow-soft md:px-12 dark:from-slate-900 dark:via-slate-900 dark:to-navy">
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid gap-8 text-center md:grid-cols-4"
          >
            <Stat number={95} suffix="%" label="Placement Success Rate" />
            <Stat number={70} suffix="%" label="Time Saved" />
            <Stat number={10000} suffix="+" label="Students Placed" />
            <Stat number={500} suffix="+" label="Partner Companies" />
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 md:px-10">
        <div className="mx-auto max-w-4xl rounded-3xl border border-sky/60 bg-white px-6 py-14 text-center shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Ready to modernize your placements?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Sign in to your dashboard and let the AI engine handle the matching.
          </p>
          <div className="mt-8 flex justify-center">
            <Button size="lg" onClick={() => navigate("/login")}>
              Get Started →
            </Button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-sky/60 bg-navy px-5 py-14 text-slate-300 md:px-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <h3 className="text-2xl font-bold text-white">Next Hire</h3>
            <p className="mt-3 max-w-sm text-sm text-slate-400">
              AI driven automated placement platform transforming campus
              recruitment.
            </p>
            <p className="mt-6 text-xs text-slate-500">
              © {new Date().getFullYear()} Next Hire. All rights reserved.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <h4 className="mb-4 font-semibold text-white">Product</h4>
              <ul className="space-y-2 text-slate-400">
                <li className="cursor-pointer transition hover:text-white">Features</li>
                <li className="cursor-pointer transition hover:text-white">How it Works</li>
                <li className="cursor-pointer transition hover:text-white">Pricing</li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-semibold text-white">Company</h4>
              <ul className="space-y-2 text-slate-400">
                <li className="cursor-pointer transition hover:text-white">About</li>
                <li className="cursor-pointer transition hover:text-white">Contact</li>
                <li className="cursor-pointer transition hover:text-white">Privacy</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="text-sm text-slate-400">Follow us</p>

            <div className="flex gap-3">
              <span className="cursor-pointer rounded-full bg-slate-800 p-3 transition hover:bg-teal">
                <FaTwitter />
              </span>
              <span className="cursor-pointer rounded-full bg-slate-800 p-3 transition hover:bg-teal">
                <FaLinkedin />
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* FEATURE CARD */

const Feature = ({ icon, title, desc }) => (
  <motion.div
    variants={item}
    whileHover={{ y: -6 }}
    className="group rounded-2xl border border-sky/60 bg-white p-7 shadow-card transition hover:shadow-soft dark:border-slate-800 dark:bg-slate-900"
  >
    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-teal to-navy text-xl text-white transition group-hover:scale-110 dark:from-sky dark:to-teal dark:text-navy">
      {icon}
    </div>

    <h3 className="mb-2 text-lg font-semibold">{title}</h3>

    <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
      {desc}
    </p>
  </motion.div>
);

/* STEP CARD */

const Step = ({ number, title, desc }) => (
  <motion.div
    variants={item}
    whileHover={{ y: -6 }}
    className="relative rounded-2xl border border-sky/60 bg-white p-7 shadow-card dark:border-slate-800 dark:bg-slate-900"
  >
    <div className="text-3xl font-extrabold text-teal/30 dark:text-sky/20">
      {number}
    </div>

    <p className="mt-2 font-semibold">{title}</p>

    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{desc}</p>
  </motion.div>
);

/* ANIMATED COUNTER */

const Stat = ({ number, suffix, label }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const increment = number / (duration / 16);

    const timer = setInterval(() => {
      start += increment;

      if (start >= number) {
        start = number;
        clearInterval(timer);
      }

      setCount(Math.floor(start));
    }, 16);

    return () => clearInterval(timer);
  }, [number]);

  return (
    <motion.div
      variants={item}
      whileHover={{ scale: 1.05 }}
      className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md"
    >
      <h3 className="text-4xl font-bold">
        {count.toLocaleString()}
        {suffix}
      </h3>

      <p className="mt-2 text-sm text-white/80">{label}</p>
    </motion.div>
  );
};

export default Landing;
