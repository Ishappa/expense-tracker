"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, Category, Expense } from "@/lib/types";
import { BudgetSettings } from "@/lib/budget";

const EXPENSES_KEY = "expense-tracker:expenses";
const BUDGET_KEY = "expense-tracker:budget";

const CATEGORY_POOL: Record<
  Category,
  { items: string[]; min: number; max: number; perMonth: number }
> = {
  Food: {
    items: [
      "Swiggy dinner",
      "Zomato lunch order",
      "BigBasket groceries",
      "Local kirana store",
      "Cafe coffee & snacks",
      "Bakery order",
      "Weekend brunch",
    ],
    min: 80,
    max: 600,
    perMonth: 6,
  },
  Transportation: {
    items: [
      "Ola cab to office",
      "Uber ride",
      "Metro card recharge",
      "Petrol fill-up",
      "Auto rickshaw fare",
      "Monthly bus pass",
    ],
    min: 50,
    max: 500,
    perMonth: 3,
  },
  Entertainment: {
    items: [
      "Netflix subscription",
      "PVR movie tickets",
      "Spotify premium",
      "Concert tickets",
      "Gaming purchase",
      "Amusement park visit",
    ],
    min: 300,
    max: 2000,
    perMonth: 2,
  },
  Shopping: {
    items: [
      "Amazon order",
      "Myntra clothing haul",
      "Flipkart electronics",
      "Decathlon sports gear",
      "Home decor purchase",
    ],
    min: 500,
    max: 5000,
    perMonth: 2,
  },
  Bills: {
    items: [
      "BESCOM electricity bill",
      "Airtel broadband bill",
      "Water bill",
      "LPG cylinder refill",
      "Mobile postpaid bill",
    ],
    min: 500,
    max: 4000,
    perMonth: 2,
  },
  Other: {
    items: [
      "Gift for a friend",
      "Charity donation",
      "Pet supplies",
      "Stationery",
      "Miscellaneous purchase",
    ],
    min: 100,
    max: 1000,
    perMonth: 1,
  },
};

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function generateExpenses(monthsBack: number): Expense[] {
  const now = new Date();
  const expenses: Expense[] = [];
  let seq = 1;

  for (let m = 0; m < monthsBack; m++) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const year = d.getFullYear();
    const monthIndex = d.getMonth();
    const isCurrentMonth = m === 0;
    const maxDay = isCurrentMonth ? now.getDate() : daysInMonth(year, monthIndex);

    for (const category of CATEGORIES) {
      const cfg = CATEGORY_POOL[category];
      for (let i = 0; i < cfg.perMonth; i++) {
        const day = randInt(1, Math.max(1, maxDay));
        const date = `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
        const createdAt = new Date(
          year,
          monthIndex,
          day,
          randInt(8, 22),
          randInt(0, 59)
        ).getTime();

        expenses.push({
          id: `seed_${String(seq++).padStart(3, "0")}`,
          date,
          amount: randInt(cfg.min, cfg.max),
          category,
          description: pick(cfg.items),
          createdAt,
        });
      }
    }
  }

  return expenses.sort((a, b) => b.createdAt - a.createdAt);
}

export default function DevSeedPage() {
  return (
    <Suspense fallback={null}>
      <DevSeedContent />
    </Suspense>
  );
}

function DevSeedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("Working...");

  useEffect(() => {
    const clear = searchParams.get("clear");

    if (clear) {
      localStorage.removeItem(EXPENSES_KEY);
      localStorage.removeItem(BUDGET_KEY);
      setStatus("All data cleared. Redirecting...");
    } else {
      const monthsParam = parseInt(searchParams.get("months") ?? "3", 10);
      const months = Math.min(12, Math.max(1, isNaN(monthsParam) ? 3 : monthsParam));

      const expenses = generateExpenses(months);
      const budget: BudgetSettings = {
        salary: 85000,
        allocations: { Needs: 50, Wants: 30, Savings: 10, Investments: 10 },
      };

      localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
      localStorage.setItem(BUDGET_KEY, JSON.stringify(budget));

      const monthCount = new Set(expenses.map((e) => e.date.slice(0, 7))).size;
      setStatus(
        `Seeded ${expenses.length} expenses across ${monthCount} month(s). Redirecting...`
      );
    }

    const timer = setTimeout(() => router.push("/"), 1200);
    return () => clearTimeout(timer);
  }, [router, searchParams]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="card px-8 py-6 text-center">
        <p className="text-lg font-medium text-slate-900">{status}</p>
        <p className="mt-1 text-sm text-slate-500">
          This is a temporary dev-only utility route (/dev-seed).
        </p>
      </div>
    </div>
  );
}
