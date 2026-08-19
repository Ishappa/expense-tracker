# Health Check

Run a full health check of the expense tracker project and produce a status report. No arguments needed — ignore `$ARGUMENTS`.

## Step 1 — Build and lint

Run both checks and capture the output:

```bash
npm run build
npm run lint
```

Record whether each passed or failed, and any error messages.

## Step 2 — Inspect localStorage data integrity

Read the hook files to confirm the two-effect persistence invariant is intact:

- `hooks/useExpenses.ts` — the second `useEffect` must guard on `!loading` before writing to `localStorage`
- `hooks/useBudget.ts` — same guard must be present

Flag if either hook is missing the guard (this would cause saved data to be wiped on every page load).

## Step 3 — Check type completeness

Read `lib/types.ts` to get the current `CATEGORIES` list. Then verify:

1. Every category in `CATEGORIES` has an entry in `CATEGORY_COLORS` — flag any missing.
2. Every category in `CATEGORIES` has an entry in `CATEGORY_BG` — flag any missing.
3. Read `lib/budget.ts` — every category has an entry in `CATEGORY_TO_BUCKET` — flag any missing.
4. Read `lib/exportUtils.ts` — every category has a `.badge-<lowercase>` CSS rule in `buildPDFHTML` — flag any missing.

## Step 4 — Check for legacy code usage

```bash
grep -r "exportToCSV" --include="*.ts" --include="*.tsx" .
```

Flag any file outside `lib/utils.ts` that imports `exportToCSV` — the canonical path is `runExport` in `lib/exportUtils.ts`.

## Step 5 — Check for bare date parsing

Search for `new Date(` usages that do NOT append `T00:00:00`, which causes UTC-offset bugs in Indian timezones:

```bash
grep -rn "new Date(" --include="*.ts" --include="*.tsx" .
```

For each hit, check whether it parses a `yyyy-mm-dd` string directly. If so, flag it — it should use `new Date(iso + 'T00:00:00')` instead.

## Step 6 — Check for raw indigo color usage

Search for hardcoded `indigo` Tailwind classes that should use the `brand-*` token instead:

```bash
grep -rn "indigo-" --include="*.tsx" --include="*.ts" --include="*.css" .
```

Flag any hits outside `tailwind.config.ts`.

## Step 7 — Check localStorage key consistency

Confirm both storage keys match exactly:

- `hooks/useExpenses.ts` must use `expense-tracker:expenses`
- `hooks/useBudget.ts` must use `expense-tracker:budget`

Flag any mismatch (a changed key silently loses all saved user data).

## Step 8 — Print the report

```
# Expense Tracker Health Check
Date: [today]

## Build & Lint
- Build:  [PASS | FAIL — error summary]
- Lint:   [PASS | FAIL — error summary]

## Persistence Invariant
- useExpenses loading guard: [OK | MISSING]
- useBudget loading guard:   [OK | MISSING]

## Type Completeness
- CATEGORY_COLORS complete: [OK | Missing: ...]
- CATEGORY_BG complete:     [OK | Missing: ...]
- CATEGORY_TO_BUCKET complete: [OK | Missing: ...]
- PDF badge styles complete:   [OK | Missing: ...]

## Legacy Code
- exportToCSV usage: [None found | Found in: ...]

## Date Parsing
- Bare new Date(iso) calls: [None found | Found at: ...]

## Brand Token Usage
- Raw indigo-* classes: [None found | Found in: ...]

## localStorage Keys
- useExpenses key: [OK | Mismatch: found "..."]
- useBudget key:   [OK | Mismatch: found "..."]

## Overall Status
[HEALTHY | WARNINGS — N issues found | CRITICAL — fix before shipping]
```

If any item is not OK, list the exact file and line number so it can be fixed immediately.
