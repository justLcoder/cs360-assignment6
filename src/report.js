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

function enrichRequests(requests, nowText) {
  return requests.map((request) => {
    const ageHours = hoursSince(request.createdAt, nowText);
    if (Number.isNaN(ageHours)) {
      throw new Error(`Invalid date in request ${request.id}`);
    }

    const priority = classifyPriority(request, ageHours);
    return {
      id: request.id,
      priority,
      priorityRank: PRIORITY_RANK[priority],
      age: ageHours,
      status: request.status,
      title: request.title,
      isOverdue: isOverdueFor(request.createdAt, nowText, request.status),
    };
  });
}

function summarizeCounts(enrichedRequests) {
  const counts = {
    total: enrichedRequests.length,
    open: 0,
    "in-progress": 0,
    blocked: 0,
    review: 0,
    done: 0,
    overdue: 0,
  };

  for (const request of enrichedRequests) {
    if (Object.hasOwn(counts, request.status)) {
      counts[request.status] += 1;
    }
    if (request.isOverdue) {
      counts.overdue += 1;
    }
  }

  return counts;
}

function compareRequests(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.age !== right.age) {
    return right.age - left.age;
  }
  return STATUS_RANK[left.status] - STATUS_RANK[right.status];
}

function sortRequests(enrichedRequests) {
  return [...enrichedRequests].sort(compareRequests);
}

function formatRequestLine(request) {
  return [
    request.id,
    request.priority,
    getStatusLabel(request.status),
    formatAge(request.age),
    request.title,
  ].join(" | ");
}

function formatReport(counts, sortedRequests) {
  const headerLines = [
    "MAINTENANCE REPORT",
    `Total: ${counts.total}`,
    `Open: ${counts.open}`,
    `In progress: ${counts["in-progress"]}`,
    `Blocked: ${counts.blocked}`,
    `Review: ${counts.review}`,
    `Done: ${counts.done}`,
    `Overdue: ${counts.overdue}`,
    "--",
  ];
  const itemLines = sortedRequests.map(formatRequestLine);

  return [...headerLines, ...itemLines].join("\n");
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const enrichedRequests = enrichRequests(requests, nowText);
  const counts = summarizeCounts(enrichedRequests);
  const sortedRequests = sortRequests(enrichedRequests);

  return formatReport(counts, sortedRequests);
}
