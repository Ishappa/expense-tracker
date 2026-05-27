import { Expense, Category } from "./types";
import { formatCurrency, formatDate, todayISO } from "./utils";

// ─── Filter helpers ──────────────────────────────────────────────────────────

export interface ExportFilters {
  startDate: string;
  endDate: string;
  categories: Category[];
}

export function applyFilters(
  expenses: Expense[],
  filters: ExportFilters
): Expense[] {
  return expenses.filter((e) => {
    if (filters.startDate && e.date < filters.startDate) return false;
    if (filters.endDate && e.date > filters.endDate) return false;
    if (filters.categories.length > 0 && !filters.categories.includes(e.category))
      return false;
    return true;
  });
}

export function totalAmount(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

// ─── CSV ─────────────────────────────────────────────────────────────────────

function escapeCSVField(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildCSV(expenses: Expense[]): string {
  const headers = ["Date", "Category", "Amount", "Description"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    escapeCSVField(e.description),
  ]);
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

// ─── JSON ─────────────────────────────────────────────────────────────────────

export function buildJSON(expenses: Expense[]): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    totalRecords: expenses.length,
    totalAmount: totalAmount(expenses),
    expenses: expenses.map((e) => ({
      id: e.id,
      date: e.date,
      category: e.category,
      amount: e.amount,
      description: e.description,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

// ─── PDF (print-to-PDF via a styled HTML window) ─────────────────────────────

export function buildPDFHTML(expenses: Expense[], filename: string): string {
  const rows = expenses
    .map(
      (e) => `
      <tr>
        <td>${formatDate(e.date)}</td>
        <td><span class="badge badge-${e.category.toLowerCase()}">${e.category}</span></td>
        <td class="amount">${formatCurrency(e.amount)}</td>
        <td>${e.description}</td>
      </tr>`
    )
    .join("");

  const total = totalAmount(expenses);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${filename}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif;
           font-size: 13px; color: #0f172a; padding: 32px 40px; }
    header { display: flex; justify-content: space-between; align-items: flex-end;
             margin-bottom: 28px; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; }
    header h1 { font-size: 22px; font-weight: 700; color: #0f172a; }
    header .meta { text-align: right; color: #64748b; font-size: 12px; line-height: 1.7; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    thead tr { background: #f8fafc; }
    th { padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 600;
         text-transform: uppercase; letter-spacing: 0.05em; color: #64748b;
         border-bottom: 1px solid #e2e8f0; }
    td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    tr:last-child td { border-bottom: none; }
    .amount { font-variant-numeric: tabular-nums; text-align: right; font-weight: 500; }
    th:nth-child(3) { text-align: right; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px;
             font-size: 11px; font-weight: 500; }
    .badge-food        { background:#fff7ed; color:#c2410c; }
    .badge-transportation { background:#eff6ff; color:#1d4ed8; }
    .badge-entertainment  { background:#faf5ff; color:#7e22ce; }
    .badge-shopping    { background:#fdf2f8; color:#be185d; }
    .badge-bills       { background:#fef2f2; color:#b91c1c; }
    .badge-other       { background:#f8fafc; color:#475569; }
    tfoot td { padding: 12px; border-top: 2px solid #e2e8f0; }
    .total-label { font-weight: 600; color: #475569; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
    .total-amount { font-size: 16px; font-weight: 700; text-align: right; }
    footer { color: #94a3b8; font-size: 11px; text-align: center; margin-top: 32px; }
    @media print {
      body { padding: 0; }
      @page { margin: 20mm 25mm; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Expense Report</h1>
      <p style="color:#64748b;font-size:13px;margin-top:4px">${expenses.length} record${expenses.length !== 1 ? "s" : ""}</p>
    </div>
    <div class="meta">
      <div>Exported ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</div>
      <div style="font-size:14px;font-weight:600;color:#0f172a;margin-top:2px">Total: ${formatCurrency(total)}</div>
    </div>
  </header>

  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Amount</th>
        <th>Description</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr>
        <td colspan="2" class="total-label">Total (${expenses.length} records)</td>
        <td class="total-amount">${formatCurrency(total)}</td>
        <td></td>
      </tr>
    </tfoot>
  </table>

  <footer>Generated by Expense Tracker AI</footer>

  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;
}

// ─── Download helpers ─────────────────────────────────────────────────────────

function downloadBlob(content: string, mime: string, filename: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export type ExportFormat = "csv" | "json" | "pdf";

export async function runExport(
  expenses: Expense[],
  format: ExportFormat,
  filename: string
): Promise<void> {
  // Simulate a brief async step so the loading state is visible
  await new Promise((r) => setTimeout(r, 600));

  const base = filename.trim() || `expenses-${todayISO()}`;

  switch (format) {
    case "csv":
      downloadBlob(buildCSV(expenses), "text/csv;charset=utf-8;", `${base}.csv`);
      break;
    case "json":
      downloadBlob(buildJSON(expenses), "application/json", `${base}.json`);
      break;
    case "pdf": {
      const html = buildPDFHTML(expenses, base);
      const win = window.open("", "_blank");
      if (win) {
        win.document.write(html);
        win.document.close();
      }
      break;
    }
  }
}
