import { useState, useEffect, useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import {
  ShieldCheck,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  X,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";
import {
  FinancialLoanSettlementRecord,
  LoanIssueSettlementRow,
  getLoanIssueSettlementRows,
  getStoredFinancialLoanSettlements,
  saveStoredFinancialLoanSettlements,
  MASTER_COMPANIES,
} from "@/lib/inventory-stock-loan-data";

export const Route = createFileRoute("/inv-loan-settlement-list")({
  head: () => ({
    meta: [
      { title: "Loan Settlement Register — Inventory ERP" },
      {
        name: "description",
        content:
          "Track and settle outstanding stock loan issues financially using frozen original issue rates.",
      },
    ],
  }),
  component: LoanSettlementListPage,
});

export default function LoanSettlementListPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"pending" | "completed">(
    "pending"
  );
  const [rows, setRows] = useState<LoanIssueSettlementRow[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [detailsModalIssueId, setDetailsModalIssueId] = useState<string | null>(
    null
  );

  const loadData = () => {
    setRows(getLoanIssueSettlementRows());
  };

  useEffect(() => {
    loadData();
    window.addEventListener("financial_loan_settlements_updated", loadData);
    window.addEventListener("storage", loadData);
    window.addEventListener("focus", loadData);
    return () => {
      window.removeEventListener("financial_loan_settlements_updated", loadData);
      window.removeEventListener("storage", loadData);
      window.removeEventListener("focus", loadData);
    };
  }, []);

  // Pending tab: only Loan Issues with outstanding settlement quantities
  const pendingRows = useMemo(
    () =>
      rows.filter(
        (r) => r.remainingPendingQty > 0 && r.settlementStatus !== "Completed"
      ),
    [rows]
  );

  // Completed tab: fully settled Loan Issues
  const completedRows = useMemo(
    () => rows.filter((r) => r.settlementStatus === "Completed"),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const source = activeTab === "pending" ? pendingRows : completedRows;
    return source.filter((r) => {
      const q = searchTerm.trim().toLowerCase();
      if (q) {
        const matchHeader =
          r.loanIssueNo.toLowerCase().includes(q) ||
          r.loanRequisitionNumber.toLowerCase().includes(q) ||
          r.issuingCompany.toLowerCase().includes(q) ||
          r.receivingCompany.toLowerCase().includes(q) ||
          r.department.toLowerCase().includes(q);
        const matchItems = r.items.some(
          (it) =>
            it.itemName.toLowerCase().includes(q) ||
            it.itemCode.toLowerCase().includes(q)
        );
        if (!matchHeader && !matchItems) return false;
      }

      if (
        companyFilter !== "All" &&
        r.issuingCompany !== companyFilter &&
        r.receivingCompany !== companyFilter
      ) {
        return false;
      }

      return true;
    });
  }, [activeTab, pendingRows, completedRows, searchTerm, companyFilter]);

  const activeDetailsRow = useMemo(
    () => rows.find((r) => r.loanIssueId === detailsModalIssueId) || null,
    [rows, detailsModalIssueId]
  );

  const handleDeleteTransaction = (tx: FinancialLoanSettlementRecord) => {
    const all = getStoredFinancialLoanSettlements();
    const updated = all.filter((s) => s.id !== tx.id);
    saveStoredFinancialLoanSettlements(updated);
    loadData();
    toast.success(
      `Settlement "${tx.settlementNo}" deleted and remaining quantities recalculated.`
    );
  };

  const getStatusBadgeClass = (status: LoanIssueSettlementRow["settlementStatus"]) => {
    if (status === "Completed")
      return "text-emerald-600 bg-emerald-500/10 border-emerald-500/30";
    if (status === "Partial")
      return "text-blue-600 bg-blue-500/10 border-blue-500/30";
    if (status === "Draft")
      return "text-slate-600 bg-slate-500/10 border-slate-500/30";
    return "text-amber-600 bg-amber-500/10 border-amber-500/30";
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
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold mb-1">
                  <span>Inventory</span>
                  <span>/</span>
                  <span>Stock Loan</span>
                  <span>/</span>
                  <span className="text-foreground">Loan Settlement Register</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight flex items-center gap-2.5">
                  <ShieldCheck className="size-6 text-amber-500" />
                  Loan Settlement Register
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Financial settlement of issued stock loans using frozen original Loan Issue rates, ready for separate Bill generation.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to="/inv-loan-settlement"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition cursor-pointer"
                >
                  <Plus className="size-4" />
                  <span>New Loan Settlement</span>
                </Link>
              </div>
            </div>

            {/* Two Status / Filter Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab("pending")}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                  activeTab === "pending"
                    ? "bg-amber-500/10 border-amber-500 shadow-sm"
                    : "bg-card border-border hover:border-amber-500/40"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`size-8 rounded-xl flex items-center justify-center ${
                        activeTab === "pending"
                          ? "bg-amber-500 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Clock className="size-4" />
                    </div>
                    <span className="font-bold text-sm text-foreground">
                      Pending Settlement
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-black rounded-full font-mono ${
                      activeTab === "pending"
                        ? "bg-amber-500 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {pendingRows.length}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Loan issues with outstanding settlement quantities (Pending, Partial, or Draft).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("completed")}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                  activeTab === "completed"
                    ? "bg-emerald-500/10 border-emerald-500 shadow-sm"
                    : "bg-card border-border hover:border-emerald-500/40"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`size-8 rounded-xl flex items-center justify-center ${
                        activeTab === "completed"
                          ? "bg-emerald-500 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <CheckCircle2 className="size-4" />
                    </div>
                    <span className="font-bold text-sm text-foreground">
                      Fully Settled
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-black rounded-full font-mono ${
                      activeTab === "completed"
                        ? "bg-emerald-500 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {completedRows.length}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Loan issues whose issued quantities have been 100% financially settled.
                </p>
              </button>
            </div>

            {/* Filter Bar */}
            <div className="p-4 rounded-2xl bg-card border border-border shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by Loan Issue No., Company, Department, Item..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-background focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <select
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background focus:border-amber-500 outline-none font-medium"
                  >
                    <option value="All">All Companies</option>
                    {MASTER_COMPANIES.map((c) => (
                      <option
                        key={typeof c === "string" ? c : c.id}
                        value={typeof c === "string" ? c : c.name}
                      >
                        {typeof c === "string" ? c : c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Register Table */}
            <div className="border border-border rounded-2xl bg-card shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-muted/70 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border whitespace-nowrap">
                    <tr>
                      <th className="py-3 px-3 text-center w-10">#</th>
                      <th className="py-3 px-3">Loan Issue No & Date</th>
                      <th className="py-3 px-3 text-center w-20">Details</th>
                      <th className="py-3 px-3">Company / Department</th>
                      <th className="py-3 px-3 min-w-[200px]">Item Details</th>
                      <th className="py-3 px-3 text-right">Total Issue Qty</th>
                      <th className="py-3 px-3 text-right">Prev. Settled Qty</th>
                      <th className="py-3 px-3 text-right">Remaining Pending Qty</th>
                      <th className="py-3 px-3 text-right">Original Issue Rate</th>
                      <th className="py-3 px-3 text-center">Settlement Status</th>
                      <th className="py-3 px-3 text-right min-w-[140px]">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-medium">
                    {filteredRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={11}
                          className="py-10 text-center text-muted-foreground"
                        >
                          {activeTab === "pending"
                            ? "No loan issues with pending settlement quantities."
                            : "No fully settled loan issues found."}
                        </td>
                      </tr>
                    ) : (
                      filteredRows.map((row, idx) => {
                        const latestDraft = row.transactions.find(
                          (t) => t.status === "Draft"
                        );
                        const latestTx = row.transactions[0];

                        return (
                          <tr
                            key={row.loanIssueId}
                            className="hover:bg-muted/30 transition"
                          >
                            <td className="py-3 px-3 text-center text-muted-foreground font-mono">
                              {idx + 1}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-bold text-amber-600 font-mono">
                                {row.loanIssueNo}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {row.issueDate}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setDetailsModalIssueId(row.loanIssueId)
                                }
                                className="size-7 inline-flex items-center justify-center rounded-lg border border-border bg-background hover:bg-amber-500 hover:text-white hover:border-amber-500 text-xs font-black transition cursor-pointer"
                                title="View Settlement Transactions"
                              >
                                D
                              </button>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-bold text-foreground">
                                {row.issuingCompany}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {row.department}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="space-y-0.5">
                                {row.items.slice(0, 2).map((it) => (
                                  <div
                                    key={it.itemCode}
                                    className="text-[11px] text-foreground truncate max-w-[230px]"
                                  >
                                    <span className="font-mono font-bold text-muted-foreground">
                                      {it.itemCode}
                                    </span>{" "}
                                    — {it.itemName} ({it.remainingPendingQty}/{it.totalIssueQty} {it.uom})
                                  </div>
                                ))}
                                {row.items.length > 2 && (
                                  <div className="text-[10px] text-muted-foreground">
                                    +{row.items.length - 2} more item(s)
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold">
                              {row.totalIssueQty.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-semibold text-blue-600">
                              {row.previouslySettledQty.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-black text-amber-600">
                              {row.remainingPendingQty.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-semibold text-foreground">
                              {row.originalIssueRateLabel}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                                  row.settlementStatus
                                )}`}
                              >
                                {row.settlementStatus}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {row.remainingPendingQty > 0 && (
                                  <Link
                                    to="/inv-loan-settlement"
                                    search={{ loanIssueId: row.loanIssueId }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-2xs transition cursor-pointer"
                                    title="Create Settlement"
                                  >
                                    <span>Settle</span>
                                    <ArrowRight className="size-3" />
                                  </Link>
                                )}
                                {latestDraft && (
                                  <Link
                                    to="/inv-loan-settlement"
                                    search={{
                                      settlementId: latestDraft.id,
                                      mode: "edit",
                                    }}
                                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-amber-600 transition cursor-pointer"
                                    title="Edit Draft Settlement"
                                  >
                                    <Pencil className="size-3.5" />
                                  </Link>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (latestTx) {
                                      navigate({
                                        to: "/inv-loan-settlement",
                                        search: {
                                          settlementId: latestTx.id,
                                          mode: "view",
                                        },
                                      });
                                    } else {
                                      navigate({
                                        to: "/inv-loan-settlement",
                                        search: {
                                          loanIssueId: row.loanIssueId,
                                          mode: "view",
                                        },
                                      });
                                    }
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
                                  title="View Details"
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

      {/* Settlement Transactions Modal (opened via D button) */}
      {activeDetailsRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-3.5 border-b border-border bg-muted/40 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-foreground">
                  Settlement Transactions — {activeDetailsRow.loanIssueNo}
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Each submitted settlement is tracked separately for future Bill generation
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsModalIssueId(null)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                    <tr>
                      <th className="py-2.5 px-3">Settlement No</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3 text-right">Settled Qty</th>
                      <th className="py-2.5 px-3 text-right">Settlement Value</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-center">Bill Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {activeDetailsRow.transactions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-center text-muted-foreground"
                        >
                          No settlement transactions recorded yet for{" "}
                          {activeDetailsRow.loanIssueNo}.
                        </td>
                      </tr>
                    ) : (
                      activeDetailsRow.transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-muted/20">
                          <td className="py-2.5 px-3 font-mono font-bold text-foreground">
                            {tx.settlementNo}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-muted-foreground">
                            {tx.settlementDate}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold">
                            {tx.totalSettlementQty.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600">
                            ৳{tx.totalSettlementValue.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="text-[11px] font-bold">
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600">
                              <Receipt className="size-3" />
                              {tx.billIntegration.billStatus}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setDetailsModalIssueId(null);
                                  navigate({
                                    to: "/inv-loan-settlement",
                                    search: {
                                      settlementId: tx.id,
                                      mode: "view",
                                    },
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold transition cursor-pointer"
                              >
                                <Eye className="size-3.5 text-blue-600" />
                                <span>View</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDetailsModalIssueId(null);
                                  navigate({
                                    to: "/inv-loan-settlement",
                                    search: {
                                      settlementId: tx.id,
                                      mode: "edit",
                                    },
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold transition cursor-pointer"
                              >
                                <Pencil className="size-3.5 text-amber-600" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTransaction(tx)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 text-xs font-semibold transition cursor-pointer"
                              >
                                <Trash2 className="size-3.5" />
                                <span>Delete</span>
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
        </div>
      )}
    </div>
  );
}
