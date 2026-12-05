import { useState, useMemo, useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GatePassSidebar } from "@/components/dashboard/GatePassSidebar";
import { GatePassTopbar } from "@/components/dashboard/GatePassTopbar";
import { MasterGatePassPreviewReportModal } from "@/components/gate-pass/MasterGatePassPreviewReportModal";
import { toast } from "sonner";
import {
  ClipboardList,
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
  ChevronDown,
  Check,
  Image as ImageIcon,
  Printer,
} from "lucide-react";
import {
  GatePassRequisition,
  MasterGatePassItem,
  MasterGatePassRequisition,
  GATE_PASS_DEPARTMENTS,
  GATE_PASS_UNITS,
  MASTER_GATE_PASS_TYPES,
  MASTER_GP_STORAGE_KEY,
  idbGetGatePassKey,
  getStoredGatePassRequisitions,
  getStoredMasterGatePassRequisitions,
  setStoredMasterGatePassRequisitions,
  generateNextMasterGatePassNo,
} from "@/lib/gate-pass-data";

export const Route = createFileRoute("/master-gate-pass-requisition")({
  head: () => ({
    meta: [
      { title: "Master Gate Pass Requisition — Gate Pass Management | CRIPTON" },
      {
        name: "description",
        content:
          "Create, draft, submit, view, edit, and manage Master Gate Pass Requisitions linked to approved Gate Pass Requisitions.",
      },
    ],
  }),
  component: MasterGatePassRequisitionPage,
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

export function MasterGatePassRequisitionPage() {
  const [records, setRecords] = useState<MasterGatePassRequisition[]>(() =>
    getStoredMasterGatePassRequisitions()
  );
  const [approvedGatePasses, setApprovedGatePasses] = useState<GatePassRequisition[]>(() =>
    getStoredGatePassRequisitions().filter((r) => r.status === "Approved")
  );

  // Sync from LocalStorage on client mount & storage events
  useEffect(() => {
    const syncMaster = () => setRecords(getStoredMasterGatePassRequisitions());
    const syncApproved = () =>
      setApprovedGatePasses(
        getStoredGatePassRequisitions().filter((r) => r.status === "Approved")
      );
    syncMaster();
    syncApproved();
    void idbGetGatePassKey<MasterGatePassRequisition[]>(MASTER_GP_STORAGE_KEY).then((idbData) => {
      if (idbData && idbData.length > 0) {
        setRecords(idbData);
      }
    });
    window.addEventListener("master_gate_pass_requisitions_updated", syncMaster);
    window.addEventListener("gate_pass_requisitions_updated", syncApproved);
    window.addEventListener("storage", () => {
      syncMaster();
      syncApproved();
    });
    return () => {
      window.removeEventListener("master_gate_pass_requisitions_updated", syncMaster);
      window.removeEventListener("gate_pass_requisitions_updated", syncApproved);
    };
  }, []);

  const [pageMode, setPageMode] = useState<"list" | "create" | "edit" | "view">("list");
  const [selectedRecord, setSelectedRecord] = useState<MasterGatePassRequisition | null>(null);

  // List filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [purposeFilter, setPurposeFilter] = useState<string>("All");

  // Section A: Item Gate Pass Master Info
  const [selectedReqNos, setSelectedReqNos] = useState<string[]>([]);
  const [reqDropdownOpen, setReqDropdownOpen] = useState(false);
  const [reqSearchQuery, setReqSearchQuery] = useState("");
  const reqDropdownRef = useRef<HTMLDivElement>(null);

  const [gatePassDate, setGatePassDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [sendTo, setSendTo] = useState("");
  const [address, setAddress] = useState("");
  const [driverName, setDriverName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [lockNo, setLockNo] = useState("");
  const [challanNo, setChallanNo] = useState("No");
  const [department, setDepartment] = useState("Business Innovation");
  const [gatePassType, setGatePassType] = useState("Returnable");
  const [note, setNote] = useState("");
  const [purpose, setPurpose] = useState<string>("");
  const [returnDate, setReturnDate] = useState("");
  const [status, setStatus] = useState<MasterGatePassRequisition["status"]>("Draft");

  // Section B: Item Gate Pass Details Info (inline table rows)
  const [formItems, setFormItems] = useState<MasterGatePassItem[]>([]);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [previewReportOpen, setPreviewReportOpen] = useState(false);
  const [reportTargetRecord, setReportTargetRecord] =
    useState<Partial<MasterGatePassRequisition> | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (reqDropdownRef.current && !reqDropdownRef.current.contains(e.target as Node)) {
        setReqDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const clearFieldError = (field: string) => {
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const clearItemError = (field: string) => {
    if (itemErrors[field]) {
      setItemErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const resetItemEntryFields = () => {
    setProductDescription("");
    setUom("");
    setProductImage("");
    setProductImageName("");
    setQty("");
    setBagRollQty("");
    setItemRemarks("");
    setSerialNo("");
    setItemErrors({});
  };

  const handleOpenCreate = () => {
    setSelectedRecord(null);
    setSelectedReqNos([]);
    setGatePassDate(new Date().toISOString().split("T")[0]);
    setSendTo("");
    setAddress("");
    setDriverName("");
    setMobileNumber("");
    setVehicleNo("");
    setLockNo("");
    setChallanNo("No");
    setDepartment("Business Innovation");
    setGatePassType("Returnable");
    setNote("");
    setPurpose("");
    setReturnDate("");
    setStatus("Draft");
    setFormItems([]);
    setFormErrors({});
    setPageMode("create");
  };

  const populateFromRecord = (rec: MasterGatePassRequisition) => {
    setSelectedRecord(rec);
    setSelectedReqNos(rec.requisitionNos ? [...rec.requisitionNos] : []);
    setGatePassDate(rec.gatePassDate || new Date().toISOString().split("T")[0]);
    setSendTo(rec.sendTo || "");
    setAddress(rec.address || "");
    setDriverName(rec.driverName || "");
    setMobileNumber(rec.mobileNumber || "");
    setVehicleNo(rec.vehicleNo || "");
    setLockNo(rec.lockNo || "");
    setChallanNo(rec.challanNo || "");
    setDepartment(rec.department || "Business Innovation");
    setGatePassType(rec.gatePassType || "Returnable");
    setNote(rec.note || "");
    setPurpose(rec.purpose || "");
    setReturnDate(rec.returnDate || "");
    setStatus(rec.status || "Draft");
    setFormItems(rec.items ? rec.items.map((it) => ({ ...it })) : []);
    setFormErrors({});
  };

  const handleOpenEdit = (rec: MasterGatePassRequisition) => {
    populateFromRecord(rec);
    setPageMode("edit");
  };

  const handleOpenView = (rec: MasterGatePassRequisition) => {
    populateFromRecord(rec);
    setPageMode("view");
  };

  // Multi-select Requisition No. handler with auto-population & duplicate-free item merging
  const handleToggleRequisitionNo = (reqNo: string) => {
    if (pageMode === "view") return;

    const alreadySelected = selectedReqNos.includes(reqNo);
    if (alreadySelected) {
      setSelectedReqNos((prev) => prev.filter((r) => r !== reqNo));
      setFormItems((prev) => prev.filter((it) => it.sourceRequisitionNo !== reqNo));
      toast.info(`Removed Requisition "${reqNo}" and its linked items.`);
      return;
    }

    const reqObj = approvedGatePasses.find((r) => r.requisitionNo === reqNo);
    if (!reqObj) return;

    const isFirstSelection = selectedReqNos.length === 0;
    setSelectedReqNos((prev) => [...prev, reqNo]);

    // First selection auto-populates Section A fields
    if (isFirstSelection) {
      setSendTo(reqObj.receiverSupplierName || "");
      setAddress(reqObj.address || "");
      setDepartment(reqObj.department || "Business Innovation");
      setGatePassType(reqObj.purpose || "Returnable");
      setReturnDate(reqObj.approxReturnDate || "");
      setPurpose(reqObj.reason || "");
      clearFieldError("sendTo");
      clearFieldError("address");
      clearFieldError("department");
      clearFieldError("gatePassType");
      clearFieldError("purpose");
      clearFieldError("returnDate");
    }

    // Merge items without duplicates
    setFormItems((prev) => {
      const next = [...prev];
      let addedCount = 0;
      (reqObj.items || []).forEach((srcItem) => {
        const isDuplicate = next.some(
          (existing) =>
            (existing.sourceRequisitionNo === reqNo && existing.sourceItemId === srcItem.id) ||
            (existing.productDescription.trim().toLowerCase() ===
              srcItem.productNameDescription.trim().toLowerCase() &&
              existing.serialNo.trim().toLowerCase() ===
                (srcItem.productCodeSerialNo || "").trim().toLowerCase() &&
              existing.uom === srcItem.unit)
        );
        if (!isDuplicate) {
          next.push({
            id: `mgp-item-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
            sourceRequisitionNo: reqNo,
            sourceItemId: srcItem.id,
            productDescription: srcItem.productNameDescription,
            uom: srcItem.unit,
            qty: Number(srcItem.quantity) || 1,
            bagRollQty: 1,
            remarks: srcItem.remarks || "",
            serialNo: srcItem.productCodeSerialNo || "N/A",
          });
          addedCount++;
        }
      });
      if (addedCount > 0) {
        clearFieldError("items");
      }
      return next;
    });

    toast.success(
      isFirstSelection
        ? `Populated Master Info & items from "${reqNo}".`
        : `Merged items from "${reqNo}" without overwriting Master Info.`
    );
  };

  // Add blank editable row directly in the table
  const handleAddItemRow = () => {
    if (pageMode === "view") return;
    const blankRow: MasterGatePassItem = {
      id: `mgp-item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      productDescription: "",
      uom: "",
      qty: 1,
      bagRollQty: 0,
      remarks: "",
      serialNo: "",
    };
    setFormItems((prev) => [...prev, blankRow]);
    clearFieldError("items");
  };

  // Row image upload handler
  const handleRowImageUpload = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFormItems((prev) =>
          prev.map((row, idx) =>
            idx === index
              ? {
                  ...row,
                  productImage: reader.result as string,
                  productImageName: file.name,
                }
              : row
          )
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleItemChange = (
    index: number,
    field: keyof MasterGatePassItem,
    value: string | number
  ) => {
    if (pageMode === "view") return;
    setFormItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const handleRemoveItem = (index: number) => {
    if (pageMode === "view") return;
    setFormItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Validate form
  const validateForm = (isSubmit: boolean): boolean => {
    const errors: Record<string, string> = {};
    if (isSubmit) {
      if (!gatePassDate) errors.gatePassDate = "Gate Pass Date is required.";
      if (!sendTo.trim()) errors.sendTo = "Send To is required.";
      if (!address.trim()) errors.address = "Address is required.";
      if (!challanNo.trim()) errors.challanNo = "Challan No is required.";
      if (!department) errors.department = "Department is required.";
      if (!gatePassType) errors.gatePassType = "Gate Pass Type is required.";
      if (!purpose.trim()) errors.purpose = "Purpose is required.";
      if (gatePassType === "Returnable" && !returnDate) {
        errors.returnDate = "Return Date is required for Returnable Gate Pass.";
      }
      if (formItems.length === 0) {
        errors.items = "Please add at least one item before submitting.";
      }
    } else {
      if (!gatePassDate) errors.gatePassDate = "Gate Pass Date is required.";
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error(
        isSubmit
          ? "Please complete all required fields and add at least one item."
          : "Please fix highlighted fields before saving draft."
      );
      return false;
    }
    return true;
  };

  // Save as Draft or Submit
  const handleSave = (isSubmit: boolean) => {
    if (!validateForm(isSubmit)) return;

    const latest = getStoredMasterGatePassRequisitions();
    const nextStatus: MasterGatePassRequisition["status"] = isSubmit
      ? "Pending Approval"
      : "Draft";

    if (pageMode === "create") {
      const nextNo = generateNextMasterGatePassNo(latest);
      const newRecord: MasterGatePassRequisition = {
        id: `mgp-req-${Date.now()}`,
        masterGatePassNo: nextNo,
        requisitionNos: selectedReqNos,
        gatePassDate,
        sendTo: sendTo.trim() || "Untitled Draft",
        address: address.trim(),
        driverName: driverName.trim(),
        mobileNumber: mobileNumber.trim(),
        vehicleNo: vehicleNo.trim(),
        lockNo: lockNo.trim(),
        challanNo: challanNo.trim(),
        department,
        gatePassType,
        note: note.trim(),
        purpose,
        returnDate,
        items: formItems,
        status: nextStatus,
        createdBy: "Ruhul Amin Saikot",
        createdAt: new Date().toISOString(),
      };
      const updated = [newRecord, ...latest];
      setStoredMasterGatePassRequisitions(updated);
      setRecords(updated);
      toast.success(
        isSubmit
          ? `Master Gate Pass "${nextNo}" submitted successfully!`
          : `Master Gate Pass "${nextNo}" saved as Draft.`
      );
      setPageMode("list");
      return;
    }

    if (pageMode === "edit" && selectedRecord) {
      const updated = latest.map((rec) =>
        rec.id === selectedRecord.id
          ? {
              ...rec,
              requisitionNos: selectedReqNos,
              gatePassDate,
              sendTo: sendTo.trim() || "Untitled Draft",
              address: address.trim(),
              driverName: driverName.trim(),
              mobileNumber: mobileNumber.trim(),
              vehicleNo: vehicleNo.trim(),
              lockNo: lockNo.trim(),
              challanNo: challanNo.trim(),
              department,
              gatePassType,
              note: note.trim(),
              purpose,
              returnDate,
              items: formItems,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : rec
      );
      setStoredMasterGatePassRequisitions(updated);
      setRecords(updated);
      toast.success(
        isSubmit
          ? `Master Gate Pass "${selectedRecord.masterGatePassNo}" submitted successfully!`
          : `Master Gate Pass "${selectedRecord.masterGatePassNo}" draft updated.`
      );
      setPageMode("list");
    }
  };

  const handleDelete = (rec: MasterGatePassRequisition) => {
    if (
      !confirm(
        `Are you sure you want to delete Master Gate Pass "${rec.masterGatePassNo}"?`
      )
    ) {
      return;
    }
    const latest = getStoredMasterGatePassRequisitions();
    const updated = latest.filter((r) => r.id !== rec.id);
    setStoredMasterGatePassRequisitions(updated);
    setRecords(updated);
    toast.success(`Master Gate Pass "${rec.masterGatePassNo}" deleted.`);
  };

  const metrics = useMemo(() => {
    return {
      total: records.length,
      draft: records.filter((r) => r.status === "Draft").length,
      pending: records.filter((r) => r.status === "Pending Approval").length,
      approved: records.filter((r) => r.status === "Approved").length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (statusFilter !== "All" && rec.status !== statusFilter) return false;
      if (purposeFilter !== "All" && rec.purpose !== purposeFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        rec.masterGatePassNo.toLowerCase().includes(q) ||
        rec.sendTo.toLowerCase().includes(q) ||
        rec.challanNo.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q) ||
        (rec.requisitionNos || []).some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [records, searchQuery, statusFilter, purposeFilter]);

  const filteredApprovedReqs = useMemo(() => {
    const q = reqSearchQuery.trim().toLowerCase();
    if (!q) return approvedGatePasses;
    return approvedGatePasses.filter(
      (r) =>
        r.requisitionNo.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.receiverSupplierName.toLowerCase().includes(q)
    );
  }, [approvedGatePasses, reqSearchQuery]);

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
                <ClipboardList className="size-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-amber-600 dark:text-amber-400 tracking-wider">
                    Master Gate Pass Requisition
                  </span>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="text-xs text-muted-foreground font-semibold">
                    {pageMode === "list"
                      ? "Master Gate Pass Register"
                      : pageMode === "view"
                        ? "Master Gate Pass Details"
                        : "Master Gate Pass Form"}
                  </span>
                </div>
                <h1 className="text-xl font-black text-foreground tracking-tight">
                  {pageMode === "list"
                    ? "Master Gate Pass Requisitions"
                    : pageMode === "view"
                      ? `Master Gate Pass: ${selectedRecord?.masterGatePassNo}`
                      : pageMode === "create"
                        ? "Create Master Gate Pass"
                        : `Edit Master Gate Pass: ${selectedRecord?.masterGatePassNo}`}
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
                <span>Create Master Gate Pass</span>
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
                      Total Master GPs
                    </div>
                    <div className="text-xl font-black text-foreground mt-0.5">{metrics.total}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                    <ClipboardList className="size-4" />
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
                        placeholder="Search MGP No, Req No, Send To..."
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

                    <select
                      value={purposeFilter}
                      onChange={(e) => setPurposeFilter(e.target.value)}
                      className="h-8 px-2 rounded-lg border border-border/80 bg-background text-[11px] font-bold text-muted-foreground focus:border-amber-500 outline-none"
                    >
                      <option value="All">All Purposes</option>
                      <option value="Returnable">Returnable</option>
                      <option value="Non-Returnable">Non-Returnable</option>
                    </select>
                  </div>

                  <div className="text-xs text-muted-foreground font-medium">
                    Showing <span className="font-bold text-foreground">{filteredRecords.length}</span> records
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/50 border-b border-border/70 text-[11px] font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="py-3 px-3.5">MGP Number</th>
                        <th className="py-3 px-3.5">Date</th>
                        <th className="py-3 px-3.5">Linked Req Nos.</th>
                        <th className="py-3 px-3.5">Send To</th>
                        <th className="py-3 px-3.5">Challan No</th>
                        <th className="py-3 px-3.5">Department</th>
                        <th className="py-3 px-3.5">Purpose</th>
                        <th className="py-3 px-3.5 text-center">Items</th>
                        <th className="py-3 px-3.5">Status</th>
                        <th className="py-3 px-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {filteredRecords.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="py-12 text-center text-muted-foreground">
                            No Master Gate Pass Requisitions found. Click &ldquo;Create Master Gate Pass&rdquo; to add one.
                          </td>
                        </tr>
                      ) : (
                        filteredRecords.map((rec) => (
                          <tr key={rec.id} className="hover:bg-muted/30 transition-colors">
                            <td className="py-2.5 px-3.5 font-mono font-bold text-foreground whitespace-nowrap">
                              {rec.masterGatePassNo}
                            </td>
                            <td className="py-2.5 px-3.5 text-muted-foreground whitespace-nowrap">
                              {rec.gatePassDate}
                            </td>
                            <td className="py-2.5 px-3.5 font-mono text-[11px]">
                              {rec.requisitionNos?.length > 0 ? rec.requisitionNos.join(", ") : "—"}
                            </td>
                            <td className="py-2.5 px-3.5 font-medium text-foreground max-w-[180px] truncate">
                              {rec.sendTo || "—"}
                            </td>
                            <td className="py-2.5 px-3.5 font-mono whitespace-nowrap">
                              {rec.challanNo || "—"}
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
                            <td className="py-2.5 px-3.5 text-center font-mono font-bold">
                              {rec.items?.length || 0}
                            </td>
                            <td className="py-2.5 px-3.5 whitespace-nowrap">
                              <span
                                className={`text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${
                                  rec.status === "Approved"
                                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                    : rec.status === "Pending Approval"
                                      ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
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
                                  title="Preview Delivery Challan"
                                  className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition cursor-pointer"
                                >
                                  <Printer className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenView(rec)}
                                  title="View"
                                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                  <Eye className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(rec)}
                                  title="Edit"
                                  className="p-1.5 rounded-lg hover:bg-muted text-amber-500 hover:text-amber-600 cursor-pointer"
                                >
                                  <Edit className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(rec)}
                                  title="Delete"
                                  className="p-1.5 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 cursor-pointer"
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
              </div>
            </div>
          )}

          {/* ENTRY FORM VIEW */}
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
                  <span>Back to Master Gate Pass List</span>
                </button>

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

              {/* SECTION A: ITEM GATE PASS MASTER INFO */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                  <ClipboardList className="size-4 text-amber-500" />
                  <h2 className="text-sm font-bold text-foreground">
                    Item Gate Pass Master Info
                  </h2>
                </div>

                {/* Searchable Multi-Select Requisition No. */}
                <div className="space-y-2" ref={reqDropdownRef}>
                  <label className="block text-xs font-bold text-foreground">
                    Requisition No.{" "}
                    <span className="text-[10.5px] font-normal text-muted-foreground">
                      (Approved Gate Pass Requisitions — Multi-select)
                    </span>
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      disabled={pageMode === "view"}
                      onClick={() => {
                        if (pageMode === "view") return;
                        setReqDropdownOpen((prev) => !prev);
                      }}
                      className="w-full min-h-9 px-3 py-1.5 rounded-lg border border-border/80 bg-background text-xs font-medium flex items-center justify-between gap-2 hover:border-amber-500/60 outline-none disabled:opacity-70 cursor-pointer"
                    >
                      <span className="text-muted-foreground truncate">
                        {selectedReqNos.length > 0
                          ? `${selectedReqNos.length} approved requisition(s) selected`
                          : "Search & select approved Gate Pass Requisition(s)..."}
                      </span>
                      <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                    </button>

                    {reqDropdownOpen && pageMode !== "view" && (
                      <div className="absolute left-0 right-0 z-50 mt-1 bg-card border border-border rounded-xl shadow-xl overflow-hidden">
                        <div className="p-2 border-b border-border/70 bg-muted/30">
                          <div className="relative">
                            <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                              type="text"
                              autoFocus
                              value={reqSearchQuery}
                              onChange={(e) => setReqSearchQuery(e.target.value)}
                              placeholder="Search approved requisition no, subject, receiver..."
                              className="w-full pl-8 pr-3 py-1.5 text-xs bg-background border border-border rounded-lg outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>
                        <div className="max-h-56 overflow-y-auto p-1.5 space-y-1">
                          {filteredApprovedReqs.length === 0 ? (
                            <div className="py-4 text-center text-xs text-muted-foreground">
                              No approved Gate Pass Requisitions available.
                            </div>
                          ) : (
                            filteredApprovedReqs.map((req) => {
                              const isChecked = selectedReqNos.includes(req.requisitionNo);
                              return (
                                <button
                                  key={req.id}
                                  type="button"
                                  onClick={() => handleToggleRequisitionNo(req.requisitionNo)}
                                  className={`w-full px-3 py-2 rounded-lg text-left text-xs flex items-center justify-between gap-3 transition cursor-pointer ${
                                    isChecked
                                      ? "bg-amber-500/12 text-amber-700 dark:text-amber-300 font-bold"
                                      : "hover:bg-muted text-foreground"
                                  }`}
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="font-mono font-bold">{req.requisitionNo}</div>
                                    <div className="text-[10.5px] text-muted-foreground truncate">
                                      {req.subject} • {req.receiverSupplierName}
                                    </div>
                                  </div>
                                  <input
                                    type="checkbox"
                                    readOnly
                                    checked={isChecked}
                                    className="accent-amber-500 size-3.5 shrink-0 pointer-events-none"
                                  />
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {selectedReqNos.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedReqNos.map((reqNo) => (
                        <span
                          key={reqNo}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-mono font-bold text-[11px]"
                        >
                          {reqNo}
                          {pageMode !== "view" && (
                            <button
                              type="button"
                              onClick={() => handleToggleRequisitionNo(reqNo)}
                              className="hover:text-rose-500 cursor-pointer"
                            >
                              <X className="size-3" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Master Info Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Gate Pass Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      disabled={pageMode === "view"}
                      value={gatePassDate}
                      onChange={(e) => {
                        setGatePassDate(e.target.value);
                        clearFieldError("gatePassDate");
                      }}
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.gatePassDate ? "border-rose-500" : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.gatePassDate && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.gatePassDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Send To <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={sendTo}
                      onChange={(e) => {
                        setSendTo(e.target.value);
                        clearFieldError("sendTo");
                      }}
                      placeholder="Receiver / Company"
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.sendTo ? "border-rose-500" : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.sendTo && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.sendTo}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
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
                      placeholder="Destination address"
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.address ? "border-rose-500" : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.address && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.address}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Driver Name
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                      placeholder="Driver full name"
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:opacity-70"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Mobile Number
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-mono font-medium focus:border-amber-500 outline-none disabled:opacity-70"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Vehicle No
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={vehicleNo}
                      onChange={(e) => setVehicleNo(e.target.value)}
                      placeholder="e.g. Dhaka Metro-TA-11"
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-mono font-medium focus:border-amber-500 outline-none disabled:opacity-70"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">Lock No</label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={lockNo}
                      onChange={(e) => setLockNo(e.target.value)}
                      placeholder="Seal / Lock no"
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-mono font-medium focus:border-amber-500 outline-none disabled:opacity-70"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Challan No <span className="text-rose-500">*</span>
                    </label>
                    <select
                      disabled={pageMode === "view"}
                      value={challanNo}
                      onChange={(e) => {
                        setChallanNo(e.target.value);
                        clearFieldError("challanNo");
                      }}
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 cursor-pointer ${
                        formErrors.challanNo ? "border-rose-500" : "border-border/80 focus:border-amber-500"
                      }`}
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                    {formErrors.challanNo && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.challanNo}</p>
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
                      searchPlaceholder="Search department..."
                      hasError={Boolean(formErrors.department)}
                    />
                    {formErrors.department && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.department}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Gate Pass Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      disabled={pageMode === "view"}
                      value={gatePassType}
                      onChange={(e) => {
                        setGatePassType(e.target.value);
                        clearFieldError("gatePassType");
                      }}
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:opacity-70 cursor-pointer"
                    >
                      <option value="Returnable">Returnable</option>
                      <option value="Non-Returnable">Non-Returnable</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Purpose <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={purpose}
                      onChange={(e) => {
                        setPurpose(e.target.value);
                        clearFieldError("purpose");
                      }}
                      placeholder="Purpose / reason from requisition"
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.purpose ? "border-rose-500" : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.purpose && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.purpose}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Return Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      disabled={pageMode === "view"}
                      value={returnDate}
                      onChange={(e) => {
                        setReturnDate(e.target.value);
                        clearFieldError("returnDate");
                      }}
                      className={`w-full h-8.5 px-3 rounded-lg border bg-background text-xs font-medium outline-none disabled:opacity-70 ${
                        formErrors.returnDate ? "border-rose-500" : "border-border/80 focus:border-amber-500"
                      }`}
                    />
                    {formErrors.returnDate && (
                      <p className="text-[10px] text-rose-500 mt-1">{formErrors.returnDate}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold mb-1 text-foreground">Note</label>
                    <input
                      type="text"
                      disabled={pageMode === "view"}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Additional notes..."
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:opacity-70"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION B: ITEM GATE PASS DETAILS INFO (Direct Inline Editable Table) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <Layers className="size-4 text-amber-500" />
                    <h2 className="text-sm font-bold text-foreground">
                      Item Gate Pass Details Info
                    </h2>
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
                  <table className="w-full text-left text-xs min-w-[960px]">
                    <thead className="bg-muted/50 border-b border-border/70 text-[11px] font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="py-2.5 px-3 w-12">SL</th>
                        <th className="py-2.5 px-3">Product Description *</th>
                        <th className="py-2.5 px-3 w-32">UOM *</th>
                        <th className="py-2.5 px-3 w-28 text-center">Image</th>
                        <th className="py-2.5 px-3 w-24 text-right">Qty *</th>
                        <th className="py-2.5 px-3 w-24 text-right">Bag/Roll Qty *</th>
                        <th className="py-2.5 px-3 w-36">Serial No *</th>
                        <th className="py-2.5 px-3">Remarks</th>
                        {pageMode !== "view" && (
                          <th className="py-2.5 px-3 w-16 text-right">Action</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {formItems.length === 0 ? (
                        <tr>
                          <td
                            colSpan={pageMode !== "view" ? 9 : 8}
                            className="py-8 text-center text-muted-foreground text-xs"
                          >
                            No items added yet. Select an approved Requisition No. above or click &ldquo;Add Item&rdquo; to insert a row.
                          </td>
                        </tr>
                      ) : (
                        formItems.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-muted/25">
                            <td className="py-2 px-3 font-bold text-muted-foreground">{idx + 1}</td>
                            <td className="py-2 px-3">
                              {pageMode === "view" ? (
                                <span className="font-semibold text-foreground">
                                  {item.productDescription}
                                </span>
                              ) : (
                                <input
                                  type="text"
                                  value={item.productDescription}
                                  onChange={(e) =>
                                    handleItemChange(idx, "productDescription", e.target.value)
                                  }
                                  placeholder="Product description"
                                  className="w-full h-8 px-2 rounded-md border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none"
                                />
                              )}
                            </td>
                            <td className="py-2 px-3">
                              {pageMode === "view" ? (
                                <span className="font-semibold">{item.uom}</span>
                              ) : (
                                <FilterableSelect
                                  value={item.uom}
                                  onChange={(val) => handleItemChange(idx, "uom", val)}
                                  options={GATE_PASS_UNITS}
                                  placeholder="Select..."
                                  searchPlaceholder="Filter UOM..."
                                  className="h-8"
                                />
                              )}
                            </td>
                            <td className="py-2 px-3 text-center">
                              <div className="flex flex-col items-center gap-1">
                                {item.productImage ? (
                                  <img
                                    src={item.productImage}
                                    alt={item.productDescription}
                                    className="size-8 rounded object-cover border border-border mx-auto"
                                  />
                                ) : (
                                  <span className="inline-flex items-center justify-center size-7 rounded bg-muted/50 text-muted-foreground">
                                    <ImageIcon className="size-3.5" />
                                  </span>
                                )}
                                {pageMode !== "view" && (
                                  <label className="text-[10px] font-semibold text-amber-600 hover:underline cursor-pointer">
                                    Upload
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => handleRowImageUpload(idx, e)}
                                      className="hidden"
                                    />
                                  </label>
                                )}
                              </div>
                            </td>
                            <td className="py-2 px-3 text-right">
                              {pageMode === "view" ? (
                                <span className="font-mono font-bold">{item.qty}</span>
                              ) : (
                                <input
                                  type="number"
                                  min="0.01"
                                  step="any"
                                  value={item.qty}
                                  onChange={(e) =>
                                    handleItemChange(idx, "qty", Number(e.target.value) || 0)
                                  }
                                  className="w-full h-8 px-2 rounded-md border border-border/80 bg-background text-xs font-mono font-bold text-right focus:border-amber-500 outline-none"
                                />
                              )}
                            </td>
                            <td className="py-2 px-3 text-right">
                              {pageMode === "view" ? (
                                <span className="font-mono font-bold">{item.bagRollQty}</span>
                              ) : (
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={item.bagRollQty}
                                  onChange={(e) =>
                                    handleItemChange(idx, "bagRollQty", Number(e.target.value) || 0)
                                  }
                                  className="w-full h-8 px-2 rounded-md border border-border/80 bg-background text-xs font-mono font-bold text-right focus:border-amber-500 outline-none"
                                />
                              )}
                            </td>
                            <td className="py-2 px-3">
                              {pageMode === "view" ? (
                                <span className="font-mono">{item.serialNo}</span>
                              ) : (
                                <input
                                  type="text"
                                  value={item.serialNo}
                                  onChange={(e) =>
                                    handleItemChange(idx, "serialNo", e.target.value)
                                  }
                                  placeholder="Serial no"
                                  className="w-full h-8 px-2 rounded-md border border-border/80 bg-background text-xs font-mono font-medium focus:border-amber-500 outline-none"
                                />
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
                                  className="w-full h-8 px-2 rounded-md border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none"
                                />
                              )}
                            </td>
                            {pageMode !== "view" && (
                              <td className="py-2 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(idx)}
                                  className="p-1 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                                  title="Delete row"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* BOTTOM ACTIONS */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/70">
                <button
                  type="button"
                  onClick={() => {
                    setReportTargetRecord({
                      masterGatePassNo: selectedRecord?.masterGatePassNo || "DRAFT",
                      requisitionNos: selectedReqNos,
                      gatePassDate,
                      sendTo,
                      address,
                      driverName,
                      mobileNumber,
                      vehicleNo,
                      lockNo,
                      challanNo,
                      department,
                      gatePassType,
                      note,
                      purpose,
                      returnDate,
                      items: formItems,
                      status,
                      createdBy: selectedRecord?.createdBy || "Ruhul Amin Saikot",
                      createdByDesignation: selectedRecord?.createdByDesignation || "Deputy Manager",
                      checkedBy: selectedRecord?.checkedBy,
                      checkedByDesignation: selectedRecord?.checkedByDesignation,
                      checkedAt: selectedRecord?.checkedAt,
                    });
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

      <MasterGatePassPreviewReportModal
        isOpen={previewReportOpen}
        onClose={() => setPreviewReportOpen(false)}
        data={reportTargetRecord}
      />
    </div>
  );
}
