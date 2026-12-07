import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import {
  ArrowRight,
  DollarSign,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  FinancialLoanSettlementRecord,
  MASTER_COMPANIES,
  SettlementLoanRecoveryRecord,
  getStoredFinancialLoanSettlements,
  getStoredSettlementLoanRecoveries,
  saveStoredSettlementLoanRecoveries,
} from "@/lib/inventory-stock-loan-data";

export const Route = createFileRoute("/inv-loan-recovery-list")({
  head: () => ({
    meta: [
      { title: "Loan Recovery — Inventory ERP" },
      {
        name: "description",
        content:
          "Manage monetary recovery transactions against submitted Loan Settlements.",
      },
    ],
  }),
  component: LoanRecoveryListPage,
});

export default function LoanRecoveryListPage() {
  const navigate = useNavigate();
  const [settlements, setSettlements] = useState<
    FinancialLoanSettlementRecord[]
  >([]);
  const [recoveries, setRecoveries] = useState<SettlementLoanRecoveryRecord[]>(
    []
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [detailsSettlementId, setDetailsSettlementId] = useState<string | null>(
    null
  );

  const loadData = () => {
    const allSettlements = getStoredFinancialLoanSettlements().filter(
      (s) => s.status === "Submitted"
    );
    setSettlements(allSettlements);
    setRecoveries(getStoredSettlementLoanRecoveries());
  };

  useEffect(() => {
    loadData();
    window.addEventListener("financial_loan_settlements_updated", loadData);
    window.addEventListener("settlement_loan_recoveries_updated", loadData);
    window.addEventListener("storage", loadData);
    window.addEventListener("focus", loadData);
    return () => {
      window.removeEventListener(
        "financial_loan_settlements_updated",
        loadData
      );
      window.removeEventListener("settlement_loan_recoveries_updated", loadData);
      window.removeEventListener("storage", loadData);
      window.removeEventListener("focus", loadData);
    };
  }, []);

  const filteredSettlements = useMemo(() => {
    return settlements.filter((s) => {
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const matchHeader =
          s.settlementNo.toLowerCase().includes(q) ||
          s.loanIssueNo.toLowerCase().includes(q) ||
          s.issuingCompany.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q);
        const matchItem = s.items.some(
          (it) =>
            it.itemName.toLowerCase().includes(q) ||
            it.itemCode.toLowerCase().includes(q)
        );
        if (!matchHeader && !matchItem) return false;
      }

      if (
        companyFilter !== "All" &&
        s.issuingCompany !== companyFilter &&
        s.receivingCompany !== companyFilter
      ) {
        return false;
      }

      return true;
    });
  }, [settlements, searchQuery, companyFilter]);

  const activeDetailsSettlement = useMemo(
    () => settlements.find((s) => s.id === detailsSettlementId) || null,
    [settlements, detailsSettlementId]
  );

  const modalRecoveries = useMemo(() => {
    if (!detailsSettlementId) return [];
    return recoveries.filter((r) => r.settlementId === detailsSettlementId);
  }, [recoveries, detailsSettlementId]);

  const handleDeleteRecovery = (rec: SettlementLoanRecoveryRecord) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete recovery "${rec.recoveryNo}"?`
    );
    if (!confirmed) return;

    const updated = recoveries.filter((r) => r.id !== rec.id);
    saveStoredSettlementLoanRecoveries(updated);
    setRecoveries(updated);
    toast.success(`Loan Recovery "${rec.recoveryNo}" deleted.`);
  };

  return (
    <div className="flex h-screen bg-slate-50/50 font-sans text-slate-900 overflow-hidden">
      <InventorySidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <InventoryTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          <div className="w-full max-w-[1550px] mx-auto space-y-6">
            {/* Top Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Loan Recovery Register
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to="/inv-loan-recovery"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition cursor-pointer"
                >
                  <Plus className="size-4" />
                  <span>New Loan Recovery</span>
                </Link>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Settlement No., Loan Issue No., Company, Item..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:border-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <select
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:border-emerald-500 outline-none font-medium"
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

            {/* Submitted Settlements Table with Item-Wise Loan Recovery */}
            <div className="border border-gray-200 rounded-2xl bg-white shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-gray-200 whitespace-nowrap">
                    <tr>
                      <th className="py-3 px-3 text-center w-10">#</th>
                      <th className="py-3 px-3">Settlement No & Date</th>
                      <th className="py-3 px-3 text-center w-20">Details</th>
                      <th className="py-3 px-3">Loan Issue No</th>
                      <th className="py-3 px-3">Company / Department</th>
                      <th className="py-3 px-3 min-w-[340px]">
                        Item-Wise Settlement & Recovery
                      </th>
                      <th className="py-3 px-3 text-right">Settlement Value</th>
                      <th className="py-3 px-3 text-right">Recovered Amount</th>
                      <th className="py-3 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {filteredSettlements.length === 0 ? (
                      <tr>
                        <td
                          colSpan={9}
                          className="py-12 text-center text-slate-400"
                        >
                          No submitted Loan Settlement transactions found. Submit
                          a settlement in Loan Settlement Register first.
                        </td>
                      </tr>
                    ) : (
                      filteredSettlements.map((s, idx) => {
                        const settlementRecoveries = recoveries.filter(
                          (r) => r.settlementId === s.id
                        );
                        const submittedRecoveries = settlementRecoveries.filter(
                          (r) => r.status === "Submitted"
                        );
                        const totalRecovered = submittedRecoveries.reduce(
                          (sum, r) => sum + (Number(r.recoveryAmount) || 0),
                          0
                        );
                        const hasDraft = settlementRecoveries.some(
                          (r) => r.status === "Draft"
                        );
                        const recStatus =
                          totalRecovered >= s.totalSettlementValue &&
                          s.totalSettlementValue > 0
                            ? "Completed"
                            : totalRecovered > 0
                              ? "Partial"
                              : hasDraft
                                ? "Draft"
                                : "Pending";

                        const settledItems = s.items.filter(
                          (it) => it.settlementQty > 0
                        );

                        return (
                          <tr
                            key={s.id}
                            className="hover:bg-slate-50/60 transition align-top"
                          >
                            <td className="py-3 px-3 text-center text-slate-400 font-mono">
                              {idx + 1}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-mono font-bold text-slate-900">
                                {s.settlementNo}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {s.settlementDate}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => setDetailsSettlementId(s.id)}
                                className="size-7 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-emerald-600 hover:text-white hover:border-emerald-600 text-xs font-black transition cursor-pointer"
                                title="View Recovery Transactions"
                              >
                                D
                              </button>
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-amber-600">
                              {s.loanIssueNo}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-bold text-slate-900">
                                {s.issuingCompany}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {s.department}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="space-y-1.5">
                                {settledItems.map((it) => (
                                  <div
                                    key={it.itemCode}
                                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-[11px] font-bold text-slate-800 truncate">
                                        <span className="font-mono text-slate-500">
                                          {it.itemCode}
                                        </span>{" "}
                                        — {it.itemName}
                                      </div>
                                      <div className="text-[10px] text-slate-500 font-mono">
                                        {it.settlementQty} {it.uom} × ৳
                                        {it.originalIssueRate.toLocaleString()}{" "}
                                        = ৳{it.settlementValue.toLocaleString()}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        navigate({
                                          to: "/inv-loan-recovery",
                                          search: {
                                            settlementId: s.id,
                                            itemCode: it.itemCode,
                                          },
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 transition cursor-pointer"
                                    >
                                      <span>Loan Recovery</span>
                                      <ArrowRight className="size-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                              ৳{s.totalSettlementValue.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-emerald-600">
                              ৳{totalRecovered.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  recStatus === "Completed"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : recStatus === "Partial"
                                      ? "bg-blue-50 text-blue-700 border-blue-200"
                                      : recStatus === "Draft"
                                        ? "bg-slate-100 text-slate-700 border-slate-200"
                                        : "bg-amber-50 text-amber-700 border-amber-200"
                                }`}
                              >
                                {recStatus}
                              </span>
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

      {/* Loan Recovery Details Modal (opened via D button) */}
      {activeDetailsSettlement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Loan Recovery Details — {activeDetailsSettlement.settlementNo}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Loan Issue: {activeDetailsSettlement.loanIssueNo} •{" "}
                  {activeDetailsSettlement.issuingCompany}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsSettlementId(null)}
                className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-500 transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5">
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Recovery No</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Item(s)</th>
                      <th className="py-2.5 px-3">Method</th>
                      <th className="py-2.5 px-3 text-right">Settlement Amt</th>
                      <th className="py-2.5 px-3 text-right">Adjustment</th>
                      <th className="py-2.5 px-3 text-right">Total Recovery</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {modalRecoveries.length === 0 ? (
                      <tr>
                        <td
                          colSpan={9}
                          className="py-8 text-center text-slate-400"
                        >
                          No recovery transactions recorded yet for{" "}
                          {activeDetailsSettlement.settlementNo}.
                        </td>
                      </tr>
                    ) : (
                      modalRecoveries.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            {rec.recoveryNo}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-600">
                            {rec.recoveryDate}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">
                            {rec.items.map((i) => i.itemName).join(", ")}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">
                            {rec.paymentMethod}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">
                            ৳{rec.settlementAmount.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-blue-600">
                            ৳
                            {(
                              rec.additionalAdjustmentAmount || 0
                            ).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600">
                            ৳{rec.recoveryAmount.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="text-[11px] font-bold">
                              {rec.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setDetailsSettlementId(null);
                                  navigate({
                                    to: "/inv-loan-recovery",
                                    search: {
                                      recoveryId: rec.id,
                                      mode: "view",
                                    },
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold transition cursor-pointer"
                              >
                                <Eye className="size-3.5 text-blue-600" />
                                <span>View</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDetailsSettlementId(null);
                                  navigate({
                                    to: "/inv-loan-recovery",
                                    search: {
                                      recoveryId: rec.id,
                                      mode: "edit",
                                    },
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold transition cursor-pointer"
                              >
                                <Pencil className="size-3.5 text-amber-600" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRecovery(rec)}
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
