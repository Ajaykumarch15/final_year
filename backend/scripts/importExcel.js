// Generic Excel/CSV importer.
//
// Usage:
//   node scripts/importExcel.js --file data/students.xlsx --collection studentprofiles
//   node scripts/importExcel.js --file data/students.xlsx --collection studentprofiles --dry-run
//   node scripts/importExcel.js --file data/students.csv --collection studentprofiles --sheet Sheet2
//   node scripts/importExcel.js --file data/students.xlsx --collection studentprofiles --upsert-key rollNo
//   node scripts/importExcel.js --file data/students.xlsx --collection studentprofiles --map "Roll No=rollNo,CGPA=cgpa"
//
// The first row of the sheet is treated as the header row.

const mongoose = require("mongoose");
const xlsx = require("xlsx");
require("dotenv").config();

// Parse "--key value" pairs and "--flag" booleans from the command line.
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

// "--map Roll No=rollNo,CGPA=cgpa" -> { "Roll No": "rollNo", CGPA: "cgpa" }
const parseColumnMap = (value) => {
    if (!value || value === true) return {};

    return value.split(",").reduce((map, pair) => {
        const [from, to] = pair.split("=").map((part) => part.trim());
        if (from && to) map[from] = to;
        return map;
    }, {});
};

const cleanRow = (row, columnMap) => {
    const doc = {};

    for (const [key, value] of Object.entries(row)) {
        const field = columnMap[key.trim()] || key.trim();

        if (value === null || value === undefined || value === "") continue;
        doc[field] = typeof value === "string" ? value.trim() : value;
    }

    return doc;
};

const run = async () => {
    const args = parseArgs(process.argv.slice(2));

    if (!args.file || args.file === true || !args.collection || args.collection === true) {
        console.error("Usage: node scripts/importExcel.js --file <excel/csv> --collection <collection> [--sheet <name>] [--dry-run] [--upsert-key <field>] [--map \"Header=field,...\"]");
        process.exit(1);
    }

    const dryRun = Boolean(args["dry-run"]);
    const upsertKey = args["upsert-key"] && args["upsert-key"] !== true ? args["upsert-key"] : null;
    const columnMap = parseColumnMap(args.map);

    const workbook = xlsx.readFile(args.file);
    const sheetName = args.sheet && args.sheet !== true ? args.sheet : workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found. Available: ${workbook.SheetNames.join(", ")}`);
    }

    const rows = xlsx.utils.sheet_to_json(sheet, { defval: null });
    const docs = rows.map((row) => cleanRow(row, columnMap)).filter((doc) => Object.keys(doc).length > 0);

    console.log(`📄 ${args.file} [${sheetName}] -> ${rows.length} rows, ${docs.length} usable documents`);
    console.log(`🎯 Target collection: ${args.collection}${upsertKey ? ` (upsert on "${upsertKey}")` : ""}`);

    if (docs.length === 0) {
        console.log("Nothing to import.");
        process.exit(0);
    }

    if (dryRun) {
        console.log("🔍 Dry run - first 5 documents:");
        console.log(JSON.stringify(docs.slice(0, 5), null, 2));
        console.log(`✅ Would import ${docs.length} documents (nothing written).`);
        process.exit(0);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected (${mongoose.connection.name})`);

    const collection = mongoose.connection.db.collection(args.collection);
    let inserted = 0;
    let updated = 0;
    let failed = 0;

    if (upsertKey) {
        for (const doc of docs) {
            if (doc[upsertKey] === undefined) {
                failed++;
                continue;
            }

            const filter = { [upsertKey]: doc[upsertKey] };
            const result = await collection.updateOne(filter, { $set: doc }, { upsert: true });

            if (result.upsertedCount) inserted++;
            else if (result.matchedCount) updated++;
        }
    } else {
        const result = await collection.insertMany(docs, { ordered: false }).catch((err) => err);
        inserted = result.insertedCount ?? docs.length - (result.writeErrors?.length || 0);
        failed = result.writeErrors?.length || 0;
    }

    console.log(`✅ Import complete - inserted: ${inserted}, updated: ${updated}, skipped/failed: ${failed}`);
    process.exit(0);
};

run().catch((err) => {
    console.error("❌ Import failed:", err.message);
    process.exit(1);
});
