# Custom Slash Commands

Reference for the custom Claude Code commands in this repo. Type `/<name> [args]` in Claude Code to run one.

| Command | Args | What it does | Example |
|---|---|---|---|
| `/add-category` | `<CategoryName>` (PascalCase, e.g. `Healthcare`) | Adds a new expense category end-to-end: updates `lib/types.ts` (`CATEGORIES`, `CATEGORY_COLORS`, `CATEGORY_BG`), maps it to a budget bucket in `lib/budget.ts`, adds a PDF badge style in `lib/exportUtils.ts`, then runs `npm run build` to verify. | `/add-category Healthcare` |
| `/code-review` | `<file path(s)>`, space-separated, relative to repo root | Reviews one or more files against this project's own conventions (not generic best practices). Saves a `.review.md` per file under `ai-code-reviews/` with rating, issues by severity, and a checklist. | Single file: `/code-review lib/exportUtils.ts`<br>Multiple files: `/code-review components/ExportModal.tsx hooks/useExpenses.ts`<br>Whole folder (glob-expand it yourself first, or list files): `/code-review lib/exportUtils.ts lib/budget.ts lib/utils.ts` |
| `/document-feature` | `<feature name>` — any casing/spacing, gets converted to kebab-case for file names | Writes matching developer docs (`docs/dev/<feature>.md`) and end-user docs (`docs/user/<feature>.md`) for an existing feature, cross-linked to each other. | `/document-feature budget buckets` → saves `docs/dev/budget-buckets.md` + `docs/user/budget-buckets.md`<br>`/document-feature Export Modal` → `docs/dev/export-modal.md` + `docs/user/export-modal.md` |
| `/health-check` | none — ignore/omit args | Runs `npm run build` + `npm run lint`, then audits the codebase for known project pitfalls: missing `loading` guard in the persistence hooks, incomplete category maps, legacy `exportToCSV` usage, bare `new Date(iso)` calls, raw `indigo-*` classes, and localStorage key mismatches. Prints a pass/fail report. | `/health-check` |
| `/seed-data` | `[month count]` (optional integer, default 3, max 12) | Fully automated — no DevTools console needed. Starts the dev server if it isn't running, then opens `/dev-seed?months=N` in your default browser; that dev-only route (`app/dev-seed/page.tsx`) seeds realistic demo expenses + budget into `localStorage` and redirects to `/`. | Default 3 months: `/seed-data`<br>Custom: `/seed-data 6` (6 months of history) |
| `/parallel-work` | `<feature names>`, space or comma-separated | Sets up a `git worktree` + `feature/<name>` branch per feature so multiple features can be developed side by side, installs deps in each, and flags files likely to conflict. | Two features: `/parallel-work data-export budget-alerts`<br>Comma form: `/parallel-work data-export, budget-alerts`<br>No args — let it suggest features: `/parallel-work` |
| `/integrate-parallel-work` | `<feature names>` matching branches created by `/parallel-work`, space or comma-separated | Merges the `feature/<name>` branches (created by `/parallel-work`) into a temporary `integration/parallel-features` branch, resolves conflicts, runs build/lint/tests, then merges to main if everything passes. | `/integrate-parallel-work data-export budget-alerts` |

## Typical flow

1. **Adding a category** → `/add-category Healthcare`
2. **Checking project health before shipping** → `/health-check`
3. **Reviewing a diff/file before commit** → `/code-review lib/exportUtils.ts`
4. **Writing docs for something you built** → `/document-feature budget-buckets`
5. **Getting demo data with zero manual steps** → `/seed-data 6` (opens the browser and seeds it for you)
6. **Working on 2+ features at once** → `/parallel-work data-export budget-alerts` → develop in each worktree → `/integrate-parallel-work data-export budget-alerts`

## Notes

- All commands assume the invariants documented in the root `CLAUDE.md` (two-effect `localStorage` persistence, fixed category list, `brand-*` Tailwind tokens, etc.) — they read the code rather than guessing.
- `/parallel-work` and `/integrate-parallel-work` are git-level tools; they don't know about this project specifically and work the same way in any repo.
- None of these commands push to a remote automatically — they stop and print the push command for you to run.
