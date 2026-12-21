// Indian Number Format
export function formatNumber(value) {
  if (value == null || !Number.isFinite(value)) return "N/A";

  return value.toLocaleString("en-IN");
}

// Crore Format
export function formatCrore(value) {
  if (value == null || !Number.isFinite(value)) return "N/A";

  return `${(value / 10000000).toFixed(2)} Cr`;
}

// Lakh Format
export function formatLakh(value) {
  if (value == null || !Number.isFinite(value)) return "N/A";

  return `${(value / 100000).toFixed(2)} Lakh`;
}

// Automatic Population Format
export function formatPopulation(value) {
  if (value == null || !Number.isFinite(value)) return "N/A";

  if (value >= 10000000) {
    return formatCrore(value);
  }

  if (value >= 100000) {
    return formatLakh(value);
  }

  return formatNumber(value);
}

// Percentage Format
export function formatPercentage(value) {
  if (value == null || !Number.isFinite(value)) return "N/A";

  return `${value.toFixed(2)}%`;
}

// Population Growth Format
export function formatGrowth(value) {
  if (value == null || !Number.isFinite(value)) return "N/A";

  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

// Population Density Format
export function formatDensity(value) {
  if (value == null || !Number.isFinite(value)) return "N/A";

  return `${formatNumber(value)}/km²`;
}