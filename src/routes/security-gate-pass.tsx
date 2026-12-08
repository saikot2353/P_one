import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GatePassSidebar } from "@/components/dashboard/GatePassSidebar";
import { GatePassTopbar } from "@/components/dashboard/GatePassTopbar";
import { EmployeeGatePassPrintModal } from "@/components/ssp/EmployeeGatePassPrintModal";
import {
  CheckCircle2,
  Clock,
  Eye,
  LogOut,
  Search,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  EmployeeGatePassRecord,
  getApprovedSecurityGatePasses,
  markEmployeeGatePassAsPassed,
} from "@/lib/ssp-employee-gate-pass-data";

export const Route = createFileRoute("/security-gate-pass")({
  head: () => ({
    meta: [
      { title: "Security Gate Pass — Gate Pass Management | CRIPTON" },
      {
        name: "description",
        content:
          "Verify and process approved SSP Employee Gate Passes at security exit.",
      },
    ],
  }),
  component: SecurityGatePassPage,
});

function SecurityGatePassPage() {
  const [records, setRecords] = useState<EmployeeGatePassRecord[]>([]);
  const [statusTab, setStatusTab] = useState<"Pending" | "Pass">("Pending");
  const [typeFilter, setTypeFilter] = useState<
    "All" | "Short Gate Pass" | "Long Gate Pass"
  >("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Preview modal
  const [previewRecord, setPreviewRecord] =
    useState<EmployeeGatePassRecord | null>(null);

  // Pass processing modal
  const [passTarget, setPassTarget] = useState<EmployeeGatePassRecord | null>(
    null
  );
  const [actualOutTime, setActualOutTime] = useState<string>("");
  const [securityOfficer, setSecurityOfficer] = useState<string>(
    "Md. Kamal Hossain (Security In-Charge)"
  );
  const [securityRemarks, setSecurityRemarks] = useState<string>("");

  const loadRecords = () => {
    setRecords(getApprovedSecurityGatePasses());
  };

  useEffect(() => {
    loadRecords();
    window.addEventListener("ssp_employee_gate_passes_updated", loadRecords);
    window.addEventListener("security_gate_pass_updated", loadRecords);
    window.addEventListener("storage", loadRecords);
    window.addEventListener("focus", loadRecords);
    return () => {
      window.removeEventListener(
        "ssp_employee_gate_passes_updated",
        loadRecords
      );
      window.removeEventListener("security_gate_pass_updated", loadRecords);
      window.removeEventListener("storage", loadRecords);
      window.removeEventListener("focus", loadRecords);
    };
  }, []);

  const pendingRecords = useMemo(
    () => records.filter((r) => r.securityStatus !== "Pass"),
    [records]
  );

  const passedRecords = useMemo(
    () => records.filter((r) => r.securityStatus === "Pass"),
    [records]
  );

  const filteredRecords = useMemo(() => {
    const source = statusTab === "Pending" ? pendingRecords : passedRecords;
    return source.filter((r) => {
      if (typeFilter !== "All" && r.gatePassType !== typeFilter) return false;
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;

      const dest =
        (r.gatePassType === "Short Gate Pass"
          ? r.shortDestination
          : r.longDestination) || "";
      const purpose =
        (r.gatePassType === "Short Gate Pass"
          ? r.shortPurpose
          : r.longPurpose) || "";

      return (
        r.reqNo.toLowerCase().includes(q) ||
        r.employeeId.toLowerCase().includes(q) ||
        r.employeeName.toLowerCase().includes(q) ||
        r.designation.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.company.toLowerCase().includes(q) ||
        dest.toLowerCase().includes(q) ||
        purpose.toLowerCase().includes(q)
      );
    });
  }, [statusTab, pendingRecords, passedRecords, typeFilter, searchTerm]);

  const handleOpenPassModal = (rec: EmployeeGatePassRecord) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    setPassTarget(rec);
    setActualOutTime(`${hh}:${mm}`);
    setSecurityRemarks("");
  };

  const handleConfirmPass = () => {
    if (!passTarget) return;
    markEmployeeGatePassAsPassed({
      id: passTarget.id,
      passedBy: securityOfficer.trim() || "Security Officer",
      actualOutTime: actualOutTime || passTarget.outTime || "—",
      securityRemarks,
    });
    loadRecords();
    toast.success(
      `Security Gate Pass "${passTarget.reqNo}" marked as Pass for ${passTarget.employeeName}.`
    );
    setPassTarget(null);
  };

  return (
    <div className="flex h-screen bg-background text-foreground antialiased overflow-hidden font-sans">
      <GatePassSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <GatePassTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          <div className="w-full max-w-[1600px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold mb-1">
                  <span>Gate Pass Management</span>
                  <span>/</span>
                  <span className="text-foreground">Security Gate Pass</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-center gap-2.5">
                  <ShieldCheck className="size-6 text-blue-600" />
                  Security Gate Pass
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Verify and process approved SSP Employee Gate Passes at security exit.
                </p>
              </div>
            </div>

            {/* Filter Cards: Pending vs Pass */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setStatusTab("Pending")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  statusTab === "Pending"
                    ? "bg-amber-500/10 border-amber-500 shadow-sm"
                    : "bg-card border-border hover:border-amber-500/40"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div
                      className={`size-8 rounded-xl flex items-center justify-center ${
                        statusTab === "Pending"
                          ? "bg-amber-500 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Clock className="size-4" />
                    </div>
                    <span className="font-bold text-sm text-foreground">
                      Pending
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-black rounded-full font-mono ${
                      statusTab === "Pending"
                        ? "bg-amber-500 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {pendingRecords.length}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Approved employee gate passes awaiting security exit verification.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setStatusTab("Pass")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  statusTab === "Pass"
                    ? "bg-emerald-500/10 border-emerald-500 shadow-sm"
                    : "bg-card border-border hover:border-emerald-500/40"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div
                      className={`size-8 rounded-xl flex items-center justify-center ${
                        statusTab === "Pass"
                          ? "bg-emerald-600 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <CheckCircle2 className="size-4" />
                    </div>
                    <span className="font-bold text-sm text-foreground">
                      Pass
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-black rounded-full font-mono ${
                      statusTab === "Pass"
                        ? "bg-emerald-600 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {passedRecords.length}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Employee gate passes verified and exited through security.
                </p>
              </button>
            </div>

            {/* Search & Type Filter Bar */}
            <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 relative">
                  <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by Req No., Employee ID, Name, Department, Company, Destination..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-background focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <select
                    value={typeFilter}
                    onChange={(e) =>
                      setTypeFilter(
                        e.target.value as
                          | "All"
                          | "Short Gate Pass"
                          | "Long Gate Pass"
                      )
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background focus:border-blue-500 outline-none font-medium"
                  >
                    <option value="All">All Gate Pass Types</option>
                    <option value="Short Gate Pass">Short Gate Pass</option>
                    <option value="Long Gate Pass">Long Gate Pass</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Security Gate Pass Table */}
            <div className="border border-border rounded-2xl bg-card shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[1650px]">
                  <thead className="bg-muted/70 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border whitespace-nowrap">
                    <tr>
                      <th className="py-3 px-3 text-center w-10">SL</th>
                      <th className="py-3 px-3">Req No.</th>
                      <th className="py-3 px-3">Employee ID</th>
                      <th className="py-3 px-3">Employee Name</th>
                      <th className="py-3 px-3">Designation</th>
                      <th className="py-3 px-3">Department</th>
                      <th className="py-3 px-3">Company</th>
                      <th className="py-3 px-3">Gate Pass Type</th>
                      <th className="py-3 px-3">Gate Pass Date</th>
                      <th className="py-3 px-3">Out Time</th>
                      <th className="py-3 px-3">Expected Return Time</th>
                      <th className="py-3 px-3">Destination</th>
                      <th className="py-3 px-3">Purpose</th>
                      <th className="py-3 px-3 text-center">Approval Status</th>
                      <th className="py-3 px-3 text-center">Security Status</th>
                      <th className="py-3 px-3 text-right min-w-[130px]">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-medium">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan={16}
                          className="py-12 text-center text-muted-foreground"
                        >
                          {statusTab === "Pending"
                            ? "No approved Employee Gate Passes pending security exit."
                            : "No passed Employee Gate Pass records found."}
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((rec, idx) => {
                        const isShort = rec.gatePassType === "Short Gate Pass";
                        const gpDate =
                          rec.gatePassDate || rec.fromDate || rec.createdAt;
                        const dest = isShort
                          ? rec.shortDestination
                          : rec.longDestination;
                        const purpose = isShort
                          ? rec.shortPurpose
                          : rec.longPurpose;
                        const isPassed = rec.securityStatus === "Pass";

                        return (
                          <tr
                            key={rec.id}
                            className="hover:bg-muted/30 transition"
                          >
                            <td className="py-3 px-3 text-center font-mono text-muted-foreground">
                              {idx + 1}
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                              {rec.reqNo}
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-foreground whitespace-nowrap">
                              {rec.employeeId}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="font-bold text-foreground">
                                {rec.employeeName}
                              </div>
                              {rec.onBehalfEmployeeName && (
                                <div className="text-[10px] text-indigo-600 font-semibold">
                                  On Behalf: {rec.onBehalfEmployeeName}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              {rec.designation}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              {rec.department}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              {rec.company}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 border border-blue-500/20 text-[10px] font-bold">
                                {rec.gatePassType}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono whitespace-nowrap">
                              {gpDate || "—"}
                            </td>
                            <td className="py-3 px-3 font-mono whitespace-nowrap">
                              {rec.actualOutTime || rec.outTime || "—"}
                            </td>
                            <td className="py-3 px-3 font-mono whitespace-nowrap">
                              {rec.expectedReturnTime || "—"}
                            </td>
                            <td
                              className="py-3 px-3 max-w-[180px] truncate"
                              title={dest || ""}
                            >
                              {dest || "—"}
                            </td>
                            <td
                              className="py-3 px-3 max-w-[200px] truncate"
                              title={purpose || ""}
                            >
                              {purpose || "—"}
                            </td>
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">
                                {rec.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  isPassed
                                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                                    : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                                }`}
                              >
                                {isPassed ? "Pass" : "Pending"}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                {!isPassed && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenPassModal(rec)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
                                    title="Verify & Mark Exit Pass"
                                  >
                                    <LogOut className="size-3" />
                                    <span>Pass</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setPreviewRecord(rec)}
                                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
                                  title="View Gate Pass Details"
                                >
                                  <Eye className="size-3.5" />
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
        </main>
      </div>

      {/* Security Exit Pass Verification Modal */}
      {passTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-3.5 border-b border-border bg-muted/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="size-4 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-black text-foreground">
                    Security Exit Verification — {passTarget.reqNo}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    {passTarget.employeeName} ({passTarget.employeeId}) •{" "}
                    {passTarget.gatePassType}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPassTarget(null)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-muted/40 border border-border grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                    Department / Company
                  </span>
                  <span className="font-semibold text-foreground">
                    {passTarget.department} • {passTarget.company}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                    Destination
                  </span>
                  <span className="font-semibold text-foreground">
                    {passTarget.shortDestination ||
                      passTarget.longDestination ||
                      "—"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase mb-1">
                    Actual Out Time
                  </label>
                  <input
                    type="time"
                    value={actualOutTime}
                    onChange={(e) => setActualOutTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase mb-1">
                    Verified By (Security)
                  </label>
                  <input
                    type="text"
                    value={securityOfficer}
                    onChange={(e) => setSecurityOfficer(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background font-semibold outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-muted-foreground uppercase mb-1">
                  Security Remarks
                </label>
                <input
                  type="text"
                  value={securityRemarks}
                  onChange={(e) => setSecurityRemarks(e.target.value)}
                  placeholder="Optional gate verification note..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-border bg-muted/20 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPassTarget(null)}
                className="px-4 py-2 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPass}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
              >
                <CheckCircle2 className="size-3.5" />
                Confirm Pass
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Gate Pass Details Modal */}
      <EmployeeGatePassPrintModal
        isOpen={Boolean(previewRecord)}
        onClose={() => setPreviewRecord(null)}
        data={previewRecord}
      />
    </div>
  );
}
