import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  ArrowLeft,
  Building2,
  Calculator,
  Calendar,
  CreditCard,
  DollarSign,
  Lock,
  Save,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  FinancialLoanSettlementRecord,
  SettlementLoanRecoveryItem,
  SettlementLoanRecoveryRecord,
  SettlementLoanRecoveryStatus,
  StockLoanRecoveryPaymentMethod,
  generateNextSettlementRecoveryNo,
  getStoredFinancialLoanSettlements,
  getStoredSettlementLoanRecoveries,
  saveStoredSettlementLoanRecoveries,
} from "@/lib/inventory-stock-loan-data";

export interface LoanRecoveryApprovalProps {
  recoveryId: string;
  approvalStatus?: string;
  onBack: () => void;
  onApprove: () => void;
  onReject: () => void;
  onReturn: () => void;
}

export const Route = createFileRoute("/inv-loan-recovery")({
  validateSearch: (
    search: Record<string, unknown>
  ): {
    recoveryId?: string;
    settlementId?: string;
    loanIssueId?: string;
    itemCode?: string;
    mode?: string;
  } => ({
    recoveryId:
      typeof search.recoveryId === "string" ? search.recoveryId : undefined,
    settlementId:
      typeof search.settlementId === "string"
        ? search.settlementId
        : undefined,
    loanIssueId:
      typeof search.loanIssueId === "string" ? search.loanIssueId : undefined,
    itemCode:
      typeof search.itemCode === "string" ? search.itemCode : undefined,
    mode: typeof search.mode === "string" ? search.mode : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Loan Recovery Entry — Inventory ERP" },
      {
        name: "description",
        content:
          "Record monetary recovery against submitted Loan Settlements with additional/adjustment amounts.",
      },
    ],
  }),
  component: LoanRecoveryPage,
});

interface LoanRecoverySearch {
  recoveryId?: string;
  settlementId?: string;
  loanIssueId?: string;
  itemCode?: string;
  mode?: string;
}

function LoanRecoveryPage() {
  const routeSearch = Route.useSearch();
  return <LoanRecoveryEntryPage searchParams={routeSearch} />;
}

export function LoanRecoveryEntryPage({
  searchParams,
  approvalProps,
}: {
  searchParams?: LoanRecoverySearch;
  approvalProps?: LoanRecoveryApprovalProps;
}) {
  const navigate = useNavigate();
  const search: LoanRecoverySearch = approvalProps
    ? { recoveryId: approvalProps.recoveryId, mode: "view" }
    : searchParams || {};
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  const [submittedSettlements, setSubmittedSettlements] = useState<
    FinancialLoanSettlementRecord[]
  >([]);
  const [recordId, setRecordId] = useState<string>("");
  const [recoveryNo, setRecoveryNo] = useState<string>("");
  const [recoveryDate, setRecoveryDate] = useState<string>(todayStr);
  const [selectedSettlementId, setSelectedSettlementId] = useState<string>(
    search.settlementId || ""
  );
  const [selectedItemCode, setSelectedItemCode] = useState<string>(
    search.itemCode || ""
  );
  const [items, setItems] = useState<SettlementLoanRecoveryItem[]>([]);
  const [additionalAdjustmentAmount, setAdditionalAdjustmentAmount] =
    useState<number>(0);
  const [paymentMethod, setPaymentMethod] =
    useState<StockLoanRecoveryPaymentMethod>("Cash");
  const [paymentReference, setPaymentReference] = useState<string>("");
  const [bankName, setBankName] = useState<string>("");
  const [chequeNo, setChequeNo] = useState<string>("");
  const [receivedBy, setReceivedBy] = useState<string>(
    "Md. Shahadat Hossain (Accountant)"
  );
  const [remarks, setRemarks] = useState<string>("");
  const [status, setStatus] = useState<SettlementLoanRecoveryStatus>("Draft");

  // Once submitted, entry cannot be edited directly from the form unless authorized via modal Edit (mode=edit)
  const isViewOnly =
    Boolean(approvalProps) ||
    search.mode === "view" ||
    (status === "Submitted" && search.mode !== "edit");

  const populateItemsFromSettlement = (
    settlement: FinancialLoanSettlementRecord,
    targetItemCode?: string
  ) => {
    const settledItems = settlement.items.filter((it) => it.settlementQty > 0);
    const filtered = targetItemCode
      ? settledItems.filter((it) => it.itemCode === targetItemCode)
      : settledItems;
    const source = filtered.length > 0 ? filtered : settledItems;

    setItems(
      source.map((it) => ({
        itemCode: it.itemCode,
        itemName: it.itemName,
        specification: it.specification,
        uom: it.uom,
        settlementQty: it.settlementQty,
        originalIssueRate: it.originalIssueRate,
        settlementValue: it.settlementValue,
      }))
    );
  };

  useEffect(() => {
    const allSettlements = getStoredFinancialLoanSettlements().filter(
      (s) => s.status === "Submitted"
    );
    setSubmittedSettlements(allSettlements);

    const allRecoveries = getStoredSettlementLoanRecoveries();

    if (search.recoveryId) {
      const existing = allRecoveries.find(
        (r) => r.id === search.recoveryId || r.recoveryNo === search.recoveryId
      );
      if (existing) {
        setRecordId(existing.id);
        setRecoveryNo(existing.recoveryNo);
        setRecoveryDate(existing.recoveryDate);
        setSelectedSettlementId(existing.settlementId);
        setSelectedItemCode(existing.itemCode || "");
        setItems(existing.items);
        setAdditionalAdjustmentAmount(existing.additionalAdjustmentAmount || 0);
        setPaymentMethod(existing.paymentMethod);
        setPaymentReference(existing.paymentReference || "");
        setBankName(existing.bankName || "");
        setChequeNo(existing.chequeNo || "");
        setReceivedBy(existing.receivedBy);
        setRemarks(existing.remarks || "");
        setStatus(existing.status);
        return;
      }
    }

    setRecoveryNo(generateNextSettlementRecoveryNo(allRecoveries));

    if (search.settlementId) {
      const found = allSettlements.find((s) => s.id === search.settlementId);
      if (found) {
        setSelectedSettlementId(found.id);
        setSelectedItemCode(search.itemCode || "");
        populateItemsFromSettlement(found, search.itemCode);
      }
    }
  }, [search.recoveryId, search.settlementId, search.itemCode]);

  const selectedSettlement = useMemo(
    () =>
      submittedSettlements.find((s) => s.id === selectedSettlementId) || null,
    [submittedSettlements, selectedSettlementId]
  );

  const settlementOptions = useMemo(
    () =>
      submittedSettlements.map((s) => ({
        value: s.id,
        label: `${s.settlementNo} — ${s.loanIssueNo} (${s.issuingCompany} • ৳${s.totalSettlementValue.toLocaleString()})`,
      })),
    [submittedSettlements]
  );

  const handleSettlementChange = (settlementId: string) => {
    setSelectedSettlementId(settlementId);
    setSelectedItemCode("");
    const found = submittedSettlements.find((s) => s.id === settlementId);
    if (found) {
      populateItemsFromSettlement(found);
    } else {
      setItems([]);
    }
  };

  const settlementAmount = useMemo(
    () => items.reduce((s, it) => s + (Number(it.settlementValue) || 0), 0),
    [items]
  );

  const totalRecoveryAmount = useMemo(
    () => Math.max(0, settlementAmount + (Number(additionalAdjustmentAmount) || 0)),
    [settlementAmount, additionalAdjustmentAmount]
  );

  const handleSave = (targetStatus: SettlementLoanRecoveryStatus) => {
    if (!selectedSettlement) {
      toast.error("Please select a submitted Loan Settlement first.");
      return;
    }
    if (items.length === 0) {
      toast.error("No settled items found for this recovery.");
      return;
    }

    const existingList = getStoredSettlementLoanRecoveries();
    const finalId = recordId || `slr-rec-${Date.now()}`;
    const finalNo =
      recoveryNo || generateNextSettlementRecoveryNo(existingList);

    // Prevent duplicate submitted recovery for the same settlement + itemScope
    if (targetStatus === "Submitted" && !recordId) {
      const duplicate = existingList.find(
        (r) =>
          r.status === "Submitted" &&
          r.settlementId === selectedSettlement.id &&
          (r.itemCode || "") === (selectedItemCode || "")
      );
      if (duplicate) {
        toast.error(
          `A submitted recovery (${duplicate.recoveryNo}) already exists for ${selectedSettlement.settlementNo}${selectedItemCode ? ` (${selectedItemCode})` : ""}.`
        );
        return;
      }
    }

    const nowIso = new Date().toISOString();
    const payload: SettlementLoanRecoveryRecord = {
      id: finalId,
      recoveryNo: finalNo,
      recoveryDate,
      settlementId: selectedSettlement.id,
      settlementNo: selectedSettlement.settlementNo,
      settlementDate: selectedSettlement.settlementDate,
      loanIssueId: selectedSettlement.loanIssueId,
      loanIssueNo: selectedSettlement.loanIssueNo,
      loanRequisitionNumber: selectedSettlement.loanRequisitionNumber,
      company: selectedSettlement.issuingCompany,
      department: selectedSettlement.department,
      itemCode: selectedItemCode || undefined,
      items,
      settlementAmount,
      additionalAdjustmentAmount: Number(additionalAdjustmentAmount) || 0,
      recoveryAmount: totalRecoveryAmount,
      paymentMethod,
      paymentReference: paymentReference.trim() || undefined,
      bankName: bankName.trim() || undefined,
      chequeNo: chequeNo.trim() || undefined,
      receivedBy: receivedBy.trim() || "Md. Shahadat Hossain",
      remarks: remarks.trim() || undefined,
      status: targetStatus,
      createdAt:
        existingList.find((r) => r.id === finalId)?.createdAt || nowIso,
      updatedAt: nowIso,
    };

    const idx = existingList.findIndex((r) => r.id === finalId);
    const updated =
      idx >= 0
        ? existingList.map((r, i) => (i === idx ? payload : r))
        : [payload, ...existingList];

    const saved = saveStoredSettlementLoanRecoveries(updated);
    if (!saved) {
      toast.error(
        "Browser Local Storage is full or blocked. Could not persist Loan Recovery."
      );
    } else {
      toast.success(
        targetStatus === "Draft"
          ? `Loan Recovery "${finalNo}" saved as Draft.`
          : `Loan Recovery "${finalNo}" submitted successfully.`
      );
    }
    navigate({ to: "/inv-loan-recovery-list" });
  };

  return (
    <div className="flex h-screen bg-background text-foreground antialiased overflow-hidden font-sans">
      <InventorySidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <InventoryTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          <div className="w-full max-w-[1550px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {approvalProps ? (
                    <button
                      type="button"
                      onClick={approvalProps.onBack}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-bold transition cursor-pointer"
                    >
                      <ArrowLeft className="size-3.5" />
                      Back to Approval List
                    </button>
                  ) : (
                    <Link
                      to="/inv-loan-recovery-list"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-bold transition"
                    >
                      <ArrowLeft className="size-3.5" />
                      Back to Loan Recovery
                    </Link>
                  )}
                  <span className="px-2.5 py-1 rounded-md bg-slate-900 text-white font-mono text-xs font-bold">
                    {recoveryNo || "NEW"}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
                      status === "Submitted"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                        : "bg-slate-500/10 text-slate-600 border-slate-500/30"
                    }`}
                  >
                    {status}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-center gap-2 pt-1">
                  <DollarSign className="size-6 text-emerald-600" />
                  Loan Recovery Entry
                </h1>
              </div>

              {approvalProps ? (
                <div className="flex flex-wrap items-center gap-2">
                  {approvalProps.approvalStatus !== "Approved" && (
                    <>
                      <button
                        type="button"
                        onClick={approvalProps.onReturn}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition cursor-pointer"
                      >
                        Return
                      </button>
                      <button
                        type="button"
                        onClick={approvalProps.onReject}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={approvalProps.onApprove}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                      >
                        Approve
                      </button>
                    </>
                  )}
                </div>
              ) : (
                isViewOnly && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-muted-foreground border border-border text-xs font-bold">
                    <Lock className="size-3.5" />
                    Read-Only Mode
                  </span>
                )
              )}
            </div>

            {/* Section 1: Settlement & Recovery Header */}
            <section className="p-5 rounded-2xl bg-card border border-border shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                <ShieldCheck className="size-4 text-emerald-600" />
                <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
                  Loan Settlement & Recovery Information
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Loan Settlement No. <span className="text-rose-500">*</span>
                  </label>
                  <SearchableSelect
                    options={settlementOptions}
                    value={selectedSettlementId}
                    onChange={handleSettlementChange}
                    placeholder="Select submitted Loan Settlement..."
                    disabled={isViewOnly || Boolean(search.recoveryId)}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Recovery No.
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border font-mono text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Lock className="size-3 text-muted-foreground" />
                    <span>{recoveryNo || "Auto-Generated"}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Recovery Date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={recoveryDate}
                      disabled={isViewOnly}
                      onChange={(e) => setRecoveryDate(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-border bg-background text-xs font-bold text-foreground outline-none focus:border-emerald-500 disabled:bg-muted/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Loan Issue No.
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border font-mono text-xs font-bold text-amber-600">
                    {selectedSettlement?.loanIssueNo || "—"}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Settlement Date
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border font-mono text-xs font-semibold text-foreground">
                    {selectedSettlement?.settlementDate || "—"}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Company
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs font-semibold text-foreground flex items-center gap-1.5 truncate">
                    <Building2 className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">
                      {selectedSettlement?.issuingCompany || "—"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Department
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs font-semibold text-foreground">
                    {selectedSettlement?.department || "—"}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Settled Item Details */}
            <section className="p-5 rounded-2xl bg-card border border-border shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                <Calculator className="size-4 text-emerald-600" />
                <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
                  Settled Item Details
                </h2>
              </div>

              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-muted/70 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border whitespace-nowrap">
                      <th className="py-2.5 px-3">Item Code</th>
                      <th className="py-2.5 px-3">Item Name</th>
                      <th className="py-2.5 px-3 text-center">UOM</th>
                      <th className="py-2.5 px-3 text-right">Settlement Qty</th>
                      <th className="py-2.5 px-3 text-right">Original Issue Rate</th>
                      <th className="py-2.5 px-3 text-right text-emerald-600">
                        Settlement Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 text-center text-muted-foreground"
                        >
                          Select a Loan Settlement above to populate item details.
                        </td>
                      </tr>
                    ) : (
                      items.map((it) => (
                        <tr key={it.itemCode} className="hover:bg-muted/20">
                          <td className="py-2.5 px-3 font-mono font-bold">
                            {it.itemCode}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-foreground">
                            {it.itemName}
                          </td>
                          <td className="py-2.5 px-3 text-center text-muted-foreground">
                            {it.uom}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold">
                            {it.settlementQty.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">
                            ৳{it.originalIssueRate.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-600">
                            ৳{it.settlementValue.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 3: Recovery Payment & Adjustment Details */}
            <section className="p-5 rounded-2xl bg-card border border-border shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                <CreditCard className="size-4 text-emerald-600" />
                <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
                  Recovery & Adjustment Details
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    disabled={isViewOnly}
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value as StockLoanRecoveryPaymentMethod
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-bold text-foreground outline-none focus:border-emerald-500 disabled:bg-muted/50"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Adjustment">Adjustment</option>
                    <option value="Other">Other / Online Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Payment Reference
                  </label>
                  <input
                    type="text"
                    value={paymentReference}
                    disabled={isViewOnly}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="Voucher / Receipt Ref"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium text-foreground outline-none focus:border-emerald-500 disabled:bg-muted/50"
                  />
                </div>

                {(paymentMethod === "Bank" ||
                  paymentMethod === "Cheque" ||
                  paymentMethod === "Other") && (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                        Bank Name
                      </label>
                      <input
                        type="text"
                        value={bankName}
                        disabled={isViewOnly}
                        onChange={(e) => setBankName(e.target.value)}
                        placeholder="e.g., Dutch-Bangla Bank"
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium text-foreground outline-none focus:border-emerald-500 disabled:bg-muted/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                        Cheque / Txn No.
                      </label>
                      <input
                        type="text"
                        value={chequeNo}
                        disabled={isViewOnly}
                        onChange={(e) => setChequeNo(e.target.value)}
                        placeholder="Cheque or Transaction No"
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium text-foreground outline-none focus:border-emerald-500 disabled:bg-muted/50"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Received By
                  </label>
                  <div className="relative">
                    <User className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={receivedBy}
                      disabled={isViewOnly}
                      onChange={(e) => setReceivedBy(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-border bg-background text-xs font-medium text-foreground outline-none focus:border-emerald-500 disabled:bg-muted/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Additional / Adjustment Amount (৳)
                  </label>
                  <input
                    type="number"
                    value={additionalAdjustmentAmount}
                    disabled={isViewOnly}
                    onChange={(e) =>
                      setAdditionalAdjustmentAmount(Number(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-blue-500/40 bg-background text-xs font-mono font-bold text-foreground outline-none focus:border-blue-500 disabled:bg-muted/50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Remarks
                  </label>
                  <input
                    type="text"
                    value={remarks}
                    disabled={isViewOnly}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Additional notes or adjustment justification..."
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium text-foreground outline-none focus:border-emerald-500 disabled:bg-muted/50"
                  />
                </div>
              </div>

              {/* Totals Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-border">
                <div className="p-3 rounded-xl bg-muted/40 border border-border">
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">
                    Settlement Value
                  </div>
                  <div className="text-base font-mono font-black text-foreground mt-0.5">
                    ৳{settlementAmount.toLocaleString()}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border">
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">
                    Additional / Adjustment
                  </div>
                  <div className="text-base font-mono font-black text-blue-600 mt-0.5">
                    ৳{(Number(additionalAdjustmentAmount) || 0).toLocaleString()}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-[10px] font-bold uppercase text-emerald-700">
                    Total Recovery Amount
                  </div>
                  <div className="text-base font-mono font-black text-emerald-700 mt-0.5">
                    ৳{totalRecoveryAmount.toLocaleString()}
                  </div>
                </div>
              </div>
            </section>

            {/* Actions */}
            {!isViewOnly && (
              <div className="flex items-center justify-end gap-3 pb-4">
                <button
                  type="button"
                  onClick={() => handleSave("Draft")}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-muted hover:bg-muted/80 text-foreground border border-border transition cursor-pointer"
                >
                  <Save className="size-4" />
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSave("Submitted")}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition cursor-pointer"
                >
                  <Send className="size-4" />
                  Submit
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
