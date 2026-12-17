import { useMemo, useState } from "react";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCalendarDay,
  FaCheckCircle,
  FaCode,
  FaExternalLinkAlt,
  FaFire,
  FaRedo,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";
import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import StatCard from "../../components/ui/StatCard";

import plan from "../../data/dsaPlan.json";
import {
  clampDay,
  loadCurrentDay,
  loadSolved,
  DAY_KEY,
  SOLVED_KEY,
  START_KEY,
} from "../../utils/dsaProgress";

const difficultyTone = { Easy: "success", Medium: "warning", Hard: "danger" };

const typeMeta = {
  study: { label: "Study day", tone: "sky" },
  assessment: { label: "Weekly assessment", tone: "warning" },
  mock: { label: "Mock interview", tone: "navy" },
  revision: { label: "Revision day", tone: "neutral" },
};

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

const DsaPlan = () => {
  const [day, setDay] = useState(loadCurrentDay);

  const [solved, setSolved] = useState(loadSolved);

  const titleById = useMemo(() => {
    const map = new Map();
    for (const d of plan.days) {
      for (const p of d.problems) map.set(p.id, p.title);
    }
    return map;
  }, []);

  const topicGroups = useMemo(() => {
    const byWeek = new Map();

    for (const d of plan.days) {
      const key = d.week ?? 0;
      if (!byWeek.has(key)) {
        byWeek.set(key, {
          key,
          week: d.week,
          title: d.week ? d.title : "Final sprint",
          phase: d.phase,
          days: [],
        });
      }
      byWeek.get(key).days.push(d);
    }

    return [...byWeek.values()].map((group) => {
      const groupProblems = group.days.flatMap((d) => d.problems);
      return {
        ...group,
        startDay: group.days[0].day,
        endDay: group.days[group.days.length - 1].day,
        total: groupProblems.length,
        problemIds: groupProblems.map((p) => p.id),
        easy: groupProblems.filter((p) => p.difficulty === "Easy").length,
        medium: groupProblems.filter((p) => p.difficulty === "Medium").length,
        hard: groupProblems.filter((p) => p.difficulty === "Hard").length,
      };
    });
  }, []);

  const current = plan.days[day - 1];
  const meta = typeMeta[current.type] || typeMeta.study;
  const solvedCount = Object.values(solved).filter(Boolean).length;

  const weekDays = current.week
    ? plan.days.filter(
        (d) =>
          d.day > (current.week - 1) * 7 && d.day <= current.week * 7
      )
    : plan.days.filter((d) => d.day >= 176);

  const weekProblems = weekDays.flatMap((d) => d.problems);
  const weekSolved = weekProblems.filter((p) => solved[p.id]).length;

  const goTo = (n) => {
    const next = clampDay(n);
    setDay(next);
    localStorage.setItem(DAY_KEY, String(next));
  };

  const jumpToToday = () => {
    let start = localStorage.getItem(START_KEY);
    if (!start) {
      start = new Date().toISOString();
      localStorage.setItem(START_KEY, start);
    }

    const elapsed =
      Math.floor((Date.now() - new Date(start).getTime()) / 86400000) + 1;
    goTo(elapsed);
  };

  const toggleSolved = (id) => {
    setSolved((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="DSA Plan"
          subtitle={`180-day placement preparation • ${plan.meta.uniqueIncluded} curated LeetCode problems`}
          actions={
            <Button variant="secondary" size="sm" onClick={jumpToToday}>
              <FaCalendarDay /> Jump to today
            </Button>
          }
        />

        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<FaCalendarDay />}
            label="Current day"
            value={`Day ${current.day} / 180`}
            tone="navy"
          />
          <StatCard
            icon={<FaCheckCircle />}
            label="Problems solved"
            value={`${solvedCount} / ${plan.meta.uniqueIncluded}`}
            tone="emerald"
          />
          <StatCard
            icon={<FaCode />}
            label="Scheduled today"
            value={`${current.problems.length} problems`}
            tone="sky"
          />
          <StatCard
            icon={<FaFire />}
            label="Day type"
            value={meta.label}
            tone="amber"
          />
        </div>

        <Card className="mb-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-navy dark:text-white">Topics</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {topicGroups.length} topic blocks • click a card to jump
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {topicGroups.map((group) => (
              <TopicCard
                key={group.key}
                group={group}
                solved={solved}
                active={group.key === (current.week ?? 0)}
                onClick={() => goTo(group.startDay)}
              />
            ))}
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => goTo(day - 1)}
                disabled={day === 1}
              >
                <FaArrowLeft /> Prev
              </Button>

              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Day {day} of {plan.days.length}
              </span>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => goTo(day + 1)}
                disabled={day === plan.days.length}
              >
                Next <FaArrowRight />
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Badge tone={meta.tone}>{meta.label}</Badge>
              <Badge tone="sky">
                {current.week ? `Week ${current.week}` : "Final sprint"}
              </Badge>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Focus: {current.focus}
              </span>
            </div>

            <h2 className="mt-3 text-xl font-bold text-navy dark:text-white">
              {current.title}
            </h2>

            <div className="mt-5 space-y-3">
              {current.problems.length === 0 ? (
                <p className="rounded-xl bg-beige p-4 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                  No new problems today - revision only. Work through the
                  revision list and your error log.
                </p>
              ) : (
                current.problems.map((problem) => (
                  <ProblemRow
                    key={problem.id}
                    problem={problem}
                    solved={Boolean(solved[problem.id])}
                    onToggle={() => toggleSolved(problem.id)}
                  />
                ))
              )}
            </div>

            {(current.type === "assessment" || current.type === "mock") && (
              <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                90 minutes, no hints. Explain each approach out loud before
                coding, then review the editorial only after the timer.
              </p>
            )}
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-bold text-navy dark:text-white">Progress</h3>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Overall plan</span>
                  <span>
                    {solvedCount} / {plan.meta.uniqueIncluded} (
                    {pct(solvedCount, plan.meta.uniqueIncluded)}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sky/30 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal transition-all duration-500 dark:bg-sky"
                    style={{
                      width: `${pct(solvedCount, plan.meta.uniqueIncluded)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{current.week ? `Week ${current.week}` : "Final sprint"}</span>
                  <span>
                    {weekSolved} / {weekProblems.length} (
                    {pct(weekSolved, weekProblems.length)}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sky/30 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-navy transition-all duration-500 dark:bg-teal"
                    style={{
                      width: `${pct(weekSolved, weekProblems.length)}%`,
                    }}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="flex items-center gap-2 font-bold text-navy dark:text-white">
                <FaRedo className="text-teal dark:text-sky" /> Revision due
              </h3>

              {current.revision.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  Nothing due yet. Revision starts the day after you solve a
                  problem.
                </p>
              ) : (
                <div className="mt-3 space-y-4">
                  {current.revision.map((round) => (
                    <div key={round.round}>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Round {round.round} • from Day {round.fromDay}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {round.problemIds.map((id) => (
                          <span
                            key={id}
                            className="rounded-full bg-sky/30 px-2.5 py-0.5 text-xs font-medium text-navy dark:bg-slate-800 dark:text-slate-300"
                          >
                            #{id} {titleById.get(id)}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

const TopicCard = ({ group, solved, active, onClick }) => {
  const done = group.problemIds.filter((id) => solved[id]).length;
  const progress = pct(done, group.total);

  return (
    <button
      onClick={onClick}
      className={`rounded-xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-card ${
        active
          ? "border-teal bg-teal/5 ring-1 ring-teal dark:border-sky dark:bg-sky/10 dark:ring-sky"
          : "border-sky/60 bg-white dark:border-slate-800 dark:bg-slate-950"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          {group.week ? `Week ${group.week}` : "Final sprint"}
        </span>
        <Badge tone={active ? "teal" : "neutral"}>Phase {group.phase}</Badge>
      </div>

      <p className="mt-1 truncate font-semibold text-navy dark:text-white">
        {group.title}
      </p>

      <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {done} / {group.total} solved
        </span>
        <span>{progress}%</span>
      </div>

      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sky/30 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-teal transition-all duration-500 dark:bg-sky"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          E {group.easy}
        </span>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          M {group.medium}
        </span>
        <span className="rounded-full bg-red-100 px-2 py-0.5 text-red-600 dark:bg-red-500/15 dark:text-red-300">
          H {group.hard}
        </span>
        <span className="ml-auto font-normal text-slate-400 dark:text-slate-500">
          Days {group.startDay}-{group.endDay}
        </span>
      </div>
    </button>
  );
};

const ProblemRow = ({ problem, solved, onToggle }) => (
  <div
    className={`rounded-xl border p-4 transition hover:-translate-y-0.5 hover:shadow-card ${
      solved
        ? "border-emerald-300 bg-emerald-50/60 dark:border-emerald-500/40 dark:bg-emerald-500/10"
        : "border-sky/60 bg-white dark:border-slate-800 dark:bg-slate-950"
    }`}
  >
    <div className="flex items-start gap-3">
      <button
        onClick={onToggle}
        aria-label={solved ? "Mark as unsolved" : "Mark as solved"}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-xs transition ${
          solved
            ? "border-emerald-500 bg-emerald-500 text-white"
            : "border-slate-300 text-transparent hover:border-teal dark:border-slate-600"
        }`}
      >
        <FaCheckCircle />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`font-semibold text-navy dark:text-white ${
              solved ? "line-through opacity-60" : ""
            }`}
          >
            #{problem.id} {problem.title}
          </span>
          <Badge tone={difficultyTone[problem.difficulty] || "neutral"}>
            {problem.difficulty}
          </Badge>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {(problem.topics || []).slice(0, 3).map((topic) => (
            <span
              key={topic}
              className="rounded-full bg-sky/30 px-2 py-0.5 font-medium text-navy dark:bg-slate-800 dark:text-slate-300"
            >
              {topic}
            </span>
          ))}
          <span>{problem.acceptance_rate}% acceptance</span>
          <span>freq {problem.frequency}</span>
        </div>
      </div>

      <a
        href={problem.url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-teal transition hover:bg-teal/10 dark:text-sky dark:hover:bg-sky/10"
      >
        Solve <FaExternalLinkAlt />
      </a>
    </div>
  </div>
);

export default DsaPlan;
