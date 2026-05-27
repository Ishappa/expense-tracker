"use client";

import { CATEGORIES, CATEGORY_COLORS, Expense } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function CategoryPieChart({ expenses }: { expenses: Expense[] }) {
  const data = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const e of expenses) {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    }
    return CATEGORIES.filter((c) => totals[c]).map((c) => ({
      name: c,
      value: Number(totals[c].toFixed(2)),
    }));
  }, [expenses]);

  if (data.length === 0) {
    return (
      <div className="card">
        <h3 className="text-base font-semibold text-slate-900 mb-1">
          Spending by Category
        </h3>
        <p className="text-sm text-slate-500 mb-4">
          Distribution of your expenses
        </p>
        <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
          No data yet — add your first expense
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-base font-semibold text-slate-900 mb-1">
        Spending by Category
      </h3>
      <p className="text-sm text-slate-500 mb-4">
        Distribution of your expenses
      </p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              innerRadius={50}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={CATEGORY_COLORS[entry.name as keyof typeof CATEGORY_COLORS]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{
                borderRadius: 8,
                border: "1px solid #e2e8f0",
                fontSize: 13,
              }}
            />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              wrapperStyle={{ fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function MonthlyBarChart({ expenses }: { expenses: Expense[] }) {
  const data = useMemo(() => {
    const now = new Date();
    const months: { key: string; label: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months.push({
        key,
        label: d.toLocaleString("default", { month: "short" }),
        total: 0,
      });
    }
    for (const e of expenses) {
      const m = months.find((x) => e.date.startsWith(x.key));
      if (m) m.total += e.amount;
    }
    return months.map((m) => ({
      month: m.label,
      total: Number(m.total.toFixed(2)),
    }));
  }, [expenses]);

  return (
    <div className="card">
      <h3 className="text-base font-semibold text-slate-900 mb-1">
        Last 6 Months
      </h3>
      <p className="text-sm text-slate-500 mb-4">Monthly spending trend</p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₹${v}`}
            />
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{
                borderRadius: 8,
                border: "1px solid #e2e8f0",
                fontSize: 13,
              }}
              cursor={{ fill: "#f8fafc" }}
            />
            <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
