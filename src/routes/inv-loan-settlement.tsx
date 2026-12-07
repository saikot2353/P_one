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
  CheckCircle2,
  Edit3,
  FileText,
  Layers,
  Lock,
  Receipt,
  Save,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  FinancialLoanSettlementItem,
  FinancialLoanSettlementRecord,
  FinancialLoanSettlementStatus,
  generateNextFinancialSettlementNo,
  getLoanIssueSettlementRows,
  getStoredFinancialLoanSettlements,
  saveStoredFinancialLoanSettlements,
} from "@/lib/inventory-stock-loan-data";

export const Route = createFileRoute("/inv-loan-settlement")({
  validateSearch: (
    search: Record<string, unknown>
  ): {
    settlementId?: string;
    loanIssueId?: string;
    mode?: string;
  } => ({
    settlementId:
      typeof search.settlementId === "string" ? search.settlementId : undefined,
    loanIssueId:
      typeof search.loanIssueId === "string" ? search.loanIssueId : undefined,
    mode: typeof search.mode === "string" ? search.mode : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Loan Settlement Entry — Inventory ERP" },
      {
        name: "description",
        content:
          "Financial loan settlement entry against outstanding loan issue quantities using frozen original issue rates.",
      },
    ],
  }),
  component: LoanSettlementEntryPage,
});

function LoanSettlementEntryPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const isViewMode = search.mode === "view";
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  const [settlementId, setSettlementId] = useState<string>("");
  const [settlementNo, setSettlementNo] = useState<string>("");
  const [settlementDate, setSettlementDate] = useState<string>(todayStr);
  const [selectedLoanIssueId, setSelectedLoanIssueId] = useState<string>(
    search.loanIssueId || ""
  );
  const [remarks, setRemarks] = useState<string>("");
  const [txStatus, setTxStatus] = useState<"Draft" | "Submitted">("Draft");
  const [items, setItems] = useState<FinancialLoanSettlementItem[]>([]);

  // Load existing settlement or prefill from loanIssueId
  useEffect(() => {
    const allSettlements = getStoredFinancialLoanSettlements();
    const existingTx = search.settlementId
      ? allSettlements.find((s) => s.id === search.settlementId)
      : undefined;

    if (existingTx) {
      setSettlementId(existingTx.id);
      setSettlementNo(existingTx.settlementNo);
      setSettlementDate(existingTx.settlementDate);
      setSelectedLoanIssueId(existingTx.loanIssueId);
      setRemarks(existingTx.remarks || "");
      setTxStatus(existingTx.status);

      // Recompute latest remaining qty excluding this transaction so edits stay accurate
      const rows = getLoanIssueSettlementRows(existingTx.id);
      const matchedIssue = rows.find(
        (r) =>
          r.loanIssueId === existingTx.loanIssueId ||
          r.loanIssueNo === existingTx.loanIssueNo
      );

      if (matchedIssue) {
        const mergedItems: FinancialLoanSettlementItem[] = matchedIssue.items.map(
          (issueItem) => {
            const savedItem = existingTx.items.find(
              (it) => it.itemCode === issueItem.itemCode
            );
            const qty = savedItem
              ? Math.min(savedItem.settlementQty, issueItem.remainingPendingQty)
              : 0;
            const rate = issueItem.originalIssueRate;
            return {
              id: issueItem.id,
              itemCode: issueItem.itemCode,
              itemName: issueItem.itemName,
              specification: issueItem.specification,
              brand: issueItem.brand,
              origin: issueItem.origin,
              uom: issueItem.uom,
              totalIssueQty: issueItem.totalIssueQty,
              previouslySettledQty: issueItem.previouslySettledQty,
              remainingQty: issueItem.remainingPendingQty,
              settlementQty: qty,
              originalIssueRate: rate,
              settlementValue: qty * rate,
            };
          }
        );
        setItems(mergedItems);
      } else {
        setItems(existingTx.items);
      }
      return;
    }

    setSettlementNo(generateNextFinancialSettlementNo(allSettlements));
    if (search.loanIssueId) {
      setSelectedLoanIssueId(search.loanIssueId);
    }
  }, [search.settlementId, search.loanIssueId]);

  const allIssueRows = useMemo(
    () => getLoanIssueSettlementRows(settlementId || undefined),
    [settlementId]
  );

  // Only Loan Issues with outstanding settlement quantities (or currently viewed/edited issue)
  const selectableIssues = useMemo(() => {
    return allIssueRows.filter(
      (r) =>
        r.remainingPendingQty > 0 ||
        (Boolean(search.settlementId || isViewMode) &&
          r.loanIssueId === selectedLoanIssueId)
    );
  }, [allIssueRows, search.settlementId, isViewMode, selectedLoanIssueId]);

  const issueOptions = useMemo(
    () =>
      selectableIssues.map((r) => ({
        value: r.loanIssueId,
        label: `${r.loanIssueNo} — ${r.issuingCompany} (${r.remainingPendingQty} pending)`,
      })),
    [selectableIssues]
  );

  const selectedIssue = useMemo(
    () =>
      allIssueRows.find((r) => r.loanIssueId === selectedLoanIssueId) || null,
    [allIssueRows, selectedLoanIssueId]
  );

  // When selecting a Loan Issue in create mode, populate its items
  const handleSelectLoanIssue = (issueId: string) => {
    setSelectedLoanIssueId(issueId);
    const found = allIssueRows.find((r) => r.loanIssueId === issueId);
    if (!found) {
      setItems([]);
      return;
    }
    setItems(
      found.items.map((it) => ({
        id: it.id,
        itemCode: it.itemCode,
        itemName: it.itemName,
        specification: it.specification,
        brand: it.brand,
        origin: it.origin,
        uom: it.uom,
        totalIssueQty: it.totalIssueQty,
        previouslySettledQty: it.previouslySettledQty,
        remainingQty: it.remainingPendingQty,
        settlementQty: 0,
        originalIssueRate: it.originalIssueRate,
        settlementValue: 0,
      }))
    );
  };

  // Auto-populate items if loanIssueId came from URL query param in create mode
  useEffect(() => {
    if (!search.settlementId && search.loanIssueId && items.length === 0) {
      const found = allIssueRows.find(
        (r) => r.loanIssueId === search.loanIssueId
      );
      if (found) {
        setItems(
          found.items.map((it) => ({
            id: it.id,
            itemCode: it.itemCode,
            itemName: it.itemName,
            specification: it.specification,
            brand: it.brand,
            origin: it.origin,
            uom: it.uom,
            totalIssueQty: it.totalIssueQty,
            previouslySettledQty: it.previouslySettledQty,
            remainingQty: it.remainingPendingQty,
            settlementQty: 0,
            originalIssueRate: it.originalIssueRate,
            settlementValue: 0,
          }))
        );
      }
    }
  }, [search.settlementId, search.loanIssueId, allIssueRows, items.length]);

  const handleSettlementQtyChange = (itemCode: string, rawVal: string) => {
    const parsed = Math.max(0, Number(rawVal) || 0);
    setItems((prev) =>
      prev.map((it) => {
        if (it.itemCode !== itemCode) return it;
        if (parsed > it.remainingQty) {
          toast.error(
            `Settlement Qty for ${it.itemName} cannot exceed Remaining Qty (${it.remainingQty}).`
          );
        }
        const clamped = Math.min(parsed, it.remainingQty);
        return {
          ...it,
          settlementQty: clamped,
          settlementValue: clamped * it.originalIssueRate,
        };
      })
    );
  };

  const handleSettleAllRemaining = () => {
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        settlementQty: it.remainingQty,
        settlementValue: it.remainingQty * it.originalIssueRate,
      }))
    );
  };

  const totalSettlementQty = useMemo(
    () => items.reduce((s, it) => s + (Number(it.settlementQty) || 0), 0),
    [items]
  );

  const totalSettlementValue = useMemo(
    () => items.reduce((s, it) => s + (Number(it.settlementValue) || 0), 0),
    [items]
  );

  const handleSave = (targetStatus: "Draft" | "Submitted") => {
    if (!selectedIssue) {
      toast.error("Please select a Loan Issue No. first.");
      return;
    }

    if (targetStatus === "Submitted") {
      if (totalSettlementQty <= 0) {
        toast.error(
          "Please enter a Settlement Qty greater than 0 for at least one item."
        );
        return;
      }
      const invalidItem = items.find(
        (it) => it.settlementQty < 0 || it.settlementQty > it.remainingQty
      );
      if (invalidItem) {
        toast.error(
          `Invalid settlement quantity for ${invalidItem.itemName}. Cannot exceed remaining quantity (${invalidItem.remainingQty}).`
        );
        return;
      }
    }

    const existingList = getStoredFinancialLoanSettlements();
    const finalId = settlementId || `fls-${Date.now()}`;
    const finalNo =
      settlementNo || generateNextFinancialSettlementNo(existingList);
    const nowIso = new Date().toISOString();

    const totalRemainingAfter = items.reduce(
      (s, it) => s + Math.max(0, it.remainingQty - it.settlementQty),
      0
    );

    const statusSnapshot: FinancialLoanSettlementStatus =
      targetStatus === "Draft"
        ? "Draft"
        : totalRemainingAfter <= 0
          ? "Completed"
          : "Partial";

    const billLineItems = items
      .filter((it) => it.settlementQty > 0)
      .map((it) => ({
        itemCode: it.itemCode,
        itemName: it.itemName,
        uom: it.uom,
        settlementQty: it.settlementQty,
        originalIssueRate: it.originalIssueRate,
        settlementValue: it.settlementValue,
      }));

    const payload: FinancialLoanSettlementRecord = {
      id: finalId,
      settlementNo: finalNo,
      settlementDate,
      loanIssueId: selectedIssue.loanIssueId,
      loanIssueNo: selectedIssue.loanIssueNo,
      loanIssueDate: selectedIssue.issueDate,
      loanRequisitionNumber: selectedIssue.loanRequisitionNumber,
      issuingCompany: selectedIssue.issuingCompany,
      issuingStore: selectedIssue.issuingStore,
      receivingCompany: selectedIssue.receivingCompany,
      receivingStore: selectedIssue.receivingStore,
      department: selectedIssue.department,
      remarks: remarks.trim() || undefined,
      status: targetStatus,
      settlementStatusSnapshot: statusSnapshot,
      totalSettlementQty,
      totalSettlementValue,
      items,
      billIntegration: {
        billReady: targetStatus === "Submitted",
        billReferenceId: null,
        billStatus:
          targetStatus === "Submitted" ? "Pending Generation" : "Not Generated",
        settlementNo: finalNo,
        loanIssueNo: selectedIssue.loanIssueNo,
        totalBillAmount: totalSettlementValue,
        lineItems: billLineItems,
      },
      createdAt:
        existingList.find((r) => r.id === finalId)?.createdAt || nowIso,
      updatedAt: nowIso,
    };

    const idx = existingList.findIndex((r) => r.id === finalId);
    const updated =
      idx >= 0
        ? existingList.map((r, i) => (i === idx ? payload : r))
        : [payload, ...existingList];

    const saved = saveStoredFinancialLoanSettlements(updated);
    if (!saved) {
      toast.error(
        "Browser Local Storage is full or blocked. Could not persist Loan Settlement."
      );
    } else {
      toast.success(
        targetStatus === "Draft"
          ? `Loan Settlement "${finalNo}" saved as Draft.`
          : `Loan Settlement "${finalNo}" submitted (${statusSnapshot}). Ready for separate Bill generation.`
      );
    }
    navigate({ to: "/inv-loan-settlement-list" });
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
                  <Link
                    to="/inv-loan-settlement-list"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-bold transition"
                  >
                    <ArrowLeft className="size-3.5" />
                    Back to Settlement Register
                  </Link>
                  <span className="px-2.5 py-1 rounded-md bg-slate-900 text-white font-mono text-xs font-bold">
                    {settlementNo || "NEW"}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
                      txStatus === "Submitted"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                        : "bg-slate-500/10 text-slate-600 border-slate-500/30"
                    }`}
                  >
                    {txStatus}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-center gap-2 pt-1">
                  <ShieldCheck className="size-6 text-amber-500" />
                  Loan Settlement Entry
                </h1>
                <p className="text-xs text-muted-foreground">
                  Financial settlement against issued stock loans using frozen original Loan Issue rates.
                </p>
              </div>

              {isViewMode && settlementId && txStatus === "Draft" && (
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      to: "/inv-loan-settlement",
                      search: { settlementId, mode: "edit" },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition cursor-pointer"
                >
                  <Edit3 className="size-3.5" />
                  Edit Settlement
                </button>
              )}
            </div>

            {/* Section 1: Loan Issue & Settlement Header */}
            <section className="p-5 rounded-2xl bg-card border border-border shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                <Layers className="size-4 text-amber-500" />
                <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
                  Loan Issue & Settlement Header
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Loan Issue No. <span className="text-rose-500">*</span>
                  </label>
                  <SearchableSelect
                    options={issueOptions}
                    value={selectedLoanIssueId}
                    onChange={handleSelectLoanIssue}
                    placeholder="Search & select Loan Issue with pending settlement..."
                    disabled={isViewMode || Boolean(search.settlementId)}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Settlement No.
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border font-mono text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Lock className="size-3 text-muted-foreground" />
                    <span>{settlementNo || "Auto-Generated"}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Settlement Date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={settlementDate}
                      disabled={isViewMode}
                      onChange={(e) => setSettlementDate(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-border bg-background text-xs font-bold text-foreground outline-none focus:border-amber-500 disabled:bg-muted/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Loan Issue Date
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border font-mono text-xs font-semibold text-foreground">
                    {selectedIssue?.issueDate || "—"}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Loan Requisition No.
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border font-mono text-xs font-bold text-amber-600">
                    {selectedIssue?.loanRequisitionNumber || "—"}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Issuing Company / Store
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs font-semibold text-foreground flex items-center gap-1.5 truncate">
                    <Building2 className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">
                      {selectedIssue
                        ? `${selectedIssue.issuingCompany} (${selectedIssue.issuingStore})`
                        : "—"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Department
                  </label>
                  <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs font-semibold text-foreground">
                    {selectedIssue?.department || "—"}
                  </div>
                </div>

                <div className="sm:col-span-2 lg:col-span-4">
                  <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Settlement Remarks
                  </label>
                  <input
                    type="text"
                    value={remarks}
                    disabled={isViewMode}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Notes for financial settlement / future bill reference..."
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs font-medium text-foreground outline-none focus:border-amber-500 disabled:bg-muted/50"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Item Settlement Details */}
            <section className="p-5 rounded-2xl bg-card border border-border shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <Calculator className="size-4 text-amber-500" />
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-wider text-foreground">
                      Item Settlement Details
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Valuation strictly uses the frozen Original Issue Rate (Settlement Qty × Original Issue Rate)
                    </p>
                  </div>
                </div>

                {!isViewMode && items.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSettleAllRemaining}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500 hover:text-white text-amber-600 text-xs font-bold transition cursor-pointer self-start sm:self-auto"
                  >
                    <CheckCircle2 className="size-3.5" />
                    Settle All Remaining
                  </button>
                )}
              </div>

              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-muted/70 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border whitespace-nowrap">
                      <th className="py-2.5 px-3 font-bold">Item Code</th>
                      <th className="py-2.5 px-3 min-w-[180px] font-bold">
                        Item Name
                      </th>
                      <th className="py-2.5 px-3 text-center font-bold">UOM</th>
                      <th className="py-2.5 px-3 text-right font-bold">
                        Total Issue Qty
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold">
                        Previously Settled Qty
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold text-amber-600">
                        Remaining Qty
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold text-blue-600">
                        Settlement Qty
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold">
                        Original Issue Rate
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold text-emerald-600">
                        Settlement Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={9}
                          className="py-10 text-center text-muted-foreground"
                        >
                          Select a Loan Issue No. above to load item settlement details.
                        </td>
                      </tr>
                    ) : (
                      items.map((it) => (
                        <tr key={it.itemCode} className="hover:bg-muted/20">
                          <td className="py-2.5 px-3 font-mono font-bold text-foreground">
                            {it.itemCode}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-foreground">
                              {it.itemName}
                            </div>
                            {it.specification && (
                              <div className="text-[10px] text-muted-foreground">
                                {it.specification}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center font-semibold text-muted-foreground">
                            {it.uom}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold">
                            {it.totalIssueQty.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-muted-foreground">
                            {it.previouslySettledQty.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-600">
                            {it.remainingQty.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {isViewMode ? (
                              <span className="font-mono font-bold text-blue-600">
                                {it.settlementQty.toLocaleString()}
                              </span>
                            ) : (
                              <input
                                type="number"
                                min={0}
                                max={it.remainingQty}
                                value={it.settlementQty}
                                onChange={(e) =>
                                  handleSettlementQtyChange(
                                    it.itemCode,
                                    e.target.value
                                  )
                                }
                                className="w-24 text-right font-mono font-bold px-2 py-1 bg-background border border-blue-500/40 rounded focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-xs"
                              />
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-foreground">
                            ৳{it.originalIssueRate.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-600">
                            ৳{it.settlementValue.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {items.length > 0 && (
                    <tfoot>
                      <tr className="bg-muted/40 border-t border-border font-black text-xs">
                        <td colSpan={6} className="py-3 px-3 text-right uppercase">
                          Transaction Totals:
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-blue-600">
                          {totalSettlementQty.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right text-muted-foreground">
                          —
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-emerald-600">
                          ৳{totalSettlementValue.toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </section>

            {/* Section 3: Future Bill Generation Readiness & Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-card border border-border shadow-2xs">
              <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
                <Receipt className="size-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-foreground">
                    Bill Generation Ready:
                  </span>{" "}
                  Each submitted settlement ({settlementNo}) preserves its own
                  item quantities, frozen Original Issue Rate, and Settlement Value
                  for separate Bill creation.
                </div>
              </div>

              {!isViewMode && (
                <div className="flex items-center gap-3 shrink-0">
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
                    Submit Settlement
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
