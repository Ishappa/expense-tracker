# Integrate Parallel Work

Safely integrate parallel feature branches into a single integration branch, then merge to main.

Features to integrate: **$ARGUMENTS**

---

## Step 1 — Pre-flight checks

Before touching any branch:

1. Confirm you are in the root of a git repository (`git rev-parse --git-dir`)
2. Check for uncommitted changes (`git status --short`) — if any exist, stop and tell the user to commit or stash them first
3. Detect the project's main branch name — try `git symbolic-ref refs/remotes/origin/HEAD` first; if that fails (no remote configured), fall back to `git branch --list main master` and use whichever exists
4. Fetch latest only if a remote is configured (`git remote -v` to check) — skip silently for local-only repos (`git fetch --all --prune`)
5. Parse `$ARGUMENTS` as a space or comma-separated list of feature names. For each name, derive the branch as `feature/[name]`
6. Verify each `feature/[name]` branch exists (locally or remotely) — if any is missing, list the missing ones and stop; do not proceed with a partial integration
7. Detect the project's test and lint commands from `package.json` scripts, `Makefile`, `pyproject.toml`, `Rakefile`, etc. — you will need these in Step 4

---

## Step 2 — Create the integration branch

```bash
git checkout [main-branch]
git pull origin [main-branch]
git checkout -b integration/parallel-features
```

If `integration/parallel-features` already exists locally or remotely, stop and ask the user whether to delete and recreate it or resume from it.

---

## Step 3 — Merge each feature branch

For each feature name in `$ARGUMENTS`, in the order provided:

```bash
git merge --no-ff feature/[name] -m "integrate: merge feature/[name] into integration/parallel-features"
```

**If a merge conflict occurs:**

1. Run `git diff --name-only --diff-filter=U` to list conflicted files
2. For each conflicted file, read it and resolve the conflict by understanding the intent of both sides — do not blindly pick one side
3. After resolving, stage the file and continue: `git add [file] && git merge --continue`
4. Document every conflict resolved in a summary at the end
5. If a conflict cannot be safely auto-resolved (e.g. both branches deleted or restructured the same file), stop and explain exactly what the conflict is and which lines need human judgment

After all merges complete, show the combined diff from main: `git diff [main-branch]...integration/parallel-features --stat`

---

## Step 4 — Verify the integration

Run checks appropriate to the detected project type:

**Type checking** (if applicable):
- TypeScript: `npx tsc --noEmit`
- Python typed: `mypy .`
- Go: `go build ./...`

**Linting** (use detected command, e.g. `npm run lint`, `ruff check .`, `golangci-lint run`):
- If lint fails, fix auto-fixable issues (`npm run lint -- --fix`, `ruff check --fix`, etc.) then re-run
- If lint still fails after auto-fix, list the remaining errors and stop

**Tests** (use detected command, e.g. `npm test`, `pytest`, `go test ./...`, `bundle exec rspec`):
- If no test command is found in any config file and no test files exist in the repo, skip this step and note "No test suite detected — skipped" in the final report
- If a test command exists, run the full test suite
- If tests fail, read the failure output, identify which feature's code caused it, attempt to fix, re-run
- If a failure cannot be safely fixed automatically, stop and describe the failing test and the likely cause

**Build** (if a build step exists, e.g. `npm run build`):
- Run it and confirm it exits 0

If any step fails and cannot be resolved automatically, stop and provide a clear summary:
- What failed
- Which feature branch introduced the failure
- What the error message says
- Suggested next steps for the user

---

## Step 5 — Merge to main

Only proceed if Step 4 passed completely.

```bash
git checkout [main-branch]
git merge --no-ff integration/parallel-features -m "feat: integrate parallel features — $ARGUMENTS"
```

Do **not** push to remote unless the user explicitly asks. After the local merge succeeds, tell the user:

```
Integration complete. Run the following to push:
  git push origin [main-branch]
```

---

## Step 6 — Clean up

After confirming the merge to main succeeded:

1. Delete the integration branch: `git branch -d integration/parallel-features`
2. For each feature branch merged, delete it locally: `git branch -d feature/[name]`
3. List any worktrees still pointing to the deleted branches (`git worktree list`) and advise the user to remove them: `git worktree remove [path]`
4. If branches exist on remote, show the commands but do not run them automatically:
   ```
   git push origin --delete feature/[name]
   git push origin --delete integration/parallel-features
   ```

---

## Step 7 — Print final report

```
Integration Report
==================
Date: [today]
Base branch: [main-branch]
Integration branch: integration/parallel-features

Features integrated:
  ✓ feature/[name1] — merged cleanly
  ✓ feature/[name2] — merged cleanly (N conflicts resolved)

Checks:
  ✓ Type check passed
  ✓ Lint passed
  ✓ Tests passed (N tests)  [or: Tests skipped — no test suite detected]
  ✓ Build passed

Conflicts resolved: [list files if any, or "none"]
Branches deleted: feature/[name1], feature/[name2], integration/parallel-features

Status: Merged to [main-branch] ✓
Next step: git push origin [main-branch]
```

If integration failed at any step, print a failure report instead:

```
Integration Failed
==================
Failed at: Step [N] — [step name]
Reason: [clear description]
Branches left intact: [list]
Action required: [what the user needs to do manually]
```
