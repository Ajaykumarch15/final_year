import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import { useToast } from "../../components/ui/Toast";
import { useTheme } from "../../context/ThemeContext";

import {
  FaBriefcase,
  FaFileExcel,
  FaUserGraduate,
  FaUsers,
  FaUserShield,
  FaUserTie,
} from "react-icons/fa";

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

const roleTone = {
  admin: "danger",
  staff: "sky",
  student: "success",
};

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "student",
  rollNo: "",
  branch: "",
};

const AdminDashboard = () => {
  const toast = useToast();
  const { theme } = useTheme();

  const [recentUsers, setRecentUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState(emptyForm);

  /* ================= FETCH ================= */

  const fetchRecentUsers = async () => {
    try {
      const res = await API.get("/admin/users", { params: { limit: 5 } });
      setRecentUsers(res.data.users);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
      toast("Could not load users", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const res = await API.get("/admin/users", { params: { limit: 1000 } });
      setAllUsers(res.data.users);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRecentUsers();
    fetchAllUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================= HANDLERS ================= */

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const createUser = async () => {
    if (!form.name || !form.email || !form.password) {
      toast("Name, email and password are required", "error");
      return;
    }

    try {
      setCreating(true);

      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      };

      if (form.role === "student") {
        payload.rollNo = form.rollNo;
        payload.branch = form.branch;
      }

      await API.post("/admin/create-user", payload);

      toast("User created successfully");
      setForm(emptyForm);

      fetchRecentUsers();
      fetchAllUsers();
    } catch (err) {
      toast(err.response?.data?.message || "Error creating user", "error");
    } finally {
      setCreating(false);
    }
  };

  /* ================= DATA ================= */

  const studentCount = allUsers.filter((u) => u.role === "student").length;
  const staffCount = allUsers.filter((u) => u.role === "staff").length;
  const adminCount = allUsers.filter((u) => u.role === "admin").length;

  const isDark = theme === "dark";

  const chartData = {
    labels: ["Students", "Staff", "Admins"],
    datasets: [
      {
        label: "Users",
        data: [studentCount, staffCount, adminCount],
        backgroundColor: ["#567C8D", "#22C55E", "#F59E0B"],
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const chartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: isDark ? "#cbd5e1" : "#475569",
          usePointStyle: true,
          padding: 18,
        },
      },
    },
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="Admin Control Panel"
          subtitle="Overview of users, roles and platform access."
        />

        {/* STATS */}

        <div className="mb-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<FaUsers />} label="Total Users" value={total} tone="navy" />
          <StatCard icon={<FaUserGraduate />} label="Students" value={studentCount} tone="emerald" />
          <StatCard icon={<FaUserTie />} label="Staff" value={staffCount} tone="violet" />
          <StatCard icon={<FaUserShield />} label="Admins" value={adminCount} tone="amber" />
        </div>

        {/* QUICK LINKS */}

        <div className="mb-10 grid gap-4 md:grid-cols-3">
          <QuickLink
            to="/admin/users"
            icon={<FaUsers />}
            title="Manage users"
            desc="Search, filter and remove accounts"
          />
          <QuickLink
            to="/admin/jobs"
            icon={<FaBriefcase />}
            title="Job postings"
            desc="Publish new opportunities"
          />
          <QuickLink
            to="/admin/upload-cgpa"
            icon={<FaFileExcel />}
            title="Upload CGPA"
            desc="Bulk update from Excel"
          />
        </div>

        <div className="mb-10 grid gap-8 lg:grid-cols-2">
          {/* CHART */}

          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">User Distribution</h2>

            <div className="h-72">
              <Pie data={chartData} options={chartOptions} />
            </div>
          </Card>

          {/* CREATE USER */}

          <Card className="p-6">
            <h2 className="mb-5 text-lg font-semibold">Create User</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Full name"
              />

              <Input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email"
              />

              <Input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
              />

              <Select name="role" value={form.role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </Select>

              {form.role === "student" && (
                <>
                  <Input
                    name="rollNo"
                    value={form.rollNo}
                    onChange={handleChange}
                    placeholder="Roll No"
                  />

                  <Input
                    name="branch"
                    value={form.branch}
                    onChange={handleChange}
                    placeholder="Branch"
                  />
                </>
              )}
            </div>

            <Button
              onClick={createUser}
              loading={creating}
              className="mt-5 w-full sm:w-auto"
            >
              Create User
            </Button>
          </Card>
        </div>

        {/* RECENT USERS */}

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-sky/60 px-6 py-4 dark:border-slate-800">
            <h2 className="font-semibold">Recent Users</h2>

            <Link
              to="/admin/users"
              className="text-sm font-semibold text-teal transition hover:underline dark:text-sky"
            >
              Manage all →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[0, 1, 2].map((key) => (
                <div key={key} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-40" />
                    <Skeleton className="h-3 w-56" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : (
            recentUsers.map((user) => (
              <motion.div
                key={user._id}
                whileHover={{ backgroundColor: isDark ? "#0f172a" : "#f8fafc" }}
                className="flex items-center justify-between gap-4 border-b border-sky/40 px-6 py-4 last:border-0 dark:border-slate-800/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky/50 text-sm font-bold text-navy dark:bg-slate-800 dark:text-sky">
                    {(user.name || "?").charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate font-semibold">{user.name}</p>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Badge tone={roleTone[user.role] || "neutral"}>
                  {user.role}
                </Badge>
              </motion.div>
            ))
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

/* QUICK LINK */

const QuickLink = ({ to, icon, title, desc }) => (
  <Link to={to}>
    <Card hover className="flex h-full items-center gap-4 p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky/40 text-lg text-navy dark:bg-slate-800 dark:text-sky">
        {icon}
      </span>

      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
          {desc}
        </p>
      </div>
    </Card>
  </Link>
);

export default AdminDashboard;
