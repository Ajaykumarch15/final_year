import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  FaCheckCircle,
  FaCloudUploadAlt,
  FaFileExcel,
  FaTimesCircle,
  FaUpload,
} from "react-icons/fa";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { useToast } from "../../components/ui/Toast";

const UploadCGPA = () => {
  const toast = useToast();
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState(null);

  const acceptFile = (selected) => {
    if (!selected) return;

    if (!selected.name.endsWith(".xlsx")) {
      setResult({ type: "error", message: "Please upload a valid Excel file (.xlsx)" });
      return;
    }

    setFile(selected);
    setResult(null);
  };

  const handleFileChange = (event) => {
    acceptFile(event.target.files[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  };

  const uploadFile = async () => {
    if (!file) {
      setResult({ type: "error", message: "Please select a file first." });
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);

      const res = await API.post("/admin/upload-cgpa", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const updated = res.data.updatedStudents ?? 0;

      setResult({
        type: "success",
        message: `${updated} student${updated === 1 ? "" : "s"} updated successfully.`,
      });

      toast("CGPA sheet processed");
      setFile(null);

      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setResult({
        type: "error",
        message: err.response?.data?.message || "Upload failed. Please try again.",
      });
      toast("Upload failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl">
        <PageHeader
          title="Upload CGPA Excel"
          subtitle="Bulk-update student CGPAs from a spreadsheet."
        />

        <Card className="p-8">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-3xl text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <FaFileExcel />
            </div>

            <h2 className="text-xl font-semibold">Upload Student CGPA Sheet</h2>

            <p className="mt-1 mb-6 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Drag & drop your Excel file below, or browse. It should contain
              RollNo and CGPA columns.
            </p>

            {/* DROPZONE */}

            <motion.div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              whileHover={{ scale: 1.01 }}
              className={`flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 transition ${
                dragging
                  ? "border-teal bg-sky/30 dark:border-sky dark:bg-sky/10"
                  : "border-sky bg-beige/60 hover:border-teal dark:border-slate-700 dark:bg-slate-950/60 dark:hover:border-sky"
              }`}
            >
              <FaCloudUploadAlt className="mb-3 text-4xl text-teal dark:text-sky" />

              <p className="text-sm font-medium">
                {dragging ? "Drop the file here" : "Drag & drop your .xlsx file"}
              </p>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                or click to browse
              </p>

              <input
                ref={inputRef}
                type="file"
                accept=".xlsx"
                onChange={handleFileChange}
                className="hidden"
              />
            </motion.div>

            {file && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-sky/40 px-4 py-1.5 text-sm font-medium text-navy dark:bg-slate-800 dark:text-slate-200">
                <FaFileExcel className="text-emerald-600" />
                {file.name}
              </p>
            )}

            <Button
              onClick={uploadFile}
              loading={loading}
              disabled={!file}
              className="mt-6"
            >
              <FaUpload />
              {loading ? "Uploading..." : "Update CGPA"}
            </Button>

            {/* RESULT */}

            {result && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium ${
                  result.type === "success"
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                    : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300"
                }`}
              >
                {result.type === "success" ? (
                  <FaCheckCircle />
                ) : (
                  <FaTimesCircle />
                )}
                {result.message}
              </motion.div>
            )}
          </div>
        </Card>

        {/* FORMAT INFO */}

        <Card className="mt-8 p-6">
          <h3 className="mb-3 font-semibold">Expected Excel Format</h3>

          <pre className="overflow-x-auto rounded-xl bg-beige p-4 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-300">
{`RollNo   | CGPA
21CS001  | 8.9
21CS002  | 7.8
21CS003  | 9.1`}
          </pre>

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Only rows matching an existing student roll number will be updated.
          </p>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default UploadCGPA;
