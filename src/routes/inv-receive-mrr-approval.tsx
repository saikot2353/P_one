import { useState, useMemo, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import { toast } from "sonner";
import {
  ShieldCheck,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Calendar,
  ArrowLeft,
  ChevronRight,
  Package,
  XCircle,
  RotateCcw,
  Check,
  Truck,
  Warehouse,
  ExternalLink,
} from "lucide-react";
import {
  MaterialReceive,
  getStoredMaterialReceipts,
  setStoredMaterialReceipts,
} from "@/lib/procurement-order-inventory-data";
import { DocumentStorageAttachmentControl } from "@/components/shared/DocumentStorageAttachmentControl";

export const Route = createFileRoute("/inv-receive-mrr-approval")({
  component: MaterialReceiveApprovalPage,
});

export function MaterialReceiveApprovalPage() {
  const navigate = useNavigate();
  const [receipts, setReceipts] = useState<MaterialReceive[]>(() =>
    getStoredMaterialReceipts()
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const [decisionModalOpen, setDecisionModalOpen] = useState(false);
  const [decisionType, setDecisionType] = useState<"Approve" | "Reject" | "Return">("Approve");
  const [decisionRemarks, setDecisionRemarks] = useState("");

  useEffect(() => {
    setReceipts(getStoredMaterialReceipts());
  }, []);

  const getAppStatus = (r: MaterialReceive) =>
    (r as any).approvalStatus || (r.status === "Draft" ? "Draft" : "Pending Approval");

  const selectedReceipt = useMemo(
    () => receipts.find((r) => r.id === selectedId) || null,
    [receipts, selectedId]
  );

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return receipts.filter((r) => {
      const appStatus = getAppStatus(r);
      if (statusFilter !== "All" && appStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        (r.receiveNumber || "").toLowerCase().includes(q) ||
        (r.poNumber || "").toLowerCase().includes(q) ||
        (r.supplierName || "").toLowerCase().includes(q) ||
        (r.warehouse || "").toLowerCase().includes(q)
      );
    });
  }, [receipts, searchTerm, statusFilter]);

  const counts = useMemo(() => {
    const pending = receipts.filter((r) => getAppStatus(r) === "Pending Approval").length;
    const approved = receipts.filter((r) => getAppStatus(r) === "Approved").length;
    const rejected = receipts.filter((r) => getAppStatus(r) === "Rejected").length;
    return { pending, approved, rejected };
  }, [receipts]);

  const handleOpenDecision = (type: "Approve" | "Reject" | "Return") => {
    setDecisionType(type);
    setDecisionRemarks("");
    setDecisionModalOpen(true);
  };

  const handleProcessDecision = () => {
    if (!selectedReceipt) return;
    if ((decisionType === "Reject" || decisionType === "Return") && !decisionRemarks.trim()) {
      toast.error(`Please provide remarks for ${decisionType.toLowerCase()}ing this MRR.`);
      return;
    }

    const nextAppStatus =
      decisionType === "Approve"
        ? "Approved"
        : decisionType === "Reject"
          ? "Rejected"
          : "Returned";
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);

    const updated = receipts.map((r) => {
      if (r.id !== selectedReceipt.id) return r;
      return {
        ...r,
        approvalStatus: nextAppStatus,
        approvalRemarks: decisionRemarks || undefined,
        approvedAt: decisionType === "Approve" ? now : (r as any).approvedAt,
        status: decisionType === "Approve" ? "Completed" : r.status,
      } as any;
    });

    setStoredMaterialReceipts(updated);
    setReceipts(updated);
    setDecisionModalOpen(false);
    toast.success(`Material Receive ${selectedReceipt.receiveNumber} marked as ${nextAppStatus}.`);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans antialiased text-slate-800">
      <InventorySidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <InventoryTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
                <span>Material Receiving</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Material Receive Approval</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
                <ShieldCheck className="w-7 h-7 text-indigo-600" />
                Material Receive Approval
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Review Material Receive Reports (MRR), verify received quantities against POs, and approve or return.
              </p>
            </div>
            {selectedReceipt && (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Approval List
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => {
                setStatusFilter("Pending Approval");
                setSelectedId(null);
              }}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                statusFilter === "Pending Approval"
                  ? "bg-amber-50 border-amber-300 ring-2 ring-amber-400"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-amber-700 uppercase">Pending Approval</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-amber-900">{counts.pending}</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("Approved");
                setSelectedId(null);
              }}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                statusFilter === "Approved"
                  ? "bg-emerald-50 border-emerald-300 ring-2 ring-emerald-400"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-emerald-700 uppercase">Approved</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-emerald-900">{counts.approved}</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("Rejected");
                setSelectedId(null);
              }}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                statusFilter === "Rejected"
                  ? "bg-rose-50 border-rose-300 ring-2 ring-rose-400"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-rose-700 uppercase">Rejected</span>
                <XCircle className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-bold text-rose-900">{counts.rejected}</div>
            </button>
          </div>

          {!selectedReceipt ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-50/50">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search MRR #, PO #, supplier, store..."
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
                      <th className="py-3 px-4">MRR No.</th>
                      <th className="py-3 px-4">Receive Date</th>
                      <th className="py-3 px-4">PO / WO No.</th>
                      <th className="py-3 px-4">Supplier / Vendor</th>
                      <th className="py-3 px-4">Warehouse / Store</th>
                      <th className="py-3 px-4 text-center">Items</th>
                      <th className="py-3 px-4 text-center">Approval Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredList.map((r) => {
                      const appStatus = getAppStatus(r);
                      return (
                        <tr key={r.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                            {r.receiveNumber}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{r.receiveDate}</td>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                            {r.poNumber}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-800">{r.supplierName}</td>
                          <td className="py-3 px-4 text-slate-600">{r.warehouse}</td>
                          <td className="py-3 px-4 text-center font-semibold">
                            {(r.items || []).length}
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
                          No Material Receive records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Material Receive View Header */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg font-bold font-mono text-indigo-700">
                        {selectedReceipt.receiveNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          getAppStatus(selectedReceipt) === "Approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : getAppStatus(selectedReceipt) === "Rejected"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {getAppStatus(selectedReceipt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      PO Reference: <strong className="font-mono">{selectedReceipt.poNumber}</strong> • Challan: {selectedReceipt.challanNo || "—"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate({
                          to: "/inv-receive-mrr",
                          search: { mode: "view", mrrId: selectedReceipt.id } as any,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Full MRR View
                    </button>
                    {getAppStatus(selectedReceipt) !== "Approved" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenDecision("Return")}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Return
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDecision("Reject")}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDecision("Approve")}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          Approve MRR
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 text-xs">
                  <div>
                    <span className="text-slate-400 block">Supplier / Vendor</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                      {selectedReceipt.supplierName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Warehouse / Store</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Warehouse className="w-3.5 h-3.5 text-indigo-500" />
                      {selectedReceipt.warehouse}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Receive Date</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      {selectedReceipt.receiveDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Received By</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Truck className="w-3.5 h-3.5 text-indigo-500" />
                      {selectedReceipt.receivedBy || "Store Officer"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Challan No.</span>
                    <span className="font-mono font-semibold text-slate-800 mt-0.5 block">
                      {selectedReceipt.challanNo || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Challan Date</span>
                    <span className="font-semibold text-slate-800 mt-0.5 block">
                      {(selectedReceipt as any).challanDate || selectedReceipt.receiveDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Remarks</span>
                    <span className="text-slate-700 mt-0.5 block">
                      {(selectedReceipt as any).remarks || "—"}
                    </span>
                  </div>
                  <div className="flex items-end">
                    <DocumentStorageAttachmentControl
                      attachments={((selectedReceipt as any).attachments || []) as any}
                      readOnly
                      modalTitle="Document Storage — Material Receive Attachments"
                      referenceText={`MRR: ${selectedReceipt.receiveNumber} • Supplier: ${selectedReceipt.supplierName}`}
                    />
                  </div>
                </div>
              </div>

              {/* Received Items Table (No Unit Rate) */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50/70">
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Package className="w-4 h-4 text-indigo-600" />
                    Received Line Items ({(selectedReceipt.items || []).length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-100/75 text-[11px] font-bold text-slate-600 uppercase">
                        <th className="py-2.5 px-3 w-10">#</th>
                        <th className="py-2.5 px-3">Item Description</th>
                        <th className="py-2.5 px-3">Specification</th>
                        <th className="py-2.5 px-3 text-center">UOM</th>
                        <th className="py-2.5 px-3 text-right">PO Qty</th>
                        <th className="py-2.5 px-3 text-right">Prev Recv Qty</th>
                        <th className="py-2.5 px-3 text-right">Receiving Qty</th>
                        <th className="py-2.5 px-3 text-right">FOC Qty</th>
                        <th className="py-2.5 px-3">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(selectedReceipt.items || []).map((it, idx) => (
                        <tr key={it.id || idx} className="hover:bg-slate-50/70">
                          <td className="py-3 px-3 text-slate-400 font-mono">{idx + 1}</td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-slate-900">{it.itemName}</div>
                            <div className="text-[10px] font-mono text-slate-500">{it.itemCode}</div>
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {(it as any).specification || "—"}
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold">{it.uom}</td>
                          <td className="py-3 px-3 text-right font-mono">{it.orderedQty ?? it.receivingQty}</td>
                          <td className="py-3 px-3 text-right font-mono text-slate-500">
                            {(it as any).previouslyReceivedQty ?? 0}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                            {it.receivingQty}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-indigo-600">
                            {(it as any).focQty || 0}
                          </td>
                          <td className="py-3 px-3 text-slate-500">{(it as any).remarks || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {decisionModalOpen && selectedReceipt && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {decisionType} Material Receive
                    </h3>
                    <p className="text-xs text-slate-500">{selectedReceipt.receiveNumber}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Remarks {decisionType !== "Approve" && <span className="text-rose-500">*</span>}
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
        </main>
      </div>
    </div>
  );
}
