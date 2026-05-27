"use client";

import { useExpenses } from "@/hooks/useExpenses";
import BudgetSplit from "@/components/BudgetSplit";

export default function BudgetPage() {
  const { expenses, loading } = useExpenses();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Salary Split
        </h1>
        <p className="text-slate-500 mt-1">
          Plan how to divide your monthly income across savings, spending, and
          investments
        </p>
      </div>
      <BudgetSplit expenses={expenses} />
    </div>
  );
}
