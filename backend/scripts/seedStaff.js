// Seed staff users until there are N staff accounts (default 40).
// Existing staff are kept - only the missing ones are created.
//
// Usage:
//   node scripts/seedStaff.js
//   node scripts/seedStaff.js 40

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

const run = async () => {
    const target = Number(process.argv[2]) || 40;

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected (${mongoose.connection.name})`);

    const current = await User.countDocuments({ role: "staff" });
    console.log(`👥 Staff now: ${current} | target: ${target}`);

    const hashedPassword = await bcrypt.hash("password123", 10);
    let created = 0;
    let i = 1;

    while (current + created < target) {
        const email = `staff${i}@nexthire.com`;
        const exists = await User.findOne({ email });

        if (!exists) {
            await User.create({
                name: `Staff ${i}`,
                email,
                password: hashedPassword,
                role: "staff",
            });
            created++;
        }

        i++;
    }

    const total = await User.countDocuments({ role: "staff" });
    console.log(`✅ Staff created: ${created} | total staff: ${total}`);

    process.exit(0);
};

run().catch((err) => {
    console.error("❌ Failed:", err.message);
    process.exit(1);
});
