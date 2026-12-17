import { useEffect, useState } from "react";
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
import Skeleton from "../../components/ui/Skeleton";
import { useToast } from "../../components/ui/Toast";

import EmptyMatchesIllustration from "../../components/illustrations/EmptyMatchesIllustration";

import {
  FaBriefcase,
  FaChartLine,
  FaRedo,
  FaStar,
} from "react-icons/fa";

const scoreTone = (value) => {
  if (value >= 75) return "success";
  if (value >= 50) return "warning";
  return "danger";
};

const pillTones = {
  success:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  warning:
    "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  danger: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300",
};

const Matches = () => {
  const toast = useToast();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [minScore, setMinScore] = useState("");

  const loadMatches = async () => {
    const res = await API.get("/match/me");
    setMatches(Array.isArray(res.data) ? res.data : []);
  };

  useEffect(() => {
    const init = async () => {
      try {
        await loadMatches();
      } catch (err) {
        toast(
          err.response?.data?.message || "Could not load matches",
          "error"
        );
      } finally {
        setLoading(false);
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshMatches = async () => {
    try {
      setRefreshing(true);

      await API.post("/match/run-ai");
      await loadMatches();

      toast("Matches refreshed");
    } catch (err) {
      toast(
        err.response?.data?.message || "Could not refresh matches",
        "error"
      );
    } finally {
      setRefreshing(false);
    }
  };

  const filteredMatches = matches.filter((match) => {
    const text = `${match.job?.title || ""} ${
      match.job?.company || ""
    }`.toLowerCase();

    const matchesSearch =
      !search || text.includes(search.toLowerCase());

    const matchesScore =
      !minScore || Number(match.finalScore) >= Number(minScore);

    return matchesSearch && matchesScore;
  });

  const bestScore = matches.length
    ? Math.max(...matches.map((match) => Number(match.finalScore) || 0))
    : 0;

  const averageScore = matches.length
    ? matches.reduce((sum, match) => sum + (Number(match.finalScore) || 0), 0) /
      matches.length
    : 0;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-7xl">
          <Skeleton className="mb-8 h-8 w-56" />

          <div className="mb-8 grid gap-6 md:grid-cols-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-64" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="My Matches"
          subtitle="Every job the AI engine ranked for you."
          actions={
            <Button
              variant="secondary"
              onClick={refreshMatches}
              loading={refreshing}
            >
              <FaRedo />
              Refresh matches
            </Button>
          }
        />

        {/* SUMMARY */}

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <StatCard
            icon={<FaBriefcase />}
            label="Total matches"
            value={matches.length}
            tone="navy"
          />
          <StatCard
            icon={<FaStar />}
            label="Best score"
            value={`${bestScore.toFixed(1)}%`}
            tone="emerald"
          />
          <StatCard
            icon={<FaChartLine />}
            label="Average score"
            value={`${averageScore.toFixed(1)}%`}
            tone="amber"
          />
        </div>

        {/* FILTERS */}

        <Card className="mb-8 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              placeholder="Search by job title or company..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <Select
              value={minScore}
              onChange={(event) => setMinScore(event.target.value)}
            >
              <option value="">Any score</option>
              <option value="50">50% and above</option>
              <option value="60">60% and above</option>
              <option value="70">70% and above</option>
              <option value="80">80% and above</option>
            </Select>
          </div>
        </Card>

        {/* LIST */}

        {filteredMatches.length === 0 ? (
          <Card>
            <EmptyState
              illustration={<EmptyMatchesIllustration />}
              title={matches.length ? "No matches fit the filters" : "No matches yet"}
              message={
                matches.length
                  ? "Try clearing the search or lowering the score filter."
                  : "Run the AI matching engine to generate your recommendations."
              }
              action={
                !matches.length && (
                  <Button onClick={refreshMatches} loading={refreshing}>
                    <FaRedo />
                    Run matching
                  </Button>
                )
              }
            />
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredMatches.map((match) => (
              <MatchCard key={match._id} match={match} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

/* SCORE PILL */

const ScorePill = ({ label, value }) => {
  const score = Math.min(Math.max(Number(value) || 0, 0), 100);

  return (
    <div className={`rounded-xl px-3 py-2 text-center ${pillTones[scoreTone(score)]}`}>
      <p className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
        {label}
      </p>
      <p className="text-sm font-bold">{score.toFixed(0)}%</p>
    </div>
  );
};

/* MATCH CARD */

const MatchCard = ({ match }) => {
  const finalScore = Math.min(Math.max(Number(match.finalScore) || 0, 0), 100);

  const job = match.job || {};

  return (
    <motion.div whileHover={{ y: -4 }}>
      <Card hover className="flex h-full flex-col p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-sm font-bold text-white dark:bg-sky dark:text-navy">
              {(job.company || "?").charAt(0).toUpperCase()}
            </span>

            <div className="min-w-0">
              <h3 className="truncate font-bold">
                {job.title || "Untitled role"}
              </h3>
              <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                {job.company || "Unknown company"}
                {job.jobType ? ` • ${job.jobType}` : ""}
              </p>
            </div>
          </div>

          <Badge tone="navy">Rank #{match.rank}</Badge>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <ScorePill label="Skills" value={match.skillScore} />
          <ScorePill label="CGPA" value={match.cgpaScore} />
          <ScorePill label="Branch" value={match.branchScore} />
        </div>

        <div className="mt-5">
          <div className="mb-1 flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Overall match</span>
            <span>{finalScore.toFixed(1)}%</span>
          </div>

          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-teal to-emerald-500"
              style={{ width: `${finalScore}%` }}
            />
          </div>
        </div>

        {(job.skills || []).length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 6).map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-sky/30 px-2.5 py-0.5 text-xs font-medium text-navy dark:bg-slate-800 dark:text-slate-300"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default Matches;
