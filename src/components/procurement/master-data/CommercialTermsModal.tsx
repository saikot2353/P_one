// src/components/procurement/master-data/CommercialTermsModal.tsx
// Modal for creating and editing Operational & Commercial Terms with table-style multi-entry support

import React, { useState, useEffect } from "react";
import { X, Plus, Trash2, Sliders, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import {
  CommercialTermMaster,
  getStoredCommercialTerms,
  setStoredCommercialTerms,
} from "@/lib/supplier-onboarding-data";

export interface CommercialTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: CommercialTermMaster | null;
  onSaved?: () => void;
}

interface TermEntry {
  id: string;
  metric: string;
  targetBenchmark: string;
  points: number;
  status: "Active" | "Inactive";
}

export function CommercialTermsModal({
  isOpen,
  onClose,
  initialData,
  onSaved,
}: CommercialTermsModalProps) {
  const isEdit = !!initialData;

  // Multi-entry rows for Create mode
  const [entries, setEntries] = useState<TermEntry[]>([
    {
      id: "row-1",
      metric: "",
      targetBenchmark: "",
      points: 5,
      status: "Active",
    },
  ]);

  // Single entry fields for Edit mode
  const [editMetric, setEditMetric] = useState("");
  const [editBenchmark, setEditBenchmark] = useState("");
  const [editPoints, setEditPoints] = useState(5);
  const [editStatus, setEditStatus] = useState<"Active" | "Inactive">("Active");

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (initialData) {
      setEditMetric(initialData.metric);
      setEditBenchmark(initialData.targetBenchmark);
      setEditPoints(initialData.points || 5);
      setEditStatus(initialData.status);
    } else {
      setEntries([
        {
          id: `row-${Date.now()}`,
          metric: "",
          targetBenchmark: "",
          points: 5,
          status: "Active",
        },
      ]);
      setErrors({});
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleAddRow = () => {
    setEntries((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        metric: "",
        targetBenchmark: "",
        points: 5,
        status: "Active",
      },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    if (entries.length <= 1) return;
    setEntries((prev) => prev.filter((r) => r.id !== id));
  };

  const handleEntryChange = (
    id: string,
    field: "metric" | "targetBenchmark" | "status" | "points",
    value: any
  ) => {
    setEntries((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (isEdit && initialData) {
      if (!editMetric.trim()) {
        newErrors.metric = "Commercial metric name is required";
      }
      if (!editBenchmark.trim()) {
        newErrors.benchmark = "Target factory benchmark is required";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      const all = getStoredCommercialTerms();
      const updated = all.map((t) =>
        t.id === initialData.id
          ? {
              ...t,
              metric: editMetric.trim(),
              targetBenchmark: editBenchmark.trim(),
              points: editPoints,
              status: editStatus,
              updatedAt: new Date().toISOString().split("T")[0],
            }
          : t
      );
      setStoredCommercialTerms(updated);
      toast.success(`Updated commercial term "${editMetric.trim()}" successfully.`);
      if (onSaved) onSaved();
      onClose();
      return;
    }

    // Create mode: validate table entries
    let hasValidRow = false;
    entries.forEach((row, idx) => {
      if (!row.metric.trim()) {
        newErrors[`met_${idx}`] = `Commercial metric name is required`;
      } else {
        hasValidRow = true;
      }
      if (!row.targetBenchmark.trim()) {
        newErrors[`bm_${idx}`] = `Target factory benchmark is required`;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!hasValidRow) {
      toast.error("Please add at least one commercial term.");
      return;
    }

    const all = getStoredCommercialTerms();
    const now = new Date().toISOString().split("T")[0];

    const newMasters: CommercialTermMaster[] = entries.map((r, idx) => {
      const codeNum = all.length + idx + 1;
      const code = `TRM-${String(codeNum).padStart(3, "0")}`;
      return {
        id: `trm-m-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 5)}`,
        code,
        metric: r.metric.trim(),
        targetBenchmark: r.targetBenchmark.trim(),
        points: r.points || 5,
        status: r.status,
        createdAt: now,
      };
    });

    const combined = [...all, ...newMasters];
    setStoredCommercialTerms(combined);
    toast.success(`Created ${newMasters.length} operational/commercial term(s) successfully.`);
    if (onSaved) onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Sliders className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                {isEdit ? "Edit Operational & Commercial Term" : "Create Operational & Commercial Terms"}
              </h3>
              <p className="text-xs text-slate-500">
                Configure commercial standards, MOQ parameters, lead times, and financial terms.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* EDIT MODE */}
          {isEdit ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Commercial Metric Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editMetric}
                  onChange={(e) => setEditMetric(e.target.value)}
                  placeholder="e.g. Minimum Order Quantity (MOQ)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
                {errors.metric && (
                  <p className="text-[10px] text-rose-500 mt-1">{errors.metric}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Factory Benchmark <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={editBenchmark}
                  onChange={(e) => setEditBenchmark(e.target.value)}
                  placeholder="e.g. Target: Under 3-5 working days for lab-dips and proto-samples"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition resize-none"
                />
                {errors.benchmark && (
                  <p className="text-[10px] text-rose-500 mt-1">{errors.benchmark}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">Status:</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditStatus((prev) => (prev === "Active" ? "Inactive" : "Active"))
                    }
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                      editStatus === "Active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                        : "bg-slate-100 text-slate-600 border-slate-300"
                    }`}
                  >
                    {editStatus === "Active" ? "Active (Included in Assessment)" : "Inactive (Excluded)"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* CREATE MODE: Table-Style Entry Section */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Commercial Metrics &amp; Benchmarks Table
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Define one or more operational evaluation parameters and expected benchmarks.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Plus className="size-3.5" />
                  <span>Add Row</span>
                </button>
              </div>

              {/* Table Container */}
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="max-h-[380px] overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 z-10">
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase tracking-wider text-[10.5px]">
                        <th className="py-2.5 px-3 w-10 text-center">#</th>
                        <th className="py-2.5 px-3 w-5/12">
                          Commercial Metric <span className="text-rose-500">*</span>
                        </th>
                        <th className="py-2.5 px-3 w-5/12">
                          Target Factory Benchmark <span className="text-rose-500">*</span>
                        </th>
                        <th className="py-2.5 px-3 w-28 text-center">Status</th>
                        <th className="py-2.5 px-3 w-12 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {entries.map((row, idx) => (
                        <tr key={row.id} className="hover:bg-slate-50/70 transition group">
                          <td className="py-2 px-3 text-center font-bold text-slate-400 text-xs align-top pt-3">
                            {idx + 1}
                          </td>
                          <td className="py-2 px-3 align-top">
                            <input
                              type="text"
                              value={row.metric}
                              onChange={(e) => handleEntryChange(row.id, "metric", e.target.value)}
                              placeholder="e.g. Minimum Order Quantity (MOQ)"
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                                errors[`met_${idx}`] ? "border-rose-400 bg-rose-50/20" : "border-slate-200 bg-white"
                              }`}
                            />
                            {errors[`met_${idx}`] && (
                              <span className="text-[10px] text-rose-500 font-semibold block mt-0.5">
                                {errors[`met_${idx}`]}
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 align-top">
                            <textarea
                              rows={2}
                              value={row.targetBenchmark}
                              onChange={(e) => handleEntryChange(row.id, "targetBenchmark", e.target.value)}
                              placeholder="e.g. Low MOQ flexible for small garment runs preferred"
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none ${
                                errors[`bm_${idx}`] ? "border-rose-400 bg-rose-50/20" : "border-slate-200 bg-white"
                              }`}
                            />
                            {errors[`bm_${idx}`] && (
                              <span className="text-[10px] text-rose-500 font-semibold block mt-0.5">
                                {errors[`bm_${idx}`]}
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-center align-top pt-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleEntryChange(
                                  row.id,
                                  "status",
                                  row.status === "Active" ? "Inactive" : "Active"
                                )
                              }
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition cursor-pointer ${
                                row.status === "Active"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                                  : "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200"
                              }`}
                              title="Click to toggle Active / Inactive"
                            >
                              <span
                                className={`size-1.5 rounded-full ${
                                  row.status === "Active" ? "bg-emerald-500" : "bg-slate-400"
                                }`}
                              />
                              <span>{row.status}</span>
                            </button>
                          </td>
                          <td className="py-2 px-3 text-center align-top pt-2.5">
                            <button
                              type="button"
                              onClick={() => handleRemoveRow(row.id)}
                              disabled={entries.length <= 1}
                              className={`p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition ${
                                entries.length <= 1 ? "opacity-30 cursor-not-allowed" : "cursor-pointer"
                              }`}
                              title={entries.length <= 1 ? "Minimum 1 row required" : "Delete row"}
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Table Footer / Row Adder */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="px-3.5 py-1.5 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/50 hover:bg-emerald-100/70 text-emerald-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Plus className="size-3.5" />
                  <span>Add Row Below</span>
                </button>
                <span className="text-[11px] text-slate-500 font-medium">
                  Total Rows: {entries.length} &bull; Active: {entries.filter((r) => r.status === "Active").length} &bull; Inactive: {entries.filter((r) => r.status === "Inactive").length}
                </span>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Check className="size-4" />
              <span>{isEdit ? "Update Term" : `Save All Terms (${entries.length})`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
