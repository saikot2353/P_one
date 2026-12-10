import { useState, useMemo, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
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
  Layers,
  XCircle,
  RotateCcw,
  Check,
  FileSpreadsheet,
  DollarSign,
} from "lucide-react";
import {
  PurchaseRequisition,
  getStoredServiceRequisitions,
  setStoredServiceRequisitions,
} from "@/lib/procurement-requisition-data";

interface ServiceApprovalSearch {
  id?: string;
}

export const Route = createFileRoute("/procurement-service-approval")({
  validateSearch: (search: Record<string, unknown>): ServiceApprovalSearch => ({
    id: search.id as string | undefined,
  }),
  component: ServiceApprovalPage,
});

export default function ServiceApprovalPage() {
  const search = Route.useSearch();
  const [requisitions, setRequisitions] = useState<PurchaseRequisition[]>([]);
  const [selectedReqId, setSelectedReqId] = useState<string | null>(search.id || null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Submitted");

  // Decision Modal
  const [decisionModalOpen, setDecisionModalOpen] = useState(false);
  const [decisionType, setDecisionType] = useState<"Approve" | "Reject" | "Return">("Approve");
  const [decisionRemarks, setDecisionRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Editable App QTY state for approver
  const [approvedQuantities, setApprovedQuantities] = useState<Record<string, number>>({});
  const [qtyErrors, setQtyErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setRequisitions(getStoredServiceRequisitions());
  }, []);

  useEffect(() => {
    if (search.id) {
      setSelectedReqId(search.id);
    }
  }, [search.id]);

  const selectedReq = useMemo(() => {
    return requisitions.find((r) => r.id === selectedReqId) || null;
  }, [requisitions, selectedReqId]);

  const filteredList = useMemo(() => {
    return (requisitions || []).filter((r) => {
      const reqNo = r.prNumber || "";
      const org = (r as any).company || (r as any).organization || "";
      const dept = r.department || "";
      const reqBy = r.requestedBy || "";

      const matchesSearch =
        reqNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dept.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reqBy.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Submitted"
          ? r.status === "Submitted" || r.status === "Pending Approval"
          : r.status === statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [requisitions, searchTerm, statusFilter]);

  const counts = useMemo(() => {
    const pending = (requisitions || []).filter(
      (r) => r.status === "Submitted" || r.status === "Pending Approval"
    ).length;
    const approved = (requisitions || []).filter((r) => r.status === "Approved").length;
    const rejected = (requisitions || []).filter((r) => r.status === "Rejected").length;
    return { pending, approved, rejected, total: (requisitions || []).length };
  }, [requisitions]);

  useEffect(() => {
    if (selectedReq?.items) {
      const initAppQties: Record<string, number> = {};
      selectedReq.items.forEach((it) => {
        const reqQty = it.requestedQuantity ?? it.requiredQuantity ?? (it as any).quantity ?? 0;
        initAppQties[it.id] =
          (it as any).approvedQuantity !== undefined ? (it as any).approvedQuantity : reqQty;
      });
      setApprovedQuantities(initAppQties);
      setQtyErrors({});
    }
  }, [selectedReq]);

  const handleOpenDecision = (type: "Approve" | "Reject" | "Return") => {
    if (type === "Approve") {
      if (Object.keys(qtyErrors).length > 0) {
        toast.error("Please correct invalid Approved Quantities before approving.");
        return;
      }
    }
    setDecisionType(type);
    setDecisionRemarks("");
    setDecisionModalOpen(true);
  };

  const handleProcessDecision = () => {
    if (!selectedReq) return;

    if ((decisionType === "Reject" || decisionType === "Return") && !decisionRemarks.trim()) {
      toast.error(`Please provide remarks for why this service requisition is being ${decisionType.toLowerCase()}ed.`);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const now = new Date().toISOString().replace("T", " ").substring(0, 16);
      const newStatus =
        decisionType === "Approve"
          ? "Approved"
          : decisionType === "Reject"
            ? "Rejected"
            : "Returned";

      const updated: PurchaseRequisition[] = requisitions.map((r) => {
        if (r.id !== selectedReq.id) return r;
        const itemsWithApprovedQty = (r.items || []).map((it) => {
          const reqQty = it.requestedQuantity ?? it.requiredQuantity ?? (it as any).quantity ?? 0;
          const appQty =
            approvedQuantities[it.id] !== undefined ? approvedQuantities[it.id] : reqQty;
          return {
            ...it,
            approvedQuantity: appQty,
          };
        });

        return {
          ...r,
          status: newStatus as any,
          items: itemsWithApprovedQty,
          approvalHistory: [
            ...(r.approvalHistory || []),
            {
              level: (r.approvalHistory?.length || 1) + 1,
              stageName: "Service Approval Committee",
              approverName: "Service Approver (Admin)",
              designation: "Department Head / Procurement",
              action: (decisionType === "Approve" ? "Approved" : decisionType === "Reject" ? "Rejected" : "Returned") as any,
              dateTime: now,
              remarks: decisionRemarks || `Service Requisition ${decisionType}d`,
            },
          ],
        };
      });

      setStoredServiceRequisitions(updated);
      setRequisitions(updated);
      setIsSubmitting(false);
      setDecisionModalOpen(false);
      toast.success(
        `Service Requisition ${selectedReq.prNumber} has been ${decisionType.toLowerCase()}ed!`
      );
    }, 300);
  };

  const isPendingReview =
    selectedReq?.status === "Submitted" || selectedReq?.status === "Pending Approval";

  return (
    <div className="flex h-screen bg-slate-50 font-sans antialiased text-slate-800">
      <ProcurementSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ProcurementTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
                <span>Service Requisition</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Service Approval</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
                <ShieldCheck className="w-7 h-7 text-indigo-600" />
                Service Requisition Approval
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Review submitted service requisitions, validate requested service quantities, and approve or return.
              </p>
            </div>
            {selectedReq && (
              <button
                type="button"
                onClick={() => setSelectedReqId(null)}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Service Queue
              </button>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <button
              type="button"
              onClick={() => {
                setStatusFilter("Submitted");
                setSelectedReqId(null);
              }}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                statusFilter === "Submitted"
                  ? "bg-amber-50 border-amber-300 ring-2 ring-amber-400"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
                  Awaiting Review
                </span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-amber-900">{counts.pending}</div>
              <p className="text-xs text-amber-600 mt-1">Needs approval sign-off</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setStatusFilter("Approved");
                setSelectedReqId(null);
              }}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                statusFilter === "Approved"
                  ? "bg-emerald-50 border-emerald-300 ring-2 ring-emerald-400"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                  Approved
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-emerald-900">{counts.approved}</div>
              <p className="text-xs text-emerald-600 mt-1">Ready for Work Order</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setStatusFilter("Rejected");
                setSelectedReqId(null);
              }}
              className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                statusFilter === "Rejected"
                  ? "bg-rose-50 border-rose-300 ring-2 ring-rose-400"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-rose-700 uppercase tracking-wider">
                  Rejected
                </span>
                <XCircle className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-bold text-rose-900">{counts.rejected}</div>
              <p className="text-xs text-rose-600 mt-1">Declined requisitions</p>
            </button>
          </div>

          {!selectedReq ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Filter Bar */}
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-50/50">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search SR #, company, department, requester..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Submitted">Pending Approval / Submitted</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Returned">Returned</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Service Req #</th>
                      <th className="py-3 px-4">Req Date</th>
                      <th className="py-3 px-4">Company &amp; Dept</th>
                      <th className="py-3 px-4">Requested By</th>
                      <th className="py-3 px-4 text-center">Items</th>
                      <th className="py-3 px-4 text-right">Est. Amount (৳)</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredList.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                          {r.prNumber}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{r.prDate}</td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">
                            {(r as any).company || "Pakiza Knit Composite Ltd"}
                          </div>
                          <div className="text-[11px] text-slate-500">{r.department}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">{r.requestedBy}</td>
                        <td className="py-3 px-4 text-center font-semibold">
                          {(r.items || []).length}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          ৳{(r.totalEstimatedAmount || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              r.status === "Approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : r.status === "Rejected"
                                  ? "bg-rose-100 text-rose-800"
                                  : r.status === "Submitted" || r.status === "Pending Approval"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedReqId(r.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-semibold transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredList.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          No service requisitions found matching your filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary Header Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg font-bold font-mono text-indigo-700">
                        {selectedReq.prNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          selectedReq.status === "Approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : selectedReq.status === "Rejected"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {selectedReq.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{selectedReq.purpose}</p>
                  </div>

                  {isPendingReview && (
                    <div className="flex flex-wrap items-center gap-2">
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
                        Approve Service Req
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 text-xs">
                  <div>
                    <span className="text-slate-400 block">Company</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                      {(selectedReq as any).company || "Pakiza Knit Composite Ltd"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Department</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Layers className="w-3.5 h-3.5 text-indigo-500" />
                      {selectedReq.department}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Required Date</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      {selectedReq.requiredDate || selectedReq.prDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Estimated Value</span>
                    <span className="font-bold text-indigo-700 flex items-center gap-1 mt-0.5">
                      <DollarSign className="w-3.5 h-3.5" />৳
                      {(selectedReq.totalEstimatedAmount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Service Items Table (No Stock Quantity Column) */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                    Service Line Items ({(selectedReq.items || []).length})
                  </h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs min-w-[900px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-100/75 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                        <th className="py-2.5 px-3 w-10">#</th>
                        <th className="py-2.5 px-3 min-w-[200px]">Service Description</th>
                        <th className="py-2.5 px-3 min-w-[160px]">Specification</th>
                        <th className="py-2.5 px-3 w-24">Brand</th>
                        <th className="py-2.5 px-3 w-24">Origin</th>
                        <th className="py-2.5 px-3 w-20 text-center">UOM</th>
                        <th className="py-2.5 px-3 text-right w-24">Req. Qty</th>
                        <th className="py-2.5 px-3 text-right w-28">App. Qty</th>
                        <th className="py-2.5 px-3 text-right w-28">Est. Rate (৳)</th>
                        <th className="py-2.5 px-3 text-right w-28">Est. Amount (৳)</th>
                        <th className="py-2.5 px-3">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(selectedReq.items || []).map((item, idx) => {
                        const reqQty =
                          item.requestedQuantity ??
                          item.requiredQuantity ??
                          (item as any).quantity ??
                          0;
                        const appQty =
                          approvedQuantities[item.id] !== undefined
                            ? approvedQuantities[item.id]
                            : reqQty;
                        const rate = item.estimatedUnitPrice || 0;
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/70 transition">
                            <td className="py-3 px-3 text-slate-400 font-mono">{idx + 1}</td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-slate-900">{item.itemName}</div>
                              <div className="text-[10px] font-mono text-slate-500">
                                {item.itemCode}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-slate-600">
                              {item.specification || (item as any).specifications || "—"}
                            </td>
                            <td className="py-3 px-3 text-slate-600">{item.brand || "—"}</td>
                            <td className="py-3 px-3 text-slate-600">{item.origin || "—"}</td>
                            <td className="py-3 px-3 text-center font-mono font-bold text-slate-700">
                              {item.uom}
                            </td>
                            <td className="py-3 px-3 text-right font-bold text-slate-900">
                              {reqQty.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-right">
                              {isPendingReview ? (
                                <div>
                                  <input
                                    type="number"
                                    min={0}
                                    max={reqQty}
                                    value={appQty}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setApprovedQuantities((prev) => ({ ...prev, [item.id]: val }));
                                      if (val < 0 || val > reqQty) {
                                        setQtyErrors((prev) => ({
                                          ...prev,
                                          [item.id]: `Max ${reqQty}`,
                                        }));
                                      } else {
                                        setQtyErrors((prev) => {
                                          const copy = { ...prev };
                                          delete copy[item.id];
                                          return copy;
                                        });
                                      }
                                    }}
                                    className={`w-20 h-7 px-2 text-right font-mono font-bold border rounded-md text-xs ${
                                      qtyErrors[item.id]
                                        ? "border-rose-500 bg-rose-50 text-rose-700"
                                        : "border-slate-300 bg-white text-emerald-700"
                                    }`}
                                  />
                                  {qtyErrors[item.id] && (
                                    <div className="text-[10px] text-rose-600 mt-0.5">
                                      {qtyErrors[item.id]}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="font-mono font-bold text-emerald-700">
                                  {appQty.toLocaleString()}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-slate-700">
                              ৳{rate.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                              ৳{(appQty * rate).toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-slate-500">{item.remarks || "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Decision Modal */}
          {decisionModalOpen && selectedReq && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-xl ${
                      decisionType === "Approve"
                        ? "bg-emerald-100 text-emerald-700"
                        : decisionType === "Reject"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {decisionType === "Approve" ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {decisionType} Service Requisition
                    </h3>
                    <p className="text-xs text-slate-500">{selectedReq.prNumber}</p>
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
                    placeholder={`Enter remarks for ${decisionType.toLowerCase()}ing this requisition...`}
                    className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDecisionModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleProcessDecision}
                    className={`px-4 py-2 text-xs font-semibold text-white rounded-lg transition cursor-pointer ${
                      decisionType === "Approve"
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : decisionType === "Reject"
                          ? "bg-rose-600 hover:bg-rose-700"
                          : "bg-amber-600 hover:bg-amber-700"
                    }`}
                  >
                    {isSubmitting ? "Processing..." : `Confirm ${decisionType}`}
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
