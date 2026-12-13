import { elapsedHoursBetween } from "./date.js";

export function hoursSince(createdAt, nowText) {
  const elapsed = elapsedHoursBetween(createdAt, nowText);
  if (Number.isNaN(elapsed)) {
    return Number.NaN;
  }

  return Math.max(0, Math.floor(elapsed));
}

export function formatAge(hours) {
  return `${hours}h`;
}
