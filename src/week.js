import { elapsedHoursBetween } from "./date.js";
import { OVERDUE_THRESHOLD_HOURS } from "./policy.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  const elapsed = elapsedHoursBetween(createdAt, nowText);
  if (Number.isNaN(elapsed)) {
    return false;
  }

  return elapsed >= OVERDUE_THRESHOLD_HOURS;
}
