export const normalizeOverview = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export const clampScore = (value) =>
  Math.min(Math.max(Number(value) || 0, 0), 100);

export const formatScore = (value) => `${clampScore(value).toFixed(1)}%`;
