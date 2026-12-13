import { formatAge, hoursSince } from "./format.js";
import {
  getStatusLabel,
  HIGH_PRIORITY_AGE_HOURS,
  MEDIUM_PRIORITY_AGE_HOURS,
  PRIORITY,
  PRIORITY_RANK,
  STATUS_RANK,
} from "./policy.js";
import { isOverdueFor } from "./week.js";

function isHighPriority(request, ageHours) {
  return request.impact === "high" || ageHours >= HIGH_PRIORITY_AGE_HOURS;
}

function isMediumPriority(request, ageHours) {
  return request.impact === "medium" || ageHours >= MEDIUM_PRIORITY_AGE_HOURS;
}

function classifyPriority(request, ageHours) {
  if (isHighPriority(request, ageHours)) {
    return PRIORITY.HIGH;
  }
  if (isMediumPriority(request, ageHours)) {
    return PRIORITY.MEDIUM;
  }
  return PRIORITY.LOW;
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const enrichedRequests = [];
  let totalCount = 0;
  let open = 0;
  let inProgress = 0;
  let blocked = 0;
  let review = 0;
  let done = 0;
  let overdue = 0;

  for (const request of requests) {
    const ageHours = hoursSince(request.createdAt, nowText);
    if (Number.isNaN(ageHours)) {
      throw new Error(`Invalid date in request ${request.id}`);
    }

    totalCount += 1;
    if (request.status === "open") {
      open += 1;
    } else if (request.status === "in-progress") {
      inProgress += 1;
    } else if (request.status === "blocked") {
      blocked += 1;
    } else if (request.status === "review") {
      review += 1;
    } else if (request.status === "done") {
      done += 1;
    }

    if (isOverdueFor(request.createdAt, nowText, request.status)) {
      overdue += 1;
    }

    const priority = classifyPriority(request, ageHours);

    enrichedRequests.push({
      id: request.id,
      priority,
      priorityRank: PRIORITY_RANK[priority],
      age: ageHours,
      status: request.status,
      title: request.title,
    });
  }

  enrichedRequests.sort((left, right) => {
    if (left.priorityRank !== right.priorityRank) {
      return right.priorityRank - left.priorityRank;
    }
    if (left.age !== right.age) {
      return right.age - left.age;
    }
    return STATUS_RANK[left.status] - STATUS_RANK[right.status];
  });

  let reportText = "MAINTENANCE REPORT\n";
  reportText += `Total: ${totalCount}\n`;
  reportText += `Open: ${open}\n`;
  reportText += `In progress: ${inProgress}\n`;
  reportText += `Blocked: ${blocked}\n`;
  reportText += `Review: ${review}\n`;
  reportText += `Done: ${done}\n`;
  reportText += `Overdue: ${overdue}\n`;
  reportText += "--\n";

  for (const request of enrichedRequests) {
    reportText += [
      request.id,
      request.priority,
      getStatusLabel(request.status),
      formatAge(request.age),
      request.title,
    ].join(" | ");
    reportText += "\n";
  }

  return reportText.trimEnd();
}
