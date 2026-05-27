"use client";

import { useState } from "react";
import { useExpenses } from "@/hooks/useExpenses";
import SummaryCards from "@/components/SummaryCards";
import { CategoryPieChart, MonthlyBarChart } from "@/components/Charts";
import BudgetSummary from "@/components/BudgetSummary";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import ExportModal from "@/components/ExportModal";
import { Expense } from "@/lib/types";
import { Plus, Download } from "lucide-react";

export default function DashboardPage() {
  const { expenses, loading, addExpense, updateExpense, deleteExpense } =
    useExpenses();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  const recent = expenses.slice(0, 5);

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
            Dashboard
          </h1>
          <p className="text-slate-500 mt-1">
            Overview of your spending and recent activity
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setExportOpen(true)}
            className="btn-secondary"
            disabled={expenses.length === 0}
          >
            <Download className="w-4 h-4" /> Export Data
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

      <SummaryCards expenses={expenses} />

      <BudgetSummary expenses={expenses} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryPieChart expenses={expenses} />
        <MonthlyBarChart expenses={expenses} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Recent Expenses
          </h2>
          <a
            href="/expenses"
            className="text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            View all →
          </a>
        </div>
        <ExpenseList
          expenses={recent}
          onEdit={(e) => {
            setEditing(e);
            setFormOpen(true);
          }}
          onDelete={deleteExpense}
        />
      </div>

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

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        expenses={expenses}
      />
    </div>
  );
}
