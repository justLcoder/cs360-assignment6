import { elapsedHoursBetween } from "./date.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  const elapsed = elapsedHoursBetween(createdAt, nowText);
  if (Number.isNaN(elapsed)) {
    return false;
  }

  return elapsed >= 24;
}
