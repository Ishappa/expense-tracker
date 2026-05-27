"use client";

import { CATEGORIES, Category } from "@/lib/types";
import { Search, X } from "lucide-react";

export interface FilterState {
  search: string;
  category: Category | "All";
  from: string;
  to: string;
}

interface Props {
  value: FilterState;
  onChange: (next: FilterState) => void;
}

export default function Filters({ value, onChange }: Props) {
  const hasActive =
    value.search || value.category !== "All" || value.from || value.to;

  return (
    <div className="card">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="lg:col-span-1 sm:col-span-2">
          <label className="label">Search</label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="input pl-9"
              placeholder="Search description..."
              value={value.search}
              onChange={(e) => onChange({ ...value, search: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label">Category</label>
          <select
            className="input"
            value={value.category}
            onChange={(e) =>
              onChange({ ...value, category: e.target.value as Category | "All" })
            }
          >
            <option value="All">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">From</label>
          <input
            type="date"
            className="input"
            value={value.from}
            onChange={(e) => onChange({ ...value, from: e.target.value })}
          />
        </div>
        <div>
          <label className="label">To</label>
          <input
            type="date"
            className="input"
            value={value.to}
            onChange={(e) => onChange({ ...value, to: e.target.value })}
          />
        </div>
      </div>
      {hasActive && (
        <div className="mt-3 flex justify-end">
          <button
            onClick={() =>
              onChange({ search: "", category: "All", from: "", to: "" })
            }
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 font-medium"
          >
            <X className="w-4 h-4" />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
