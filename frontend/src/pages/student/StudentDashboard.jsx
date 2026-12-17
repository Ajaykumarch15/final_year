import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import Button from "../../components/ui/Button";
import { useToast } from "../../components/ui/Toast";

import StudentHeroIllustration from "../../components/illustrations/StudentHeroIllustration";
import EmptyMatchesIllustration from "../../components/illustrations/EmptyMatchesIllustration";
import ProfileChecklistIllustration from "../../components/illustrations/ProfileChecklistIllustration";
import DsaRoadmapIllustration from "../../components/illustrations/DsaRoadmapIllustration";
import CodingPracticeIllustration from "../../components/illustrations/CodingPracticeIllustration";

import plan from "../../data/dsaPlan.json";
import {
  loadCurrentDay,
  loadSolved,
  solvedCountOf,
} from "../../utils/dsaProgress";

import {
  FaBriefcase,
  FaCode,
  FaGraduationCap,
  FaRedo,
  FaTrophy,
  FaUserGraduate,
} from "react-icons/fa";

const StudentDashboard = () => {
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [dsaDay] = useState(loadCurrentDay);
  const [dsaSolved] = useState(loadSolved);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await API.get("/profile/me");
        setProfile(profileRes.data);

        const matchRes = await API.get("/match/me");
        setMatches(Array.isArray(matchRes.data) ? matchRes.data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const refreshMatches = async () => {
    try {
      setRefreshing(true);

      await API.post("/match/run-ai");

      const matchRes = await API.get("/match/me");
      setMatches(Array.isArray(matchRes.data) ? matchRes.data : []);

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

  /* LOADING */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-7xl">
          <Skeleton className="mb-10 h-48 rounded-2xl" />
          <Skeleton className="mb-10 h-24 rounded-2xl" />

          <div className="mb-10 grid gap-8 lg:grid-cols-3">
            <Skeleton className="h-80" />
            <Skeleton className="h-80 lg:col-span-2" />
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!profile) {
    return (
      <DashboardLayout>
        <EmptyState
          icon={<FaUserGraduate />}
          title="Profile not found"
          message="Your student profile hasn't been created yet. Contact your placement cell."
        />
      </DashboardLayout>
    );
  }

  const name = localStorage.getItem("name");
  const bestMatch = matches[0];
  const bestScore = Math.min(Math.max(Number(bestMatch?.finalScore) || 0, 0), 100);

  const codingStats = profile?.codingProfiles?.leetcode;
  const codingTotal =
    (codingStats?.solvedEasy || 0) +
    (codingStats?.solvedMedium || 0) +
    (codingStats?.solvedHard || 0);

  const completionItems = [
    Boolean(profile.rollNo),
    Boolean(profile.branch),
    Boolean(profile.cgpa),
    Boolean(profile.skills?.length),
    Boolean(profile.codingProfiles?.leetcode?.url),
  ];

  const completion = Math.round(
    (completionItems.filter(Boolean).length / completionItems.length) * 100
  );

  const cgpaPart = Math.min((Number(profile.cgpa) || 0) * 10, 100);
  const skillsPart = Math.min((profile.skills?.length || 0) * 10, 100);
  const codingPart = Math.min(codingTotal * 2, 100);

  const readiness = Math.round(
    cgpaPart * 0.4 + skillsPart * 0.3 + codingPart * 0.3
  );

  const readinessLabel =
    readiness >= 75
      ? "Placement ready"
      : readiness >= 50
      ? "Getting there"
      : "Needs work";

  const overviewItems = [
    { icon: <FaGraduationCap />, label: "CGPA", value: profile.cgpa ?? "—" },
    { icon: <FaCode />, label: "Skills", value: profile.skills?.length || 0 },
    {
      icon: <FaTrophy />,
      label: "LeetCode rank",
      value: codingStats?.ranking || "N/A",
    },
    { icon: <FaBriefcase />, label: "Matches", value: matches.length },
  ];

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        {/* HERO */}

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-10 overflow-hidden rounded-2xl border border-sky/60 bg-gradient-to-r from-white via-beige to-sky/50 p-6 md:p-8 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-navy"
        >
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal dark:text-sky">
                Student dashboard
              </p>

              <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                Welcome back{name ? `, ${name}` : ""} 👋
              </h1>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Track your matches, sharpen your profile and stay ready for
                placement season.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button
                  variant="secondary"
                  onClick={refreshMatches}
                  loading={refreshing}
                >
                  <FaRedo />
                  Refresh matches
                </Button>

                <Link
                  to="/student/jobs"
                  className="text-sm font-semibold text-teal transition hover:underline dark:text-sky"
                >
                  Browse jobs →
                </Link>

                <Link
                  to="/student/dsa"
                  className="text-sm font-semibold text-teal transition hover:underline dark:text-sky"
                >
                  Continue DSA (Day {dsaDay}) →
                </Link>
              </div>
            </div>

            <StudentHeroIllustration className="hidden h-44 w-auto md:block" />
          </div>
        </motion.div>

        {/* OVERVIEW STRIP */}

        <div className="mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-sky/60 bg-sky/50 shadow-card md:grid-cols-4 dark:border-slate-800 dark:bg-slate-800">
          {overviewItems.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-3 bg-white p-5 transition hover:bg-sky/10 dark:bg-slate-900 dark:hover:bg-slate-800/60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky/40 text-navy dark:bg-slate-800 dark:text-sky">
                {item.icon}
              </span>

              <div className="min-w-0">
                <p className="truncate text-lg font-bold leading-tight">
                  {item.value}
                </p>
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* BENTO ROW: READINESS + BEST MATCH */}

        <div className="mb-10 grid gap-8 lg:grid-cols-3">
          {/* READINESS */}

          <Card className="flex flex-col p-6">
            <h2 className="text-lg font-semibold">Readiness Score</h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Based on CGPA, skills and coding activity
            </p>

            <div className="flex flex-1 items-center py-4">
              <ReadinessGauge value={readiness} />
            </div>

            <div className="rounded-xl bg-beige px-4 py-3 text-center text-sm font-semibold dark:bg-slate-950">
              {readinessLabel}
            </div>
          </Card>

          {/* BEST MATCH */}

          {bestMatch ? (
            <motion.div
              whileHover={{ y: -3 }}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy via-navy to-teal p-8 text-white shadow-soft lg:col-span-2 dark:from-slate-900 dark:via-slate-900 dark:to-navy"
            >
              <svg
                className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 text-white/10"
                viewBox="0 0 100 100"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="2" />
                <circle cx="50" cy="50" r="34" stroke="currentColor" strokeWidth="2" />
                <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth="2" />
              </svg>

              <div className="relative flex h-full flex-col justify-between gap-8">
                <div className="flex flex-wrap items-start justify-between gap-6">
                  <div className="min-w-0">
                    <Badge tone="sky">⭐ Top match</Badge>

                    <h2 className="mt-4 truncate text-2xl font-bold">
                      {bestMatch.job?.title || "Untitled role"}
                    </h2>

                    <p className="mt-1 text-sm text-sky/90">
                      {bestMatch.job?.company || "Unknown company"}
                      {bestMatch.job?.jobType
                        ? ` • ${bestMatch.job.jobType}`
                        : ""}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {(bestMatch.job?.skills || []).slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <MatchRing value={bestScore} />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <ScoreTile label="Skills" value={bestMatch.skillScore} />
                  <ScoreTile label="CGPA" value={bestMatch.cgpaScore} />
                  <ScoreTile label="Branch" value={bestMatch.branchScore} />
                </div>
              </div>
            </motion.div>
          ) : (
            <Card className="flex items-center lg:col-span-2">
              <EmptyState
                illustration={<EmptyMatchesIllustration />}
                title="No matches yet"
                message="The AI matching pipeline runs daily. Your recommended jobs will appear here once it completes."
                action={
                  <Button onClick={refreshMatches} loading={refreshing}>
                    <FaRedo />
                    Run matching
                  </Button>
                }
              />
            </Card>
          )}
        </div>

        {/* SECOND ROW: CODING + PROFILE */}

        <div className="mb-10 grid gap-8 lg:grid-cols-2">
          <CodingCard stats={codingStats} total={codingTotal} />

          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Profile Snapshot</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Keep your details fresh for better matches
                </p>
              </div>

              <Badge tone={profile.isVerified ? "success" : "warning"}>
                {profile.isVerified ? "Verified" : "Pending"}
              </Badge>
            </div>

            <div className="mt-5 flex items-center gap-5">
              <CompletionDonut value={completion} />

              <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
                <InfoPill label="Roll No" value={profile.rollNo || "—"} />
                <InfoPill label="Branch" value={profile.branch || "—"} />
                <InfoPill label="CGPA" value={profile.cgpa ?? "—"} />
                <InfoPill label="Skills" value={profile.skills?.length || 0} />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {(profile.skills || []).slice(0, 6).map((skill) => (
                <Badge key={skill} tone="sky">
                  {skill}
                </Badge>
              ))}

              {(profile.skills?.length || 0) > 6 && (
                <Badge tone="neutral">+{profile.skills.length - 6}</Badge>
              )}

              {!profile.skills?.length && (
                <div className="flex items-center gap-3">
                  <ProfileChecklistIllustration className="h-16 w-auto shrink-0" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No skills added yet.
                  </p>
                </div>
              )}
            </div>

            <Link
              to="/student/profile"
              className="mt-5 inline-block text-sm font-semibold text-teal transition hover:underline dark:text-sky"
            >
              Update profile →
            </Link>
          </Card>
        </div>

        {/* DSA PROGRESS */}

        <DsaProgressCard day={dsaDay} solved={dsaSolved} />

        {/* TOP MATCHES */}

        {matches.length > 0 && (
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-sky/60 px-6 py-4 dark:border-slate-800">
              <h2 className="font-semibold">Top Matches</h2>

              <Link
                to="/student/matches"
                className="text-sm font-semibold text-teal transition hover:underline dark:text-sky"
              >
                View all →
              </Link>
            </div>

            {matches.slice(0, 5).map((match) => (
              <TopMatchRow key={match._id} match={match} />
            ))}
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

/* READINESS GAUGE */

const ReadinessGauge = ({ value }) => {
  const clamped = Math.min(Math.max(value, 0), 100);

  const radius = 70;
  const arc = Math.PI * radius;
  const offset = arc - (clamped / 100) * arc;

  return (
    <div className="relative mx-auto w-full max-w-[240px]">
      <svg viewBox="0 0 180 104" className="w-full" aria-hidden="true">
        <defs>
          <linearGradient id="readinessGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#567C8D" />
            <stop offset="100%" stopColor="#22C55E" />
          </linearGradient>
        </defs>

        <path
          d="M20 90 A70 70 0 0 1 160 90"
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          className="stroke-slate-100 dark:stroke-slate-800"
        />
        <path
          d="M20 90 A70 70 0 0 1 160 90"
          fill="none"
          stroke="url(#readinessGradient)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={arc}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>

      <div className="absolute inset-x-0 bottom-1 text-center">
        <p className="text-3xl font-extrabold">{clamped}%</p>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Placement readiness
        </p>
      </div>
    </div>
  );
};

/* MATCH RING */

const MatchRing = ({ value }) => {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="9"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="white"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold">{clamped.toFixed(0)}%</span>
        <span className="text-[10px] uppercase tracking-wider text-white/70">
          match
        </span>
      </div>
    </div>
  );
};

/* SCORE TILE */

const ScoreTile = ({ label, value }) => {
  const score = Math.min(Math.max(Number(value) || 0, 0), 100);

  return (
    <div className="rounded-xl bg-white/10 p-3 text-center backdrop-blur">
      <p className="text-[10px] uppercase tracking-widest text-white/60">
        {label}
      </p>

      <p className="mt-1 text-sm font-bold">{score.toFixed(0)}%</p>

      <div className="mt-2 h-1 rounded-full bg-white/20">
        <div
          className="h-1 rounded-full bg-white"
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
};

/* CODING CARD */

const CodingCard = ({ stats, total }) => {
  const rows = [
    { label: "Easy", value: stats?.solvedEasy || 0, color: "bg-emerald-500" },
    { label: "Medium", value: stats?.solvedMedium || 0, color: "bg-amber-500" },
    { label: "Hard", value: stats?.solvedHard || 0, color: "bg-red-500" },
  ];

  const max = Math.max(...rows.map((row) => row.value), 1);

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Coding Performance</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            LeetCode problems solved
          </p>
        </div>

        <Badge tone="teal">
          {stats?.ranking ? `Rank ${stats.ranking}` : "LeetCode"}
        </Badge>
      </div>

      <div className="my-5 flex items-end gap-2">
        <p className="text-4xl font-extrabold">{total}</p>
        <p className="mb-1 text-sm text-slate-500 dark:text-slate-400">
          solved
        </p>
      </div>

      {total === 0 ? (
        <div className="rounded-xl bg-beige p-4 text-center dark:bg-slate-950">
          <CodingPracticeIllustration className="mx-auto h-24 w-auto" />
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Add your LeetCode URL in your profile and the daily sync will fill
            these stats in.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => (
            <div key={row.label}>
              <div className="mb-1 flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{row.label}</span>
                <span>{row.value}</span>
              </div>

              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-2 rounded-full ${row.color}`}
                  style={{ width: `${(row.value / max) * 100}%` }}
                />
              </div>
            </div>
          ))}

          <div className="flex justify-end pt-1">
            <CodingPracticeIllustration className="h-16 w-auto" />
          </div>
        </div>
      )}
    </Card>
  );
};

/* COMPLETION DONUT */

const CompletionDonut = ({ value }) => {
  const clamped = Math.min(Math.max(value, 0), 100);

  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          strokeWidth="8"
          className="stroke-slate-100 dark:stroke-slate-800"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-emerald-500 transition-all duration-700"
        />
      </svg>

      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">
        {clamped}%
      </span>
    </div>
  );
};

/* INFO PILL */

const InfoPill = ({ label, value }) => (
  <div className="rounded-lg bg-beige px-3 py-2 dark:bg-slate-950">
    <p className="text-[10px] uppercase tracking-wide text-slate-400">
      {label}
    </p>
    <p className="truncate text-sm font-semibold">{value}</p>
  </div>
);

/* TOP MATCH ROW */

const TopMatchRow = ({ match }) => {
  const score = Math.min(Math.max(Number(match.finalScore) || 0, 0), 100);

  return (
    <Link
      to="/student/matches"
      className="flex items-center gap-4 border-b border-sky/40 px-6 py-4 transition last:border-0 hover:bg-sky/20 dark:border-slate-800/60 dark:hover:bg-slate-800/50"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white dark:bg-sky dark:text-navy">
        #{match.rank}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">
          {match.job?.title || "Untitled role"}
        </p>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
          {match.job?.company || "Unknown company"}
        </p>
      </div>

      <div className="hidden w-32 sm:block">
        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-1.5 rounded-full bg-gradient-to-r from-teal to-emerald-500"
            style={{ width: `${score}%` }}
          />
        </div>
      </div>

      <span className="w-14 text-right text-sm font-bold">
        {score.toFixed(1)}%
      </span>
    </Link>
  );
};

/* DSA PROGRESS CARD */

const dsaTypeLabel = {
  study: "Study day",
  assessment: "Weekly assessment",
  mock: "Mock interview",
  revision: "Revision day",
};

const dsaDifficultyTone = {
  Easy: "success",
  Medium: "warning",
  Hard: "danger",
};

const DsaProgressCard = ({ day, solved }) => {
  const current = plan.days[day - 1];
  const done = solvedCountOf(solved);
  const progress = Math.round((done / plan.meta.uniqueIncluded) * 100);

  return (
    <Card className="mb-10 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">DSA Plan</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            180-day placement preparation • Day {day} of {plan.days.length}
          </p>
        </div>

        <Link
          to="/student/dsa"
          className="text-sm font-semibold text-teal transition hover:underline dark:text-sky"
        >
          Open plan →
        </Link>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <div className="flex items-end justify-between gap-3">
            <p className="text-3xl font-extrabold">
              {done}
              <span className="text-sm font-medium text-slate-400">
                {" "}
                / {plan.meta.uniqueIncluded} solved
              </span>
            </p>
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {progress}%
            </span>
          </div>

          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sky/30 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-teal transition-all duration-700 dark:bg-sky"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone={current.week ? "sky" : "navy"}>
              {current.week ? `Week ${current.week}` : "Final sprint"}
            </Badge>
            <Badge tone="neutral">
              {dsaTypeLabel[current.type] || "Study day"}
            </Badge>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Focus: {current.focus}
            </span>
          </div>

          <DsaRoadmapIllustration className="mt-4 hidden h-28 w-auto sm:block" />
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Today's problems
          </p>

          <div className="mt-2 space-y-2">
            {current.problems.length === 0 ? (
              <p className="rounded-xl bg-beige px-4 py-3 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                Revision day - no new problems. Revisit your earlier mistakes.
              </p>
            ) : (
              current.problems.map((problem) => (
                <div
                  key={problem.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-beige px-4 py-2.5 dark:bg-slate-950"
                >
                  <p className="min-w-0 truncate text-sm font-medium">
                    #{problem.id} {problem.title}
                  </p>
                  <Badge
                    tone={dsaDifficultyTone[problem.difficulty] || "neutral"}
                  >
                    {problem.difficulty}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default StudentDashboard;
