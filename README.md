# ExpenseFlow — Personal Expense Tracker

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **Dashboard** with summary cards (total spending, monthly spending, top category, transaction count)
- **Visual analytics** — donut chart of spending by category and bar chart of last 6 months
- **Add / Edit / Delete expenses** with date, amount, category, and description
- **Form validation** with inline error messages
- **Filter & search** — by date range, category, and free-text search on descriptions
- **CSV export** of all expenses (or just the filtered subset)
- **Categories**: Food, Transportation, Entertainment, Shopping, Bills, Other
- **localStorage persistence** — data survives reloads
- **Fully responsive** — table view on desktop, card list on mobile
- **Currency formatting** in USD
- Native HTML date inputs for the date picker

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Recharts (charts)
- lucide-react (icons)

## Run It

```bash
cd expense-tracker-ai
npm install
npm run dev
```

Open http://localhost:3000.

### Build for production

```bash
npm run build
npm start
```

## Testing the features

1. **Add an expense** — click "Add Expense" on the dashboard. Try submitting with an empty/zero amount to see validation.
2. **Dashboard analytics** — add a few expenses across different categories and months; the pie chart, bar chart, and summary cards update live.
3. **Edit** — click the pencil icon on any row.
4. **Delete** — click the trash icon (confirmation prompt).
5. **Filter** — visit **Expenses**, try the search box, the category dropdown, and the From/To date range.
6. **Export CSV** — click "Export CSV" from either page; a CSV file downloads.
7. **Persistence** — refresh the browser; your data is still there (stored in localStorage under `expense-tracker:expenses`).
8. **Responsive** — resize the window or use device emulation; the table collapses into a mobile-friendly card list.

## Project Structure

```
app/
  layout.tsx          Root layout with navbar
  page.tsx            Dashboard
  expenses/page.tsx   Full expenses list with filters
  globals.css         Tailwind + component classes
components/
  Navbar.tsx
  SummaryCards.tsx
  Charts.tsx          Pie + bar charts
  ExpenseForm.tsx     Modal add/edit form with validation
  ExpenseList.tsx     Desktop table + mobile card list
  Filters.tsx
hooks/
  useExpenses.ts      localStorage-backed expense store
lib/
  types.ts            Category enum + types
  utils.ts            Currency formatting, CSV export, helpers
```

To clear all data: open DevTools → Application → Local Storage → remove `expense-tracker:expenses`.
