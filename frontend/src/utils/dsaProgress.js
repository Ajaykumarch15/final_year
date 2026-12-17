import plan from "../data/dsaPlan.json";

export const SOLVED_KEY = "dsaSolvedProblems";
export const DAY_KEY = "dsaCurrentDay";
export const START_KEY = "dsaStartDate";

export const clampDay = (n) =>
  Math.min(plan.days.length, Math.max(1, n));

export const loadSolved = () => {
  try {
    return JSON.parse(localStorage.getItem(SOLVED_KEY)) || {};
  } catch {
    return {};
  }
};

export const loadCurrentDay = () => {
  const saved = Number(localStorage.getItem(DAY_KEY));
  if (saved >= 1 && saved <= plan.days.length) return saved;

  const start = localStorage.getItem(START_KEY);
  if (start) {
    const elapsed =
      Math.floor((Date.now() - new Date(start).getTime()) / 86400000) + 1;
    return clampDay(elapsed);
  }

  return 1;
};

export const solvedCountOf = (solved) =>
  Object.values(solved).filter(Boolean).length;
