import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Input, Select, Textarea } from "../../components/ui/Input";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import { useToast } from "../../components/ui/Toast";

import { FaBriefcase, FaPlus } from "react-icons/fa";

const BRANCHES = ["CSE", "CSM", "CSD", "ECE", "EEE"];

const emptyJob = {
  title: "",
  company: "",
  description: "",
  skills: "",
  minCGPA: "",
  eligibleBranches: [],
  jobType: "internship",
};

const AdminJobs = () => {
  const toast = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState(emptyJob);
  const [search, setSearch] = useState("");

  const fetchJobs = async () => {
    try {
      const res = await API.get("/jobs");
      const data = res.data;
      setJobs(Array.isArray(data) ? data : data.jobs || []);
    } catch (err) {
      console.error(err);
      toast("Could not load jobs", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const toggleBranch = (branch) => {
    setForm((current) => ({
      ...current,
      eligibleBranches: current.eligibleBranches.includes(branch)
        ? current.eligibleBranches.filter((item) => item !== branch)
        : [...current.eligibleBranches, branch],
    }));
  };

  const createJob = async () => {
    if (!form.title || !form.company || !form.description) {
      toast("Title, company and description are required", "error");
      return;
    }

    try {
      setCreating(true);

      await API.post("/jobs", {
        title: form.title,
        company: form.company,
        description: form.description,
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim().toLowerCase())
          .filter(Boolean),
        minCGPA: Number(form.minCGPA) || 0,
        eligibleBranches: form.eligibleBranches,
        jobType: form.jobType,
      });

      toast("Job posted successfully");
      setForm(emptyJob);

      fetchJobs();
    } catch (err) {
      toast(err.response?.data?.message || "Could not create job", "error");
    } finally {
      setCreating(false);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const text = `${job.title} ${job.company} ${(job.skills || []).join(
      " "
    )}`.toLowerCase();

    return !search || text.includes(search.toLowerCase());
  });

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="Job Postings"
          subtitle="Publish new opportunities and review active listings."
        />

        {/* CREATE JOB */}

        <Card className="mb-10 p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
            <FaPlus className="text-teal dark:text-sky" />
            Post a new job
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <Input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Job title, e.g. Frontend Developer Intern"
            />

            <Input
              name="company"
              value={form.company}
              onChange={handleChange}
              placeholder="Company name"
            />

            <Input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="Skills, comma separated (react, node.js)"
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                name="minCGPA"
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={form.minCGPA}
                onChange={handleChange}
                placeholder="Min CGPA"
              />

              <Select name="jobType" value={form.jobType} onChange={handleChange}>
                <option value="internship">Internship</option>
                <option value="full-time">Full-time</option>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Job description, responsibilities and requirements..."
              />
            </div>

            <div className="md:col-span-2">
              <p className="mb-2 text-sm font-medium text-navy dark:text-slate-200">
                Eligible branches
              </p>

              <div className="flex flex-wrap gap-2">
                {BRANCHES.map((branch) => {
                  const active = form.eligibleBranches.includes(branch);

                  return (
                    <button
                      key={branch}
                      type="button"
                      onClick={() => toggleBranch(branch)}
                      className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                        active
                          ? "bg-navy text-white dark:bg-sky dark:text-navy"
                          : "border border-sky/60 bg-white text-slate-600 hover:border-teal dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky"
                      }`}
                    >
                      {branch}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Leave empty to allow all branches.
              </p>
            </div>
          </div>

          <Button onClick={createJob} loading={creating} className="mt-5">
            <FaPlus />
            Post job
          </Button>
        </Card>

        {/* ACTIVE JOBS */}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Active Jobs</h2>

          <div className="w-full sm:w-72">
            <Input
              placeholder="Search jobs..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-48" />
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FaBriefcase />}
              title="No jobs found"
              message="Post your first job above, or adjust the search."
            />
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredJobs.map((job) => (
              <motion.div key={job._id} whileHover={{ y: -4 }}>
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

                    {job.jobType && <Badge tone="sky">{job.jobType}</Badge>}
                  </div>

                  <p className="mt-4 line-clamp-2 flex-1 text-sm text-slate-600 dark:text-slate-300">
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
                    {job.minCGPA > 0 && <span>CGPA ≥ {job.minCGPA}</span>}

                    <span>
                      •
                      {job.eligibleBranches?.length
                        ? ` ${job.eligibleBranches.join(", ")}`
                        : " All branches"}
                    </span>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminJobs;
