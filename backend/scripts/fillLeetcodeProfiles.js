// Fill codingProfiles.leetcode for every student profile from a CSV of LeetCode URLs.
// The same account can be assigned to multiple students (random pick with replacement).
//
// Usage:
//   node scripts/fillLeetcodeProfiles.js --file ../leetcode_profiles_200.csv
//   node scripts/fillLeetcodeProfiles.js --file ../leetcode_profiles_200.csv --dry-run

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

// "https://leetcode.com/u/AaravKumar/" -> "AaravKumar"
const usernameFromUrl = (url) => {
    const parts = String(url).trim().split("/").filter(Boolean);
    return parts[parts.length - 1] || "";
};

const run = async () => {
    const args = parseArgs(process.argv.slice(2));

    if (!args.file || args.file === true) {
        console.error("Usage: node scripts/fillLeetcodeProfiles.js --file <csv> [--dry-run]");
        process.exit(1);
    }

    const dryRun = Boolean(args["dry-run"]);

    const workbook = xlsx.readFile(args.file);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json(sheet, { defval: null });

    const urls = rows
        .map((row) => row.leetcode_profile || row.url || row.URL)
        .filter((url) => typeof url === "string" && url.startsWith("http"));

    console.log(`📄 ${args.file} -> ${urls.length} LeetCode URLs`);

    if (urls.length === 0) {
        console.error("No LeetCode URLs found in the file.");
        process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected (${mongoose.connection.name})`);

    const profiles = await StudentProfile.find({}).select("_id rollNo");

    console.log(`🎓 Student profiles: ${profiles.length}`);

    if (dryRun) {
        for (const p of profiles.slice(0, 5)) {
            const url = urls[Math.floor(Math.random() * urls.length)];
            console.log(`   ${p.rollNo} -> ${url}`);
        }
        console.log("🔍 Dry run complete (nothing written).");
        process.exit(0);
    }

    const ops = profiles.map((p) => {
        const url = urls[Math.floor(Math.random() * urls.length)];

        return {
            updateOne: {
                filter: { _id: p._id },
                update: {
                    $set: {
                        "codingProfiles.leetcode.url": url,
                        "codingProfiles.leetcode.username": usernameFromUrl(url),
                    },
                },
            },
        };
    });

    const result = await StudentProfile.bulkWrite(ops);

    console.log(`✅ LeetCode profiles assigned - updated: ${result.modifiedCount}`);

    const sample = await StudentProfile.find({ "codingProfiles.leetcode.url": { $ne: null } })
        .select("rollNo codingProfiles.leetcode.url")
        .limit(5)
        .lean();

    for (const s of sample) {
        console.log(`   ${s.rollNo} -> ${s.codingProfiles?.leetcode?.url}`);
    }

    process.exit(0);
};

run().catch((err) => {
    console.error("❌ Failed:", err.message);
    process.exit(1);
});
