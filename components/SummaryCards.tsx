"use client";

import { Expense } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { TrendingUp, Calendar, Tag, Receipt } from "lucide-react";
import { useMemo } from "react";

export default function SummaryCards({ expenses }: { expenses: Expense[] }) {
  const stats = useMemo(() => {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const monthly = expenses
      .filter((e) => e.date.startsWith(ym))
      .reduce((s, e) => s + e.amount, 0);

    const byCat = expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});
    const topCat = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];

    return {
      total,
      monthly,
      count: expenses.length,
      topCategory: topCat ? topCat[0] : "—",
      topCategoryAmount: topCat ? topCat[1] : 0,
    };
  }, [expenses]);

  const cards = [
    {
      label: "Total Spending",
      value: formatCurrency(stats.total),
      icon: TrendingUp,
      iconBg: "bg-brand-100 text-brand-700",
      sub: `${stats.count} transactions`,
    },
    {
      label: "This Month",
      value: formatCurrency(stats.monthly),
      icon: Calendar,
      iconBg: "bg-emerald-100 text-emerald-700",
      sub: new Date().toLocaleString("default", {
        month: "long",
        year: "numeric",
      }),
    },
    {
      label: "Top Category",
      value: stats.topCategory,
      icon: Tag,
      iconBg: "bg-amber-100 text-amber-700",
      sub: stats.topCategoryAmount
        ? formatCurrency(stats.topCategoryAmount)
        : "No data",
    },
    {
      label: "Transactions",
      value: String(stats.count),
      icon: Receipt,
      iconBg: "bg-pink-100 text-pink-700",
      sub: stats.count === 1 ? "expense" : "expenses",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, iconBg, sub }) => (
        <div key={label} className="card">
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <p className="text-sm text-slate-500 font-medium">{label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 truncate">
                {value}
              </p>
              <p className="text-xs text-slate-400 mt-1">{sub}</p>
            </div>
            <div className={`p-2.5 rounded-xl ${iconBg}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
