import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import {
  ChevronRight,
  Eye,
  Filter,
  Search,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  SettlementLoanRecoveryRecord,
  getStoredSettlementLoanRecoveries,
  saveStoredSettlementLoanRecoveries,
} from "@/lib/inventory-stock-loan-data";
import { LoanRecoveryEntryPage } from "@/routes/inv-loan-recovery";

export const Route = createFileRoute("/inv-loan-recovery-approval")({
  head: () => ({
    meta: [
      { title: "Loan Recovery Approval — Inventory ERP" },
      {
        name: "description",
        content: "Review, approve, return, or reject submitted loan recovery entries.",
      },
    ],
  }),
  component: LoanRecoveryApprovalPage,
});

function LoanRecoveryApprovalPage() {
  const [records, setRecords] = useState<SettlementLoanRecoveryRecord[]>(() =>
    getStoredSettlementLoanRecoveries()
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [decisionModalOpen, setDecisionModalOpen] = useState(false);
  const [decisionType, setDecisionType] = useState<"Approve" | "Reject" | "Return">("Approve");
  const [decisionRemarks, setDecisionRemarks] = useState("");

  useEffect(() => {
    setRecords(getStoredSettlementLoanRecoveries());
  }, []);

  const getAppStatus = (r: SettlementLoanRecoveryRecord) => {
    if (r.approvalStatus) return r.approvalStatus;
    if (r.status === "Approved" || r.status === "Rejected" || r.status === "Returned") {
      return r.status;
    }
    return "Pending Approval";
  };

  const eligibleRecords = useMemo(
    () => records.filter((r) => r.status !== "Draft"),
    [records]
  );

  const selectedRecord = useMemo(
    () => eligibleRecords.find((r) => r.id === selectedId) || null,
    [eligibleRecords, selectedId]
  );

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return eligibleRecords.filter((r) => {
      const appStatus = getAppStatus(r);
      if (statusFilter !== "All" && appStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        r.recoveryNo.toLowerCase().includes(q) ||
        r.settlementNo.toLowerCase().includes(q) ||
        r.loanIssueNo.toLowerCase().includes(q) ||
        r.company.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
      );
    });
  }, [eligibleRecords, searchTerm, statusFilter]);

  const handleOpenDecision = (type: "Approve" | "Reject" | "Return") => {
    setDecisionType(type);
    setDecisionRemarks("");
    setDecisionModalOpen(true);
  };

  const handleProcessDecision = () => {
    if (!selectedRecord) return;
    if ((decisionType === "Reject" || decisionType === "Return") && !decisionRemarks.trim()) {
      toast.error(`Please provide remarks for ${decisionType.toLowerCase()}ing this recovery.`);
      return;
    }

    const nextStatus =
      decisionType === "Approve"
        ? "Approved"
        : decisionType === "Reject"
          ? "Rejected"
          : "Returned";
    const today = new Date().toISOString().split("T")[0];

    const updated = records.map((r) =>
      r.id === selectedRecord.id
        ? {
            ...r,
            status: nextStatus as any,
            approvalStatus: nextStatus as any,
            approvalRemarks: decisionRemarks.trim() || undefined,
            approvalDate: today,
            updatedAt: new Date().toISOString(),
          }
        : r
    );

    setRecords(updated);
    saveStoredSettlementLoanRecoveries(updated);
    toast.success(`Loan Recovery ${selectedRecord.recoveryNo} marked as ${nextStatus}.`);
    setDecisionModalOpen(false);
    setSelectedId(null);
  };

  if (selectedRecord) {
    return (
      <>
        <LoanRecoveryEntryPage
          approvalProps={{
            recoveryId: selectedRecord.id,
            approvalStatus: getAppStatus(selectedRecord),
            onBack: () => setSelectedId(null),
            onApprove: () => handleOpenDecision("Approve"),
            onReject: () => handleOpenDecision("Reject"),
            onReturn: () => handleOpenDecision("Return"),
          }}
        />

        {decisionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {decisionType} Loan Recovery — {selectedRecord.recoveryNo}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Settlement: {selectedRecord.settlementNo} • Amount: ৳{selectedRecord.recoveryAmount.toLocaleString()}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Remarks {decisionType !== "Approve" ? "*" : "(Optional)"}
                </label>
                <textarea
                  rows={3}
                  value={decisionRemarks}
                  onChange={(e) => setDecisionRemarks(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={`Enter remarks for ${decisionType.toLowerCase()}ing...`}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDecisionModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleProcessDecision}
                  className={`px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer ${
                    decisionType === "Approve"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : decisionType === "Reject"
                        ? "bg-rose-600 hover:bg-rose-700"
                        : "bg-amber-600 hover:bg-amber-700"
                  }`}
                >
                  Confirm {decisionType}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50/70 text-slate-900 antialiased overflow-hidden font-sans">
      <InventorySidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <InventoryTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
                <span>Stock Loan</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Loan Recovery Approval</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
                <ShieldCheck className="w-7 h-7 text-indigo-600" />
                Loan Recovery Approval
              </h1>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-50/50">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search Recovery #, Settlement #, Issue #, Company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending Approval">Pending Approval</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Returned">Returned</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Recovery No.</th>
                    <th className="py-3 px-4">Recovery Date</th>
                    <th className="py-3 px-4">Settlement No.</th>
                    <th className="py-3 px-4">Loan Issue No.</th>
                    <th className="py-3 px-4">Company &amp; Department</th>
                    <th className="py-3 px-4 text-right">Recovery Amount</th>
                    <th className="py-3 px-4 text-center">Approval Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredList.map((r) => {
                    const appStatus = getAppStatus(r);
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                          {r.recoveryNo}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{r.recoveryDate}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-indigo-700">
                          {r.settlementNo}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700">
                          {r.loanIssueNo}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-800">{r.company}</div>
                          <div className="text-[10.5px] text-slate-500">{r.department}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          ৳ {r.recoveryAmount.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              appStatus === "Approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : appStatus === "Rejected"
                                  ? "bg-rose-100 text-rose-800"
                                  : appStatus === "Returned"
                                    ? "bg-orange-100 text-orange-800"
                                    : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {appStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedId(r.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-semibold transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredList.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        No submitted Loan Recovery records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
