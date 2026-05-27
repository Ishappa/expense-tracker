"use client";

import { useEffect, useMemo, useState } from "react";
import {
  X,
  Download,
  FileText,
  FileJson,
  FileSpreadsheet,
  Calendar,
  Tag,
  Eye,
  Loader2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Expense, CATEGORIES, CATEGORY_BG, Category } from "@/lib/types";
import {
  ExportFilters,
  ExportFormat,
  applyFilters,
  runExport,
  totalAmount,
} from "@/lib/exportUtils";
import { formatCurrency, formatDate, todayISO } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  expenses: Expense[];
}

const FORMAT_OPTIONS: {
  id: ExportFormat;
  label: string;
  ext: string;
  description: string;
  Icon: React.ElementType;
}[] = [
  {
    id: "csv",
    label: "CSV",
    ext: ".csv",
    description: "Spreadsheet-compatible",
    Icon: FileSpreadsheet,
  },
  {
    id: "json",
    label: "JSON",
    ext: ".json",
    description: "Structured data",
    Icon: FileJson,
  },
  {
    id: "pdf",
    label: "PDF",
    ext: ".pdf",
    description: "Print-ready report",
    Icon: FileText,
  },
];

const PREVIEW_LIMIT = 8;

export default function ExportModal({ open, onClose, expenses }: Props) {
  // ── Filter state ────────────────────────────────────────────────────────────
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState(todayISO());
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);

  // ── Export options ──────────────────────────────────────────────────────────
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [filename, setFilename] = useState("");

  // ── UI state ────────────────────────────────────────────────────────────────
  const [previewExpanded, setPreviewExpanded] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [done, setDone] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setStartDate("");
      setEndDate(todayISO());
      setSelectedCategories([]);
      setFormat("csv");
      setFilename(`expenses-${todayISO()}`);
      setPreviewExpanded(true);
      setExporting(false);
      setDone(false);
    }
  }, [open]);

  // ── Derived data ────────────────────────────────────────────────────────────
  const filters: ExportFilters = useMemo(
    () => ({ startDate, endDate, categories: selectedCategories }),
    [startDate, endDate, selectedCategories]
  );

  const filtered = useMemo(
    () => applyFilters(expenses, filters),
    [expenses, filters]
  );

  const previewRows = filtered.slice(0, PREVIEW_LIMIT);
  const hiddenCount = filtered.length - previewRows.length;
  const total = useMemo(() => totalAmount(filtered), [filtered]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleAllCategories() {
    setSelectedCategories((prev) =>
      prev.length === CATEGORIES.length ? [] : [...CATEGORIES]
    );
  }

  async function handleExport() {
    if (filtered.length === 0 || exporting) return;
    setExporting(true);
    try {
      await runExport(filtered, format, filename);
      setDone(true);
      setTimeout(() => {
        setDone(false);
        onClose();
      }, 1200);
    } finally {
      setExporting(false);
    }
  }

  if (!open) return null;

  const selectedExt = FORMAT_OPTIONS.find((f) => f.id === format)?.ext ?? "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-2xl sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Export Data</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure filters and format, then download
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* ── Scrollable body ─────────────────────────────────────────────── */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          {/* ── Section: Filters ───────────────────────────────────────────── */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Date Range
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label text-xs">From</label>
                <input
                  type="date"
                  className="input text-sm"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  max={endDate || todayISO()}
                />
              </div>
              <div>
                <label className="label text-xs">To</label>
                <input
                  type="date"
                  className="input text-sm"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  max={todayISO()}
                />
              </div>
            </div>
          </section>

          {/* ── Section: Category Filter ────────────────────────────────────── */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> Categories
              </h3>
              <button
                onClick={toggleAllCategories}
                className="text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                {selectedCategories.length === CATEGORIES.length
                  ? "Deselect all"
                  : "Select all"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active
                        ? `${CATEGORY_BG[cat]} border-transparent ring-2 ring-offset-1 ring-current/30`
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {cat}
                    {active && " ✓"}
                  </button>
                );
              })}
            </div>
            {selectedCategories.length > 0 && (
              <p className="text-xs text-slate-400 mt-2">
                {selectedCategories.length} of {CATEGORIES.length} categories
                selected
              </p>
            )}
          </section>

          {/* ── Section: Format ─────────────────────────────────────────────── */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Export Format
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {FORMAT_OPTIONS.map(({ id, label, ext, description, Icon }) => (
                <button
                  key={id}
                  onClick={() => setFormat(id)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-center ${
                    format === id
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <Icon
                    className={`w-6 h-6 ${format === id ? "text-brand-600" : "text-slate-400"}`}
                  />
                  <span className="font-semibold text-sm">{label}</span>
                  <span className="text-[11px] opacity-70">{description}</span>
                </button>
              ))}
            </div>
          </section>

          {/* ── Section: Filename ───────────────────────────────────────────── */}
          <section>
            <label className="label text-xs">Custom Filename</label>
            <div className="flex items-center">
              <input
                type="text"
                className="input rounded-r-none text-sm"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder={`expenses-${todayISO()}`}
              />
              <span className="inline-flex items-center px-3 h-[42px] bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg text-sm text-slate-500 font-mono shrink-0">
                {selectedExt}
              </span>
            </div>
          </section>

          {/* ── Section: Preview ────────────────────────────────────────────── */}
          <section>
            <button
              onClick={() => setPreviewExpanded((v) => !v)}
              className="flex items-center justify-between w-full mb-3 group"
            >
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 group-hover:text-slate-700 transition-colors">
                <Eye className="w-3.5 h-3.5" /> Preview
                {filtered.length > 0 && (
                  <span className="normal-case font-normal text-slate-400">
                    — {filtered.length} record{filtered.length !== 1 ? "s" : ""}
                  </span>
                )}
              </h3>
              {previewExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {previewExpanded && (
              <>
                {filtered.length === 0 ? (
                  <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-slate-400 text-sm">
                      No records match the current filters.
                    </p>
                    <button
                      onClick={() => {
                        setStartDate("");
                        setEndDate(todayISO());
                        setSelectedCategories([]);
                      }}
                      className="text-xs text-brand-600 hover:text-brand-700 font-medium mt-2"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Category
                          </th>
                          <th className="px-3 py-2.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">
                            Description
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewRows.map((e) => (
                          <tr
                            key={e.id}
                            className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50"
                          >
                            <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap text-xs">
                              {formatDate(e.date)}
                            </td>
                            <td className="px-3 py-2.5">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_BG[e.category]}`}
                              >
                                {e.category}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-right font-medium text-slate-800 whitespace-nowrap text-xs">
                              {formatCurrency(e.amount)}
                            </td>
                            <td className="px-3 py-2.5 text-slate-500 max-w-[160px] truncate hidden sm:table-cell text-xs">
                              {e.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {hiddenCount > 0 && (
                      <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 text-center">
                        + {hiddenCount} more record{hiddenCount !== 1 ? "s" : ""} not
                        shown — all will be included in export
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        </div>

        {/* ── Footer: summary + action ────────────────────────────────────── */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/80 shrink-0">
          {/* Summary bar */}
          <div className="flex items-center justify-between mb-3 text-sm">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-slate-800">
                {filtered.length}{" "}
                <span className="font-normal text-slate-500">
                  record{filtered.length !== 1 ? "s" : ""}
                </span>
              </span>
              {filtered.length > 0 && (
                <>
                  <span className="text-slate-300">|</span>
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(total)}{" "}
                    <span className="font-normal text-slate-500">total</span>
                  </span>
                </>
              )}
            </div>
            <span className="text-xs text-slate-400 capitalize">
              {FORMAT_OPTIONS.find((f) => f.id === format)?.label} format
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={onClose} className="btn-secondary flex-1 sm:flex-none">
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={filtered.length === 0 || exporting || done}
              className="btn-primary flex-1 relative"
            >
              {done ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Exported!
                </>
              ) : exporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Exporting…
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export {filtered.length > 0 ? `${filtered.length} ` : ""}
                  Record{filtered.length !== 1 ? "s" : ""}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
