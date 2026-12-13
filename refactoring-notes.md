# Refactoring Notes — Assignment 6

## Baseline Static Analysis & Smell Evidence

Running `npm run lint` (`eslint src test`) on the starter codebase flagged maintainability warnings across `src/report.js` and `src/week.js`, including:
- `complexity` (exceeding max cyclomatic complexity of 6 in `buildMaintenanceReport`)
- `max-lines-per-function` (exceeding max 40 lines in `buildMaintenanceReport`)
- `max-statements` (exceeding max 18 statements in `buildMaintenanceReport`)
- `no-magic-numbers` (hard-coded hour thresholds and priority ranks)

All 4 starter unit tests passed prior to refactoring, and the CLI output for `data/requests.json` at `2026-11-24T12:00:00Z` was saved as `evidence/baseline-output.txt`.

---

## Refactors Applied

### RF-01: Duplication Removal (Date Parsing & Elapsed Hours)
- **Smell Location:**
  - `src/format.js` (lines 1–9)
  - `src/week.js` (lines 1–13)
- **Description of Smell:** Both files independently parsed `createdAt` and `nowText` with `new Date(...)`, validated timestamps via `Number.isNaN(...)`, and converted millisecond differences into hours by dividing by `3600000`.
- **Refactor Applied:** Extracted the shared calculation and `MS_PER_HOUR` constant into `elapsedHoursBetween(startText, endText)` in `src/date.js`, and updated both `hoursSince` (`src/format.js`) and `isOverdueFor` (`src/week.js`) to delegate to it.
- **Benefit:** Eliminates duplicated date parsing and unit conversion logic, providing a single source of truth for elapsed-hour calculations and preventing drift if timestamp validation rules change.

---

### RF-02: Function Decomposition (`buildMaintenanceReport`)
- **Smell Location:**
  - `src/report.js` (lines 28–115, 88 lines total)
- **Description of Smell:** `buildMaintenanceReport` was a long, high-complexity function responsible for input validation, age calculation, status/overdue counting, priority classification, multi-key sorting, and report string formatting all in one loop.
- **Refactor Applied:** Decomposed `buildMaintenanceReport` into focused, single-responsibility helper functions:
  - `enrichRequests`: validates dates and attaches computed age, priority, rank, and overdue status.
  - `summarizeCounts`: aggregates total, per-status, and overdue counts.
  - `sortRequests` & `compareRequests`: orders requests by priority rank, age, and status rank without mutating input arrays.
  - `formatReport` & `formatRequestLine`: renders the header summary and pipe-delimited item rows.
- **Benefit:** Reduces cyclomatic complexity and statement count per function below ESLint thresholds, making each step easy to read, test, and modify independently.

---

### RF-03: Policy Extraction (`src/policy.js`)
- **Smell Location:**
  - `src/week.js` (line 12: overdue threshold `24`)
  - `src/report.js` (lines 4–10: `statusRank`; lines 12–26: `statusLabel`; lines 66–74: priority age thresholds `72` and `24` and priority labels; line 79: priority ranks `3`, `2`, `1`)
- **Description of Smell:** Domain thresholds, priority ranks, status ordering, and display labels were hard-coded inline as magic numbers and conditional branches across multiple modules.
- **Refactor Applied:** Centralized all domain constants and lookup maps (`OVERDUE_THRESHOLD_HOURS`, `HIGH_PRIORITY_AGE_HOURS`, `MEDIUM_PRIORITY_AGE_HOURS`, `PRIORITY`, `PRIORITY_RANK`, `STATUS_RANK`, `STATUS_LABELS`, and `getStatusLabel`) inside `src/policy.js`.
- **Benefit:** Separates business rules from application control flow and resolves `no-magic-numbers` warnings so policy updates require editing only one configuration module.

---

### RF-04: Clear Domain Naming & Priority Predicates
- **Smell Location:**
  - `src/report.js` (line 33: `d`, line 34: `n`, line 65: `x`, lines 66–74: compound `if / else if` priority checks, line 79: chained ternary rank lookup)
  - `src/week.js` (lines 6–7: `a`, `b`)
- **Description of Smell:** Single-letter identifiers (`d`, `n`, `x`, `a`, `b`) obscured intent, and inline compound conditions forced readers to mentally parse priority business rules inside the main loop.
- **Refactor Applied:** Renamed `d` to `enrichedRequests`, `n` to `totalCount`, and `x` to `priority` (and `a`/`b` to `startDate`/`endDate` in `src/date.js`). Extracted explicit domain predicates `isHighPriority` and `isMediumPriority` used by `classifyPriority`.
- **Benefit:** Improves self-documenting readability and reduces branching depth, making priority criteria immediately clear without inline comments.

---

## Verification Summary
- **Static Analysis:** `npm run lint` passes with 0 errors and 0 warnings (`evidence/final-lint.txt`).
- **Automated Tests:** All starter tests in `test/report.test.js` pass (`evidence/final-test.txt`).
- **Behavior Preservation:** Comparing `evidence/baseline-output.txt` and `evidence/final-output.txt` confirms the generated maintenance report output is byte-for-byte identical.
