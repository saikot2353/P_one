// src/components/procurement/master-data/SupplierComplianceView.tsx
// Supplier Compliance & Operational Commercial Terms Management View

import { useState, useMemo, useEffect } from "react";
import {
  ShieldCheck,
  Sliders,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Layers,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  SupplierComplianceCheckpointMaster,
  CommercialTermMaster,
  getStoredComplianceCheckpoints,
  setStoredComplianceCheckpoints,
  getStoredCommercialTerms,
  setStoredCommercialTerms,
} from "@/lib/supplier-onboarding-data";
import { SupplierComplianceModal } from "./SupplierComplianceModal";
import { CommercialTermsModal } from "./CommercialTermsModal";

export function SupplierComplianceView() {
  const [activeSubTab, setActiveSubTab] = useState<"checkpoints" | "terms">("checkpoints");

  // Checkpoints State
  const [checkpoints, setCheckpoints] = useState<SupplierComplianceCheckpointMaster[]>(() =>
    getStoredComplianceCheckpoints()
  );
  // Terms State
  const [terms, setTerms] = useState<CommercialTermMaster[]>(() => getStoredCommercialTerms());

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  // Modals State
  const [isComplianceModalOpen, setIsComplianceModalOpen] = useState(false);
  const [editingCheckpoint, setEditingCheckpoint] =
    useState<SupplierComplianceCheckpointMaster | null>(null);

  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<CommercialTermMaster | null>(null);

  // Sync with Local Storage
  useEffect(() => {
    const handleUpdate = () => {
      setCheckpoints(getStoredComplianceCheckpoints());
      setTerms(getStoredCommercialTerms());
    };
    handleUpdate(); // Immediate client-side rehydration on mount
    window.addEventListener("compliance_checkpoints_updated", handleUpdate);
    window.addEventListener("commercial_terms_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    window.addEventListener("focus", handleUpdate);
    return () => {
      window.removeEventListener("compliance_checkpoints_updated", handleUpdate);
      window.removeEventListener("commercial_terms_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("focus", handleUpdate);
    };
  }, []);

  // Distinct Categories list
  const categoriesList = useMemo(() => {
    const set = new Set<string>();
    checkpoints.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return ["All", ...Array.from(set)];
  }, [checkpoints]);

  // Filtered Checkpoints
  const filteredCheckpoints = useMemo(() => {
    return checkpoints.filter((c) => {
      if (categoryFilter !== "All" && c.category !== categoryFilter) return false;
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.code?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q) ||
        c.checkpoint?.toLowerCase().includes(q) ||
        c.requirement?.toLowerCase().includes(q)
      );
    });
  }, [checkpoints, categoryFilter, statusFilter, searchQuery]);

  // Filtered Terms
  const filteredTerms = useMemo(() => {
    return terms.filter((t) => {
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        t.code?.toLowerCase().includes(q) ||
        t.metric?.toLowerCase().includes(q) ||
        t.targetBenchmark?.toLowerCase().includes(q)
      );
    });
  }, [terms, statusFilter, searchQuery]);

  // Checkpoints Stats
  const checkpointStats = useMemo(() => {
    const total = checkpoints.length;
    const active = checkpoints.filter((c) => c.status === "Active").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [checkpoints]);

  // Terms Stats
  const termStats = useMemo(() => {
    const total = terms.length;
    const active = terms.filter((t) => t.status === "Active").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [terms]);

  // Toggle Checkpoint Status
  const handleToggleCheckpointStatus = (item: SupplierComplianceCheckpointMaster) => {
    const nextStatus: "Active" | "Inactive" = item.status === "Active" ? "Inactive" : "Active";
    const updated = checkpoints.map((c) => (c.id === item.id ? { ...c, status: nextStatus } : c));
    setStoredComplianceCheckpoints(updated);
    setCheckpoints(updated);
    toast.success(`Checkpoint "${item.checkpoint}" marked as ${nextStatus}.`);
  };

  // Delete Checkpoint
  const handleDeleteCheckpoint = (item: SupplierComplianceCheckpointMaster) => {
    if (window.confirm(`Are you sure you want to delete checkpoint "${item.checkpoint}"?`)) {
      const updated = checkpoints.filter((c) => c.id !== item.id);
      setStoredComplianceCheckpoints(updated);
      setCheckpoints(updated);
      toast.info(`Deleted checkpoint "${item.checkpoint}".`);
    }
  };

  // Toggle Term Status
  const handleToggleTermStatus = (item: CommercialTermMaster) => {
    const nextStatus: "Active" | "Inactive" = item.status === "Active" ? "Inactive" : "Active";
    const updated = terms.map((t) => (t.id === item.id ? { ...t, status: nextStatus } : t));
    setStoredCommercialTerms(updated);
    setTerms(updated);
    toast.success(`Commercial Term "${item.metric}" marked as ${nextStatus}.`);
  };

  // Delete Term
  const handleDeleteTerm = (item: CommercialTermMaster) => {
    if (window.confirm(`Are you sure you want to delete term "${item.metric}"?`)) {
      const updated = terms.filter((t) => t.id !== item.id);
      setStoredCommercialTerms(updated);
      setTerms(updated);
      toast.info(`Deleted term "${item.metric}".`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Tab Navigation */}
      <div className="bg-card rounded-2xl border border-border/80 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <span>Procurement Master Data</span>
            <span>›</span>
            <span className="text-foreground font-bold">Supplier Compliance Configuration</span>
          </div>

          {/* Action Button */}
          <div>
            {activeSubTab === "checkpoints" ? (
              <button
                type="button"
                onClick={() => {
                  setEditingCheckpoint(null);
                  setIsComplianceModalOpen(true);
                }}
                className="flex items-center gap-2 px-4.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <Plus className="size-4" />
                <span>Create Supplier Compliance</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingTerm(null);
                  setIsTermsModalOpen(true);
                }}
                className="flex items-center gap-2 px-4.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <Plus className="size-4" />
                <span>Create Terms</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-border/70 pt-2">
          <button
            type="button"
            onClick={() => {
              setActiveSubTab("checkpoints");
              setSearchQuery("");
            }}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeSubTab === "checkpoints"
                ? "border-blue-600 text-blue-700 dark:text-blue-400 font-extrabold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShieldCheck className="size-4" />
            <span>Supplier Compliance Checkpoints</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
              {checkpointStats.active} Active / {checkpointStats.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveSubTab("terms");
              setSearchQuery("");
            }}
            className={`flex items-center gap-2 pb-3 px-3 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeSubTab === "terms"
                ? "border-emerald-600 text-emerald-700 dark:text-emerald-400 font-extrabold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sliders className="size-4" />
            <span>Operational &amp; Commercial Terms</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
              {termStats.active} Active / {termStats.total}
            </span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-card rounded-2xl border border-border/80 shadow-2xs overflow-hidden p-5 space-y-4">
        {/* Table Filter Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            {/* Search */}
            <div className="relative w-full sm:w-72">
              <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeSubTab === "checkpoints"
                    ? "Search checkpoint, requirement, code..."
                    : "Search metric, benchmark, code..."
                }
                className="w-full pl-8.5 pr-3 h-8.5 rounded-xl border border-border/80 bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-foreground"
              />
            </div>

            {/* Category Filter (Checkpoints tab only) */}
            {activeSubTab === "checkpoints" && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground">Category:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-8.5 px-3 rounded-xl border border-border/80 bg-background text-xs font-bold text-foreground focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {categoriesList.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl text-xs font-bold text-muted-foreground">
              {(["All", "Active", "Inactive"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg transition cursor-pointer text-[11px] ${
                    statusFilter === st
                      ? "bg-background text-foreground shadow-2xs font-extrabold"
                      : "hover:text-foreground"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs font-bold text-muted-foreground shrink-0">
            Showing{" "}
            <strong className="text-foreground">
              {activeSubTab === "checkpoints" ? filteredCheckpoints.length : filteredTerms.length}
            </strong>{" "}
            Records
          </span>
        </div>

        {/* TAB 1: COMPLIANCE CHECKPOINTS TABLE */}
        {activeSubTab === "checkpoints" && (
          <div className="border border-border/80 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b border-border/70 text-muted-foreground font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3.5 w-24">Code</th>
                  <th className="py-3 px-3.5 w-48">Category</th>
                  <th className="py-3 px-3.5 w-64">Audit Point / Checkpoint</th>
                  <th className="py-3 px-3.5">Requirement / Objective Verification</th>
                  <th className="py-3 px-3 w-16 text-center">Points</th>
                  <th className="py-3 px-3.5 w-28 text-center">Status</th>
                  <th className="py-3 px-3.5 w-28 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-medium text-foreground">
                {filteredCheckpoints.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground italic text-xs">
                      No supplier compliance audit checkpoints found.
                    </td>
                  </tr>
                ) : (
                  filteredCheckpoints.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30 transition">
                      <td className="py-3 px-3.5 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {item.code}
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 font-bold text-foreground">{item.checkpoint}</td>
                      <td className="py-3 px-3.5 text-muted-foreground text-[11.5px] leading-relaxed">
                        {item.requirement}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="font-mono font-bold text-foreground">{item.points || 5}</span>
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleCheckpointStatus(item)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                            item.status === "Active"
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                              : "bg-slate-500/10 text-slate-500 border-slate-500/20 hover:bg-slate-500/20"
                          }`}
                          title="Click to toggle Active / Inactive"
                        >
                          {item.status === "Active" ? (
                            <ToggleRight className="size-3 text-emerald-600" />
                          ) : (
                            <ToggleLeft className="size-3 text-slate-400" />
                          )}
                          <span>{item.status}</span>
                        </button>
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCheckpoint(item);
                              setIsComplianceModalOpen(true);
                            }}
                            className="p-1 rounded-lg hover:bg-muted text-amber-500 hover:text-amber-600 transition cursor-pointer"
                            title="Edit Checkpoint"
                          >
                            <Edit className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCheckpoint(item)}
                            className="p-1 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                            title="Delete Checkpoint"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: OPERATIONAL & COMMERCIAL TERMS TABLE */}
        {activeSubTab === "terms" && (
          <div className="border border-border/80 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b border-border/70 text-muted-foreground font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3.5 w-24">Code</th>
                  <th className="py-3 px-3.5 w-72">Commercial Metric</th>
                  <th className="py-3 px-3.5">Target Factory Benchmark</th>
                  <th className="py-3 px-3 w-16 text-center">Points</th>
                  <th className="py-3 px-3.5 w-28 text-center">Status</th>
                  <th className="py-3 px-3.5 w-28 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-medium text-foreground">
                {filteredTerms.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground italic text-xs">
                      No operational &amp; commercial terms configured.
                    </td>
                  </tr>
                ) : (
                  filteredTerms.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30 transition">
                      <td className="py-3 px-3.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {item.code}
                      </td>
                      <td className="py-3 px-3.5 font-bold text-foreground">{item.metric}</td>
                      <td className="py-3 px-3.5 text-muted-foreground text-[11.5px] leading-relaxed">
                        {item.targetBenchmark}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="font-mono font-bold text-foreground">{item.points || 5}</span>
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleTermStatus(item)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                            item.status === "Active"
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                              : "bg-slate-500/10 text-slate-500 border-slate-500/20 hover:bg-slate-500/20"
                          }`}
                          title="Click to toggle Active / Inactive"
                        >
                          {item.status === "Active" ? (
                            <ToggleRight className="size-3 text-emerald-600" />
                          ) : (
                            <ToggleLeft className="size-3 text-slate-400" />
                          )}
                          <span>{item.status}</span>
                        </button>
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTerm(item);
                              setIsTermsModalOpen(true);
                            }}
                            className="p-1 rounded-lg hover:bg-muted text-amber-500 hover:text-amber-600 transition cursor-pointer"
                            title="Edit Term"
                          >
                            <Edit className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTerm(item)}
                            className="p-1 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                            title="Delete Term"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Supplier Compliance Modal */}
      <SupplierComplianceModal
        isOpen={isComplianceModalOpen}
        onClose={() => setIsComplianceModalOpen(false)}
        initialData={editingCheckpoint}
        onSaved={() => setCheckpoints(getStoredComplianceCheckpoints())}
      />

      {/* Commercial Terms Modal */}
      <CommercialTermsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
        initialData={editingTerm}
        onSaved={() => setTerms(getStoredCommercialTerms())}
      />
    </div>
  );
}
