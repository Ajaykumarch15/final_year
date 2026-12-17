// Import users from an Excel sheet into the users collection.
// Passwords are bcrypt-hashed (login uses bcrypt.compare), roles are lowercased,
// and existing users are matched by email instead of duplicated.
//
// Usage:
//   node scripts/importUsersExcel.js --file ../users.xlsx
//   node scripts/importUsersExcel.js --file ../users.xlsx --dry-run
//
// Expected columns (case follows the header row): NAME, EMAIL, PASSWORD, ROLE, BRANCH, LEETCODE

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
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

const run = async () => {
    const args = parseArgs(process.argv.slice(2));

    if (!args.file || args.file === true) {
        console.error("Usage: node scripts/importUsersExcel.js --file <excel> [--sheet <name>] [--dry-run]");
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

    if (dryRun) {
        console.log("🔍 Dry run - parsed rows:");
        console.log(JSON.stringify(rows.slice(0, 5), null, 2));
        process.exit(0);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected (${mongoose.connection.name})`);

    let created = 0;
    let updated = 0;
    let skipped = 0;
    let profilesUpdated = 0;
    const withoutProfile = [];

    for (const row of rows) {
        const name = row.NAME || row.Name || row.name;
        const rawEmail = row.EMAIL || row.Email || row.email;
        const password = String(row.PASSWORD || row.Password || row.password || "password123");
        const role = String(row.ROLE || row.Role || row.role || "student").toLowerCase().trim();
        const branch = row.BRANCH || row.Branch || row.branch || null;
        const leetcode = row.LEETCODE || row.Leetcode || row.leetcode || null;

        if (!name || !rawEmail) {
            skipped++;
            continue;
        }

        const email = String(rawEmail).toLowerCase().trim();

        let user = await User.findOne({ email });

        if (user) {
            user.name = name;
            user.role = role;
            await user.save();
            updated++;
        } else {
            user = await User.create({
                name,
                email,
                password: await bcrypt.hash(password, 10),
                role,
            });
            created++;
        }

        if (role === "student" && branch) {
            const profile = await StudentProfile.findOne({ user: user._id });

            if (profile) {
                profile.branch = branch;
                if (leetcode) profile.codingProfiles.leetcode.username = leetcode;
                await profile.save();
                profilesUpdated++;
            } else {
                // StudentProfile requires a unique rollNo, which this sheet does not contain.
                withoutProfile.push(email);
            }
        }
    }

    console.log(`✅ Users imported - created: ${created}, updated: ${updated}, skipped: ${skipped}`);
    console.log(`🎓 Student profiles updated: ${profilesUpdated}, students without a profile (no rollNo in sheet): ${withoutProfile.length}`);

    if (withoutProfile.length) {
        console.log("   ->", withoutProfile.slice(0, 10).join(", "), withoutProfile.length > 10 ? "..." : "");
    }

    process.exit(0);
};

run().catch((err) => {
    console.error("❌ Import failed:", err.message);
    process.exit(1);
});
