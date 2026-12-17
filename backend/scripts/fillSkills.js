// Fill empty skills on student profiles with random skills (idempotent - only
// touches profiles that have no skills yet).
//
// Usage:
//   node scripts/fillSkills.js
//   node scripts/fillSkills.js --dry-run

const mongoose = require("mongoose");
require("dotenv").config();

const StudentProfile = require("../models/StudentProfile");

const skillsPool = [
    "React", "Node", "MongoDB", "Python", "Java",
    "Machine Learning", "Data Structures", "SQL",
    "AWS", "Docker",
];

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

const getRandomSkills = () => {
    const count = Math.floor(Math.random() * 5) + 2; // 2-6 skills
    return [...new Set(Array.from({ length: count }, () => skillsPool[Math.floor(Math.random() * skillsPool.length)]))];
};

const run = async () => {
    const args = parseArgs(process.argv.slice(2));
    const dryRun = Boolean(args["dry-run"]);

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected (${mongoose.connection.name})`);

    const empty = await StudentProfile.find({
        $or: [{ skills: { $exists: false } }, { skills: { $size: 0 } }],
    }).select("_id rollNo");

    console.log(`🎓 Profiles without skills: ${empty.length}`);

    if (dryRun) {
        empty.slice(0, 5).forEach((p) => console.log(`   would fill ${p.rollNo} -> ${getRandomSkills().join(", ")}`));
        console.log("🔍 Dry run complete (nothing written).");
        process.exit(0);
    }

    const ops = empty.map((p) => ({
        updateOne: {
            filter: { _id: p._id },
            update: { $set: { skills: getRandomSkills() } },
        },
    }));

    if (ops.length) {
        const result = await StudentProfile.bulkWrite(ops);
        console.log(`✅ Skills added - updated: ${result.modifiedCount}`);
    }

    const remaining = await StudentProfile.countDocuments({ $or: [{ skills: { $exists: false } }, { skills: { $size: 0 } }] });
    console.log(`📊 Profiles still without skills: ${remaining}`);

    process.exit(0);
};

run().catch((err) => {
    console.error("❌ Failed:", err.message);
    process.exit(1);
});
