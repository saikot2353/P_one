import { useState, useMemo, useEffect, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GatePassSidebar } from "@/components/dashboard/GatePassSidebar";
import { GatePassTopbar } from "@/components/dashboard/GatePassTopbar";
import { GatePassPreviewReportModal } from "@/components/gate-pass/GatePassPreviewReportModal";
import { toast } from "sonner";
import {
  FileText,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Send,
  Save,
  ArrowLeft,
  Layers,
  Printer,
  ChevronDown,
  Check,
} from "lucide-react";
import {
  GatePassItem,
  GatePassRequisition,
  GATE_PASS_DEPARTMENTS,
  GATE_PASS_UNITS,
  getStoredGatePassRequisitions,
  setStoredGatePassRequisitions,
  generateNextGatePassReqNo,
} from "@/lib/gate-pass-data";

interface GatePassSearch {
  action?: "list" | "create" | "edit" | "view";
  id?: string;
}

export const Route = createFileRoute("/gate-pass-requisition")({
  validateSearch: (search: Record<string, unknown>): GatePassSearch => ({
    action: search.action as "list" | "create" | "edit" | "view" | undefined,
    id: search.id as string | undefined,
  }),
  head: () => ({
    meta: [
      { title: "Gate Pass Requisitions — Gate Pass Management | CRIPTON" },
      {
        name: "description",
        content: "Create, draft, submit, view, edit, and track Gate Pass Requisitions.",
      },
    ],
  }),
  component: GatePassRequisitionPage,
});

interface FilterableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
}

function FilterableSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  disabled = false,
  hasError = false,
  className = "h-8.5",
}: FilterableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          setOpen((prev) => !prev);
          setQuery("");
        }}
        className={`w-full px-2.5 rounded-lg border bg-background text-xs font-medium flex items-center justify-between gap-1.5 outline-none transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer ${className} ${
          hasError
            ? "border-rose-500 focus:border-rose-500"
            : open
              ? "border-amber-500 ring-2 ring-amber-500/15"
              : "border-border/80 hover:border-amber-500/60"
        }`}
      >
        <span className={`truncate ${value ? "text-foreground" : "text-muted-foreground"}`}>
          {value || placeholder}
        </span>
        <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 z-50 mt-1 min-w-[180px] bg-card border border-border rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="p-1.5 border-b border-border/70 bg-muted/30">
            <div className="relative">
              <Search className="size-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-7 pr-2 py-1 text-xs bg-background border border-border rounded-md outline-none focus:border-amber-500"
              />
            </div>
          </div>
          <div className="max-h-48 overflow-y-auto p-1 space-y-0.5">
            {filtered.length === 0 ? (
              <div className="py-3 text-center text-[11px] text-muted-foreground">
                No matches found
              </div>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt === value;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-md text-xs text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                      isSelected
                        ? "bg-amber-500/12 text-amber-600 dark:text-amber-400 font-bold"
                        : "hover:bg-muted text-foreground"
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {isSelected && <Check className="size-3 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function GatePassRequisitionPage() {
  const searchParams = Route.useSearch();
  const navigate = useNavigate();

  // Requisitions state backed by LocalStorage
  const [requisitions, setRequisitions] = useState<GatePassRequisition[]>(() =>
    getStoredGatePassRequisitions()
  );

  // Sync from LocalStorage on client mount (fixes SSR hydration mismatch) and storage events
  useEffect(() => {
    const sync = () => setRequisitions(getStoredGatePassRequisitions());
    sync();
    window.addEventListener("gate_pass_requisitions_updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("gate_pass_requisitions_updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Page view mode
  const [pageMode, setPageMode] = useState<"list" | "create" | "edit" | "view">(
    searchParams.action || "list"
  );
  const [selectedRecord, setSelectedRecord] = useState<GatePassRequisition | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [purposeFilter, setPurposeFilter] = useState<string>("All");
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");

  // Requisition Info Form State
  const [purpose, setPurpose] = useState<"Returnable" | "Non-Returnable">("Returnable");
  const [subject, setSubject] = useState("");
  const [department, setDepartment] = useState("Business Innovation");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [receivedBy, setReceivedBy] = useState("");
  const [approxReturnDate, setApproxReturnDate] = useState("");
  const [receiverSupplierName, setReceiverSupplierName] = useState("");
  const [address, setAddress] = useState("");
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState<GatePassRequisition["status"]>("Draft");

  // Direct Inline Editable Item Rows
  const [formItems, setFormItems] = useState<GatePassItem[]>([]);

  // Field-wise Errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Preview Report State
  const [previewReportOpen, setPreviewReportOpen] = useState(false);
  const [reportTargetRecord, setReportTargetRecord] = useState<Partial<GatePassRequisition> | null>(
    null
  );

  const clearFieldError = (field: string) => {
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const populateFormFromRecord = (rec: GatePassRequisition) => {
    setSelectedRecord(rec);
    setPurpose(rec.purpose || "Returnable");
    setSubject(rec.subject || "");
    setDepartment(rec.department || "Business Innovation");
    setDate(rec.date || new Date().toISOString().split("T")[0]);
    setReceivedBy(rec.receivedBy || "");
    setApproxReturnDate(rec.approxReturnDate || "");
    setReceiverSupplierName(rec.receiverSupplierName || "");
    setAddress(rec.address || "");
    setReason(rec.reason || "");
    setStatus(rec.status || "Draft");
    setFormItems(rec.items ? rec.items.map((it) => ({ ...it })) : []);
    setFormErrors({});
  };

  const handleOpenCreate = () => {
    setSelectedRecord(null);
    setPurpose("Returnable");
    setSubject("");
    setDepartment("Business Innovation");
    setDate(new Date().toISOString().split("T")[0]);
    setReceivedBy("");
    setApproxReturnDate("");
    setReceiverSupplierName("");
    setAddress("");
    setReason("");
    setStatus("Draft");
    setFormItems([]);
    setFormErrors({});
    setPageMode("create");
  };

  const handleOpenEdit = (rec: GatePassRequisition) => {
    populateFormFromRecord(rec);
    setPageMode("edit");
  };

  const handleOpenView = (rec: GatePassRequisition) => {
    populateFormFromRecord(rec);
    setPageMode("view");
  };

  useEffect(() => {
    if (searchParams.action) {
      if (searchParams.action === "create") {
        handleOpenCreate();
      } else if (
        (searchParams.action === "edit" || searchParams.action === "view") &&
        searchParams.id
      ) {
        const latest = getStoredGatePassRequisitions();
        const found = latest.find((r) => r.id === searchParams.id);
        if (found) {
          populateFormFromRecord(found);
          setPageMode(searchParams.action);
        } else {
          toast.error("Requested Gate Pass Requisition was not found.");
          setPageMode("list");
        }
      } else if (searchParams.action === "list") {
        setPageMode("list");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.action, searchParams.id]);

  // Summary metrics for List View
  const metrics = useMemo(() => {
    return {
      total: requisitions.length,
      draft: requisitions.filter((r) => r.status === "Draft").length,
      pending: requisitions.filter((r) => r.status === "Pending Approval").length,
      approved: requisitions.filter((r) => r.status === "Approved").length,
    };
  }, [requisitions]);

  // Filtered list
  const filteredRequisitions = useMemo(() => {
    return requisitions.filter((rec) => {
      if (statusFilter !== "All" && rec.status !== statusFilter) return false;
      if (purposeFilter !== "All" && rec.purpose !== purposeFilter) return false;
      if (departmentFilter !== "All" && rec.department !== departmentFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        rec.requisitionNo.toLowerCase().includes(q) ||
        rec.subject.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q) ||
        rec.receiverSupplierName.toLowerCase().includes(q) ||
        (rec.receivedBy && rec.receivedBy.toLowerCase().includes(q))
      );
    });
  }, [requisitions, searchQuery, statusFilter, purposeFilter, departmentFilter]);

  const totalItemQuantity = useMemo(() => {
    return formItems.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
  }, [formItems]);

  // Add blank editable row directly in the table
  const handleAddItemRow = () => {
    if (pageMode === "view") return;
    const blankRow: GatePassItem = {
      id: `gp-item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      productNameDescription: "",
      productCodeSerialNo: "",
      unit: "",
      quantity: 1,
      remarks: "",
    };
    setFormItems((prev) => [...prev, blankRow]);
    clearFieldError("items");
  };

  // Direct inline cell update
  const handleItemChange = (
    index: number,
    field: keyof GatePassItem,
    value: string | number
  ) => {
    if (pageMode === "view") return;
    setFormItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
    clearFieldError(`item_${index}_${field}`);
    clearFieldError("items");
  };

  const handleRemoveItemRow = (index: number) => {
    if (pageMode === "view") return;
    setFormItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Validate form for Submit (strict) or Draft (minimal)
  const validateForm = (isSubmit: boolean): boolean => {
    const errors: Record<string, string> = {};

    if (isSubmit) {
      if (!purpose) errors.purpose = "Purpose is required.";
      if (!subject.trim()) errors.subject = "Subject is required.";
      if (!department) errors.department = "Department is required.";
      if (!date) errors.date = "Date is required.";
      if (purpose === "Returnable" && !approxReturnDate) {
        errors.approxReturnDate = "Approx. Return Date is required for Returnable items.";
      }
      if (!receiverSupplierName.trim()) {
        errors.receiverSupplierName = "Name of Receiver / Supplier is required.";
      }
      if (!address.trim()) errors.address = "Address is required.";
      if (!reason.trim()) errors.reason = "Reason is required.";
      if (formItems.length === 0) {
        errors.items = "Please add at least one item row before submitting.";
      } else {
        formItems.forEach((item, idx) => {
          if (!item.productNameDescription.trim()) {
            errors[`item_${idx}_productNameDescription`] = "Required";
          }
          if (!item.unit) {
            errors[`item_${idx}_unit`] = "Required";
          }
          if (!item.quantity || Number(item.quantity) <= 0) {
            errors[`item_${idx}_quantity`] = "> 0";
          }
        });
      }
    } else {
      if (!date) errors.date = "Date is required.";
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error(
        isSubmit
          ? "Please complete all required fields and valid item rows before submitting."
          : "Please fix the highlighted fields before saving draft."
      );
      return false;
    }
    return true;
  };

  // Save as Draft or Submit
  const handleSave = (isSubmit: boolean) => {
    if (!validateForm(isSubmit)) return;

    const latest = getStoredGatePassRequisitions();
    const nextStatus: GatePassRequisition["status"] = isSubmit ? "Pending Approval" : "Draft";
    const normalizedItems = formItems.map((it) => ({
      ...it,
      productNameDescription: it.productNameDescription.trim(),
      productCodeSerialNo: it.productCodeSerialNo.trim(),
      quantity: Number(it.quantity) || 0,
      remarks: it.remarks.trim(),
    }));

    if (pageMode === "create") {
      const nextReqNo = generateNextGatePassReqNo(latest);
      const newRecord: GatePassRequisition = {
        id: `gp-req-${Date.now()}`,
        requisitionNo: nextReqNo,
        subject: subject.trim() || "Untitled Draft Requisition",
        department: department || "Business Innovation",
        date,
        receivedBy: receivedBy.trim(),
        purpose,
        approxReturnDate: purpose === "Returnable" ? approxReturnDate : undefined,
        receiverSupplierName: receiverSupplierName.trim(),
        address: address.trim(),
        reason: reason.trim(),
        items: normalizedItems,
        status: nextStatus,
        createdBy: "Ruhul Amin Saikot",
        createdByDesignation: "Deputy Manager",
        createdAt: new Date().toISOString(),
      };
      const updated = [newRecord, ...latest];
      setStoredGatePassRequisitions(updated);
      setRequisitions(updated);
      toast.success(
        isSubmit
          ? `Gate Pass Requisition "${nextReqNo}" submitted successfully!`
          : `Gate Pass Requisition "${nextReqNo}" saved as Draft.`
      );
      setPageMode("list");
      navigate({ to: "/gate-pass-requisition", search: {} });
      return;
    }

    if (pageMode === "edit" && selectedRecord) {
      const updated = latest.map((rec) =>
        rec.id === selectedRecord.id
          ? {
              ...rec,
              subject: subject.trim() || "Untitled Draft Requisition",
              department,
              date,
              receivedBy: receivedBy.trim(),
              purpose,
              approxReturnDate: purpose === "Returnable" ? approxReturnDate : undefined,
              receiverSupplierName: receiverSupplierName.trim(),
              address: address.trim(),
              reason: reason.trim(),
              items: normalizedItems,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : rec
      );
      setStoredGatePassRequisitions(updated);
      setRequisitions(updated);
      toast.success(
        isSubmit
          ? `Gate Pass Requisition "${selectedRecord.requisitionNo}" submitted successfully!`
          : `Gate Pass Requisition "${selectedRecord.requisitionNo}" draft updated.`
      );
      setPageMode("list");
      navigate({ to: "/gate-pass-requisition", search: {} });
    }
  };

  // Delete record from Local Storage
  const handleDelete = (rec: GatePassRequisition) => {
    if (!confirm(`Are you sure you want to delete Gate Pass Requisition "${rec.requisitionNo}"?`)) {
      return;
    }
    const latest = getStoredGatePassRequisitions();
    const updated = latest.filter((r) => r.id !== rec.id);
    setStoredGatePassRequisitions(updated);
    setRequisitions(updated);
    toast.success(`Gate Pass Requisition "${rec.requisitionNo}" deleted.`);
  };

  // Current form snapshot for Preview Report
  const currentFormPreviewData: Partial<GatePassRequisition> = {
    requisitionNo: selectedRecord?.requisitionNo || "DRAFT",
    subject,
    department,
    date,
    receivedBy,
    purpose,
    approxReturnDate: purpose === "Returnable" ? approxReturnDate : undefined,
    receiverSupplierName,
    address,
    reason,
    items: formItems,
    status,
    createdBy: selectedRecord?.createdBy || "Ruhul Amin Saikot",
    createdByDesignation: selectedRecord?.createdByDesignation || "Deputy Manager",
    createdAt: selectedRecord?.createdAt || new Date().toISOString(),
    checkedBy: selectedRecord?.checkedBy,
    checkedByDesignation: selectedRecord?.checkedByDesignation,
    checkedByDepartment: selectedRecord?.checkedByDepartment,
    checkedAt: selectedRecord?.checkedAt,
  };

  return (
    <div className="flex h-screen bg-background font-sans antialiased text-foreground overflow-hidden">
      <GatePassSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <GatePassTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-4 rounded-2xl border border-border/80 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <FileText className="size-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-amber-600 dark:text-amber-400 tracking-wider">
                    Gate Pass Requisition
                  </span>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="text-xs text-muted-foreground font-semibold">
                    {pageMode === "list"
                      ? "Requisition Register"
                      : pageMode === "view"
                        ? "Requisition Details"
                        : "Requisition Form"}
                  </span>
                </div>
                <h1 className="text-xl font-black text-foreground tracking-tight">
                  {pageMode === "list"
                    ? "Gate Pass Requisitions"
                    : pageMode === "view"
                      ? `Requisition: ${selectedRecord?.requisitionNo}`
                      : pageMode === "create"
                        ? "New Gate Pass Requisition"
                        : `Edit Gate Pass Requisition: ${selectedRecord?.requisitionNo}`}
                </h1>
              </div>
            </div>

            {pageMode === "list" && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer self-start sm:self-auto"
              >
                <Plus className="size-4" />
                <span>Create Gate Pass Requisition</span>
              </button>
            )}
          </div>

          {/* LIST VIEW */}
          {pageMode === "list" && (
            <div className="space-y-6">
              {/* Summary Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Total Requisitions
                    </div>
                    <div className="text-xl font-black text-foreground mt-0.5">{metrics.total}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                    <FileText className="size-4" />
                  </div>
                </div>

                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Drafts
                    </div>
                    <div className="text-xl font-black text-slate-600 dark:text-slate-300 mt-0.5">
                      {metrics.draft}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-500/10 text-slate-500">
                    <Clock className="size-4" />
                  </div>
                </div>

                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Pending Approval
                    </div>
                    <div className="text-xl font-black text-blue-600 dark:text-blue-400 mt-0.5">
                      {metrics.pending}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                    <Clock className="size-4" />
                  </div>
                </div>

                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Approved
                    </div>
                    <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {metrics.approved}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                    <CheckCircle2 className="size-4" />
                  </div>
                </div>
              </div>

              {/* Filters & Table Console */}
              <div className="bg-card rounded-2xl border border-border/80 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-border/70 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                    <div className="relative w-full sm:w-64">
                      <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Req No, Subject, Receiver..."
                        className="w-full pl-8.5 pr-8 h-8.5 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <X className="size-3" />
                        </button>
                      )}
                    </div>

                    {/* Status filter */}
                    <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg border border-border/60">
                      {["All", "Draft", "Pending Approval", "Approved"].map((st) => (
                        <button
                          type="button"
                          key={st}
                          onClick={() => setStatusFilter(st)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                            statusFilter === st
                              ? "bg-card text-amber-500 shadow-2xs font-extrabold"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    {/* Purpose filter */}
                    <select
                      value={purposeFilter}
                      onChange={(e) => setPurposeFilter(e.target.value)}
                      className="h-8 px-2 rounded-lg border border-border/80 bg-background text-[11px] font-bold text-muted-foreground focus:border-amber-500 outline-none"
                    >
                      <option value="All">All Purposes</option>
                      <option value="Returnable">Returnable</option>
                      <option value="Non-Returnable">Non-Returnable</option>
                    </select>

                    {/* Department filter */}
                    <select
                      value={departmentFilter}
                      onChange={(e) => setDepartmentFilter(e.target.value)}
                      className="h-8 px-2 rounded-lg border border-border/80 bg-background text-[11px] font-bold text-muted-foreground focus:border-amber-500 outline-none"
                    >
                      <option value="All">All Departments</option>
                      {GATE_PASS_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-xs text-muted-foreground font-medium">
                    Showing{" "}
                    <span className="font-bold text-foreground">
                      {filteredRequisitions.length}
                    </span>{" "}
                    Gate Pass records
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/50 border-b border-border/70 text-[11px] font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="py-3 px-3.5">Req Number</th>
                        <th className="py-3 px-3.5">Date</th>
                        <th className="py-3 px-3.5">Subject</th>
                        <th className="py-3 px-3.5">Department</th>
                        <th className="py-3 px-3.5">Purpose</th>
                        <th className="py-3 px-3.5">Receiver / Supplier</th>
                        <th className="py-3 px-3.5 text-center">Items</th>
                        <th className="py-3 px-3.5">Status</th>
                        <th className="py-3 px-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {filteredRequisitions.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-12 text-center text-muted-foreground">
                            No Gate Pass Requisitions found matching your filters.
                          </td>
                        </tr>
                      ) : (
                        filteredRequisitions.map((rec) => {
                          const totalQty = (rec.items || []).reduce(
                            (sum, it) => sum + (Number(it.quantity) || 0),
                            0
                          );
                          return (
                            <tr key={rec.id} className="hover:bg-muted/30 transition-colors">
                              <td className="py-2.5 px-3.5 font-mono font-bold text-foreground whitespace-nowrap">
                                {rec.requisitionNo}
                              </td>
                              <td className="py-2.5 px-3.5 text-muted-foreground whitespace-nowrap">
                                {rec.date}
                              </td>
                              <td
                                className="py-2.5 px-3.5 font-medium text-foreground max-w-[220px] truncate"
                                title={rec.subject}
                              >
                                {rec.subject}
                              </td>
                              <td className="py-2.5 px-3.5 whitespace-nowrap">{rec.department}</td>
                              <td className="py-2.5 px-3.5 whitespace-nowrap">
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                    rec.purpose === "Returnable"
                                      ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                      : "bg-slate-500/10 text-slate-600 border-slate-500/20"
                                  }`}
                                >
                                  {rec.purpose}
                                </span>
                              </td>
                              <td
                                className="py-2.5 px-3.5 max-w-[180px] truncate"
                                title={rec.receiverSupplierName}
                              >
                                {rec.receiverSupplierName || "—"}
                              </td>
                              <td className="py-2.5 px-3.5 text-center font-mono whitespace-nowrap">
                                <span className="font-bold text-foreground">
                                  {rec.items?.length || 0}
                                </span>{" "}
                                <span className="text-[10.5px] text-muted-foreground">
                                  ({totalQty})
                                </span>
                              </td>
                              <td className="py-2.5 px-3.5 whitespace-nowrap">
                                <span
                                  className={`text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${
                                    rec.status === "Approved"
                                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                                      : rec.status === "Pending Approval"
                                        ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                                        : rec.status === "Returned"
                                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                                          : rec.status === "Rejected"
                                            ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                                            : "bg-slate-500/10 text-slate-500 border-slate-500/20"
                                  }`}
                                >
                                  {rec.status}
                                </span>
                              </td>
                              <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReportTargetRecord(rec);
                                      setPreviewReportOpen(true);
                                    }}
                                    title="Preview Report"
                                    className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition cursor-pointer"
                                  >
                                    <Printer className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenView(rec)}
                                    title="View Requisition"
                                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                                  >
                                    <Eye className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(rec)}
                                    title="Edit Requisition"
                                    className="p-1.5 rounded-lg hover:bg-muted text-amber-500 hover:text-amber-600 cursor-pointer"
                                  >
                                    <Edit className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(rec)}
                                    title="Delete Requisition"
                                    className="p-1.5 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 cursor-pointer"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* DEDICATED FORM VIEW (Create / Edit / View) */}
          {pageMode !== "list" && (
            <div className="bg-card rounded-2xl border border-border/80 p-5 lg:p-7 shadow-xs space-y-7">
              {/* Top Navigation Row */}
              <div className="flex items-center justify-between pb-4 border-b border-border/70">
                <button
                  type="button"
                  onClick={() => setPageMode("list")}
                  className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
                >
                  <ArrowLeft className="size-4" />
                  <span>Back to Requisitions</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReportTargetRecord(currentFormPreviewData);
                      setPreviewReportOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition cursor-pointer"
                    title="Preview Gate Pass Report"
                  >
                    <Printer className="size-3.5" />
                    <span>Preview Report</span>
                  </button>
                  {pageMode === "view" && selectedRecord && (
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(selectedRecord)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition cursor-pointer"
                    >
                      <Edit className="size-3.5" />
                      <span>Edit</span>
                    </button>
                  )}
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                      status === "Approved"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : status === "Pending Approval"
                          ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                          : "bg-slate-500/10 text-slate-500 border-slate-500/20"
                    }`}
                  >
                    Status: {status}
                  </span>
                </div>
              </div>

              {/* SECTION 1: REQUISITION INFO (5 columns per row) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                  <FileText className="size-4 text-amber-500" />
                  <h2 className="text-sm font-bold text-foreground">Requisition Info</h2>
                </div>

                {/* Row 1 (5 columns): Purpose*, Subject*, Department*, Date*, Received By */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Purpose <span className="text-rose-500">*</span>
                    </label>
                    <div className="h-8.5 px-2.5 rounded-lg border border-border/80 bg-background flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="gp-purpose"
                          disabled={pageMode === "view"}
                          checked={purpose === "Returnable"}
                          onChange={() => {
                            setPurpose("Returnable");
                            clearFieldError("purpose");
                          }}
                          className="accent-amber-500 size-3.5 cursor-pointer"
                        />
                        <span>Returnable</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="gp-purpose"
                          disabled={pageMode === "view"}
                          checked={purpose === "Non-Returnable"}
                          onChange={() => {
                            setPurpose("Non-Returnable");
                            clearFieldError("purpose");
                            clearFieldError("approxReturnDate");
                          }}
                          className="accent-amber-500 size-3.5 cursor-pointer"
                        />
                        <span>Non-Returnable</span>
                      </label>
                    </div>
                    {formErrors.purpose && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.purpose}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Subject <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        clearFieldError("subject");
                      }}
                      placeholder="Enter requisition subject"
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.subject
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.subject && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.subject}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Department <span className="text-rose-500">*</span>
                    </label>
                    <FilterableSelect
                      disabled={pageMode === "view"}
                      value={department}
                      onChange={(val) => {
                        setDepartment(val);
                        clearFieldError("department");
                      }}
                      options={GATE_PASS_DEPARTMENTS}
                      placeholder="Select department..."
                      searchPlaceholder="Search department..."
                      hasError={Boolean(formErrors.department)}
                    />
                    {formErrors.department && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.department}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      disabled={pageMode === "view"}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        clearFieldError("date");
                      }}
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.date
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.date && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.date}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Received By
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={receivedBy}
                      onChange={(e) => setReceivedBy(e.target.value)}
                      placeholder="Person receiving items"
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:opacity-70"
                    />
                  </div>
                </div>

                {/* Row 2 (5 columns): Approx. Return Date* (when Returnable), Name of Receiver / Supplier*, Address*, Reason* */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {purpose === "Returnable" && (
                    <div>
                      <label className="block text-xs font-bold mb-1 text-foreground">
                        Approx. Return Date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        disabled={pageMode === "view"}
                        value={approxReturnDate}
                        onChange={(e) => {
                          setApproxReturnDate(e.target.value);
                          clearFieldError("approxReturnDate");
                        }}
                        className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                          formErrors.approxReturnDate
                            ? "border-rose-500 focus:border-rose-500"
                            : "border-border/80 focus:border-amber-500"
                        }`}
                      />
                      {formErrors.approxReturnDate && (
                        <p className="text-[10px] text-rose-500 mt-1">
                          {formErrors.approxReturnDate}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Name of Receiver / Supplier <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={receiverSupplierName}
                      onChange={(e) => {
                        setReceiverSupplierName(e.target.value);
                        clearFieldError("receiverSupplierName");
                      }}
                      placeholder="Enter receiver or supplier"
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.receiverSupplierName
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.receiverSupplierName && (
                      <p className="text-[10px] text-rose-500 mt-1">
                        {formErrors.receiverSupplierName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        clearFieldError("address");
                      }}
                      placeholder="Enter destination / address"
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.address
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.address && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.address}</p>
                    )}
                  </div>

                  <div
                    className={
                      purpose === "Returnable"
                        ? "sm:col-span-2 md:col-span-3 lg:col-span-2"
                        : "sm:col-span-2 md:col-span-3 lg:col-span-3"
                    }
                  >
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Reason <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={reason}
                      onChange={(e) => {
                        setReason(e.target.value);
                        clearFieldError("reason");
                      }}
                      placeholder="Explain reason for the gate pass requisition..."
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.reason
                          ? "border-rose-500 focus:border-rose-500"
                          : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.reason && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.reason}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 2: ITEM DETAILS (Direct Inline Editable Table Rows) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <Layers className="size-4 text-amber-500" />
                    <h2 className="text-sm font-bold text-foreground">Item Details</h2>
                  </div>

                  {pageMode !== "view" && (
                    <button
                      type="button"
                      onClick={handleAddItemRow}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                      <Plus className="size-3.5" />
                      <span>Add Item</span>
                    </button>
                  )}
                </div>

                {formErrors.items && (
                  <p className="text-xs font-semibold text-rose-500">{formErrors.items}</p>
                )}

                <div className="rounded-xl border border-border/70 overflow-x-auto lg:overflow-visible">
                  <table className="w-full text-left text-xs min-w-[820px]">
                    <thead className="bg-muted/50 border-b border-border/70 text-[11px] font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="py-2.5 px-3 w-12">SL</th>
                        <th className="py-2.5 px-3">Product Name &amp; Description *</th>
                        <th className="py-2.5 px-3 w-48">Product Code / Serial No.</th>
                        <th className="py-2.5 px-3 w-28">Unit *</th>
                        <th className="py-2.5 px-3 w-28 text-right">Quantity *</th>
                        <th className="py-2.5 px-3 w-48">Remarks</th>
                        {pageMode !== "view" && (
                          <th className="py-2.5 px-3 w-16 text-right">Action</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {formItems.length === 0 ? (
                        <tr>
                          <td
                            colSpan={pageMode !== "view" ? 7 : 6}
                            className="py-8 text-center text-muted-foreground text-xs"
                          >
                            No item added yet. Click &ldquo;Add Item&rdquo; to insert a row.
                          </td>
                        </tr>
                      ) : (
                        formItems.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-muted/25">
                            <td className="py-2 px-3 font-bold text-muted-foreground">
                              {idx + 1}
                            </td>
                            <td className="py-2 px-3">
                              {pageMode === "view" ? (
                                <span className="font-semibold text-foreground">
                                  {item.productNameDescription}
                                </span>
                              ) : (
                                <div>
                                  <input
                                    type="text"
                                    value={item.productNameDescription}
                                    onChange={(e) =>
                                      handleItemChange(
                                        idx,
                                        "productNameDescription",
                                        e.target.value
                                      )
                                    }
                                    placeholder="Product name & description"
                                    className={`w-full h-8 px-2.5 rounded-md border bg-background text-xs font-medium outline-none ${
                                      formErrors[`item_${idx}_productNameDescription`]
                                        ? "border-rose-500 focus:border-rose-500"
                                        : "border-border/80 focus:border-amber-500"
                                    }`}
                                  />
                                  {formErrors[`item_${idx}_productNameDescription`] && (
                                    <p className="text-[10px] text-rose-500 mt-0.5">
                                      {formErrors[`item_${idx}_productNameDescription`]}
                                    </p>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-3">
                              {pageMode === "view" ? (
                                <span className="font-mono text-muted-foreground">
                                  {item.productCodeSerialNo || "—"}
                                </span>
                              ) : (
                                <input
                                  type="text"
                                  value={item.productCodeSerialNo}
                                  onChange={(e) =>
                                    handleItemChange(idx, "productCodeSerialNo", e.target.value)
                                  }
                                  placeholder="Code / Serial No."
                                  className="w-full h-8 px-2.5 rounded-md border border-border/80 bg-background text-xs font-mono font-medium focus:border-amber-500 outline-none"
                                />
                              )}
                            </td>
                            <td className="py-2 px-3">
                              {pageMode === "view" ? (
                                <span className="font-semibold">{item.unit}</span>
                              ) : (
                                <div>
                                  <FilterableSelect
                                    value={item.unit}
                                    onChange={(val) => handleItemChange(idx, "unit", val)}
                                    options={GATE_PASS_UNITS}
                                    placeholder="Select..."
                                    searchPlaceholder="Filter unit..."
                                    hasError={Boolean(formErrors[`item_${idx}_unit`])}
                                    className="h-8"
                                  />
                                  {formErrors[`item_${idx}_unit`] && (
                                    <p className="text-[10px] text-rose-500 mt-0.5">
                                      {formErrors[`item_${idx}_unit`]}
                                    </p>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-3 text-right">
                              {pageMode === "view" ? (
                                <span className="font-mono font-bold">{item.quantity}</span>
                              ) : (
                                <div>
                                  <input
                                    type="number"
                                    min="0.01"
                                    step="any"
                                    value={item.quantity === 0 ? "" : item.quantity}
                                    onChange={(e) =>
                                      handleItemChange(
                                        idx,
                                        "quantity",
                                        e.target.value === "" ? 0 : Number(e.target.value)
                                      )
                                    }
                                    placeholder="0"
                                    className={`w-full h-8 px-2.5 rounded-md border bg-background text-xs font-mono font-bold text-right outline-none ${
                                      formErrors[`item_${idx}_quantity`]
                                        ? "border-rose-500 focus:border-rose-500"
                                        : "border-border/80 focus:border-amber-500"
                                    }`}
                                  />
                                  {formErrors[`item_${idx}_quantity`] && (
                                    <p className="text-[10px] text-rose-500 mt-0.5 text-left">
                                      {formErrors[`item_${idx}_quantity`]}
                                    </p>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-3">
                              {pageMode === "view" ? (
                                <span className="text-muted-foreground">
                                  {item.remarks || "—"}
                                </span>
                              ) : (
                                <input
                                  type="text"
                                  value={item.remarks}
                                  onChange={(e) =>
                                    handleItemChange(idx, "remarks", e.target.value)
                                  }
                                  placeholder="Remarks..."
                                  className="w-full h-8 px-2.5 rounded-md border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none"
                                />
                              )}
                            </td>
                            {pageMode !== "view" && (
                              <td className="py-2 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItemRow(idx)}
                                  className="p-1 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                                  title="Remove item"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                    <tfoot className="bg-muted/30 border-t border-border/70 font-bold">
                      <tr>
                        <td
                          colSpan={4}
                          className="py-3 px-3 text-right uppercase text-[11px] text-muted-foreground"
                        >
                          Totals:
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-foreground font-bold">
                          {totalItemQuantity}
                        </td>
                        <td colSpan={pageMode !== "view" ? 2 : 1}></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* BOTTOM ACTIONS */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/70">
                <button
                  type="button"
                  onClick={() => {
                    setReportTargetRecord(currentFormPreviewData);
                    setPreviewReportOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-primary/30 bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition cursor-pointer"
                >
                  <Printer className="size-4" />
                  <span>Preview Report</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPageMode("list")}
                  className="px-4 py-2 rounded-xl border border-border/80 bg-card hover:bg-muted text-foreground text-xs font-bold transition cursor-pointer"
                >
                  {pageMode === "view" ? "Close" : "Cancel"}
                </button>

                {pageMode !== "view" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSave(false)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold transition cursor-pointer"
                    >
                      <Save className="size-4" />
                      <span>Save as Draft</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSave(true)}
                      className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                      <Send className="size-4" />
                      <span>Submit</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Gate Pass Preview Report Modal */}
      <GatePassPreviewReportModal
        isOpen={previewReportOpen}
        onClose={() => setPreviewReportOpen(false)}
        data={reportTargetRecord}
      />
    </div>
  );
}
