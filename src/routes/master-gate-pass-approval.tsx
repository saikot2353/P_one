import { useState, useMemo, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GatePassSidebar } from "@/components/dashboard/GatePassSidebar";
import { GatePassTopbar } from "@/components/dashboard/GatePassTopbar";
import { MasterGatePassPreviewReportModal } from "@/components/gate-pass/MasterGatePassPreviewReportModal";
import { employeesData } from "@/routes/personnel-list";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Search,
  Eye,
  X,
  Printer,
  ShieldCheck,
  RotateCcw,
  XCircle,
  ClipboardList,
  Layers,
  ArrowLeft,
  PlayCircle,
  Building2,
  Calendar,
  MapPin,
  User,
  Phone,
  Briefcase,
  Image as ImageIcon,
} from "lucide-react";
import {
  MasterGatePassRequisition,
  GATE_PASS_DEPARTMENTS,
  MASTER_GP_STORAGE_KEY,
  idbGetGatePassKey,
  getStoredMasterGatePassRequisitions,
  setStoredMasterGatePassRequisitions,
} from "@/lib/gate-pass-data";

export const Route = createFileRoute("/master-gate-pass-approval")({
  head: () => ({
    meta: [
      { title: "Master Gate Pass Approval — Gate Pass Management | CRIPTON" },
      {
        name: "description",
        content: "Review, approve, return, or reject submitted Master Gate Pass Requisitions.",
      },
    ],
  }),
  component: MasterGatePassApprovalPage,
});

export function MasterGatePassApprovalPage() {
  const [records, setRecords] = useState<MasterGatePassRequisition[]>(() =>
    getStoredMasterGatePassRequisitions()
  );

  useEffect(() => {
    const sync = () => setRecords(getStoredMasterGatePassRequisitions());
    sync();
    void idbGetGatePassKey<MasterGatePassRequisition[]>(MASTER_GP_STORAGE_KEY).then((idbData) => {
      if (idbData && idbData.length > 0) {
        setRecords(idbData);
      }
    });
    window.addEventListener("master_gate_pass_requisitions_updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("master_gate_pass_requisitions_updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const submittedRecords = useMemo(() => {
    const nonDrafts = records.filter((r) => r.status !== "Draft");
    return [...nonDrafts].sort((a, b) => {
      if (a.status === "Pending Approval" && b.status !== "Pending Approval") return -1;
      if (a.status !== "Pending Approval" && b.status === "Pending Approval") return 1;
      return (b.createdAt || "").localeCompare(a.createdAt || "");
    });
  }, [records]);

  const [pageMode, setPageMode] = useState<"list" | "view">("list");
  const [selectedRecord, setSelectedRecord] = useState<MasterGatePassRequisition | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");

  const [processModalOpen, setProcessModalOpen] = useState(false);
  const [processTarget, setProcessTarget] = useState<MasterGatePassRequisition | null>(null);
  const [approvalRemarks, setApprovalRemarks] = useState("");

  const [previewReportOpen, setPreviewReportOpen] = useState(false);
  const [reportTargetRecord, setReportTargetRecord] =
    useState<MasterGatePassRequisition | null>(null);

  const metrics = useMemo(() => {
    return {
      pending: submittedRecords.filter((r) => r.status === "Pending Approval").length,
      approved: submittedRecords.filter((r) => r.status === "Approved").length,
      returned: submittedRecords.filter((r) => r.status === "Returned").length,
      rejected: submittedRecords.filter((r) => r.status === "Rejected").length,
    };
  }, [submittedRecords]);

  const filteredRecords = useMemo(() => {
    return submittedRecords.filter((rec) => {
      if (statusFilter !== "All" && rec.status !== statusFilter) return false;
      if (typeFilter !== "All" && rec.gatePassType !== typeFilter) return false;
      if (departmentFilter !== "All" && rec.department !== departmentFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        rec.masterGatePassNo.toLowerCase().includes(q) ||
        rec.sendTo.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q) ||
        rec.challanNo.toLowerCase().includes(q) ||
        (rec.requisitionNos || []).some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [submittedRecords, searchQuery, statusFilter, typeFilter, departmentFilter]);

  const handleOpenProcess = (rec: MasterGatePassRequisition) => {
    setProcessTarget(rec);
    setApprovalRemarks(rec.approvalRemarks || "");
    setProcessModalOpen(true);
  };

  const creatorEmployee = useMemo(() => {
    if (!processTarget) return null;
    const creatorName = (processTarget.createdBy || "").trim().toLowerCase();
    const matched = employeesData.find((emp) => emp.name.toLowerCase() === creatorName);
    if (matched) {
      return {
        name: matched.name,
        designation: matched.designation || "—",
        department: matched.dept || processTarget.department || "—",
        company: matched.company || "Pakiza Software Limited",
        area: matched.area || "—",
        mobile: matched.mobile || matched.phone || matched.officeMob || "—",
      };
    }
    return {
      name: processTarget.createdBy || "Ruhul Amin Saikot",
      designation: processTarget.createdByDesignation || "Deputy Manager",
      department: processTarget.department || "Business Innovation",
      company: "Pakiza Software Limited",
      area: "Dhanmondi",
      mobile: "+88 01711 000000",
    };
  }, [processTarget]);

  const handleDecision = (decision: "Approved" | "Returned" | "Rejected") => {
    if (!processTarget) return;

    if ((decision === "Returned" || decision === "Rejected") && !approvalRemarks.trim()) {
      toast.error(
        `Please enter remarks before ${decision === "Returned" ? "returning" : "rejecting"} this Master Gate Pass.`
      );
      return;
    }

    const latest = getStoredMasterGatePassRequisitions();
    const source = latest.some((r) => r.id === processTarget.id) ? latest : records;
    const nowIso = new Date().toISOString();

    const updated = source.map((rec) =>
      rec.id === processTarget.id
        ? {
            ...rec,
            status: decision,
            checkedBy: "Dipan Kumar Kundu",
            checkedByDesignation: "Sr. Executive",
            checkedAt: nowIso,
            approvalRemarks: approvalRemarks.trim(),
            updatedAt: nowIso,
          }
        : rec
    );

    setStoredMasterGatePassRequisitions(updated);
    setRecords(updated);

    if (selectedRecord?.id === processTarget.id) {
      const updatedRecord = updated.find((r) => r.id === processTarget.id) || null;
      setSelectedRecord(updatedRecord);
    }

    toast.success(
      decision === "Approved"
        ? `Master Gate Pass "${processTarget.masterGatePassNo}" Approved!`
        : decision === "Returned"
          ? `Master Gate Pass "${processTarget.masterGatePassNo}" Returned.`
          : `Master Gate Pass "${processTarget.masterGatePassNo}" Rejected.`
    );

    setProcessModalOpen(false);
    setProcessTarget(null);
    setApprovalRemarks("");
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
                <ShieldCheck className="size-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-amber-600 dark:text-amber-400 tracking-wider">
                    Master Gate Pass Approval
                  </span>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="text-xs text-muted-foreground font-semibold">
                    {pageMode === "list" ? "Approval Queue" : "Master Gate Pass Review"}
                  </span>
                </div>
                <h1 className="text-xl font-black text-foreground tracking-tight">
                  {pageMode === "list"
                    ? "Master Gate Pass Approvals"
                    : `Review Master Gate Pass: ${selectedRecord?.masterGatePassNo}`}
                </h1>
              </div>
            </div>
          </div>

          {/* LIST VIEW */}
          {pageMode === "list" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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

                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Returned
                    </div>
                    <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
                      {metrics.returned}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                    <RotateCcw className="size-4" />
                  </div>
                </div>

                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Rejected
                    </div>
                    <div className="text-xl font-black text-rose-600 dark:text-rose-400 mt-0.5">
                      {metrics.rejected}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500">
                    <XCircle className="size-4" />
                  </div>
                </div>
              </div>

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

                    <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg border border-border/60 flex-wrap">
                      {["All", "Pending Approval", "Approved", "Returned", "Rejected"].map((st) => (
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
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                      className="h-8 px-2 rounded-lg border border-border/80 bg-background text-[11px] font-bold text-muted-foreground focus:border-amber-500 outline-none"
                    >
                      <option value="All">All Types</option>
                      <option value="Returnable">Returnable</option>
                      <option value="Non-Returnable">Non-Returnable</option>
                    </select>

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
                        <th className="py-3 px-3.5">Department</th>
                        <th className="py-3 px-3.5">Type</th>
                        <th className="py-3 px-3.5 text-center">Items</th>
                        <th className="py-3 px-3.5">Status</th>
                        <th className="py-3 px-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {filteredRecords.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-12 text-center text-muted-foreground">
                            No submitted Master Gate Pass Requisitions found.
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
                              {rec.sendTo}
                            </td>
                            <td className="py-2.5 px-3.5 whitespace-nowrap">{rec.department}</td>
                            <td className="py-2.5 px-3.5 whitespace-nowrap">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  rec.gatePassType === "Returnable"
                                    ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                    : "bg-slate-500/10 text-slate-600 border-slate-500/20"
                                }`}
                              >
                                {rec.gatePassType}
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
                                      : rec.status === "Returned"
                                        ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                        : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                                }`}
                              >
                                {rec.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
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
                                  onClick={() => handleOpenProcess(rec)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow-2xs cursor-pointer ${
                                    rec.status === "Pending Approval"
                                      ? "bg-amber-500 hover:bg-amber-600 text-white"
                                      : "border border-border/80 bg-card hover:bg-muted text-foreground"
                                  }`}
                                >
                                  <PlayCircle className="size-3" />
                                  <span>Process</span>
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

          {/* READ-ONLY DETAIL REVIEW VIEW */}
          {pageMode === "view" && selectedRecord && (
            <div className="bg-card rounded-2xl border border-border/80 p-5 lg:p-7 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-border/70">
                <button
                  type="button"
                  onClick={() => setPageMode("list")}
                  className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
                >
                  <ArrowLeft className="size-4" />
                  <span>Back to Approval Queue</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReportTargetRecord(selectedRecord);
                      setPreviewReportOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition cursor-pointer"
                  >
                    <Printer className="size-3.5" />
                    <span>Preview Report</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenProcess(selectedRecord)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    <PlayCircle className="size-3.5" />
                    <span>Process Approval</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-muted/30 border border-border/60">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">Gate Pass Date</span>
                  <div className="font-mono font-bold mt-1">{selectedRecord.gatePassDate}</div>
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-border/60">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">Send To</span>
                  <div className="font-bold mt-1">{selectedRecord.sendTo}</div>
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-border/60">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">Department</span>
                  <div className="font-bold mt-1">{selectedRecord.department}</div>
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-border/60">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">Gate Pass Type</span>
                  <div className="font-bold mt-1">{selectedRecord.gatePassType}</div>
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-border/60">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">Challan No</span>
                  <div className="font-bold mt-1">{selectedRecord.challanNo}</div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* PROCESS MASTER GATE PASS APPROVAL MODAL */}
      {processModalOpen && processTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-2xl w-full max-w-6xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
                  <ShieldCheck className="size-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-foreground">
                      Process Master Gate Pass Approval
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      {processTarget.masterGatePassNo}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Send To: {processTarget.sendTo} • {processTarget.gatePassType}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProcessModalOpen(false);
                  setProcessTarget(null);
                }}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Top Section: Requisition By (Employee Details) */}
              {creatorEmployee && (
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2.5">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    <User className="size-3.5" />
                    <span>Requisition By (Employee Details)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground">
                        Employee Name
                      </span>
                      <div className="font-bold text-foreground mt-0.5">{creatorEmployee.name}</div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                        <Briefcase className="size-3" /> Designation
                      </span>
                      <div className="font-semibold text-foreground mt-0.5">
                        {creatorEmployee.designation}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                        <Building2 className="size-3" /> Department
                      </span>
                      <div className="font-semibold text-foreground mt-0.5">
                        {creatorEmployee.department}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground">
                        Company
                      </span>
                      <div className="font-semibold text-foreground mt-0.5">
                        {creatorEmployee.company}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                        <MapPin className="size-3" /> Area
                      </span>
                      <div className="font-semibold text-foreground mt-0.5">
                        {creatorEmployee.area}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                        <Phone className="size-3" /> Mobile No.
                      </span>
                      <div className="font-mono font-bold text-foreground mt-0.5">
                        {creatorEmployee.mobile}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Complete Item Gate Pass Master Info */}
              <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-3">
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <ClipboardList className="size-3.5 text-amber-500" />
                    Item Gate Pass Master Info
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    {processTarget.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="sm:col-span-2">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Linked Requisition Nos.
                    </span>
                    <div className="font-mono font-bold text-foreground mt-0.5">
                      {processTarget.requisitionNos?.length > 0
                        ? processTarget.requisitionNos.join(", ")
                        : "Manual Entry"}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                      <Calendar className="size-3" /> Gate Pass Date
                    </span>
                    <div className="font-mono font-bold text-foreground mt-0.5">
                      {processTarget.gatePassDate}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Send To
                    </span>
                    <div className="font-bold text-foreground mt-0.5">{processTarget.sendTo}</div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Challan No
                    </span>
                    <div className="font-bold text-foreground mt-0.5">
                      {processTarget.challanNo}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                      <MapPin className="size-3" /> Address
                    </span>
                    <div className="font-medium text-foreground mt-0.5">{processTarget.address}</div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Driver Name
                    </span>
                    <div className="font-medium text-foreground mt-0.5">
                      {processTarget.driverName || "—"}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Mobile Number
                    </span>
                    <div className="font-mono font-medium text-foreground mt-0.5">
                      {processTarget.mobileNumber || "—"}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Vehicle No
                    </span>
                    <div className="font-mono font-medium text-foreground mt-0.5">
                      {processTarget.vehicleNo || "—"}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Lock No
                    </span>
                    <div className="font-mono font-medium text-foreground mt-0.5">
                      {processTarget.lockNo || "—"}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Department
                    </span>
                    <div className="font-bold text-foreground mt-0.5">
                      {processTarget.department}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Gate Pass Type
                    </span>
                    <div className="font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                      {processTarget.gatePassType}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Return Date
                    </span>
                    <div className="font-mono font-bold text-foreground mt-0.5">
                      {processTarget.returnDate || "—"}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Note
                    </span>
                    <div className="font-medium text-foreground mt-0.5">
                      {processTarget.note || "—"}
                    </div>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-5">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Purpose
                    </span>
                    <div className="font-medium text-foreground mt-0.5">{processTarget.purpose}</div>
                  </div>
                </div>
              </div>

              {/* Item Gate Pass Details Table */}
              <div className="rounded-xl border border-border/80 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/50 border-b border-border/70 text-[10.5px] font-bold text-muted-foreground uppercase">
                    <tr>
                      <th className="py-2 px-3 w-10">SL</th>
                      <th className="py-2 px-3">Product Description</th>
                      <th className="py-2 px-3 text-center">Image</th>
                      <th className="py-2 px-3 text-center">UOM</th>
                      <th className="py-2 px-3 text-right">Qty</th>
                      <th className="py-2 px-3 text-right">Bag/Roll Qty</th>
                      <th className="py-2 px-3">Serial No</th>
                      <th className="py-2 px-3">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {(processTarget.items || []).map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td className="py-2 px-3 font-bold text-muted-foreground">{idx + 1}</td>
                        <td className="py-2 px-3 font-semibold text-foreground">
                          {item.productDescription}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {item.productImage ? (
                            <img
                              src={item.productImage}
                              alt={item.productDescription}
                              className="size-7 rounded object-cover border border-border mx-auto"
                            />
                          ) : (
                            <ImageIcon className="size-3.5 text-muted-foreground mx-auto" />
                          )}
                        </td>
                        <td className="py-2 px-3 text-center font-semibold">{item.uom}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">{item.qty}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">
                          {item.bagRollQty}
                        </td>
                        <td className="py-2 px-3 font-mono text-muted-foreground">
                          {item.serialNo || "—"}
                        </td>
                        <td className="py-2 px-3 text-muted-foreground">
                          {item.remarks || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-muted/30 border-t border-border/70 font-bold">
                    <tr>
                      <td colSpan={4} className="py-2 px-3 text-right uppercase text-[10.5px] text-muted-foreground">
                        Totals:
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-foreground">
                        {(processTarget.items || []).reduce((s, it) => s + (Number(it.qty) || 0), 0)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-foreground">
                        {(processTarget.items || []).reduce((s, it) => s + (Number(it.bagRollQty) || 0), 0)}
                      </td>
                      <td colSpan={2}></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Approval Remarks */}
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Approval Remarks / Note{" "}
                  <span className="text-[10.5px] font-normal text-muted-foreground">
                    (Required for Return or Reject)
                  </span>
                </label>
                <textarea
                  rows={2}
                  value={approvalRemarks}
                  onChange={(e) => setApprovalRemarks(e.target.value)}
                  placeholder="Enter approval note, verification comments, or return/rejection reason..."
                  className="w-full p-2.5 rounded-xl border border-border bg-background text-xs outline-none focus:border-amber-500 resize-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-border flex flex-wrap items-center justify-between gap-2 bg-muted/20">
              <button
                type="button"
                onClick={() => {
                  setProcessModalOpen(false);
                  setProcessTarget(null);
                }}
                className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-bold text-foreground transition cursor-pointer"
              >
                Cancel
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDecision("Rejected")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  <XCircle className="size-3.5" />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision("Returned")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Return</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision("Approved")}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  <CheckCircle2 className="size-3.5" />
                  <span>Approve</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delivery Challan Preview Report Modal */}
      <MasterGatePassPreviewReportModal
        isOpen={previewReportOpen}
        onClose={() => setPreviewReportOpen(false)}
        data={reportTargetRecord}
      />
    </div>
  );
}
