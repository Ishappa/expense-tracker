"use client";

import { useMemo, useState } from "react";
import { useBudget } from "@/hooks/useBudget";
import {
  BUCKETS,
  BUCKET_COLORS,
  Bucket,
  currentMonthKey,
  spentByBucket,
} from "@/lib/budget";
import { Expense } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Save, RotateCcw, Sparkles } from "lucide-react";

interface Props {
  expenses: Expense[];
}

const PRESETS: { label: string; allocations: Record<Bucket, number> }[] = [
  {
    label: "50 / 30 / 20",
    allocations: { Needs: 50, Wants: 30, Savings: 20, Investments: 0 },
  },
  {
    label: "Aggressive Saver",
    allocations: { Needs: 40, Wants: 20, Savings: 20, Investments: 20 },
  },
  {
    label: "Balanced",
    allocations: { Needs: 50, Wants: 20, Savings: 15, Investments: 15 },
  },
];

export default function BudgetSplit({ expenses }: Props) {
  const { budget, loading, update } = useBudget();
  const [salaryInput, setSalaryInput] = useState("");
  const [draft, setDraft] = useState<Record<Bucket, number> | null>(null);

  const allocations = draft ?? budget.allocations;
  const allocTotal = BUCKETS.reduce((s, b) => s + (allocations[b] || 0), 0);
  const valid = allocTotal === 100;

  const monthKey = currentMonthKey();
  const { totals: spent, unallocated } = useMemo(
    () => spentByBucket(expenses, monthKey),
    [expenses, monthKey]
  );

  if (loading) return null;

  function applyPreset(p: Record<Bucket, number>) {
    setDraft(p);
  }

  function save() {
    if (!valid) return;
    update({ allocations });
    setDraft(null);
  }

  function saveSalary() {
    const n = parseFloat(salaryInput);
    if (!isNaN(n) && n >= 0) {
      update({ salary: n });
      setSalaryInput("");
    }
  }

  return (
    <div className="space-y-6">
      {/* Salary input */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1">
            <h3 className="text-base font-semibold text-slate-900">
              Monthly Salary
            </h3>
            <p className="text-sm text-slate-500 mb-3">
              Set your monthly take-home pay to split into buckets
            </p>
            <div className="relative max-w-xs">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                ₹
              </span>
              <input
                type="number"
                min="0"
                step="100"
                className="input pl-7"
                placeholder={budget.salary ? String(budget.salary) : "50000"}
                value={salaryInput}
                onChange={(e) => setSalaryInput(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-500 font-medium">Current</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatCurrency(budget.salary)}
              </p>
            </div>
            <button onClick={saveSalary} className="btn-primary" disabled={!salaryInput}>
              <Save className="w-4 h-4" /> Update
            </button>
          </div>
        </div>
      </div>

      {/* Allocations */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Allocation Split
            </h3>
            <p className="text-sm text-slate-500">
              Distribute your salary across buckets (must total 100%)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p.allocations)}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {BUCKETS.map((b) => (
            <div key={b}>
              <label className="label flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: BUCKET_COLORS[b] }}
                />
                {b}
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input pr-8"
                  value={allocations[b]}
                  onChange={(e) =>
                    setDraft({
                      ...allocations,
                      [b]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    })
                  }
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                  %
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {formatCurrency((budget.salary * allocations[b]) / 100)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p
            className={`text-sm font-medium ${
              valid ? "text-emerald-600" : "text-red-600"
            }`}
          >
            Total: {allocTotal}% {valid ? "✓" : `(must equal 100%)`}
          </p>
          {draft && (
            <div className="flex items-center gap-2">
              <button onClick={() => setDraft(null)} className="btn-secondary">
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
              <button onClick={save} className="btn-primary" disabled={!valid}>
                <Save className="w-4 h-4" /> Save Split
              </button>
            </div>
          )}
        </div>

        {/* Bar visualization */}
        {budget.salary > 0 && (
          <div className="mt-6">
            <div className="flex h-3 rounded-full overflow-hidden bg-slate-100">
              {BUCKETS.map((b) =>
                allocations[b] > 0 ? (
                  <div
                    key={b}
                    style={{
                      width: `${allocations[b]}%`,
                      background: BUCKET_COLORS[b],
                    }}
                    title={`${b}: ${allocations[b]}%`}
                  />
                ) : null
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bucket progress: spent vs allocated */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-3">
          This Month — Budget vs Actual
        </h3>
        {budget.salary === 0 ? (
          <div className="card text-center py-10">
            <p className="text-slate-500">
              Set your salary above to see spending against your budget.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BUCKETS.map((b) => {
              const allocated = (budget.salary * budget.allocations[b]) / 100;
              const used = spent[b];
              const pct = allocated > 0 ? Math.min(100, (used / allocated) * 100) : 0;
              const over = used > allocated && allocated > 0;
              const isSavings = b === "Savings" || b === "Investments";
              return (
                <div key={b} className="card">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ background: BUCKET_COLORS[b] }}
                      />
                      <h4 className="font-semibold text-slate-900">{b}</h4>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      {budget.allocations[b]}% of salary
                    </p>
                  </div>
                  <div className="flex items-baseline justify-between mb-2">
                    <p className="text-2xl font-bold text-slate-900">
                      {formatCurrency(used)}
                    </p>
                    <p className="text-sm text-slate-500">
                      of {formatCurrency(allocated)}
                    </p>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${pct}%`,
                        background: over ? "#ef4444" : BUCKET_COLORS[b],
                      }}
                    />
                  </div>
                  <p className="text-xs mt-2">
                    {isSavings ? (
                      <span className="text-slate-500">
                        Target — log savings/investments as expenses to track.
                      </span>
                    ) : over ? (
                      <span className="text-red-600 font-medium">
                        Over budget by {formatCurrency(used - allocated)}
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-medium">
                        {formatCurrency(allocated - used)} remaining
                      </span>
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        )}
        {unallocated > 0 && (
          <p className="text-xs text-slate-500 mt-3">
            Note: {formatCurrency(unallocated)} in "Other" category isn't mapped
            to any bucket.
          </p>
        )}
      </div>
    </div>
  );
}
