import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton, { SkeletonCard } from "../../components/ui/Skeleton";
import { normalizeOverview } from "../../utils/helpers";

import { useTheme } from "../../context/ThemeContext";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  FaBriefcase,
  FaChartLine,
  FaDownload,
  FaFilter,
  FaRedo,
  FaStar,
  FaUsers,
} from "react-icons/fa";

const BRANCH_COLORS = ["#567C8D", "#22C55E", "#F59E0B", "#EF4444"];

const initialFilters = {
  branch: "",
  minCgpa: "",
  minScore: "",
  skill: "",
  search: "",
  minEasy: "",
  minMedium: "",
  minHard: "",
  maxRank: "",
};

const INITIAL_CACHE_KEY = "staffDashboard:initial";

const overviewCacheKey = (activeFilters) =>
  `staffDashboard:overview:${JSON.stringify(
    Object.entries(activeFilters).sort(([a], [b]) => a.localeCompare(b))
  )}`;

const readCache = (key) => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCache = (key, value) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or serialization errors, the data is still in state.
  }
};

const StaffDashboard = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [overview, setOverview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [filters, setFilters] = useState(initialFilters);

  const isDark = theme === "dark";
  const chartText = isDark ? "#cbd5e1" : "#475569";
  const chartGrid = isDark
    ? "rgba(148, 163, 184, 0.12)"
    : "rgba(100, 116, 139, 0.12)";

  const scoreBucketData = (analytics?.scoreBuckets || []).map((bucket) => ({
    name:
      bucket._id === "Other"
        ? "Other"
        : bucket._id >= 90
        ? "90–100"
        : bucket._id >= 80
        ? "80–90"
        : bucket._id >= 70
        ? "70–80"
        : bucket._id >= 60
        ? "60–70"
        : "Below 60",
    value: bucket.count,
  }));

  useEffect(() => {
    const loadData = async () => {
      const cached = readCache(INITIAL_CACHE_KEY);

      if (cached?.analytics && cached?.overview) {
        setAnalytics(cached.analytics);
        setOverview(normalizeOverview(cached.overview));
        setLoading(false);
        return;
      }

      try {
        const [analyticsRes, overviewRes] = await Promise.all([
          API.get("/match/analytics"),
          API.get("/match/overview"),
        ]);

        setAnalytics(analyticsRes.data);
        setOverview(normalizeOverview(overviewRes.data));

        writeCache(INITIAL_CACHE_KEY, {
          analytics: analyticsRes.data,
          overview: overviewRes.data,
        });
        writeCache(overviewCacheKey(initialFilters), overviewRes.data);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const fetchOverview = async (activeFilters = filters) => {
    const cacheKey = overviewCacheKey(activeFilters);
    const cached = readCache(cacheKey);

    if (cached) {
      setOverview(normalizeOverview(cached));
      return;
    }

    try {
      setFiltering(true);

      const res = await API.get("/match/overview", {
        params: activeFilters,
      });

      setOverview(normalizeOverview(res.data));
      writeCache(cacheKey, res.data);
    } catch (err) {
      console.error("Filter error:", err);
    } finally {
      setFiltering(false);
    }
  };

  const resetFilters = () => {
    setFilters(initialFilters);
    fetchOverview(initialFilters);
  };

  const downloadPDF = async () => {
    try {
      const response = await API.get("/match/export-pdf", {
        params: filters,
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "NextHire_Report.pdf");

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF error:", err);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-7xl">
          <Skeleton className="mb-8 h-8 w-72" />

          <div className="mb-10 grid gap-6 md:grid-cols-4">
            {[0, 1, 2, 3].map((key) => (
              <SkeletonCard key={key} />
            ))}
          </div>

          <Skeleton className="mb-10 h-96" />
          <Skeleton className="h-72" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="Placement Analytics Dashboard"
          subtitle="Filter students, review matches and export reports."
          actions={
            <>
              <Button
                variant="secondary"
                onClick={() => navigate("/staff/leaderboard")}
              >
                Leaderboard
              </Button>

              <Button
                variant="secondary"
                onClick={() => navigate("/staff/reports")}
              >
                Reports
              </Button>

              <Button onClick={downloadPDF}>
                <FaDownload />
                Download Report
              </Button>
            </>
          }
        />

        {/* SUMMARY CARDS */}

        {analytics && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard icon={<FaUsers />} label="Students" value={analytics.totalStudents} tone="navy" />
            <StatCard icon={<FaBriefcase />} label="Matches" value={analytics.totalMatches} tone="violet" />
            <StatCard icon={<FaChartLine />} label="Avg Score" value={`${(analytics.avgScore || 0).toFixed(1)}%`} tone="emerald" />
            <StatCard icon={<FaStar />} label="High Performers" value={analytics.highPerformers} tone="amber" />
          </motion.div>
        )}

        {/* ANALYTICS CHARTS */}

        {analytics && (
          <div className="mb-10 grid gap-8 lg:grid-cols-2">
            {analytics.branchDistribution?.length > 0 && (
              <Card className="p-6">
                <h2 className="mb-6 text-lg font-semibold">
                  Students by Branch
                </h2>

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={analytics.branchDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
                    <XAxis dataKey="_id" stroke={chartText} tickLine={false} axisLine={false} />
                    <YAxis stroke={chartText} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip
                      cursor={{ fill: isDark ? "rgba(148,163,184,0.08)" : "#f1f5f9" }}
                      contentStyle={{
                        borderRadius: 12,
                        border: "none",
                        background: isDark ? "#0f172a" : "#fff",
                        color: isDark ? "#e2e8f0" : "#2f4156",
                        boxShadow: "0 10px 30px -12px rgba(47,65,86,0.35)",
                      }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={64}>
                      {analytics.branchDistribution.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={BRANCH_COLORS[index % BRANCH_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}

            {scoreBucketData.length > 0 && (
              <Card className="p-6">
                <h2 className="mb-6 text-lg font-semibold">
                  Match Score Distribution
                </h2>

                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={scoreBucketData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      {scoreBucketData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={BRANCH_COLORS[index % BRANCH_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "none",
                        background: isDark ? "#0f172a" : "#fff",
                        color: isDark ? "#e2e8f0" : "#2f4156",
                        boxShadow: "0 10px 30px -12px rgba(47,65,86,0.35)",
                      }}
                    />
                    <Legend wrapperStyle={{ color: chartText, fontSize: 13 }} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            )}
          </div>
        )}

        {/* FILTER PANEL */}

        <Card className="mb-10 p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
            <FaFilter className="text-teal dark:text-sky" />
            Recruiter Constraints
          </h2>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Input
              placeholder="Search student..."
              value={filters.search}
              onChange={(event) =>
                setFilters({ ...filters, search: event.target.value })
              }
            />

            <Select
              value={filters.branch}
              onChange={(event) =>
                setFilters({ ...filters, branch: event.target.value })
              }
            >
              <option value="">All Branches</option>
              <option value="CSM">CSM</option>
              <option value="CSD">CSD</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
            </Select>

            <Input
              type="number"
              placeholder="Min CGPA"
              value={filters.minCgpa}
              onChange={(event) =>
                setFilters({ ...filters, minCgpa: event.target.value })
              }
            />

            <Input
              type="number"
              placeholder="Max LeetCode Rank"
              value={filters.maxRank}
              onChange={(event) =>
                setFilters({ ...filters, maxRank: event.target.value })
              }
            />

            <Input
              type="number"
              placeholder="Min Easy Solved"
              value={filters.minEasy}
              onChange={(event) =>
                setFilters({ ...filters, minEasy: event.target.value })
              }
            />

            <Input
              type="number"
              placeholder="Min Medium Solved"
              value={filters.minMedium}
              onChange={(event) =>
                setFilters({ ...filters, minMedium: event.target.value })
              }
            />

            <Input
              type="number"
              placeholder="Min Hard Solved"
              value={filters.minHard}
              onChange={(event) =>
                setFilters({ ...filters, minHard: event.target.value })
              }
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={() => fetchOverview()} loading={filtering}>
              <FaFilter />
              Apply Filters
            </Button>

            <Button variant="secondary" onClick={resetFilters}>
              <FaRedo />
              Reset
            </Button>
          </div>
        </Card>

        {/* STUDENT OVERVIEW */}

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-sky/60 px-6 py-4 dark:border-slate-800">
            <h2 className="font-semibold">Filtered Student Overview</h2>

            <span className="text-sm text-slate-500 dark:text-slate-400">
              {overview.length} student{overview.length === 1 ? "" : "s"}
            </span>
          </div>

          {overview.length === 0 ? (
            <EmptyState
              icon={<FaUsers />}
              title="No students match the filters"
              message="Try widening your constraints or resetting the filters."
              action={
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  <FaRedo />
                  Reset filters
                </Button>
              }
            />
          ) : (
            overview.map((student, index) => (
              <motion.div
                key={`${student.rollNo || student.name}-${index}`}
                whileHover={{ backgroundColor: isDark ? "#0f172a" : "#f8fafc" }}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-sky/40 px-6 py-5 last:border-0 dark:border-slate-800/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky/50 text-sm font-bold text-navy dark:bg-slate-800 dark:text-sky">
                    {(student.name || "?").charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate font-semibold">{student.name}</p>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                      {student.branch} • CGPA {student.cgpa}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge tone="neutral">
                    {student.totalMatches} matches
                  </Badge>

                  <Badge tone="success">
                    Best {Number(student.bestScore || 0).toFixed(1)}%
                  </Badge>
                </div>
              </motion.div>
            ))
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default StaffDashboard;
