// Backfill StudentProfile documents for student users that don't have one.
// Roll number is derived from the email (a22126552001@nexthire.com -> A22126552001),
// with the email local part as fallback. CGPA and branch are enriched from
// CGPA.xlsx and users.xlsx when available.
//
// Usage:
//   node scripts/backfillStudentProfiles.js
//   node scripts/backfillStudentProfiles.js --cgpa-file ../CGPA.xlsx --users-file ../users.xlsx --dry-run

const mongoose = require("mongoose");
const xlsx = require("xlsx");
require("dotenv").config();

const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");

const parseArgs = (argv) => {
    const args = {};

    for (let i = 0; i < argv.length; i++) {
        const token = argv[i];
        if (!token.startsWith("--")) continue;

        const key = token.slice(2);
        const next = argv[i + 1];

        if (next && !next.startsWith("--")) {
            args[key] = next;
            i++;
        } else {
            args[key] = true;
        }
    }

    return args;
};

const readSheet = (file) => {
    if (!file) return [];

    try {
        const workbook = xlsx.readFile(file);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        return xlsx.utils.sheet_to_json(sheet, { defval: null });
    } catch (err) {
        console.warn(`⚠️  Could not read ${file}: ${err.message}`);
        return [];
    }
};

const rollNoFromEmail = (email) => {
    const local = String(email).split("@")[0];
    const match = local.match(/^a(\d{11})$/i);

    if (match) return `A${match[1]}`;
    return local;
};

const run = async () => {
    const args = parseArgs(process.argv.slice(2));
    const dryRun = Boolean(args["dry-run"]);

    const cgpaRows = readSheet(args["cgpa-file"] && args["cgpa-file"] !== true ? args["cgpa-file"] : null);
    const userRows = readSheet(args["users-file"] && args["users-file"] !== true ? args["users-file"] : null);

    const cgpaByRollNo = new Map();
    for (const row of cgpaRows) {
        const rollNo = row.RollNo || row.rollNo;
        const cgpa = row.CGPA ?? row.cgpa;
        if (rollNo && cgpa !== null && cgpa !== undefined) cgpaByRollNo.set(String(rollNo).trim(), Number(cgpa));
    }

    const branchByEmail = new Map();
    for (const row of userRows) {
        const email = row.EMAIL || row.Email || row.email;
        const branch = row.BRANCH || row.Branch || row.branch;
        if (email && branch) branchByEmail.set(String(email).toLowerCase().trim(), branch);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected (${mongoose.connection.name})`);

    const students = await User.find({ role: "student" }).select("_id email name");
    const profiled = new Set(
        (await StudentProfile.find({}).select("user")).map((p) => String(p.user))
    );
    const missing = students.filter((u) => !profiled.has(String(u._id)));

    console.log(`🎓 Students without a profile: ${missing.length}`);

    let created = 0;
    let skipped = 0;

    for (const user of missing) {
        const rollNo = rollNoFromEmail(user.email).trim();
        const branch = branchByEmail.get(user.email.toLowerCase()) || "N/A";
        const cgpa = cgpaByRollNo.get(rollNo) ?? 0;

        const duplicate = await StudentProfile.findOne({ rollNo });

        if (duplicate) {
            console.log(`   ⚠️  ${user.email} -> rollNo ${rollNo} already used, skipped`);
            skipped++;
            continue;
        }

        if (dryRun) {
            console.log(`   would create: ${user.email} -> ${rollNo} | ${branch} | CGPA ${cgpa}`);
            continue;
        }

        await StudentProfile.create({
            user: user._id,
            rollNo,
            branch,
            cgpa,
            skills: [],
        });
        created++;
    }

    console.log(dryRun ? "🔍 Dry run complete (nothing written)." : `✅ Profiles created: ${created}, skipped: ${skipped}`);

    process.exit(0);
};

run().catch((err) => {
    console.error("❌ Failed:", err.message);
    process.exit(1);
});
