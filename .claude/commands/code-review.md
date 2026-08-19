# Code Review

Perform a comprehensive code review of: $ARGUMENTS

`$ARGUMENTS` may be a single file path or multiple space-separated paths. Review each file independently and save a separate `.review.md` for each. Print a combined summary at the end.

## Step 1 — Understand the project's patterns first

Before reviewing anything, orient yourself to THIS project's conventions:

1. Identify the project type (Next.js, Express, Python, etc.) from config files (`package.json`, `pyproject.toml`, `go.mod`, etc.)
2. Find 2–3 existing files of the same type as the target (component, hook, utility, route, etc.) and read them to understand:
   - Naming conventions (camelCase, PascalCase, kebab-case)
   - File/folder structure patterns
   - Import ordering and grouping
   - Error handling style
   - Comment style and density
   - TypeScript/type annotation patterns (if applicable)
3. Check for a CLAUDE.md, README, or `.eslintrc` / `prettier.config` that documents standards

Use what you find as the benchmark — not generic best practices.

## Step 2 — Review $ARGUMENTS against those standards

Analyze each file for:

- **Structure & organization** — does it follow the patterns you found in Step 1?
- **Naming** — consistent with the rest of the codebase?
- **Error handling** — matches project's existing approach?
- **Performance** — any obvious inefficiencies (unnecessary re-renders, N+1 queries, missing memoization)?
- **Security** — injection risks, exposed secrets, unsafe deserialization, missing input validation at system boundaries?
- **Maintainability** — magic numbers, overly complex logic, missing types?
- **Test coverage** — are there tests? If the project has tests, are new code paths covered?

## Step 3 — Save the review

For each file reviewed, save a review document at:
```
ai-code-reviews/[filename].review.md
```

Create the `ai-code-reviews/` directory if it doesn't exist.

Each review file must include:

```
# Code Review: [filename]
Date: [today's date]

## Overall Rating
Excellent | Good | Needs Improvement | Poor

## Refactoring Effort
Low | Medium | High

## Summary
2–3 sentence overview of the file's purpose and general quality.

## Issues Found

### [Issue Title] — [Severity: Critical / Major / Minor / Nit]
File: [path]
Line(s): [line numbers if applicable]

**Problem:** what is wrong and why it matters
**Suggestion:** concrete fix with example code where helpful

(repeat for each issue)

## Positives
What the code does well (be specific, not generic).

## Checklist
- [ ] Follows project naming conventions
- [ ] Proper error handling
- [ ] No hardcoded secrets or magic numbers
- [ ] Appropriate documentation
- [ ] Consistent with codebase exemplars
- [ ] No obvious security vulnerabilities
- [ ] Performance considered
- [ ] Test coverage adequate (or N/A — no tests in project)
```

## Step 4 — Print a summary

After saving, print a brief summary to the conversation:
- Files reviewed
- Overall rating for each
- Top 3 issues across all files
- Location of saved review(s)
