import { useEffect, useState } from "react";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import EmptyState from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import { useToast } from "../../components/ui/Toast";

import { normalizeOverview, clampScore } from "../../utils/helpers";

import {
  FaChartLine,
  FaDownload,
  FaFileCsv,
  FaFilePdf,
  FaRedo,
  FaStar,
  FaUsers,
} from "react-icons/fa";

const emptyFilters = { branch: "", minCgpa: "", search: "" };

const Reports = () => {
  const toast = useToast();

  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);

  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const res = await API.get("/match/overview", {
          params: { ...applied, limit: 1000 },
        });

        setPreview(normalizeOverview(res.data));
      } catch (err) {
        console.error(err);
        toast("Could not load report data", "error");
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applied]);

  const download = async (format) => {
    try {
      setExporting(format);

      const endpoint = format === "pdf" ? "/match/export-pdf" : "/match/export";

      const res = await API.get(endpoint, {
        params: applied,
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute(
        "download",
        format === "pdf" ? "NextHire_Report.pdf" : "students_report.csv"
      );

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast(`${format.toUpperCase()} report downloaded`);
    } catch (err) {
      console.error(err);
      toast("Export failed. Please try again.", "error");
    } finally {
      setExporting("");
    }
  };

  const averageScore = preview.length
    ? preview.reduce((sum, student) => sum + clampScore(student.bestScore), 0) /
      preview.length
    : 0;

  const topScore = preview.length
    ? Math.max(...preview.map((student) => clampScore(student.bestScore)))
    : 0;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title="Reports"
          subtitle="Filter placement data and export it as CSV or PDF."
        />

        {/* FILTERS */}

        <Card className="mb-8 p-6">
          <h2 className="mb-5 text-lg font-semibold">Report Filters</h2>

          <div className="grid gap-4 md:grid-cols-3">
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
              placeholder="Search student name..."
              value={filters.search}
              onChange={(event) =>
                setFilters({ ...filters, search: event.target.value })
              }
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={() => setApplied(filters)}>Apply Filters</Button>

            <Button
              variant="secondary"
              onClick={() => {
                setFilters(emptyFilters);
                setApplied(emptyFilters);
              }}
            >
              <FaRedo />
              Reset
            </Button>
          </div>
        </Card>

        {/* SUMMARY */}

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <StatCard
            icon={<FaUsers />}
            label="Students in report"
            value={loading ? "…" : preview.length}
            tone="navy"
          />
          <StatCard
            icon={<FaChartLine />}
            label="Average best score"
            value={loading ? "…" : `${averageScore.toFixed(1)}%`}
            tone="emerald"
          />
          <StatCard
            icon={<FaStar />}
            label="Top score"
            value={loading ? "…" : `${topScore.toFixed(1)}%`}
            tone="amber"
          />
        </div>

        {/* DOWNLOADS */}

        <div className="mb-8 grid gap-6 md:grid-cols-2">
          <Card className="flex flex-col items-start gap-4 p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-xl text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <FaFileCsv />
            </span>

            <div>
              <h3 className="font-semibold">CSV Export</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Spreadsheet-friendly data with student details and scores.
              </p>
            </div>

            <Button
              variant="secondary"
              onClick={() => download("csv")}
              loading={exporting === "csv"}
            >
              <FaDownload />
              Download CSV
            </Button>
          </Card>

          <Card className="flex flex-col items-start gap-4 p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-xl text-red-500 dark:bg-red-500/15 dark:text-red-400">
              <FaFilePdf />
            </span>

            <div>
              <h3 className="font-semibold">PDF Report</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Formatted, print-ready report with the Next Hire branding.
              </p>
            </div>

            <Button onClick={() => download("pdf")} loading={exporting === "pdf"}>
              <FaDownload />
              Download PDF
            </Button>
          </Card>
        </div>

        {/* PREVIEW */}

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-sky/60 px-6 py-4 dark:border-slate-800">
            <h2 className="font-semibold">Preview</h2>

            <span className="text-sm text-slate-500 dark:text-slate-400">
              Showing {Math.min(preview.length, 5)} of {preview.length}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[0, 1, 2].map((key) => (
                <Skeleton key={key} className="h-12" />
              ))}
            </div>
          ) : preview.length === 0 ? (
            <EmptyState
              icon={<FaUsers />}
              title="No students match these filters"
              message="Try widening the filters to include more students."
            />
          ) : (
            preview.slice(0, 5).map((student, index) => (
              <div
                key={`${student.rollNo || student.name}-${index}`}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-sky/40 px-6 py-4 last:border-0 dark:border-slate-800/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky/40 text-xs font-bold text-navy dark:bg-slate-800 dark:text-sky">
                    {(student.name || "?").charAt(0).toUpperCase()}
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

                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {clampScore(student.bestScore).toFixed(1)}%
                </span>
              </div>
            ))
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
