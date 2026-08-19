# Seed Demo Data

Inject realistic demo expenses and budget settings into the browser's localStorage so the app has meaningful data to display — fully automated, no manual DevTools steps. `$ARGUMENTS` is optional — pass a month count like `3` to control how many months of history to generate (default: 3, max: 12).

This app has no backend, so nothing outside the browser can normally write to its `localStorage`. The automation relies on a dev-only route, `app/dev-seed/page.tsx`, which seeds `localStorage` on load and redirects to `/`. This command drives that route end to end — it does not print anything for the developer to copy or paste.

## Step 0 — Confirm the dev-seed route exists

Check for `app/dev-seed/page.tsx`. If it's missing, recreate it: a client component that

- reads `?months=N` (clamp 1–12, default 3) or `?clear=1` from the query string
- on `?clear=1`: removes both `expense-tracker:expenses` and `expense-tracker:budget` from `localStorage`
- otherwise: generates realistic Indian-household expenses across the requested number of months (working backwards from today) and a budget object (`salary: 85000`, `allocations: { Needs: 50, Wants: 30, Savings: 10, Investments: 10 }`), writes both to `localStorage` under the exact keys used by `hooks/useExpenses.ts` (`expense-tracker:expenses`) and `hooks/useBudget.ts` (`expense-tracker:budget`)
- shows a short status message, then redirects to `/` after ~1 second

Match the `Expense` shape from `lib/types.ts` and `BudgetSettings` from `lib/budget.ts` exactly. Use all six categories with realistic frequency (Food most common, Bills 1–2×/month, Entertainment a few times) and INR amounts (Food ₹80–₹600, Transportation ₹50–₹500, Entertainment ₹300–₹2000, Shopping ₹500–₹5000, Bills ₹500–₹4000, Other ₹100–₹1000).

## Step 1 — Ensure the dev server is running

Check if `localhost:3000` is already serving the app:

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
```

- If it responds, skip starting a new server.
- If not, start one in the background: `yarn dev` (run in background, don't block — this project uses yarn, per `yarn.lock`). Poll `curl` against `http://localhost:3000` every couple seconds until it responds (or ~20s timeout — if it never comes up, stop and report the failure).

## Step 2 — Parse the month count

Parse `$ARGUMENTS` as an integer. Default to `3` if empty. Clamp to the range 1–12. If the raw input isn't a valid integer, tell the user and fall back to the default.

## Step 3 — Open the seed route automatically

Open the URL in the developer's default browser — do not ask them to open it manually:

```bash
open "http://localhost:3000/dev-seed?months=$MONTHS"      # macOS
xdg-open "http://localhost:3000/dev-seed?months=$MONTHS"  # Linux
start "http://localhost:3000/dev-seed?months=$MONTHS"     # Windows (Git Bash)
```

Detect the platform and use the matching command. The page seeds `localStorage` on load and redirects to `/` on its own — no further action needed.

## Step 4 — Report

```
Seed data requested: [MONTHS] month(s) of demo expenses
Dev server: [already running | started for this command]
Opened: http://localhost:3000/dev-seed?months=[MONTHS]

The page seeds localStorage and redirects to / automatically.
```

## Clearing seed data

When asked to clear seed data instead of seeding it, skip Steps 0–2's generation logic and just open `http://localhost:3000/dev-seed?clear=1` the same way (Steps 1 and 3), then report that data was cleared.

## Notes

- `/dev-seed` is a dev-only utility route intentionally left in the repo for reseeding; it is not linked from the Navbar and has no production purpose. It's safe to leave in place or delete once no longer needed.
- Everything happens through this one route — no DevTools console, no manual copy-paste, no separate script files.
