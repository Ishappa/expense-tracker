"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, Category, Expense } from "@/lib/types";
import { todayISO } from "@/lib/utils";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Expense, "id" | "createdAt">) => void;
  initial?: Expense | null;
}

export default function ExpenseForm({ open, onClose, onSubmit, initial }: Props) {
  const [date, setDate] = useState(todayISO());
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (initial) {
        setDate(initial.date);
        setAmount(String(initial.amount));
        setCategory(initial.category);
        setDescription(initial.description);
      } else {
        setDate(todayISO());
        setAmount("");
        setCategory("Food");
        setDescription("");
      }
      setErrors({});
    }
  }, [open, initial]);

  if (!open) return null;

  function validate() {
    const next: Record<string, string> = {};
    if (!date) next.date = "Date is required";
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt)) next.amount = "Amount is required";
    else if (amt <= 0) next.amount = "Amount must be greater than 0";
    else if (amt > 1_000_000) next.amount = "Amount is too large";
    if (!description.trim()) next.description = "Description is required";
    else if (description.trim().length > 200)
      next.description = "Description is too long";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      onSubmit({
        date,
        amount: parseFloat(amount),
        category,
        description: description.trim(),
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            {initial ? "Edit Expense" : "Add New Expense"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label" htmlFor="amount">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                ₹
              </span>
              <input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                className={`input pl-7 ${errors.amount ? "border-red-400" : ""}`}
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-red-600 mt-1">{errors.amount}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="date">
              Date
            </label>
            <input
              id="date"
              type="date"
              className={`input ${errors.date ? "border-red-400" : ""}`}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={todayISO()}
            />
            {errors.date && (
              <p className="text-xs text-red-600 mt-1">{errors.date}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="description">
              Description
            </label>
            <input
              id="description"
              type="text"
              className={`input ${errors.description ? "border-red-400" : ""}`}
              placeholder="e.g. Lunch at Saravana Bhavan"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={200}
            />
            {errors.description && (
              <p className="text-xs text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : initial ? "Save Changes" : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
