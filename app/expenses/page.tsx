"use client";

import { useMemo, useState } from "react";
import { useExpenses } from "@/hooks/useExpenses";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import Filters, { FilterState } from "@/components/Filters";
import { Expense } from "@/lib/types";
import { Plus, Download } from "lucide-react";
import { exportToCSV, formatCurrency } from "@/lib/utils";

export default function ExpensesPage() {
  const { expenses, loading, addExpense, updateExpense, deleteExpense } =
    useExpenses();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: "All",
    from: "",
    to: "",
  });

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return expenses
      .filter((e) => {
        if (filters.category !== "All" && e.category !== filters.category)
          return false;
        if (filters.from && e.date < filters.from) return false;
        if (filters.to && e.date > filters.to) return false;
        if (q && !e.description.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt - a.createdAt));
  }, [expenses, filters]);

  const filteredTotal = filtered.reduce((s, e) => s + e.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Expenses
          </h1>
          <p className="text-slate-500 mt-1">
            Browse, filter, edit, and export all your expenses
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportToCSV(filtered)}
            className="btn-secondary"
            disabled={filtered.length === 0}
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      <Filters value={filters} onChange={setFilters} />

      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-slate-600">
          Showing{" "}
          <span className="font-semibold text-slate-900">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "expense" : "expenses"}
        </p>
        <p className="text-sm text-slate-600">
          Total:{" "}
          <span className="font-semibold text-slate-900">
            {formatCurrency(filteredTotal)}
          </span>
        </p>
      </div>

      <ExpenseList
        expenses={filtered}
        onEdit={(e) => {
          setEditing(e);
          setFormOpen(true);
        }}
        onDelete={deleteExpense}
      />

      <ExpenseForm
        open={formOpen}
        initial={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={(data) => {
          if (editing) updateExpense(editing.id, data);
          else addExpense(data);
        }}
      />
    </div>
  );
}
