import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
import {
  Search,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  X,
  FileText,
  History,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import {
  ProformaInvoice,
  ImportDocStatus,
  LC_SOURCE_OPTIONS,
  IMPORT_CURRENCIES,
  getStoredProformaInvoices,
  setStoredProformaInvoices,
} from "@/lib/procurement-import-data";

export const Route = createFileRoute("/procurement-import-pi-approval")({
  head: () => ({
    meta: [
      { title: "PI Approval — Import Management | CRIPTON Procurement" },
      {
        name: "description",
        content: "Review, approve, return, or reject submitted Proforma Invoices.",
      },
    ],
  }),
  component: PIApprovalPage,
});

function PIApprovalPage() {
  const [piList, setPiList] = useState<ProformaInvoice[]>(() => getStoredProformaInvoices());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Pending");
  const [lcSourceFilter, setLcSourceFilter] = useState<string>("All");
  const [activePi, setActivePi] = useState<ProformaInvoice | null>(null);
  const [reviewerComments, setReviewerComments] = useState("");

  // Only show submitted/reviewed PIs (exclude unsubmitted Drafts unless searching All)
  const approvalList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return piList
      .filter((pi) => pi.status !== "Draft")
      .filter((pi) => {
        if (statusFilter !== "All" && pi.status !== statusFilter) return false;
        if (lcSourceFilter !== "All" && (pi.lcSource || "Import Foreign") !== lcSourceFilter)
          return false;
        if (!q) return true;
        return (
          pi.piNumber.toLowerCase().includes(q) ||
          pi.supplierName.toLowerCase().includes(q) ||
          pi.company.toLowerCase().includes(q) ||
          (pi.submittedBy || "").toLowerCase().includes(q) ||
          pi.sourceRefs.some((r) => r.docNo.toLowerCase().includes(q))
        );
      });
  }, [piList, searchQuery, statusFilter, lcSourceFilter]);

  const openReviewModal = (pi: ProformaInvoice) => {
    setActivePi(pi);
    setReviewerComments(pi.reviewerComments || "");
  };

  const handleDecision = (decision: "Approved" | "Returned" | "Rejected") => {
    if (!activePi) return;
    if ((decision === "Rejected" || decision === "Returned") && !reviewerComments.trim()) {
      toast.error(
        decision === "Rejected"
          ? "Please enter a mandatory rejection reason."
          : "Please enter mandatory reviewer comments for returning the PI."
      );
      return;
    }

    const now = new Date();
    const dateTimeStr = `${now.toISOString().split("T")[0]} ${now.toTimeString().slice(0, 5)}`;
    const newEntry = {
      id: `ah-${Date.now()}`,
      action: decision,
      actor: "Kamrul Islam (Approver)",
      date: dateTimeStr,
      comments: reviewerComments.trim() || undefined,
    };

    const updatedList = piList.map((p) =>
      p.id === activePi.id
        ? {
            ...p,
            status: decision as ImportDocStatus,
            reviewerComments: reviewerComments.trim(),
            approvalHistory: [...(p.approvalHistory || []), newEntry],
            updatedAt: now.toISOString(),
          }
        : p
    );

    setPiList(updatedList);
    setStoredProformaInvoices(updatedList);
    toast.success(`Proforma Invoice ${activePi.piNumber} ${decision.toLowerCase()}.`);
    setActivePi(null);
    setReviewerComments("");
  };

  const activeCurrencySym = activePi
    ? IMPORT_CURRENCIES.find((c) => c.code === activePi.currency)?.symbol || "$"
    : "$";

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <ProcurementSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ProcurementTopbar />

        <main className="flex-1 p-4 md:p-6 max-w-[1600px] w-full mx-auto space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <span>Procurement</span>
                <ChevronRight className="size-3.5" />
                <span>Import Management</span>
                <ChevronRight className="size-3.5" />
                <span className="text-foreground font-semibold">PI Approval</span>
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
                <ShieldCheck className="size-6 text-primary" />
                Proforma Invoice (PI) Approval
              </h1>
            </div>

            {/* Quick Status Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 bg-card border border-border rounded-xl p-1 text-xs">
              {["Pending", "Approved", "Returned", "Rejected", "All"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                    statusFilter === st
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Search & LC Source Filter */}
          <div className="bg-card border border-border rounded-2xl p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2 relative">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by PI Number, Supplier, Company, Submitted By, Source Ref..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={lcSourceFilter}
                onChange={(e) => setLcSourceFilter(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary"
              >
                <option value="All">All LC Sources</option>
                {LC_SOURCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("Pending");
                  setLcSourceFilter("All");
                }}
                title="Reset filters"
                className="p-2 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-4" />
              </button>
            </div>
          </div>

          {/* Approval Table */}
          <div className="bg-card border border-border rounded-2xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[1380px]">
                <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                  <tr>
                    <th className="py-3 px-3 font-bold">Action</th>
                    <th className="py-3 px-3 font-bold">PI Number</th>
                    <th className="py-3 px-3 font-bold">PI Date</th>
                    <th className="py-3 px-3 font-bold">Supplier</th>
                    <th className="py-3 px-3 font-bold">Company</th>
                    <th className="py-3 px-3 font-bold">Area</th>
                    <th className="py-3 px-3 font-bold">LC Source</th>
                    <th className="py-3 px-3 font-bold text-center">Currency</th>
                    <th className="py-3 px-3 font-bold text-right">PI Value</th>
                    <th className="py-3 px-3 font-bold">Source Type</th>
                    <th className="py-3 px-3 font-bold">Source Reference</th>
                    <th className="py-3 px-3 font-bold">Submitted By</th>
                    <th className="py-3 px-3 font-bold">Submission Date</th>
                    <th className="py-3 px-3 font-bold text-center">Approval Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {approvalList.map((pi) => {
                    const sym =
                      IMPORT_CURRENCIES.find((c) => c.code === pi.currency)?.symbol || "$";
                    return (
                      <tr key={pi.id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() => openReviewModal(pi)}
                            className="px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/20 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                          >
                            <Eye className="size-3.5" />
                            {pi.status === "Pending" ? "Process" : "Details"}
                          </button>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-primary">
                          {pi.piNumber}
                        </td>
                        <td className="py-3 px-3 font-mono text-muted-foreground">{pi.piDate}</td>
                        <td className="py-3 px-3 font-semibold">{pi.supplierName}</td>
                        <td className="py-3 px-3">{pi.company}</td>
                        <td className="py-3 px-3 text-muted-foreground">{pi.area}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-md bg-muted text-[11px] font-semibold">
                            {pi.lcSource || "Import Foreign"}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold">
                          {pi.currency}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {sym}
                          {pi.totalPiValue.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="py-3 px-3">{pi.sourceType}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-blue-600 dark:text-blue-400">
                          {pi.sourceRefs.map((r) => r.docNo).join(", ")}
                        </td>
                        <td className="py-3 px-3">{pi.submittedBy || "Tahmid Afsar"}</td>
                        <td className="py-3 px-3 font-mono text-muted-foreground">
                          {pi.submissionDate || pi.piDate}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              pi.status === "Approved"
                                ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                                : pi.status === "Pending"
                                ? "bg-amber-500/10 text-amber-700 border-amber-500/30"
                                : pi.status === "Returned"
                                ? "bg-orange-500/10 text-orange-700 border-orange-500/30"
                                : "bg-rose-500/10 text-rose-700 border-rose-500/30"
                            }`}
                          >
                            {pi.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {approvalList.length === 0 && (
                    <tr>
                      <td colSpan={14} className="py-10 text-center text-muted-foreground">
                        No Proforma Invoices found for the selected approval filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* PI Approval Details & Decision Modal */}
      {activePi && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-card w-[95vw] max-w-[1160px] max-h-[90vh] rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-3.5 border-b border-border bg-muted/30 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    PI Approval Review — {activePi.piNumber}
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-muted border border-border">
                      {activePi.status}
                    </span>
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Submitted by {activePi.submittedBy || "Tahmid Afsar"} on{" "}
                    {activePi.submissionDate || activePi.piDate}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePi(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* Header Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-muted/20 p-4 rounded-xl border border-border">
                <div>
                  <span className="text-muted-foreground block">Supplier / Vendor</span>
                  <span className="font-bold text-foreground">
                    {activePi.supplierName} ({activePi.supplierCountry})
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Company & Area</span>
                  <span className="font-bold text-foreground">
                    {activePi.company} — {activePi.area}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">LC Source & Terms</span>
                  <span className="font-bold text-foreground">
                    {activePi.lcSource || "Import Foreign"} • {activePi.paymentTerms}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">
                    Source ({activePi.sourceType})
                  </span>
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                    {activePi.sourceRefs.map((r) => r.docNo).join(", ")}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Delivery Warehouse</span>
                  <span className="font-semibold">{activePi.deliveryWarehouseName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Ports</span>
                  <span className="font-semibold">
                    {activePi.portOfLoading} → {activePi.portOfDischarge}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Incoterms</span>
                  <span className="font-semibold">{activePi.incoterms}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Currency & Rate</span>
                  <span className="font-mono font-bold">
                    {activePi.currency} (1 = ৳{activePi.exchangeRate})
                  </span>
                </div>
              </div>

              {/* Item Details */}
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px]">
                    <tr>
                      <th className="py-2 px-2.5 font-bold">SL</th>
                      <th className="py-2 px-2.5 font-bold">Item Category</th>
                      <th className="py-2 px-2.5 font-bold">Item Description & Code</th>
                      <th className="py-2 px-2.5 font-bold text-center">UOM / MKT</th>
                      <th className="py-2 px-2.5 font-bold text-right">Order Qty</th>
                      <th className="py-2 px-2.5 font-bold text-right">Base Qty</th>
                      <th className="py-2 px-2.5 font-bold text-right">Unit Price</th>
                      <th className="py-2 px-2.5 font-bold text-right">Discount</th>
                      <th className="py-2 px-2.5 font-bold text-right">Item Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {activePi.items.map((it) => (
                      <tr key={it.id}>
                        <td className="py-2 px-2.5 font-mono">{it.sl}</td>
                        <td className="py-2 px-2.5 font-semibold">{it.itemCategory}</td>
                        <td className="py-2 px-2.5">
                          <div className="font-bold">{it.itemName}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {it.itemCode}
                          </div>
                        </td>
                        <td className="py-2 px-2.5 text-center">
                          {it.uom} / {it.marketUnit} (×{it.conversion})
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono">{it.orderQty}</td>
                        <td className="py-2 px-2.5 text-right font-mono font-bold">
                          {it.baseQty} {it.uom}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono">
                          {activeCurrencySym}
                          {it.unitPrice.toFixed(2)}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono">
                          {activeCurrencySym}
                          {it.discount.toFixed(2)}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {activeCurrencySym}
                          {it.itemTotal.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Summary + Terms + Attachments + History */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 space-y-3">
                  <div className="p-3.5 rounded-xl border border-border bg-muted/10 space-y-2">
                    <div className="font-bold flex items-center gap-1.5">
                      <FileText className="size-3.5 text-primary" /> Terms & Remarks
                    </div>
                    <div className="text-muted-foreground whitespace-pre-line">
                      {activePi.termsAndConditions || "No terms specified."}
                    </div>
                    {activePi.remarks && (
                      <div className="pt-1 border-t border-border/60">
                        <strong>Remarks:</strong> {activePi.remarks}
                      </div>
                    )}
                    {activePi.attachments && activePi.attachments.length > 0 && (
                      <div className="pt-1 border-t border-border/60 flex flex-wrap gap-1.5">
                        {activePi.attachments.map((att) => (
                          <span
                            key={att.id}
                            className="px-2 py-0.5 rounded-md bg-muted border border-border font-mono text-[10.5px]"
                          >
                            {att.fileName}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {activePi.approvalHistory && activePi.approvalHistory.length > 0 && (
                    <div className="p-3.5 rounded-xl border border-border bg-muted/10 space-y-2">
                      <div className="font-bold flex items-center gap-1.5">
                        <History className="size-3.5 text-primary" /> Approval History
                      </div>
                      <div className="space-y-1.5">
                        {activePi.approvalHistory.map((h) => (
                          <div
                            key={h.id}
                            className="flex items-start justify-between gap-2 text-[11px] border-b border-border/40 pb-1 last:border-0 last:pb-0"
                          >
                            <div>
                              <span className="font-bold">{h.action}</span> by {h.actor}
                              {h.comments && (
                                <div className="text-muted-foreground italic">“{h.comments}”</div>
                              )}
                            </div>
                            <span className="font-mono text-muted-foreground shrink-0">
                              {h.date}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Item Amount:</span>
                      <span className="font-mono font-semibold">
                        {activeCurrencySym}
                        {activePi.totalItemAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Discount:</span>
                      <span className="font-mono text-rose-600">
                        -{activeCurrencySym}
                        {activePi.totalDiscount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Freight / Ins. / Other:</span>
                      <span className="font-mono">
                        {activeCurrencySym}
                        {(
                          activePi.freightCharges +
                          activePi.insurance +
                          activePi.otherCharges +
                          activePi.vatTaxAmount
                        ).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-sm border-t border-border pt-2">
                      <span>Total PI Value ({activePi.currency}):</span>
                      <span className="font-mono text-primary">
                        {activeCurrencySym}
                        {activePi.totalPiValue.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-emerald-700 dark:text-emerald-400">
                      <span>Equivalent BDT:</span>
                      <span className="font-mono">
                        ৳{activePi.equivalentBdtAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Reviewer Comments */}
                  <div className="space-y-1.5">
                    <label className="font-bold flex items-center gap-1.5">
                      <MessageSquare className="size-3.5 text-primary" />
                      Reviewer Comments / Reason{" "}
                      <span className="text-[10.5px] font-normal text-muted-foreground">
                        (Mandatory for Return or Reject)
                      </span>
                    </label>
                    <textarea
                      rows={3}
                      value={reviewerComments}
                      disabled={activePi.status !== "Pending"}
                      onChange={(e) => setReviewerComments(e.target.value)}
                      placeholder="Enter approval remarks, correction instructions, or rejection reason..."
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-border bg-muted/20 flex flex-wrap items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActivePi(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-muted hover:bg-muted/80 cursor-pointer"
              >
                Close
              </button>
              {activePi.status === "Pending" && (
                <>
                  <button
                    type="button"
                    onClick={() => handleDecision("Returned")}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-500/15 hover:bg-orange-500/25 text-orange-700 dark:text-orange-400 border border-orange-500/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="size-3.5" /> Return for Correction
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision("Rejected")}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="size-3.5" /> Reject PI
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision("Approved")}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="size-3.5" /> Approve PI
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
