# Parallel Work Setup

Set up Git worktrees for parallel feature development.

Features requested: **$ARGUMENTS**

---

## Step 1 — Parse and plan features

1. Parse `$ARGUMENTS` as a space or comma-separated list of feature names.
   - If `$ARGUMENTS` is empty or vague (e.g. just "new features"), analyze the project's codebase and README to suggest 2–4 logical features that could be developed in parallel. Present them to the user and ask for confirmation before proceeding.
   - Convert each feature name to kebab-case for use in branch and folder names (e.g. "Data Export" → `data-export`)

2. For each feature, determine its scope by reading relevant existing code:
   - What files would this feature touch?
   - Is it frontend, backend, or full-stack?
   - Are there any shared files that multiple features would modify? (flag these as potential conflict zones)

3. Confirm you are inside a git repository (`git rev-parse --git-dir`). If not, stop and tell the user.

4. Check for uncommitted changes (`git status --short`). If any exist, warn the user and ask them to commit or stash before continuing.

5. Detect the main branch name: check `git symbolic-ref refs/remotes/origin/HEAD` first; if that fails (no remote configured), fall back to checking whether `main` or `master` exists locally (`git branch --list main master`). Only run `git fetch origin && git pull origin [main-branch]` if a remote is configured — skip fetch silently for offline/local-only repos.

---

## Step 2 — Create a worktree for each feature

For each feature in the parsed list, run from the repository root:

```bash
# Ensure no branch with this name already exists
git worktree add ../[repo-name]-[feature-name] -b feature/[feature-name]
```

Where `[repo-name]` is the name of the current repository's root directory.

- If the branch `feature/[feature-name]` already exists, use `--track` or ask the user whether to reuse or replace it
- If the worktree path `../[repo-name]-[feature-name]` already exists on disk, stop and ask the user before overwriting

---

## Step 3 — Set up the development environment in each worktree

Detect the project type and run the appropriate install step in each worktree path:

| Project type | Detection | Install command |
|---|---|---|
| Node.js / npm | `package.json` + `package-lock.json` | `npm ci` |
| Node.js / yarn | `yarn.lock` | `yarn install --frozen-lockfile` |
| Node.js / pnpm | `pnpm-lock.yaml` | `pnpm install --frozen-lockfile` |
| Python / pip | `requirements.txt` | `pip install -r requirements.txt` |
| Python / poetry | `pyproject.toml` + `poetry.lock` | `poetry install` |
| Go | `go.mod` | `go mod download` |
| Ruby | `Gemfile.lock` | `bundle install` |
| Rust | `Cargo.toml` | `cargo fetch` |
| Other | — | Skip; note that manual setup may be needed |

Before running install, check for version manager files and activate the right runtime version:
- `.nvmrc` or `.node-version` → run `nvm use` (if nvm available) before `npm ci`
- `.python-version` → run `pyenv local` (if pyenv available) before pip/poetry
- `.ruby-version` → run `rbenv local` (if rbenv available) before `bundle install`

Run the install in each worktree directory. If install fails, report the error and continue setting up the remaining worktrees — do not abort everything.

---

## Step 4 — Detect available dev commands

From the project config (`package.json` scripts, `Makefile`, etc.), identify:
- The dev server command (e.g. `npm run dev`, `python manage.py runserver`, `go run .`)
- The default port (if detectable)

For each worktree, calculate an offset port so all dev servers can run simultaneously:
- Worktree 1: base port (e.g. 3000)
- Worktree 2: base port + 1 (e.g. 3001)
- Worktree 3: base port + 2 (e.g. 3002)

Port flag syntax varies — use the correct form for the detected project type:
| Framework | Port syntax |
|---|---|
| Next.js | `npm run dev -- -p [port]` |
| Create React App / Vite | `PORT=[port] npm run dev` (env var) |
| Express / Node | `PORT=[port] node server.js` or `npm start` with env var |
| Django | `python manage.py runserver [port]` |
| Flask / FastAPI | `--port [port]` flag |
| Go | configure via env var or flag depending on app |
| Rails | `rails server -p [port]` |

If the project uses a `.env` file for port configuration, note the env var to change instead of passing a CLI flag.

---

## Step 5 — Confirm setup

Run `git worktree list` from the repository root and display the output.

---

## Step 6 — Print setup summary

```
Parallel Worktree Setup Complete
=================================
Repository: [repo-name]
Base branch: [main-branch]

Worktrees created:
  ../[repo-name]-[feature1]/   →  branch: feature/[feature1]
  ../[repo-name]-[feature2]/   →  branch: feature/[feature2]
  (repeat for each)

Potential conflict zones (files touched by multiple features):
  [list files, or "None detected"]

How to start development:

  # Feature 1 — [feature1]
  cd ../[repo-name]-[feature1]
  [dev command] --port [port1]

  # Feature 2 — [feature2]
  cd ../[repo-name]-[feature2]
  [dev command] --port [port2]

Isolation notes:
- Each worktree is a full checkout on its own branch
- Changes in one directory do not affect others
- All worktrees share the same .git history — no duplication
- The same branch cannot be checked out in two worktrees at once

When ready to integrate:
  /integrate-parallel-work [feature1] [feature2]

To clean up a worktree after merging:
  git worktree remove ../[repo-name]-[feature-name]
  git branch -d feature/[feature-name]
```

---

## Notes on conflict zones

If Step 1 identified files that multiple features would modify (e.g. a shared config, a types file, a root layout), call them out clearly:

```
⚠ Conflict risk: the following files are likely to be modified by more than one feature.
Coordinate changes or designate one feature branch as the owner:
  - [file path] — touched by: [feature1], [feature2]
```
