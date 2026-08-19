# Add Expense Category

Add a new expense category named **$ARGUMENTS** to the expense tracker. This command touches every file that must change in lockstep — do not skip any step.

## Step 1 — Validate the input

- `$ARGUMENTS` must be a single PascalCase word (e.g. `Healthcare`, `Education`).
- Read `lib/types.ts` and confirm the category does not already exist in `CATEGORIES`.
- If it already exists, stop and tell the user.

## Step 2 — Choose colors

Pick a hex color for charts and a Tailwind bg+text chip pair that does not clash with existing colors (orange, blue, purple, pink, red, slate). State your choice before making changes.

## Step 3 — Update `lib/types.ts`

1. Append `"$ARGUMENTS"` to the `CATEGORIES` const tuple.
2. Add an entry to `CATEGORY_COLORS` with the chosen hex.
3. Add an entry to `CATEGORY_BG` with the chosen Tailwind classes.

## Step 4 — Update `lib/budget.ts`

Add `$ARGUMENTS` to `CATEGORY_TO_BUCKET`. Decide which bucket it belongs to:

- **Needs** — essential recurring spend (utilities, groceries, transport, medical)
- **Wants** — discretionary spend (dining out, entertainment, hobbies)
- **null** — ambiguous / cannot be classified (use sparingly)

State the bucket assignment and reason to the user.

## Step 5 — Update `lib/exportUtils.ts`

Inside `buildPDFHTML`, locate the `<style>` block that contains `.badge-food`, `.badge-transportation`, etc. Add a new rule:

```css
.badge-$ARGUMENTS_LOWERCASE { background: #CHOSEN_LIGHT_BG; color: #CHOSEN_DARK_TEXT; }
```

Replace `$ARGUMENTS_LOWERCASE` with the lowercase version of the category name (e.g. `healthcare`). Use inline hex values that visually match the Tailwind chip chosen in Step 2.

## Step 6 — Verify

Run:
```bash
npm run build
```

TypeScript will error if any `Record<Category, ...>` map is missing the new entry. Fix any errors before proceeding.

## Step 7 — Report

Print a summary:

```
Category added: $ARGUMENTS

Changes made:
- lib/types.ts       — added to CATEGORIES, CATEGORY_COLORS, CATEGORY_BG
- lib/budget.ts      — mapped to [Bucket] bucket
- lib/exportUtils.ts — added PDF badge style

Chart color:   [hex]
Badge chip:    [tailwind classes]
Budget bucket: [Needs | Wants | null]

Build: passed
```
