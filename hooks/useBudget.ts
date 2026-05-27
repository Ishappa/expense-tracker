"use client";

import { useCallback, useEffect, useState } from "react";
import { BudgetSettings, DEFAULT_BUDGET } from "@/lib/budget";

const STORAGE_KEY = "expense-tracker:budget";

export function useBudget() {
  const [budget, setBudget] = useState<BudgetSettings>(DEFAULT_BUDGET);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setBudget({ ...DEFAULT_BUDGET, ...JSON.parse(raw) });
    } catch (e) {
      console.error("Failed to load budget:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(budget));
    } catch (e) {
      console.error("Failed to save budget:", e);
    }
  }, [budget, loading]);

  const update = useCallback((next: Partial<BudgetSettings>) => {
    setBudget((prev) => ({ ...prev, ...next }));
  }, []);

  return { budget, loading, update };
}
