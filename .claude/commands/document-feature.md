# Document Feature

Generate comprehensive developer and user documentation for the feature: **$ARGUMENTS**

## Step 1 — Understand the project and feature

Orient yourself before writing anything:

1. Detect project type from config files (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, etc.)
2. Determine if the feature is **frontend**, **backend**, or **full-stack**:
   - Frontend signals: components, UI files, CSS, routes, pages
   - Backend signals: API routes, controllers, services, models, database migrations
   - Full-stack: both present
3. Search the codebase for files related to `$ARGUMENTS` — look for the feature name (or close variants) in file names, function names, and comments
4. Read those files to understand: what the feature does, its inputs/outputs, how it integrates with the rest of the app
5. Check for an existing `docs/` directory or README pattern to match the project's documentation style
6. Look for any existing docs to cross-reference

---

## Step 2 — Generate developer documentation

Save to: `docs/dev/$ARGUMENTS.md` (convert feature name to kebab-case)

Use this structure:

```
# [Feature Name] — Technical Reference
Last updated: [today's date]

## Overview
What this feature does and why it exists (2–3 sentences).

## Feature Type
Frontend | Backend | Full-Stack

## Architecture
How it fits into the overall system. Include a simple text diagram if helpful.

## Implementation Details

### Files & Responsibilities
| File | Role |
|------|------|
| path/to/file | what it does |

### Key Functions / Classes / Endpoints
For each significant export or endpoint:

**`functionName(params)`** — [file:line]
- Purpose:
- Parameters:
- Returns:
- Side effects / errors:

### Data Flow
Step-by-step description of how data moves through the feature.

### State & Storage
What state is managed, where it lives, and how it persists (if applicable).

### API Endpoints (if backend/full-stack)
| Method | Path | Auth | Request Body | Response |
|--------|------|------|-------------|----------|

### Configuration & Environment Variables
List any env vars, feature flags, or config values the feature depends on.

### Dependencies
External libraries or internal modules this feature relies on.

### Error Handling
How errors are caught, logged, and surfaced.

### Performance Considerations
Any caching, pagination, debouncing, or optimization decisions worth noting.

### Testing
How to test this feature locally. Existing test files if any.

### Known Limitations
Edge cases, known issues, or future improvement areas.
```

---

## Step 3 — Generate user documentation

Save to: `docs/user/$ARGUMENTS.md` (convert feature name to kebab-case)

Use this structure — write in plain language, assume no technical knowledge:

```
# How to Use [Feature Name]

## What Is This?
One sentence explaining what this feature does for the user.

## When Would I Use This?
2–3 bullet points describing real use cases.

## Getting Started

### Prerequisites
- What the user needs before using this feature (account, permissions, etc.)

### Step-by-Step Guide

**Step 1: [Action]**
[Clear instruction]
[SCREENSHOT PLACEHOLDER: screenshot-$ARGUMENTS-step1.png — Show: describe what should be visible]

**Step 2: [Action]**
[Clear instruction]
[SCREENSHOT PLACEHOLDER: screenshot-$ARGUMENTS-step2.png — Show: describe what should be visible]

(continue for each step)

## Common Tasks

### [Task Name]
Short instructions for a specific sub-task within the feature.

## Tips & Best Practices
- Practical advice for getting the most out of this feature

## Troubleshooting

| Problem | Likely Cause | Fix |
|---------|-------------|-----|
| [symptom] | [reason] | [solution] |

## Frequently Asked Questions

**Q: [common question]**
A: [clear answer]

## Related Features
- [Link to related user doc 1]
- [Link to related user doc 2]
```

---

## Step 4 — Cross-reference and finalize

1. Compute the correct relative path between the two files based on where they were actually saved (do not assume `../../` — calculate from the real saved paths).
   - Dev doc → User doc: relative path from `docs/dev/[feature].md` to `docs/user/[feature].md`
   - User doc → Dev doc: relative path from `docs/user/[feature].md` to `docs/dev/[feature].md`
   - If the project uses a flat `docs/` structure, both files are siblings — use `../user/[feature].md` and `../dev/[feature].md` accordingly
   - If the project places docs elsewhere, adapt the paths to match

3. If a `docs/README.md` or `docs/index.md` exists, append an entry for both new files.

4. Create `docs/dev/` and `docs/user/` directories if they don't exist.

---

## Step 5 — Print a summary

After saving both files, print to the conversation:

```
Documentation generated for: $ARGUMENTS
Feature type detected: [Frontend | Backend | Full-Stack]

Files created:
- docs/dev/$ARGUMENTS.md       (developer reference)
- docs/user/$ARGUMENTS.md      (user guide)

Screenshot placeholders: [N] placeholders added to user doc
Cross-references: linked in both files
```

If the codebase has no files matching `$ARGUMENTS`, say so clearly and ask the user to confirm the feature name or point to the relevant files manually.
