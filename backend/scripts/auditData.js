// Read-only audit of the nexthire database: reports documents with missing or
// suspicious data across users, studentprofiles, jobs and matches.
//
// Usage: node scripts/auditData.js

const mongoose = require("mongoose");
require("dotenv").config();

const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const Job = require("../models/Job");
const Match = require("../models/Match");

const isMissing = (value) =>
    value === null ||
    value === undefined ||
    value === "" ||
    (Array.isArray(value) && value.length === 0);

const run = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const db = mongoose.connection.db;
    console.log(`MongoDB Connected (${db.databaseName})\n`);

    // ---------------- USERS ----------------
    const users = await User.find({});
    const rawUsers = await db.collection("users").find({}).project({ email: 1, password: 1, role: 1, name: 1 }).toArray();
    const roles = users.reduce((acc, u) => ({ ...acc, [u.role]: (acc[u.role] || 0) + 1 }), {});
    const noPassword = rawUsers.filter((u) => isMissing(u.password));
    const badCore = users.filter((u) => isMissing(u.name) || isMissing(u.email) || isMissing(u.role));

    console.log(`👤 USERS: ${users.length} ${JSON.stringify(roles)}`);
    if (badCore.length) console.log(`   ❌ missing name/email/role: ${badCore.length}`);
    if (noPassword.length) console.log(`   ❌ missing password: ${noPassword.length} (${noPassword.slice(0, 5).map((u) => u.email).join(", ")})`);

    // ---------------- STUDENT PROFILES ----------------
    const profiles = await StudentProfile.find({});
    const profiledUserIds = new Set(profiles.map((p) => String(p.user)));
    const studentsWithoutProfile = users.filter((u) => u.role === "student" && !profiledUserIds.has(String(u._id)));

    const missingRoll = profiles.filter((p) => isMissing(p.rollNo));
    const missingBranch = profiles.filter((p) => isMissing(p.branch) || p.branch === "N/A");
    const missingCgpa = profiles.filter((p) => p.cgpa === null || p.cgpa === undefined || p.cgpa === 0);
    const missingSkills = profiles.filter((p) => isMissing(p.skills));
    const missingLeetcodeUrl = profiles.filter((p) => isMissing(p.codingProfiles?.leetcode?.url));
    const missingLeetcodeUser = profiles.filter((p) => isMissing(p.codingProfiles?.leetcode?.username));

    const rollCounts = profiles.reduce((acc, p) => ({ ...acc, [p.rollNo]: (acc[p.rollNo] || 0) + 1 }), {});
    const duplicateRolls = Object.entries(rollCounts).filter(([, n]) => n > 1);

    console.log(`\n🎓 STUDENTPROFILES: ${profiles.length}`);
    console.log(`   ${studentsWithoutProfile.length ? "❌" : "✅"} students without a profile: ${studentsWithoutProfile.length}${studentsWithoutProfile.length ? " (" + studentsWithoutProfile.slice(0, 5).map((u) => u.email).join(", ") + ")" : ""}`);
    console.log(`   ${missingRoll.length ? "❌" : "✅"} missing rollNo: ${missingRoll.length}`);
    console.log(`   ${duplicateRolls.length ? "❌" : "✅"} duplicate rollNo: ${duplicateRolls.length}${duplicateRolls.length ? " (" + duplicateRolls.slice(0, 5).map(([r]) => r).join(", ") + ")" : ""}`);
    console.log(`   ${missingBranch.length ? "⚠️" : "✅"} missing/placeholder branch: ${missingBranch.length}`);
    console.log(`   ${missingCgpa.length ? "⚠️" : "✅"} missing or 0 CGPA: ${missingCgpa.length}`);
    console.log(`   ${missingSkills.length ? "⚠️" : "✅"} missing skills: ${missingSkills.length}`);
    console.log(`   ${missingLeetcodeUrl.length ? "⚠️" : "✅"} missing LeetCode URL: ${missingLeetcodeUrl.length}`);
    console.log(`   ${missingLeetcodeUser.length ? "⚠️" : "✅"} missing LeetCode username: ${missingLeetcodeUser.length}`);

    // ---------------- JOBS ----------------
    const jobs = await Job.find({});
    const badJobs = jobs.filter((j) => isMissing(j.title) || isMissing(j.company) || isMissing(j.description));
    const noSkillsJobs = jobs.filter((j) => isMissing(j.skills));
    const noCgpaJobs = jobs.filter((j) => j.minCGPA === null || j.minCGPA === undefined);
    const inactiveJobs = jobs.filter((j) => j.isActive === false);

    console.log(`\n💼 JOBS: ${jobs.length} (inactive: ${inactiveJobs.length})`);
    console.log(`   ${badJobs.length ? "❌" : "✅"} missing title/company/description: ${badJobs.length}`);
    console.log(`   ${noSkillsJobs.length ? "⚠️" : "✅"} missing skills: ${noSkillsJobs.length}`);
    console.log(`   ${noCgpaJobs.length ? "⚠️" : "✅"} missing minCGPA: ${noCgpaJobs.length}`);

    // ---------------- MATCHES ----------------
    const matches = await Match.find({});
    const badMatches = matches.filter((m) => isMissing(m.student) || isMissing(m.job));
    const noScore = matches.filter((m) => m.finalScore === null || m.finalScore === undefined);
    const orphanJob = matches.filter((m) => !jobs.some((j) => String(j._id) === String(m.job)));
    const orphanStudent = matches.filter((m) => !profiles.some((p) => String(p._id) === String(m.student)));

    console.log(`\n🔗 MATCHES: ${matches.length}`);
    console.log(`   ${badMatches.length ? "❌" : "✅"} missing student/job ref: ${badMatches.length}`);
    console.log(`   ${noScore.length ? "❌" : "✅"} missing finalScore: ${noScore.length}`);
    console.log(`   ${orphanJob.length ? "❌" : "✅"} job refs pointing to deleted jobs: ${orphanJob.length}`);
    console.log(`   ${orphanStudent.length ? "❌" : "✅"} student refs pointing to deleted profiles: ${orphanStudent.length}`);

    console.log("\n📋 Collections in database:");
    for (const c of await db.listCollections().toArray()) {
        console.log(`   - ${c.name}: ${await db.collection(c.name).countDocuments()}`);
    }

    process.exit(0);
};

run().catch((err) => {
    console.error("❌ Audit failed:", err.message);
    process.exit(1);
});
