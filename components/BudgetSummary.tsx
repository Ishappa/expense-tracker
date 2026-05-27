"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useBudget } from "@/hooks/useBudget";
import {
  BUCKETS,
  BUCKET_COLORS,
  currentMonthKey,
  spentByBucket,
} from "@/lib/budget";
import { Expense } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { ArrowRight, PieChart } from "lucide-react";

export default function BudgetSummary({ expenses }: { expenses: Expense[] }) {
  const { budget, loading } = useBudget();
  const monthKey = currentMonthKey();
  const { totals } = useMemo(
    () => spentByBucket(expenses, monthKey),
    [expenses, monthKey]
  );

  if (loading) return null;

  if (budget.salary === 0) {
    return (
      <div className="card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-gradient-to-br from-brand-50 to-white border-brand-100">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-brand-100 text-brand-700">
            <PieChart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">
              Plan your monthly salary
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              Split your income across Needs, Wants, Savings & Investments.
            </p>
          </div>
        </div>
        <Link href="/budget" className="btn-primary">
          Set up split <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const spentTotal = BUCKETS.reduce((s, b) => s + totals[b], 0);
  const remaining = Math.max(0, budget.salary - spentTotal);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Salary Split — {new Date().toLocaleString("default", { month: "long" })}
          </h3>
          <p className="text-sm text-slate-500">
            {formatCurrency(spentTotal)} spent of {formatCurrency(budget.salary)} ·{" "}
            <span className="text-emerald-600 font-medium">
              {formatCurrency(remaining)} left
            </span>
          </p>
        </div>
        <Link
          href="/budget"
          className="text-sm font-medium text-brand-600 hover:text-brand-700 whitespace-nowrap"
        >
          Manage →
        </Link>
      </div>

      <div className="space-y-3">
        {BUCKETS.map((b) => {
          const allocated = (budget.salary * budget.allocations[b]) / 100;
          const used = totals[b];
          const pct = allocated > 0 ? Math.min(100, (used / allocated) * 100) : 0;
          const over = used > allocated && allocated > 0;
          return (
            <div key={b}>
              <div className="flex items-center justify-between text-sm mb-1">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: BUCKET_COLORS[b] }}
                  />
                  <span className="font-medium text-slate-700">{b}</span>
                  <span className="text-xs text-slate-400">
                    {budget.allocations[b]}%
                  </span>
                </div>
                <span
                  className={`text-xs font-medium ${
                    over ? "text-red-600" : "text-slate-600"
                  }`}
                >
                  {formatCurrency(used)} / {formatCurrency(allocated)}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${pct}%`,
                    background: over ? "#ef4444" : BUCKET_COLORS[b],
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
