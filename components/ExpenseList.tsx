"use client";

import { CATEGORY_BG, Expense } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";

interface Props {
  expenses: Expense[];
  onEdit: (e: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseList({ expenses, onEdit, onDelete }: Props) {
  if (expenses.length === 0) {
    return (
      <div className="card text-center py-12">
        <p className="text-slate-500 font-medium">No expenses found</p>
        <p className="text-sm text-slate-400 mt-1">
          Try adjusting your filters or add a new expense.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-0 overflow-hidden">
      {/* Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3">
                Date
              </th>
              <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3">
                Description
              </th>
              <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3">
                Category
              </th>
              <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3">
                Amount
              </th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                  {formatDate(e.date)}
                </td>
                <td className="px-6 py-4 text-sm text-slate-900 font-medium">
                  {e.description}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      CATEGORY_BG[e.category]
                    }`}
                  >
                    {e.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-slate-900 text-right whitespace-nowrap">
                  {formatCurrency(e.amount)}
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(e)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition"
                      aria-label="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Delete this expense?")) onDelete(e.id);
                      }}
                      className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <div className="md:hidden divide-y divide-slate-100">
        {expenses.map((e) => (
          <div key={e.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900 truncate">
                  {e.description}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      CATEGORY_BG[e.category]
                    }`}
                  >
                    {e.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDate(e.date)}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-900">
                  {formatCurrency(e.amount)}
                </p>
                <div className="flex items-center justify-end gap-1 mt-1">
                  <button
                    onClick={() => onEdit(e)}
                    className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
                    aria-label="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Delete this expense?")) onDelete(e.id);
                    }}
                    className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
