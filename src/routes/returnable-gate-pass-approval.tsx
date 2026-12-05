import { useState, useMemo, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GatePassSidebar } from "@/components/dashboard/GatePassSidebar";
import { GatePassTopbar } from "@/components/dashboard/GatePassTopbar";
import { ReturnableGatePassPrintModal } from "@/components/gate-pass/ReturnableGatePassPrintModal";
import { employeesData } from "@/routes/personnel-list";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Search,
  X,
  Printer,
  ShieldCheck,
  RotateCcw,
  XCircle,
  PlayCircle,
  Building2,
  Calendar,
  MapPin,
  User,
  Phone,
  Briefcase,
  Paperclip,
} from "lucide-react";
import {
  MasterGatePassRequisition,
  ReturnableGatePassReceive,
  MASTER_GP_STORAGE_KEY,
  RETURNABLE_GP_STORAGE_KEY,
  idbGetGatePassKey,
  getStoredMasterGatePassRequisitions,
  getStoredReturnableReceives,
  setStoredReturnableReceives,
} from "@/lib/gate-pass-data";

export const Route = createFileRoute("/returnable-gate-pass-approval")({
  head: () => ({
    meta: [
      { title: "Returnable Gate Pass Approval — Gate Pass Management | CRIPTON" },
      {
        name: "description",
        content: "Review, approve, return, or reject submitted Returnable Gate Pass Receive entries.",
      },
    ],
  }),
  component: ReturnableGatePassApprovalPage,
});

export function ReturnableGatePassApprovalPage() {
  const [receives, setReceives] = useState<ReturnableGatePassReceive[]>(() =>
    getStoredReturnableReceives()
  );
  const [masterGatePasses, setMasterGatePasses] = useState<MasterGatePassRequisition[]>(() =>
    getStoredMasterGatePassRequisitions()
  );

  useEffect(() => {
    const syncReceives = () => setReceives(getStoredReturnableReceives());
    const syncMaster = () => setMasterGatePasses(getStoredMasterGatePassRequisitions());
    syncReceives();
    syncMaster();
    void idbGetGatePassKey<ReturnableGatePassReceive[]>(RETURNABLE_GP_STORAGE_KEY).then(
      (idbData) => {
        if (idbData && idbData.length > 0) setReceives(idbData);
      }
    );
    void idbGetGatePassKey<MasterGatePassRequisition[]>(MASTER_GP_STORAGE_KEY).then((idbData) => {
      if (idbData && idbData.length > 0) setMasterGatePasses(idbData);
    });
    window.addEventListener("returnable_gp_receives_updated", syncReceives);
    window.addEventListener("master_gate_pass_requisitions_updated", syncMaster);
    window.addEventListener("storage", () => {
      syncReceives();
      syncMaster();
    });
    return () => {
      window.removeEventListener("returnable_gp_receives_updated", syncReceives);
      window.removeEventListener("master_gate_pass_requisitions_updated", syncMaster);
    };
  }, []);

  // Only submitted / processed receive entries (exclude Drafts)
  const submittedReceives = useMemo(() => {
    const nonDrafts = receives.filter((r) => (r.appStatus || "Pending") !== "Draft");
    return [...nonDrafts].sort((a, b) => {
      if (a.appStatus === "Pending" && b.appStatus !== "Pending") return -1;
      if (a.appStatus !== "Pending" && b.appStatus === "Pending") return 1;
      return (b.createdAt || "").localeCompare(a.createdAt || "");
    });
  }, [receives]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Process Approval Modal
  const [processModalOpen, setProcessModalOpen] = useState(false);
  const [processTarget, setProcessTarget] = useState<ReturnableGatePassReceive | null>(null);
  const [approvalRemarks, setApprovalRemarks] = useState("");

  // Print Modal
  const [printModalTxn, setPrintModalTxn] = useState<ReturnableGatePassReceive | null>(null);

  const metrics = useMemo(() => {
    return {
      pending: submittedReceives.filter((r) => r.appStatus === "Pending").length,
      approved: submittedReceives.filter((r) => r.appStatus === "Approved").length,
      returned: submittedReceives.filter((r) => r.appStatus === "Returned").length,
      rejected: submittedReceives.filter((r) => r.appStatus === "Rejected").length,
    };
  }, [submittedReceives]);

  const filteredRecords = useMemo(() => {
    return submittedReceives.filter((rec) => {
      if (statusFilter !== "All" && rec.appStatus !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        rec.returnReceiveNo.toLowerCase().includes(q) ||
        rec.returnableGatePassNo.toLowerCase().includes(q) ||
        rec.mainGatePassNo.toLowerCase().includes(q) ||
        (rec.note && rec.note.toLowerCase().includes(q))
      );
    });
  }, [submittedReceives, searchQuery, statusFilter]);

  const findMgpForTxn = (txn: ReturnableGatePassReceive | null) => {
    if (!txn) return null;
    return (
      masterGatePasses.find(
        (m) => m.id === txn.masterGatePassId || m.masterGatePassNo === txn.mainGatePassNo
      ) || null
    );
  };

  const processTargetMgp = useMemo(
    () => findMgpForTxn(processTarget),
    [processTarget, masterGatePasses]
  );

  const creatorEmployee = useMemo(() => {
    if (!processTarget) return null;
    const creatorName = (processTarget.createdBy || "").trim().toLowerCase();
    const matched = employeesData.find((emp) => emp.name.toLowerCase() === creatorName);
    if (matched) {
      return {
        name: matched.name,
        designation: matched.designation || "—",
        department: matched.dept || processTargetMgp?.department || "—",
        company: matched.company || "Pakiza Software Limited",
        area: matched.area || "—",
        mobile: matched.mobile || matched.phone || matched.officeMob || "—",
      };
    }
    return {
      name: processTarget.createdBy || "Ruhul Amin Saikot",
      designation: "Deputy Manager",
      department: processTargetMgp?.department || "Business Innovation",
      company: "Pakiza Software Limited",
      area: "Dhanmondi",
      mobile: "+88 01711 000000",
    };
  }, [processTarget, processTargetMgp]);

  const handleOpenProcess = (rec: ReturnableGatePassReceive) => {
    setProcessTarget(rec);
    setApprovalRemarks(rec.approvalRemarks || "");
    setProcessModalOpen(true);
  };

  const handleDecision = (decision: "Approved" | "Returned" | "Rejected") => {
    if (!processTarget) return;

    if ((decision === "Returned" || decision === "Rejected") && !approvalRemarks.trim()) {
      toast.error(
        `Please enter remarks before ${decision === "Returned" ? "returning" : "rejecting"} this Return Receive.`
      );
      return;
    }

    const latest = getStoredReturnableReceives();
    const source = latest.some((r) => r.id === processTarget.id) ? latest : receives;
    const nowIso = new Date().toISOString();

    const updated = source.map((rec) =>
      rec.id === processTarget.id
        ? {
            ...rec,
            appStatus: decision,
            checkedBy: "Dipan Kumar Kundu",
            checkedByDesignation: "Sr. Executive",
            checkedAt: nowIso,
            approvalRemarks: approvalRemarks.trim(),
            updatedAt: nowIso,
          }
        : rec
    );

    setStoredReturnableReceives(updated);
    setReceives(updated);

    toast.success(
      decision === "Approved"
        ? `Return Receive "${processTarget.returnReceiveNo}" Approved!`
        : decision === "Returned"
          ? `Return Receive "${processTarget.returnReceiveNo}" Returned.`
          : `Return Receive "${processTarget.returnReceiveNo}" Rejected.`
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
                    Returnable Gate Pass Approval
                  </span>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="text-xs text-muted-foreground font-semibold">
                    Receive Approval Queue
                  </span>
                </div>
                <h1 className="text-xl font-black text-foreground tracking-tight">
                  Returnable Gate Pass Approvals
                </h1>
              </div>
            </div>
          </div>

          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold text-muted-foreground uppercase">Pending</div>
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
                <div className="text-[11px] font-bold text-muted-foreground uppercase">Approved</div>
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
                <div className="text-[11px] font-bold text-muted-foreground uppercase">Returned</div>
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
                <div className="text-[11px] font-bold text-muted-foreground uppercase">Rejected</div>
                <div className="text-xl font-black text-rose-600 dark:text-rose-400 mt-0.5">
                  {metrics.rejected}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500">
                <XCircle className="size-4" />
              </div>
            </div>
          </div>

          {/* Filters & Table */}
          <div className="bg-card rounded-2xl border border-border/80 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-border/70 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Receive ID, Gate Pass No..."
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
                  {["All", "Pending", "Approved", "Returned", "Rejected"].map((st) => (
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
              </div>

              <div className="text-xs text-muted-foreground font-medium">
                Showing <span className="font-bold text-foreground">{filteredRecords.length}</span>{" "}
                receive records
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50 border-b border-border/70 text-[11px] font-bold text-muted-foreground uppercase">
                  <tr>
                    <th className="py-3 px-3.5">Return Receive No.</th>
                    <th className="py-3 px-3.5">Return Gate Pass No.</th>
                    <th className="py-3 px-3.5">Master Gate Pass No.</th>
                    <th className="py-3 px-3.5">Rcv. Return Date</th>
                    <th className="py-3 px-3.5">Department</th>
                    <th className="py-3 px-3.5 text-right">Return Qty</th>
                    <th className="py-3 px-3.5 text-right">Receive Qty</th>
                    <th className="py-3 px-3.5 text-right">Remaining Qty</th>
                    <th className="py-3 px-3.5">App Status</th>
                    <th className="py-3 px-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-12 text-center text-muted-foreground">
                        No submitted Returnable Gate Pass Receive entries found.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((rec) => {
                      const mgp = findMgpForTxn(rec);
                      return (
                        <tr key={rec.id} className="hover:bg-muted/30 transition-colors">
                          <td className="py-2.5 px-3.5 font-mono font-bold text-sky-600 dark:text-sky-400 whitespace-nowrap">
                            {rec.returnReceiveNo}
                          </td>
                          <td className="py-2.5 px-3.5 font-mono font-bold text-foreground whitespace-nowrap">
                            {rec.returnableGatePassNo || "—"}
                          </td>
                          <td className="py-2.5 px-3.5 font-mono whitespace-nowrap">
                            {rec.mainGatePassNo}
                          </td>
                          <td className="py-2.5 px-3.5 font-mono text-muted-foreground whitespace-nowrap">
                            {rec.rcvReturnDate}
                          </td>
                          <td className="py-2.5 px-3.5 whitespace-nowrap">
                            {mgp?.department || "Business Innovation"}
                          </td>
                          <td className="py-2.5 px-3.5 text-right font-mono">
                            {rec.totalReturnQty}
                          </td>
                          <td className="py-2.5 px-3.5 text-right font-mono font-bold text-blue-600">
                            {rec.totalReceiveQty}
                          </td>
                          <td className="py-2.5 px-3.5 text-right font-mono font-bold text-amber-600">
                            {rec.remainingQty}
                          </td>
                          <td className="py-2.5 px-3.5 whitespace-nowrap">
                            <span
                              className={`text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${
                                rec.appStatus === "Approved"
                                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                  : rec.appStatus === "Pending"
                                    ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                                    : rec.appStatus === "Returned"
                                      ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                      : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                              }`}
                            >
                              {rec.appStatus}
                            </span>
                          </td>
                          <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPrintModalTxn(rec)}
                                title="Print Returnable Gate Pass"
                                className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition cursor-pointer"
                              >
                                <Printer className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenProcess(rec)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition shadow-2xs cursor-pointer ${
                                  rec.appStatus === "Pending"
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
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* PROCESS APPROVAL MODAL */}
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
                      Process Returnable Gate Pass Approval
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      {processTarget.returnReceiveNo}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Master Gate Pass: {processTarget.mainGatePassNo} • Return Gate Pass:{" "}
                    {processTarget.returnableGatePassNo}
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
              {/* Employee Details */}
              {creatorEmployee && (
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2.5">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    <User className="size-3.5" />
                    <span>Received By (Employee Details)</span>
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

              {/* Returnable Gate Pass Info */}
              <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-3">
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <RotateCcw className="size-3.5 text-amber-500" />
                    Returnable Gate Pass Receive Info
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    {processTarget.appStatus}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Return Receive No.
                    </span>
                    <div className="font-mono font-bold text-sky-600 mt-0.5">
                      {processTarget.returnReceiveNo}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Return Gate Pass No.
                    </span>
                    <div className="font-mono font-bold text-foreground mt-0.5">
                      {processTarget.returnableGatePassNo}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Master Gate Pass No.
                    </span>
                    <div className="font-mono font-bold text-foreground mt-0.5">
                      {processTarget.mainGatePassNo}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                      <Calendar className="size-3" /> Rcv. Return Date
                    </span>
                    <div className="font-mono font-bold text-foreground mt-0.5">
                      {processTarget.rcvReturnDate}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Approx. Return Date
                    </span>
                    <div className="font-mono font-bold text-foreground mt-0.5">
                      {processTarget.approxReturnDate || "—"}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Send To
                    </span>
                    <div className="font-bold text-foreground mt-0.5">
                      {processTargetMgp?.sendTo || "—"}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                      <Paperclip className="size-3" /> Attachments
                    </span>
                    <div className="font-semibold text-foreground mt-0.5">
                      {processTarget.attachments?.length || 0} file(s)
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
                </div>
              </div>

              {/* Item Return Details Table */}
              <div className="rounded-xl border border-border/80 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/50 border-b border-border/70 text-[10.5px] font-bold text-muted-foreground uppercase">
                    <tr>
                      <th className="py-2 px-3 w-10">SL</th>
                      <th className="py-2 px-3">Product</th>
                      <th className="py-2 px-3">Serial No.</th>
                      <th className="py-2 px-3 text-center">Unit</th>
                      <th className="py-2 px-3 text-right">Sent Qty</th>
                      <th className="py-2 px-3 text-right">Prev Recv</th>
                      <th className="py-2 px-3 text-right">Receiving Now</th>
                      <th className="py-2 px-3">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {(processTarget.items || []).map((item, idx) => (
                      <tr key={item.itemId || idx}>
                        <td className="py-2 px-3 font-bold text-muted-foreground">{idx + 1}</td>
                        <td className="py-2 px-3 font-semibold text-foreground">{item.product}</td>
                        <td className="py-2 px-3 font-mono text-muted-foreground">
                          {item.serialNo}
                        </td>
                        <td className="py-2 px-3 text-center font-semibold">{item.unit}</td>
                        <td className="py-2 px-3 text-right font-mono">{item.sentQty}</td>
                        <td className="py-2 px-3 text-right font-mono">{item.prevReceivedQty}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-blue-600">
                          {item.receivingNow}
                        </td>
                        <td className="py-2 px-3 text-muted-foreground">{item.remarks || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-muted/30 border-t border-border/70 font-bold">
                    <tr>
                      <td
                        colSpan={4}
                        className="py-2 px-3 text-right uppercase text-[10.5px] text-muted-foreground"
                      >
                        Totals:
                      </td>
                      <td className="py-2 px-3 text-right font-mono">
                        {(processTarget.items || []).reduce((s, it) => s + (Number(it.sentQty) || 0), 0)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono">
                        {(processTarget.items || []).reduce(
                          (s, it) => s + (Number(it.prevReceivedQty) || 0),
                          0
                        )}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-blue-600">
                        {(processTarget.items || []).reduce(
                          (s, it) => s + (Number(it.receivingNow) || 0),
                          0
                        )}
                      </td>
                      <td></td>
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

      {/* Print Modal */}
      <ReturnableGatePassPrintModal
        isOpen={Boolean(printModalTxn)}
        onClose={() => setPrintModalTxn(null)}
        txn={printModalTxn}
        mgp={findMgpForTxn(printModalTxn)}
      />
    </div>
  );
}
