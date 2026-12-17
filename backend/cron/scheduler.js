const cron = require("node-cron");
const axios = require("axios");

const StudentProfile = require("../models/StudentProfile");
const Job = require("../models/Job");
const Match = require("../models/Match");

const scrapeJobs = require("../scrapers/jobScraper");
const { sendJobMatchEmail } = require("../services/emailService");
const { extractUsername, fetchLeetCodeProfile } =
  require("../services/leetcodeService");

const TRANSIENT_ERROR_CODES = ["ECONNRESET", "ETIMEDOUT", "EPIPE", "ENOTFOUND", "ECONNREFUSED"];

const isTransientDbError = (err) =>
  err?.name === "MongoNetworkError" ||
  err?.name === "MongoServerSelectionError" ||
  TRANSIENT_ERROR_CODES.includes(err?.code);

// Retry MongoDB operations that fail because of a dropped/transient connection.
async function withRetry(fn, retries = 3, delayMs = 2000) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (!isTransientDbError(err) || attempt >= retries) throw err;

      console.warn(
        `⚠️ Transient DB error (${err.code || err.name}), retry ${attempt}/${retries}...`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
}

async function syncLeetCodeProfiles(students) {

  const tasks = students.map(async (student) => {
    try {

    const url = student.codingProfiles?.leetcode?.url;

    if (!url) return;

    const username = extractUsername(url);

    if (!username) return;

    const data = await fetchLeetCodeProfile(username);

    if (!data) return;

    const stats = data.submitStats.acSubmissionNum;

    const easy =
      stats.find(s => s.difficulty === "Easy")?.count || 0;

    const medium =
      stats.find(s => s.difficulty === "Medium")?.count || 0;

    const hard =
      stats.find(s => s.difficulty === "Hard")?.count || 0;

    await StudentProfile.updateOne(

      { _id: student._id },

      {
        $set: {
          "codingProfiles.leetcode.username": username,
          "codingProfiles.leetcode.ranking": data.profile.ranking,
          "codingProfiles.leetcode.reputation": data.profile.reputation,
          "codingProfiles.leetcode.solvedEasy": easy,
          "codingProfiles.leetcode.solvedMedium": medium,
          "codingProfiles.leetcode.solvedHard": hard
        }
      }

    );

    } catch (err) {
      console.error(`⚠️ LeetCode sync failed for ${student._id}: ${err.message}`);
    }
  });

  await Promise.all(tasks);

  console.log("✅ LeetCode profiles synced");

}
async function runPlacementPipeline() {

  try {

    const pipelineStart = Date.now();

    console.log("🚀 Placement pipeline started:", new Date());

    // ================================
    // STEP 1 — Job Scraping
    // ================================
    const scrapeStart = Date.now();

    await scrapeJobs();

    const scrapeTime = Date.now() - scrapeStart;
    console.log(`✅ Job scraping completed in ${(scrapeTime / 1000).toFixed(2)} sec`);

    // ================================
    // STEP 2 — Fetch Data
    // ================================
    const fetchStart = Date.now();

    const students = await StudentProfile.find().populate("user", "email name");
    const jobs = await Job.find({ isActive: true });

    const fetchTime = Date.now() - fetchStart;
    console.log(`📦 Data fetched in ${(fetchTime / 1000).toFixed(2)} sec`);

    // ================================
    // STEP 3 — LeetCode Sync
    // ================================
    const lcStart = Date.now();

    await syncLeetCodeProfiles(students);

    const lcTime = Date.now() - lcStart;
    console.log(`📊 LeetCode sync completed in ${(lcTime / 1000).toFixed(2)} sec`);

    console.log(`📊 Students: ${students.length}, Jobs: ${jobs.length}`);

    // ================================
    // STEP 4 — AI Matching
    // ================================
    const matchStart = Date.now();

    for (const student of students) {
      try {

      const studentStart = Date.now();

      const payload = {
        student: {
          skills: student.skills,
          cgpa: student.cgpa,
          branch: student.branch
        },
        jobs: jobs.map(job => ({
          id: job._id,
          description: job.description,
          minCGPA: job.minCGPA,
          eligibleBranches: job.eligibleBranches
        }))
      };

      const aiResponse = await axios.post(
        "http://localhost:8000/match",
        payload
      );

      const matches = aiResponse.data.matches;

      await withRetry(() => Match.deleteMany({ student: student._id }));

      for (let i = 0; i < matches.length; i++) {

        const m = matches[i];
        if (!m.jobId) continue;

        await withRetry(() =>
          Match.create({
            student: student._id,
            job: m.jobId,
            skillScore: m.skillScore,
            cgpaScore: m.cgpaScore,
            branchScore: m.branchScore,
            finalScore: m.finalScore,
            rank: m.rank || i + 1
          })
        );
      }

      const studentTime = Date.now() - studentStart;

      console.log(
        `🎯 Matches updated for student ${student._id} in ${(studentTime / 1000).toFixed(2)} sec`
      );

      /* await sendJobMatchEmail(student.user.email, matches); */

      } catch (err) {
        console.error(`❌ Matching failed for student ${student._id}: ${err.message}`);
      }
    }

    const matchTime = Date.now() - matchStart;
    console.log(`🧠 AI Matching completed in ${(matchTime / 1000).toFixed(2)} sec`);

    // ================================
    // TOTAL TIME
    // ================================
    const totalTime = Date.now() - pipelineStart;

    console.log(`⏱ Total Pipeline Time: ${(totalTime / 1000).toFixed(2)} sec`);

    console.log("✅ Placement pipeline finished");

  } catch (error) {
    console.error("❌ Pipeline Error:", error);
  }
}

// Run every day at 12 PM
cron.schedule("0 12 * * *", () => {
  runPlacementPipeline();
});

module.exports = runPlacementPipeline;