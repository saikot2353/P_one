// src/components/procurement/master-data/SupplierComplianceModal.tsx
// Modal for creating and editing Supplier Compliance categories & audit checkpoints with table-style multi-entry support

import React, { useState, useEffect } from "react";
import { X, Plus, Trash2, ShieldCheck, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import {
  SupplierComplianceCheckpointMaster,
  getStoredComplianceCheckpoints,
  setStoredComplianceCheckpoints,
} from "@/lib/supplier-onboarding-data";

export interface SupplierComplianceModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: SupplierComplianceCheckpointMaster | null;
  onSaved?: () => void;
}

interface CheckpointEntry {
  id: string;
  checkpoint: string;
  requirement: string;
  points: number;
  status: "Active" | "Inactive";
}

const PRESET_CATEGORIES = [
  "Legal & Compliance",
  "Quality Assurance",
  "Lab & Physical Tests",
  "Operations & Supply",
  "Social & Ethical Standards",
  "Environmental & Sustainability",
  "Security & Logistics",
];

export function SupplierComplianceModal({
  isOpen,
  onClose,
  initialData,
  onSaved,
}: SupplierComplianceModalProps) {
  const isEdit = !!initialData;

  const [category, setCategory] = useState("Legal & Compliance");
  const [customCategory, setCustomCategory] = useState("");
  const [isCustomCategory, setIsCustomCategory] = useState(false);

  // Multi-entry rows for Create mode
  const [entries, setEntries] = useState<CheckpointEntry[]>([
    {
      id: "row-1",
      checkpoint: "",
      requirement: "",
      points: 5,
      status: "Active",
    },
  ]);

  // Single entry fields for Edit mode
  const [editCheckpoint, setEditCheckpoint] = useState("");
  const [editRequirement, setEditRequirement] = useState("");
  const [editPoints, setEditPoints] = useState(5);
  const [editStatus, setEditStatus] = useState<"Active" | "Inactive">("Active");

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (initialData) {
      if (PRESET_CATEGORIES.includes(initialData.category)) {
        setCategory(initialData.category);
        setIsCustomCategory(false);
      } else {
        setCategory("Other");
        setCustomCategory(initialData.category);
        setIsCustomCategory(true);
      }
      setEditCheckpoint(initialData.checkpoint);
      setEditRequirement(initialData.requirement);
      setEditPoints(initialData.points || 5);
      setEditStatus(initialData.status);
    } else {
      setCategory("Legal & Compliance");
      setCustomCategory("");
      setIsCustomCategory(false);
      setEntries([
        {
          id: `row-${Date.now()}`,
          checkpoint: "",
          requirement: "",
          points: 5,
          status: "Active",
        },
      ]);
      setErrors({});
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const effectiveCategory = isCustomCategory ? customCategory.trim() : category;

  const handleAddRow = () => {
    setEntries((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        checkpoint: "",
        requirement: "",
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
    field: "checkpoint" | "requirement" | "status" | "points",
    value: any
  ) => {
    setEntries((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!effectiveCategory) {
      newErrors.category = "Category name is required";
    }

    if (isEdit && initialData) {
      if (!editCheckpoint.trim()) {
        newErrors.checkpoint = "Checkpoint name is required";
      }
      if (!editRequirement.trim()) {
        newErrors.requirement = "Requirement / verification description is required";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      const all = getStoredComplianceCheckpoints();
      const updated = all.map((c) =>
        c.id === initialData.id
          ? {
              ...c,
              category: effectiveCategory,
              checkpoint: editCheckpoint.trim(),
              requirement: editRequirement.trim(),
              points: editPoints,
              status: editStatus,
              updatedAt: new Date().toISOString().split("T")[0],
            }
          : c
      );
      setStoredComplianceCheckpoints(updated);
      toast.success(`Updated checkpoint "${editCheckpoint.trim()}" successfully.`);
      if (onSaved) onSaved();
      onClose();
      return;
    }

    // Create mode: validate entries
    let hasValidRow = false;
    entries.forEach((row, idx) => {
      if (!row.checkpoint.trim()) {
        newErrors[`cp_${idx}`] = `Audit point name is required`;
      } else {
        hasValidRow = true;
      }
      if (!row.requirement.trim()) {
        newErrors[`req_${idx}`] = `Requirement description is required`;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!hasValidRow) {
      toast.error("Please add at least one checkpoint.");
      return;
    }

    const all = getStoredComplianceCheckpoints();
    const now = new Date().toISOString().split("T")[0];

    const newMasters: SupplierComplianceCheckpointMaster[] = entries.map((r, idx) => {
      const codeNum = all.length + idx + 1;
      const code = `CHK-${String(codeNum).padStart(3, "0")}`;
      return {
        id: `chk-m-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 5)}`,
        code,
        category: effectiveCategory,
        checkpoint: r.checkpoint.trim(),
        requirement: r.requirement.trim(),
        points: r.points || 5,
        status: r.status,
        createdAt: now,
      };
    });

    const combined = [...all, ...newMasters];
    setStoredComplianceCheckpoints(combined);
    toast.success(
      `Created ${newMasters.length} checkpoint(s) under "${effectiveCategory}" successfully.`
    );
    if (onSaved) onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                {isEdit ? "Edit Supplier Compliance Checkpoint" : "Create Supplier Compliance Checkpoints"}
              </h3>
              <p className="text-xs text-slate-500">
                Configure audit criteria and verification requirements for supplier onboarding.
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
          {/* Category Section */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Compliance Category <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <select
                  value={isCustomCategory ? "Other" : category}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "Other") {
                      setIsCustomCategory(true);
                    } else {
                      setIsCustomCategory(false);
                      setCategory(val);
                    }
                  }}
                  className="w-full h-9.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                >
                  {PRESET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="Other">+ Custom Category...</option>
                </select>
              </div>

              {isCustomCategory && (
                <div>
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter custom category name..."
                    className="w-full h-9.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  />
                  {errors.category && (
                    <p className="text-[10px] text-rose-500 mt-1">{errors.category}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* EDIT MODE: Single Checkpoint Form */}
          {isEdit ? (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Audit Point / Checkpoint <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editCheckpoint}
                  onChange={(e) => setEditCheckpoint(e.target.value)}
                  placeholder="e.g. Social compliance certification"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
                {errors.checkpoint && (
                  <p className="text-[10px] text-rose-500 mt-1">{errors.checkpoint}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Requirement / Objective Verification <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={editRequirement}
                  onChange={(e) => setEditRequirement(e.target.value)}
                  placeholder="e.g. Valid BSCI, WRAP, or Sedex SMETA audit rating within last 12 months"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
                />
                {errors.requirement && (
                  <p className="text-[10px] text-rose-500 mt-1">{errors.requirement}</p>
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
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Audit Points &amp; Requirements Table
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Add one or more checkpoints under category &ldquo;{effectiveCategory}&rdquo;.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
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
                          Audit Point / Checkpoint <span className="text-rose-500">*</span>
                        </th>
                        <th className="py-2.5 px-3 w-5/12">
                          Requirement / Criterion <span className="text-rose-500">*</span>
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
                              value={row.checkpoint}
                              onChange={(e) => handleEntryChange(row.id, "checkpoint", e.target.value)}
                              placeholder="e.g. Environmental clearance"
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                                errors[`cp_${idx}`] ? "border-rose-400 bg-rose-50/20" : "border-slate-200 bg-white"
                              }`}
                            />
                            {errors[`cp_${idx}`] && (
                              <span className="text-[10px] text-rose-500 font-semibold block mt-0.5">
                                {errors[`cp_${idx}`]}
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 align-top">
                            <textarea
                              rows={2}
                              value={row.requirement}
                              onChange={(e) => handleEntryChange(row.id, "requirement", e.target.value)}
                              placeholder="e.g. Valid Oeko-Tex Standard 100, GRS, FSC or local clearance license"
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none ${
                                errors[`req_${idx}`] ? "border-rose-400 bg-rose-50/20" : "border-slate-200 bg-white"
                              }`}
                            />
                            {errors[`req_${idx}`] && (
                              <span className="text-[10px] text-rose-500 font-semibold block mt-0.5">
                                {errors[`req_${idx}`]}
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
                  className="px-3.5 py-1.5 rounded-xl border border-dashed border-blue-400 bg-blue-50/50 hover:bg-blue-100/70 text-blue-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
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
              className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Check className="size-4" />
              <span>{isEdit ? "Update Checkpoint" : `Save All Checkpoints (${entries.length})`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
