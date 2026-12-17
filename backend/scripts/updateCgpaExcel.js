// Update StudentProfile.cgpa from an Excel sheet (columns: RollNo, CGPA).
// Only existing profiles are updated - nothing is created for unmatched roll numbers.
//
// Usage:
//   node scripts/updateCgpaExcel.js --file ../CGPA.xlsx
//   node scripts/updateCgpaExcel.js --file ../CGPA.xlsx --dry-run

const mongoose = require("mongoose");
const xlsx = require("xlsx");
require("dotenv").config();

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

const run = async () => {
    const args = parseArgs(process.argv.slice(2));

    if (!args.file || args.file === true) {
        console.error("Usage: node scripts/updateCgpaExcel.js --file <excel> [--sheet <name>] [--dry-run]");
        process.exit(1);
    }

    const dryRun = Boolean(args["dry-run"]);

    const workbook = xlsx.readFile(args.file);
    const sheetName = args.sheet && args.sheet !== true ? args.sheet : workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found. Available: ${workbook.SheetNames.join(", ")}`);
    }

    const rows = xlsx.utils.sheet_to_json(sheet, { defval: null });

    console.log(`📄 ${args.file} [${sheetName}] -> ${rows.length} rows`);

    if (!dryRun) {
        await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected (${mongoose.connection.name})`);
    }

    let updated = 0;
    let unmatched = 0;
    let invalid = 0;

    for (const row of rows) {
        const rollNo = row.RollNo || row.rollNo || row["Roll No"];
        const cgpa = row.CGPA ?? row.cgpa;

        if (!rollNo || cgpa === undefined || cgpa === null || Number.isNaN(Number(cgpa))) {
            invalid++;
            continue;
        }

        if (dryRun) {
            console.log(`   would set ${rollNo} -> CGPA ${cgpa}`);
            continue;
        }

        const profile = await StudentProfile.findOne({ rollNo: String(rollNo).trim() });

        if (profile) {
            profile.cgpa = Number(cgpa);
            await profile.save();
            updated++;
        } else {
            unmatched++;
        }
    }

    if (dryRun) {
        console.log("🔍 Dry run complete (nothing written).");
    } else {
        console.log(`✅ CGPA updated: ${updated}, unmatched roll numbers: ${unmatched}, invalid rows: ${invalid}`);
    }

    process.exit(0);
};

run().catch((err) => {
    console.error("❌ Update failed:", err.message);
    process.exit(1);
});
