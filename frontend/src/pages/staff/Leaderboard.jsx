import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import Badge from "../../components/ui/Badge";
import { Input } from "../../components/ui/Input";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import { useToast } from "../../components/ui/Toast";

import { normalizeOverview, clampScore } from "../../utils/helpers";

import { FaTrophy, FaUsers } from "react-icons/fa";

const medals = ["🥇", "🥈", "🥉"];

const medalBars = [
  "from-amber-400 to-yellow-600",
  "from-slate-300 to-slate-500",
  "from-amber-600 to-orange-800",
];

const Leaderboard = () => {
  const toast = useToast();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await API.get("/match/overview", {
          params: { limit: 1000 },
        });

        const list = normalizeOverview(res.data);

        setStudents(
          [...list].sort((a, b) => (b.bestScore || 0) - (a.bestScore || 0))
        );
      } catch (err) {
        console.error(err);
        toast("Could not load leaderboard", "error");
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = students.filter((student) => {
    const text = `${student.name || ""} ${student.branch || ""} ${
      student.rollNo || ""
    }`.toLowerCase();

    return !search || text.includes(search.toLowerCase());
  });

  const podium = filtered.slice(0, 3);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-7xl">
          <Skeleton className="mb-8 h-8 w-56" />

          <div className="mb-10 grid gap-6 md:grid-cols-3">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>

          <Skeleton className="h-96" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="Leaderboard"
          subtitle="Students ranked by their best AI match score."
        />

        <Card className="mb-8 p-5">
          <Input
            placeholder="Search by name, roll number or branch..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </Card>

        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FaUsers />}
              title="No students found"
              message="Once matches are generated, ranked students will appear here."
            />
          </Card>
        ) : (
          <>
            {/* PODIUM */}

            <div className="mb-10 grid gap-6 md:grid-cols-3">
              {podium.map((student, index) => (
                <motion.div
                  key={`${student.rollNo || student.name}-${index}`}
                  whileHover={{ y: -4 }}
                >
                  <Card className="relative overflow-hidden p-6 text-center">
                    <div
                      className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${medalBars[index]}`}
                    />

                    <div className="text-3xl">{medals[index]}</div>

                    <p className="mt-2 truncate text-lg font-bold">
                      {student.name || "Unknown"}
                    </p>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {student.branch} • CGPA {student.cgpa}
                    </p>

                    <p className="mt-4 text-3xl font-extrabold text-teal dark:text-sky">
                      {clampScore(student.bestScore).toFixed(1)}%
                    </p>

                    <p className="text-[10px] uppercase tracking-widest text-slate-400">
                      Best match
                    </p>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* FULL RANKINGS */}

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-sky/60 px-6 py-4 dark:border-slate-800">
                <h2 className="flex items-center gap-2 font-semibold">
                  <FaTrophy className="text-amber-500" />
                  Full Rankings
                </h2>

                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {filtered.length} students
                </span>
              </div>

              {filtered.map((student, index) => (
                <motion.div
                  key={`${student.rollNo || student.name}-${index}`}
                  whileHover={{ backgroundColor: "#f8fafc" }}
                  className="flex flex-wrap items-center justify-between gap-4 border-b border-sky/40 px-6 py-4 last:border-0 dark:border-slate-800/60"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        index < 3
                          ? "bg-navy text-white dark:bg-sky dark:text-navy"
                          : "bg-sky/40 text-navy dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {index + 1}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {student.name || "Unknown"}
                      </p>
                      <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                        {student.rollNo || "—"} • {student.branch} • CGPA{" "}
                        {student.cgpa}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">
                      {student.totalMatches} matches
                    </Badge>

                    <Badge tone="success">
                      {clampScore(student.bestScore).toFixed(1)}%
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Leaderboard;
