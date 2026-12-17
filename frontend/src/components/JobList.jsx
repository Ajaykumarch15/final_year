import { useEffect, useState } from "react";

import API from "../services/api";
import Card from "./ui/Card";
import Badge from "./ui/Badge";
import EmptyState from "./ui/EmptyState";
import Skeleton from "./ui/Skeleton";

import { FaBriefcase, FaMapMarkerAlt } from "react-icons/fa";

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await API.get("/jobs");
        setJobs(Array.isArray(res.data) ? res.data : res.data.jobs || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load jobs. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-28" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <EmptyState title="Couldn't load jobs" message={error} />
      </Card>
    );
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={<FaBriefcase />}
          title="No jobs available"
          message="New opportunities will appear here once they're imported."
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <Card key={job._id} hover className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{job.title}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <FaMapMarkerAlt className="text-xs" />
                {job.company}
              </p>
            </div>

            <div className="flex gap-2">
              {job.jobType && <Badge tone="sky">{job.jobType}</Badge>}
              {job.minCGPA > 0 && (
                <Badge tone="warning">CGPA ≥ {job.minCGPA}</Badge>
              )}
            </div>
          </div>

          <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
            {job.description}
          </p>

          {job.skills?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {job.skills.map((skill) => (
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
      ))}
    </div>
  );
};

export default JobList;
