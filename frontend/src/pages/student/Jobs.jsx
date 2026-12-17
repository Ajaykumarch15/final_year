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

import EmptyJobsIllustration from "../../components/illustrations/EmptyJobsIllustration";

const jobTypes = ["all", "internship", "full-time"];

const Jobs = () => {
  const toast = useToast();

  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("all");
  const [onlyEligible, setOnlyEligible] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [jobsRes, profileRes] = await Promise.allSettled([
        API.get("/jobs"),
        API.get("/profile/me"),
      ]);

      if (jobsRes.status === "fulfilled") {
        const data = jobsRes.value.data;
        setJobs(Array.isArray(data) ? data : data.jobs || []);
      } else {
        toast("Could not load jobs", "error");
      }

      if (profileRes.status === "fulfilled") {
        setProfile(profileRes.value.data);
      }

      setLoading(false);
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const eligibility = (job) => {
    if (!profile) return null;

    const cgpaOk = Number(profile.cgpa) >= Number(job.minCGPA || 0);

    const branchOk =
      !job.eligibleBranches?.length ||
      job.eligibleBranches.includes(profile.branch);

    return cgpaOk && branchOk;
  };

  const filteredJobs = jobs.filter((job) => {
    const text = `${job.title} ${job.company} ${(job.skills || []).join(
      " "
    )}`.toLowerCase();

    const matchesSearch = !search || text.includes(search.toLowerCase());
    const matchesType = jobType === "all" || job.jobType === jobType;
    const matchesEligibility = !onlyEligible || eligibility(job) === true;

    return matchesSearch && matchesType && matchesEligibility;
  });

  const eligibleCount = jobs.filter(
    (job) => eligibility(job) === true
  ).length;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-7xl">
          <Skeleton className="mb-8 h-8 w-56" />
          <Skeleton className="mb-8 h-20" />

          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-56" />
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
          title="Job Board"
          subtitle={
            profile
              ? `${jobs.length} active openings • ${eligibleCount} match your profile`
              : `${jobs.length} active openings`
          }
        />

        {/* FILTERS */}

        <Card className="mb-8 p-5">
          <div className="flex flex-col gap-4">
            <Input
              placeholder="Search by title, company or skill..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {jobTypes.map((option) => (
                  <button
                    key={option}
                    onClick={() => setJobType(option)}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
                      jobType === option
                        ? "bg-navy text-white dark:bg-sky dark:text-navy"
                        : "border border-sky/60 bg-white text-slate-600 hover:border-teal dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky"
                    }`}
                  >
                    {option === "all" ? "All jobs" : option}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setOnlyEligible((value) => !value)}
                className="inline-flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                <span
                  className={`relative h-6 w-11 rounded-full transition ${
                    onlyEligible
                      ? "bg-teal dark:bg-sky"
                      : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      onlyEligible ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </span>
                Only eligible jobs
              </button>
            </div>
          </div>
        </Card>

        {/* JOB LIST */}

        {filteredJobs.length === 0 ? (
          <Card>
            <EmptyState
              illustration={<EmptyJobsIllustration />}
              title="No jobs found"
              message="Try changing the search, job type or eligibility filter."
            />
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredJobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                eligible={eligibility(job)}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

/* JOB CARD */

const JobCard = ({ job, eligible }) => (
  <motion.div whileHover={{ y: -4 }}>
    <Card hover className="flex h-full flex-col p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-sm font-bold text-white dark:bg-sky dark:text-navy">
            {(job.company || "?").charAt(0).toUpperCase()}
          </span>

          <div className="min-w-0">
            <h3 className="truncate font-bold">{job.title}</h3>
            <p className="truncate text-sm text-slate-500 dark:text-slate-400">
              {job.company}
            </p>
          </div>
        </div>

        {eligible !== null && (
          <Badge tone={eligible ? "success" : "warning"}>
            {eligible ? "Eligible" : "Not eligible"}
          </Badge>
        )}
      </div>

      <p className="mt-4 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {job.description}
      </p>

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

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-sky/40 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        {job.jobType && <Badge tone="sky">{job.jobType}</Badge>}

        {job.minCGPA > 0 && <span>CGPA ≥ {job.minCGPA}</span>}

        {job.eligibleBranches?.length > 0 && (
          <span>• {job.eligibleBranches.join(", ")}</span>
        )}

        {!job.eligibleBranches?.length && <span>• All branches</span>}
      </div>
    </Card>
  </motion.div>
);

export default Jobs;
