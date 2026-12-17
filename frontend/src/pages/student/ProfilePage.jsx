import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaCheckCircle, FaPencilAlt, FaSave, FaTimes, FaUserGraduate } from "react-icons/fa";

import API from "../../services/api";
import DashboardLayout from "../../components/DashboardLayout";

import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import { useToast } from "../../components/ui/Toast";

import ProfileChecklistIllustration from "../../components/illustrations/ProfileChecklistIllustration";

const SUGGESTED_SKILLS = [
  "react",
  "node.js",
  "python",
  "java",
  "javascript",
  "sql",
  "mongodb",
  "express",
  "docker",
  "git",
  "aws",
  "c++",
];

const ProfilePage = () => {
  const toast = useToast();

  const [profile, setProfile] = useState({
    rollNo: "",
    branch: "",
    cgpa: "",
    skills: [],
    codingProfiles: {
      leetcode: { url: "" },
      geeksforgeeks: { url: "" },
    },
    isVerified: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/profile/me");

        setProfile({
          ...res.data,
          skills: res.data.skills || [],
          codingProfiles: {
            leetcode: res.data?.codingProfiles?.leetcode || {},
            geeksforgeeks: res.data?.codingProfiles?.geeksforgeeks || {},
          },
        });
      } catch (err) {
        console.error(err);
        toast("Could not load your profile", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const completionItems = [
    { label: "Roll number", done: Boolean(profile.rollNo) },
    { label: "Branch", done: Boolean(profile.branch) },
    { label: "CGPA", done: Boolean(profile.cgpa) },
    { label: "Skills", done: Boolean(profile.skills?.length) },
    {
      label: "LeetCode profile",
      done: Boolean(profile.codingProfiles?.leetcode?.url),
    },
  ];

  const completion = Math.round(
    (completionItems.filter((item) => item.done).length /
      completionItems.length) *
      100
  );

  const handleChange = (event) => {
    setProfile({
      ...profile,
      [event.target.name]: event.target.value,
    });
  };

  const handleSave = async () => {
    const cgpaValue = Number(profile.cgpa);

    if (Number.isNaN(cgpaValue) || cgpaValue < 0 || cgpaValue > 10) {
      toast("CGPA must be a number between 0 and 10", "error");
      return;
    }

    try {
      setSaving(true);

      await API.put("/profile/me", profile);

      toast("Profile updated successfully");
      setEditMode(false);
    } catch (err) {
      console.error(err);
      toast("Update failed. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-6xl">
          <Skeleton className="mb-8 h-8 w-56" />
          <Skeleton className="mb-8 h-28" />
          <div className="grid gap-8 md:grid-cols-2">
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const leetcodeExists = profile.codingProfiles?.leetcode?.url;

  const branchOptions = [
    ...new Set(
      ["CSE", "CSM", "CSD", "ECE", "EEE", profile.branch].filter(Boolean)
    ),
  ];

  const suggestions = SUGGESTED_SKILLS.filter(
    (skill) => !profile.skills.includes(skill)
  ).slice(0, 8);
  const name = localStorage.getItem("name") || "Student";

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl">
        <PageHeader
          title="Student Profile"
          subtitle="Manage your academic and coding profile."
          actions={
            editMode ? (
              <Button variant="secondary" onClick={() => setEditMode(false)}>
                <FaTimes />
                Cancel
              </Button>
            ) : (
              <Button onClick={() => setEditMode(true)}>
                <FaPencilAlt />
                Edit Profile
              </Button>
            )
          }
        />

        {/* IDENTITY + COMPLETION */}

        <Card className="mb-8 p-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-xl font-bold text-white dark:bg-sky dark:text-navy">
                {name.charAt(0).toUpperCase()}
              </span>

              <div>
                <h2 className="text-lg font-bold">{name}</h2>

                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  {profile.branch || "Branch not set"} • CGPA{" "}
                  {profile.cgpa ?? "—"}
                  {profile.isVerified ? (
                    <Badge tone="success">
                      <FaCheckCircle /> Verified
                    </Badge>
                  ) : (
                    <Badge tone="warning">Pending verification</Badge>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">Profile completion</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {completionItems.filter((item) => item.done).length} of{" "}
                  {completionItems.length} sections done
                </p>
              </div>

              <CompletionRing value={completion} />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {completionItems.map((item) => (
              <span
                key={item.label}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                  item.done
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {item.done ? <FaCheckCircle /> : <FaTimes />}
                {item.label}
              </span>
            ))}
          </div>

          {completion < 100 && (
            <div className="mt-6 flex flex-col items-center gap-4 rounded-xl bg-beige p-4 sm:flex-row dark:bg-slate-950">
              <ProfileChecklistIllustration className="h-24 w-auto shrink-0" />

              <div className="text-center sm:text-left">
                <p className="font-semibold">Finish setting up your profile</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Add the missing details to improve your AI match accuracy.
                </p>
              </div>
            </div>
          )}
        </Card>

        {/* DETAIL CARDS */}

        <div className="grid gap-8 md:grid-cols-2">
          {/* ACADEMIC */}

          <motion.div whileHover={{ y: -3 }}>
            <Card className="h-full p-6">
              <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold">
                <FaUserGraduate className="text-teal dark:text-sky" />
                Academic Information
              </h2>

              <div className="space-y-4">
                <Input
                  label="Roll Number"
                  value={profile.rollNo}
                  disabled
                  placeholder="Assigned by admin"
                />

                <Select
                  label="Branch"
                  name="branch"
                  value={profile.branch}
                  onChange={handleChange}
                  disabled={!editMode}
                >
                  <option value="">Select branch</option>
                  {branchOptions.map((branch) => (
                    <option key={branch} value={branch}>
                      {branch}
                    </option>
                  ))}
                </Select>

                <Input
                  label="CGPA"
                  name="cgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={profile.cgpa}
                  onChange={handleChange}
                  disabled={!editMode}
                />
              </div>
            </Card>
          </motion.div>

          {/* CODING PROFILES */}

          <motion.div whileHover={{ y: -3 }}>
            <Card className="h-full p-6">
              <h2 className="mb-5 text-lg font-semibold">Coding Profiles</h2>

              <div className="space-y-4">
                <div>
                  <Input
                    label="LeetCode URL"
                    value={profile.codingProfiles?.leetcode?.url || ""}
                    disabled={!editMode || Boolean(leetcodeExists)}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        codingProfiles: {
                          ...profile.codingProfiles,
                          leetcode: {
                            ...profile.codingProfiles.leetcode,
                            url: event.target.value,
                          },
                        },
                      })
                    }
                    placeholder="https://leetcode.com/u/username"
                  />

                  {leetcodeExists && (
                    <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                      LeetCode URL can only be added once.
                    </p>
                  )}

                  {profile.codingProfiles?.leetcode?.ranking && (
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Ranking: {profile.codingProfiles.leetcode.ranking}
                    </p>
                  )}

                  {(profile.codingProfiles?.leetcode?.solvedEasy != null ||
                    profile.codingProfiles?.leetcode?.solvedMedium != null ||
                    profile.codingProfiles?.leetcode?.solvedHard != null) && (
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      <MiniStat
                        label="Easy"
                        value={profile.codingProfiles.leetcode.solvedEasy}
                        className="text-emerald-600 dark:text-emerald-400"
                      />
                      <MiniStat
                        label="Medium"
                        value={profile.codingProfiles.leetcode.solvedMedium}
                        className="text-amber-600 dark:text-amber-400"
                      />
                      <MiniStat
                        label="Hard"
                        value={profile.codingProfiles.leetcode.solvedHard}
                        className="text-red-500 dark:text-red-400"
                      />
                    </div>
                  )}
                </div>

                <Input
                  label="GeeksforGeeks URL"
                  value={profile.codingProfiles?.geeksforgeeks?.url || ""}
                  disabled={!editMode}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      codingProfiles: {
                        ...profile.codingProfiles,
                        geeksforgeeks: {
                          ...profile.codingProfiles.geeksforgeeks,
                          url: event.target.value,
                        },
                      },
                    })
                  }
                  placeholder="https://geeksforgeeks.org/user/username"
                />
              </div>
            </Card>
          </motion.div>
        </div>

        {/* SKILLS */}

        <Card className="mt-8 p-6">
          <h2 className="mb-4 text-lg font-semibold">Technical Skills</h2>

          <div className="mb-4 flex flex-wrap gap-2">
            {profile.skills?.length ? (
              profile.skills.map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className="inline-flex items-center gap-2 rounded-full bg-sky/40 px-3 py-1 text-sm font-medium text-navy dark:bg-slate-800 dark:text-slate-200"
                >
                  {skill}

                  {editMode && (
                    <button
                      onClick={() =>
                        setProfile({
                          ...profile,
                          skills: profile.skills.filter((_, i) => i !== index),
                        })
                      }
                      className="text-red-500 transition hover:text-red-600"
                      aria-label={`Remove ${skill}`}
                    >
                      <FaTimes className="text-xs" />
                    </button>
                  )}
                </span>
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No skills added yet.
              </p>
            )}
          </div>

          {editMode && (
            <Input
              placeholder="Add a skill and press Enter"
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;

                event.preventDefault();

                const skill = event.target.value.trim().toLowerCase();

                if (!skill) return;

                if (!profile.skills.includes(skill)) {
                  setProfile({
                    ...profile,
                    skills: [...profile.skills, skill],
                  });
                }

                event.target.value = "";
              }}
            />
          )}

          {editMode && suggestions.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Suggested skills
              </p>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((skill) => (
                  <button
                    key={skill}
                    onClick={() =>
                      setProfile({
                        ...profile,
                        skills: [...profile.skills, skill],
                      })
                    }
                    className="rounded-full border border-dashed border-sky px-3 py-1 text-xs font-medium text-slate-500 transition hover:border-teal hover:text-navy dark:border-slate-700 dark:text-slate-400 dark:hover:border-sky dark:hover:text-white"
                  >
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* SAVE BAR */}

        {editMode && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="sticky bottom-4 mt-8 flex items-center justify-between gap-4 rounded-2xl border border-sky/60 bg-white/90 p-4 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-900/90"
          >
            <p className="text-sm text-slate-500 dark:text-slate-400">
              You have unsaved changes.
            </p>

            <Button onClick={handleSave} loading={saving}>
              <FaSave />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

/* COMPLETION RING */

const CompletionRing = ({ value }) => {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          strokeWidth="7"
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-emerald-500 transition-all duration-500"
        />
      </svg>

      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">
        {clamped}%
      </span>
    </div>
  );
};

/* MINI STAT */

const MiniStat = ({ label, value, className = "" }) => (
  <div className="rounded-lg bg-beige px-2 py-2 dark:bg-slate-950">
    <p className={`text-sm font-bold ${className}`}>{value ?? 0}</p>
    <p className="text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {label}
    </p>
  </div>
);

export default ProfilePage;
