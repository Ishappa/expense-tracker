import { Category, Expense } from "./types";

export const BUCKETS = ["Needs", "Wants", "Savings", "Investments"] as const;
export type Bucket = (typeof BUCKETS)[number];

export interface BudgetSettings {
  salary: number;
  allocations: Record<Bucket, number>; // percentages, sum to 100
}

export const DEFAULT_BUDGET: BudgetSettings = {
  salary: 0,
  allocations: { Needs: 50, Wants: 30, Savings: 10, Investments: 10 },
};

// Map expense categories into "Needs" vs "Wants" buckets.
// Savings & Investments are tracked from the salary split, not expense entries.
export const CATEGORY_TO_BUCKET: Record<Category, Bucket | null> = {
  Food: "Needs",
  Transportation: "Needs",
  Bills: "Needs",
  Shopping: "Wants",
  Entertainment: "Wants",
  Other: null,
};

export const BUCKET_COLORS: Record<Bucket, string> = {
  Needs: "#3b82f6",
  Wants: "#a855f7",
  Savings: "#10b981",
  Investments: "#f59e0b",
};

export function currentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function spentByBucket(expenses: Expense[], monthKey: string) {
  const totals: Record<Bucket, number> = {
    Needs: 0,
    Wants: 0,
    Savings: 0,
    Investments: 0,
  };
  let unallocated = 0;
  for (const e of expenses) {
    if (!e.date.startsWith(monthKey)) continue;
    const bucket = CATEGORY_TO_BUCKET[e.category];
    if (bucket) totals[bucket] += e.amount;
    else unallocated += e.amount;
  }
  return { totals, unallocated };
}
