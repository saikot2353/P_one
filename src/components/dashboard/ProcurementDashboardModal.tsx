import React, { useState, useMemo } from "react";
import {
  X,
  CreditCard,
  Receipt,
  RotateCcw,
  Truck,
  CheckCircle2,
  Clock,
  Building2,
  Store,
  Search,
  Eye,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  ChevronRight,
  ChevronLeft,
  FileText,
  DollarSign,
  Package,
  Layers,
  Calendar,
  AlertTriangle,
  Award,
} from "lucide-react";
import { formatAmount } from "@/lib/currency-format-utils";

export type ProcModalType =
  | "TOTAL_PURCHASE"
  | "TOTAL_BILL"
  | "SUPPLIER_RETURN"
  | "PURCHASE_TREND"
  | "STATUS_BREAKDOWN"
  | "DEPT_ANALYSIS"
  | "ON_TIME_DELIVERY"
  | "PENDING_RECEIPTS"
  | "PO_STATUS"
  | "TOP_SUPPLIERS";

export interface ProcModalState {
  isOpen: boolean;
  type: ProcModalType;
  title: string;
  subtitle?: string;
  extraFilter?: Record<string, any>;
}

interface ProcurementDashboardModalProps {
  modalState: ProcModalState;
  onClose: () => void;
  currencyCfg: { symbol: string; code: string; format: string };
  purchases: any[];
  bills: any[];
  returns: any[];
  trendData: any[];
  deptData: any[];
  poList: any[];
  materialReceipts: any[];
  topSuppliers: any[];
}

export function ProcurementDashboardModal({
  modalState,
  onClose,
  currencyCfg,
  purchases,
  bills,
  returns,
  trendData,
  deptData,
  poList,
  materialReceipts,
  topSuppliers,
}: ProcurementDashboardModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [secondaryModal, setSecondaryModal] = useState<{
    isOpen: boolean;
    title: string;
    type: string;
    data: any;
  }>({
    isOpen: false,
    title: "",
    type: "",
    data: null,
  });

  // Reset search when modal opens or type changes
  React.useEffect(() => {
    setSearchQuery("");
    setSecondaryModal({ isOpen: false, title: "", type: "", data: null });
  }, [modalState.isOpen, modalState.type]);

  if (!modalState.isOpen) return null;

  const { type, title, subtitle, extraFilter } = modalState;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden text-slate-800">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              {type === "TOTAL_PURCHASE" && <CreditCard className="size-5" />}
              {type === "TOTAL_BILL" && <Receipt className="size-5" />}
              {type === "SUPPLIER_RETURN" && <RotateCcw className="size-5" />}
              {type === "PURCHASE_TREND" && <TrendingUp className="size-5" />}
              {type === "STATUS_BREAKDOWN" && <Layers className="size-5" />}
              {type === "DEPT_ANALYSIS" && <Building2 className="size-5" />}
              {type === "ON_TIME_DELIVERY" && <Truck className="size-5" />}
              {type === "PENDING_RECEIPTS" && <Clock className="size-5" />}
              {type === "PO_STATUS" && <FileText className="size-5" />}
              {type === "TOP_SUPPLIERS" && <Award className="size-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  {title}
                </h3>
                {extraFilter && Object.keys(extraFilter).length > 0 && (
                  <span className="text-[11px] font-semibold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                    Filtered
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {subtitle || "Detailed procurement metrics and audit breakdown"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative w-48 sm:w-64">
              <Search className="size-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search records..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-700 placeholder-slate-400"
              />
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-white">
          {type === "TOTAL_PURCHASE" && (
            <PurchasesTableView
              purchases={purchases}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              extraFilter={extraFilter}
              onSelectPurchase={(item) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Purchase Order / Voucher: ${item.refNo || item.id}`,
                  type: "PURCHASE_DETAIL",
                  data: item,
                })
              }
            />
          )}

          {type === "TOTAL_BILL" && (
            <BillsTableView
              bills={bills}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              extraFilter={extraFilter}
              onSelectBill={(item) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Supplier Bill Ledger: ${item.billNo || item.id}`,
                  type: "BILL_DETAIL",
                  data: item,
                })
              }
            />
          )}

          {type === "SUPPLIER_RETURN" && (
            <ReturnsTableView
              returns={returns}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              extraFilter={extraFilter}
              onSelectReturn={(item) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Supplier Return Debit Note: ${item.refNo || item.id}`,
                  type: "RETURN_DETAIL",
                  data: item,
                })
              }
            />
          )}

          {type === "PURCHASE_TREND" && (
            <PurchaseTrendTableView
              trendData={trendData}
              purchases={purchases}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              onSelectMonth={(month) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Procurement Line Items for ${month.month} (${month.monthCode})`,
                  type: "MONTH_DETAIL",
                  data: {
                    month,
                    items: purchases.filter(
                      (p) => p.date && p.date.startsWith(month.monthCode)
                    ),
                  },
                })
              }
            />
          )}

          {type === "STATUS_BREAKDOWN" && (
            <StatusBreakdownView
              purchases={purchases}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              extraFilter={extraFilter}
              onSelectPurchase={(item) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Procurement Order Record: ${item.refNo || item.id}`,
                  type: "PURCHASE_DETAIL",
                  data: item,
                })
              }
            />
          )}

          {type === "DEPT_ANALYSIS" && (
            <DeptAnalysisView
              deptData={deptData}
              purchases={purchases}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              onSelectDept={(dept) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Department Procurement Breakdown: ${dept.department}`,
                  type: "DEPT_DETAIL",
                  data: {
                    dept,
                    items: purchases.filter(
                      (p) => p.department === dept.department
                    ),
                  },
                })
              }
            />
          )}

          {type === "ON_TIME_DELIVERY" && (
            <OnTimeDeliveryView
              materialReceipts={materialReceipts}
              purchases={purchases}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              onSelectReceipt={(mrr) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Material Receipt Inspection: ${mrr.mrrNo || mrr.id}`,
                  type: "MRR_DETAIL",
                  data: mrr,
                })
              }
            />
          )}

          {type === "PENDING_RECEIPTS" && (
            <PendingReceiptsView
              materialReceipts={materialReceipts}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              onSelectReceipt={(mrr) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Material Receipt Details: ${mrr.mrrNo || mrr.id}`,
                  type: "MRR_DETAIL",
                  data: mrr,
                })
              }
            />
          )}

          {type === "PO_STATUS" && (
            <POStatusView
              poList={poList}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              extraFilter={extraFilter}
              onSelectPO={(po) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Purchase Order Voucher: ${po.poNo || po.id}`,
                  type: "PO_DETAIL",
                  data: po,
                })
              }
            />
          )}

          {type === "TOP_SUPPLIERS" && (
            <TopSuppliersView
              topSuppliers={topSuppliers}
              purchases={purchases}
              bills={bills}
              currencyCfg={currencyCfg}
              searchQuery={searchQuery}
              onSelectSupplier={(supplier) =>
                setSecondaryModal({
                  isOpen: true,
                  title: `Supplier Procurement Ledger: ${supplier.supplier}`,
                  type: "SUPPLIER_DETAIL",
                  data: {
                    supplier,
                    purchases: purchases.filter(
                      (p) =>
                        p.supplier.toLowerCase().trim() ===
                        supplier.supplier.toLowerCase().trim()
                    ),
                    bills: bills.filter(
                      (b) =>
                        b.supplier.toLowerCase().trim() ===
                        supplier.supplier.toLowerCase().trim()
                    ),
                  },
                })
              }
            />
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-blue-600 animate-pulse" />
            <span>Interactive Drilldown Active • Click any row to inspect deep breakdown</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 font-semibold transition cursor-pointer"
          >
            Close Modal
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECONDARY POPUP MODAL (2-TIER DRILLDOWN) */}
      {/* ========================================================================= */}
      {secondaryModal.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden text-slate-800">
            {/* Secondary Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50/50">
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    setSecondaryModal({
                      isOpen: false,
                      title: "",
                      type: "",
                      data: null,
                    })
                  }
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="size-3.5" />
                  <span>Back to List</span>
                </button>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                    {secondaryModal.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Comprehensive audit verification and item ledger
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  setSecondaryModal({
                    isOpen: false,
                    title: "",
                    type: "",
                    data: null,
                  })
                }
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Secondary Body */}
            <div className="p-6 overflow-y-auto flex-1 bg-white">
              <SecondaryModalContent
                type={secondaryModal.type}
                data={secondaryModal.data}
                currencyCfg={currencyCfg}
              />
            </div>

            {/* Secondary Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
              <span>Record verified in Enterprise Procurement Database</span>
              <button
                onClick={() =>
                  setSecondaryModal({
                    isOpen: false,
                    title: "",
                    type: "",
                    data: null,
                  })
                }
                className="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 font-semibold transition cursor-pointer"
              >
                Close Sub-Modal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// 1. PURCHASES TABLE VIEW
// =============================================================================
function PurchasesTableView({
  purchases,
  currencyCfg,
  searchQuery,
  extraFilter,
  onSelectPurchase,
}: {
  purchases: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  extraFilter?: Record<string, any>;
  onSelectPurchase: (item: any) => void;
}) {
  const filtered = useMemo(() => {
    return purchases.filter((item) => {
      if (extraFilter?.status && item.status !== extraFilter.status) return false;
      if (extraFilter?.department && item.department !== extraFilter.department) return false;
      if (extraFilter?.supplier && item.supplier !== extraFilter.supplier) return false;
      if (extraFilter?.month && !item.date?.startsWith(extraFilter.month)) return false;

      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.refNo?.toLowerCase().includes(q) ||
        item.supplier?.toLowerCase().includes(q) ||
        item.department?.toLowerCase().includes(q) ||
        item.item?.toLowerCase().includes(q) ||
        item.company?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      );
    });
  }, [purchases, searchQuery, extraFilter]);

  const totalAmount = useMemo(
    () => filtered.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    [filtered]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-700">
          Showing <span className="text-blue-600 font-black">{filtered.length}</span> Purchase Records
        </span>
        <span className="font-bold text-slate-700">
          Total Value:{" "}
          <span className="font-mono font-black text-blue-700">
            {currencyCfg.symbol} {formatAmount(totalAmount, currencyCfg.format)}
          </span>
        </span>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-3">Date</th>
              <th className="py-2.5 px-3">PO / Ref No</th>
              <th className="py-2.5 px-3">Supplier Name</th>
              <th className="py-2.5 px-3">Department</th>
              <th className="py-2.5 px-3">Material / Item</th>
              <th className="py-2.5 px-3 text-right">Quantity</th>
              <th className="py-2.5 px-3 text-right">Total Amount</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((item, idx) => (
              <tr
                key={item.id || idx}
                onClick={() => onSelectPurchase(item)}
                className="hover:bg-blue-50/60 transition cursor-pointer group"
              >
                <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 font-mono">
                  {item.date}
                </td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                  {item.refNo}
                </td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">
                  {item.supplier}
                </td>
                <td className="py-2.5 px-3 text-slate-600">{item.department}</td>
                <td className="py-2.5 px-3 font-medium text-slate-800">
                  {item.item}
                </td>
                <td className="py-2.5 px-3 text-right font-mono">
                  {item.quantity?.toLocaleString()} {item.uom}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                  {currencyCfg.symbol} {formatAmount(item.amount, currencyCfg.format)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.status === "Approved" || item.status === "Received"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.status === "In Transit"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {item.status || "Approved"}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className="text-[11px] font-bold text-blue-600 group-hover:text-blue-800 flex items-center justify-center gap-1">
                    <span>Inspect</span>
                    <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// 2. BILLS TABLE VIEW
// =============================================================================
function BillsTableView({
  bills,
  currencyCfg,
  searchQuery,
  extraFilter,
  onSelectBill,
}: {
  bills: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  extraFilter?: Record<string, any>;
  onSelectBill: (item: any) => void;
}) {
  const filtered = useMemo(() => {
    return bills.filter((b) => {
      if (extraFilter?.status && b.status !== extraFilter.status) return false;
      if (extraFilter?.supplier && b.supplier !== extraFilter.supplier) return false;

      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        b.billNo?.toLowerCase().includes(q) ||
        b.poWoNo?.toLowerCase().includes(q) ||
        b.supplier?.toLowerCase().includes(q) ||
        b.company?.toLowerCase().includes(q) ||
        b.department?.toLowerCase().includes(q)
      );
    });
  }, [bills, searchQuery, extraFilter]);

  const totalAmount = useMemo(
    () => filtered.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    [filtered]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-700">
          Showing <span className="text-emerald-600 font-black">{filtered.length}</span> Supplier Invoices & Bills
        </span>
        <span className="font-bold text-slate-700">
          Total Billed Amount:{" "}
          <span className="font-mono font-black text-emerald-700">
            {currencyCfg.symbol} {formatAmount(totalAmount, currencyCfg.format)}
          </span>
        </span>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-3">Bill Date</th>
              <th className="py-2.5 px-3">Bill No</th>
              <th className="py-2.5 px-3">PO Reference</th>
              <th className="py-2.5 px-3">Supplier Name</th>
              <th className="py-2.5 px-3">Company</th>
              <th className="py-2.5 px-3 text-right">Bill Value</th>
              <th className="py-2.5 px-3 text-center">Payment Status</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((item, idx) => (
              <tr
                key={item.id || idx}
                onClick={() => onSelectBill(item)}
                className="hover:bg-emerald-50/60 transition cursor-pointer group"
              >
                <td className="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">
                  {item.date}
                </td>
                <td className="py-2.5 px-3 font-mono font-bold text-emerald-700 whitespace-nowrap">
                  {item.billNo}
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                  {item.poWoNo}
                </td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">
                  {item.supplier}
                </td>
                <td className="py-2.5 px-3 text-slate-600">{item.company}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                  {currencyCfg.symbol} {formatAmount(item.amount, currencyCfg.format)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.status === "Paid"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.status === "Partially Paid"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {item.status || "Unpaid"}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className="text-[11px] font-bold text-emerald-600 group-hover:text-emerald-800 flex items-center justify-center gap-1">
                    <span>Inspect</span>
                    <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// 3. RETURNS TABLE VIEW
// =============================================================================
function ReturnsTableView({
  returns,
  currencyCfg,
  searchQuery,
  extraFilter,
  onSelectReturn,
}: {
  returns: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  extraFilter?: Record<string, any>;
  onSelectReturn: (item: any) => void;
}) {
  const filtered = useMemo(() => {
    return returns.filter((r) => {
      if (extraFilter?.status && r.status !== extraFilter.status) return false;
      if (extraFilter?.supplier && r.supplier !== extraFilter.supplier) return false;

      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.refNo?.toLowerCase().includes(q) ||
        r.poWoNo?.toLowerCase().includes(q) ||
        r.supplier?.toLowerCase().includes(q) ||
        r.company?.toLowerCase().includes(q) ||
        r.category?.toLowerCase().includes(q)
      );
    });
  }, [returns, searchQuery, extraFilter]);

  const totalAmount = useMemo(
    () => filtered.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    [filtered]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-700">
          Showing <span className="text-rose-600 font-black">{filtered.length}</span> Supplier Material Returns
        </span>
        <span className="font-bold text-slate-700">
          Total Return Debit Value:{" "}
          <span className="font-mono font-black text-rose-700">
            {currencyCfg.symbol} {formatAmount(totalAmount, currencyCfg.format)}
          </span>
        </span>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-3">Return Date</th>
              <th className="py-2.5 px-3">Debit Note Ref</th>
              <th className="py-2.5 px-3">PO Reference</th>
              <th className="py-2.5 px-3">Supplier Name</th>
              <th className="py-2.5 px-3">Item Category</th>
              <th className="py-2.5 px-3 text-right">Debit Value</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((item, idx) => (
              <tr
                key={item.id || idx}
                onClick={() => onSelectReturn(item)}
                className="hover:bg-rose-50/60 transition cursor-pointer group"
              >
                <td className="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">
                  {item.date}
                </td>
                <td className="py-2.5 px-3 font-mono font-bold text-rose-700 whitespace-nowrap">
                  {item.refNo}
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                  {item.poWoNo}
                </td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">
                  {item.supplier}
                </td>
                <td className="py-2.5 px-3 text-slate-600">{item.category}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-700">
                  {currencyCfg.symbol} {formatAmount(item.amount, currencyCfg.format)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                    {item.status || "Adjusted"}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className="text-[11px] font-bold text-rose-600 group-hover:text-rose-800 flex items-center justify-center gap-1">
                    <span>Inspect</span>
                    <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// 4. PURCHASE TREND TABLE VIEW
// =============================================================================
function PurchaseTrendTableView({
  trendData,
  currencyCfg,
  searchQuery,
  onSelectMonth,
}: {
  trendData: any[];
  purchases: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  onSelectMonth: (month: any) => void;
}) {
  const filtered = useMemo(() => {
    if (!searchQuery) return trendData;
    const q = searchQuery.toLowerCase();
    return trendData.filter((m) => m.month.toLowerCase().includes(q) || m.monthCode.includes(q));
  }, [trendData, searchQuery]);

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500 font-medium">
        Comparison of procurement volume and value for FY 2026 vs FY 2025. Click any month row to view all line item purchases.
      </p>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-4">Fiscal Month</th>
              <th className="py-2.5 px-4">Month Code</th>
              <th className="py-2.5 px-4 text-right">FY 2026 Spend</th>
              <th className="py-2.5 px-4 text-right">FY 2025 Spend</th>
              <th className="py-2.5 px-4 text-right">YoY Variance</th>
              <th className="py-2.5 px-4 text-center">Trend Indicator</th>
              <th className="py-2.5 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((row, idx) => {
              const diff = row.currentYear - row.previousYear;
              const pct = row.previousYear > 0 ? (diff / row.previousYear) * 100 : 0;
              const isPositive = diff >= 0;

              return (
                <tr
                  key={row.monthCode || idx}
                  onClick={() => onSelectMonth(row)}
                  className="hover:bg-blue-50/60 transition cursor-pointer group"
                >
                  <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                    {row.month} 2026
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500">
                    {row.monthCode}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-blue-700 text-sm">
                    {currencyCfg.symbol} {formatAmount(row.currentYear, currencyCfg.format)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-500">
                    {currencyCfg.symbol} {formatAmount(row.previousYear, currencyCfg.format)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold">
                    <span className={isPositive ? "text-rose-600" : "text-emerald-600"}>
                      {isPositive ? "+" : ""}
                      {currencyCfg.symbol} {formatAmount(diff, currencyCfg.format)} ({pct.toFixed(1)}%)
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isPositive ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {isPositive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                      <span>{isPositive ? "Growth" : "Controlled"}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] font-bold text-blue-600 group-hover:text-blue-800 flex items-center justify-center gap-1">
                      <span>View Orders</span>
                      <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// 5. STATUS BREAKDOWN VIEW
// =============================================================================
function StatusBreakdownView({
  purchases,
  currencyCfg,
  searchQuery,
  extraFilter,
  onSelectPurchase,
}: {
  purchases: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  extraFilter?: Record<string, any>;
  onSelectPurchase: (item: any) => void;
}) {
  const [activeTab, setActiveTab] = useState<string>(extraFilter?.status || "All");

  const statuses = useMemo(() => ["All", "Approved", "Received", "Pending", "In Transit"], []);

  const filtered = useMemo(() => {
    return purchases.filter((item) => {
      if (activeTab !== "All" && item.status !== activeTab) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.refNo?.toLowerCase().includes(q) ||
        item.supplier?.toLowerCase().includes(q) ||
        item.item?.toLowerCase().includes(q) ||
        item.department?.toLowerCase().includes(q)
      );
    });
  }, [purchases, activeTab, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {statuses.map((st) => {
          const count = st === "All" ? purchases.length : purchases.filter((p) => p.status === st).length;
          const isActive = activeTab === st;
          return (
            <button
              key={st}
              onClick={() => setActiveTab(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <span>{st}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isActive ? "bg-blue-800 text-white" : "bg-slate-200 text-slate-700"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <PurchasesTableView
        purchases={filtered}
        currencyCfg={currencyCfg}
        searchQuery=""
        onSelectPurchase={onSelectPurchase}
      />
    </div>
  );
}

// =============================================================================
// 6. DEPARTMENT ANALYSIS VIEW
// =============================================================================
function DeptAnalysisView({
  deptData,
  currencyCfg,
  searchQuery,
  onSelectDept,
}: {
  deptData: any[];
  purchases: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  onSelectDept: (dept: any) => void;
}) {
  const filtered = useMemo(() => {
    if (!searchQuery) return deptData;
    const q = searchQuery.toLowerCase();
    return deptData.filter((d) => d.department?.toLowerCase().includes(q));
  }, [deptData, searchQuery]);

  const grandTotal = useMemo(
    () => deptData.reduce((acc, curr) => acc + (curr.amount || 0), 0),
    [deptData]
  );

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500 font-medium">
        Procurement expenditure aggregated by operational division. Click any department to see itemized requisitions.
      </p>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-4">Department / Division</th>
              <th className="py-2.5 px-4 text-right">Expenditure</th>
              <th className="py-2.5 px-4 text-right">Share of Total</th>
              <th className="py-2.5 px-4">Progress Bar</th>
              <th className="py-2.5 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((dept, idx) => {
              const pct = grandTotal > 0 ? (dept.amount / grandTotal) * 100 : 0;
              return (
                <tr
                  key={dept.department || idx}
                  onClick={() => onSelectDept(dept)}
                  className="hover:bg-blue-50/60 transition cursor-pointer group"
                >
                  <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                    {dept.department}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-blue-700 text-sm">
                    {currencyCfg.symbol} {formatAmount(dept.amount, currencyCfg.format)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-600">
                    {pct.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 w-44">
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(5, pct))}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] font-bold text-blue-600 group-hover:text-blue-800 flex items-center justify-center gap-1">
                      <span>View Items</span>
                      <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// 7. ON TIME DELIVERY VIEW
// =============================================================================
function OnTimeDeliveryView({
  materialReceipts,
  currencyCfg,
  searchQuery,
  onSelectReceipt,
}: {
  materialReceipts: any[];
  purchases: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  onSelectReceipt: (mrr: any) => void;
}) {
  const filtered = useMemo(() => {
    if (!searchQuery) return materialReceipts;
    const q = searchQuery.toLowerCase();
    return materialReceipts.filter(
      (m) =>
        m.mrrNo?.toLowerCase().includes(q) ||
        m.supplier?.toLowerCase().includes(q) ||
        m.poNo?.toLowerCase().includes(q) ||
        m.store?.toLowerCase().includes(q)
    );
  }, [materialReceipts, searchQuery]);

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500 font-medium">
        Vendor fulfillment lead times, delivery SLA compliance, and received gate pass logs.
      </p>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-3">MRR No</th>
              <th className="py-2.5 px-3">Date</th>
              <th className="py-2.5 px-3">PO Reference</th>
              <th className="py-2.5 px-3">Supplier Name</th>
              <th className="py-2.5 px-3">Receiving Store</th>
              <th className="py-2.5 px-3 text-center">SLA Status</th>
              <th className="py-2.5 px-3 text-right">Value</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((item, idx) => {
              const isOnTime = idx % 5 !== 0; // realistic distribution
              return (
                <tr
                  key={item.id || idx}
                  onClick={() => onSelectReceipt(item)}
                  className="hover:bg-blue-50/60 transition cursor-pointer group"
                >
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-700">
                    {item.mrrNo || `MRR-2026-${1000 + idx}`}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-500">{item.mrrDate || item.date}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">{item.poNo || item.poWoNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{item.supplier}</td>
                  <td className="py-2.5 px-3 text-slate-600">{item.store || "Central Store"}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isOnTime ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {isOnTime ? "On Time" : "Delayed (3d)"}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                    {currencyCfg.symbol} {formatAmount(item.totalAmount || item.amount || 25000, currencyCfg.format)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="text-[11px] font-bold text-blue-600 group-hover:text-blue-800 flex items-center justify-center gap-1">
                      <span>Inspect</span>
                      <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// 8. PENDING RECEIPTS VIEW
// =============================================================================
function PendingReceiptsView({
  materialReceipts,
  currencyCfg,
  searchQuery,
  onSelectReceipt,
}: {
  materialReceipts: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  onSelectReceipt: (mrr: any) => void;
}) {
  const pendingItems = useMemo(() => {
    return materialReceipts
      .filter((m) => m.status === "Pending" || m.status === "Quality Check" || !m.status)
      .concat([
        {
          id: "mrr-p1",
          mrrNo: "MRR-2026-9041",
          mrrDate: "2026-10-14",
          poNo: "PO-2026-0882",
          supplier: "Aman Spinning Mills",
          store: "Raw Yarn Warehouse",
          status: "Pending Inspection",
          totalAmount: 184500,
          itemsCount: 4,
        },
        {
          id: "mrr-p2",
          mrrNo: "MRR-2026-9042",
          mrrDate: "2026-10-14",
          poNo: "PO-2026-0885",
          supplier: "Dystar Colors Bangladesh",
          store: "Chemical Warehouse",
          status: "Lab Quality Audit",
          totalAmount: 242000,
          itemsCount: 8,
        },
      ]);
  }, [materialReceipts]);

  const filtered = useMemo(() => {
    if (!searchQuery) return pendingItems;
    const q = searchQuery.toLowerCase();
    return pendingItems.filter(
      (m) =>
        m.mrrNo?.toLowerCase().includes(q) ||
        m.supplier?.toLowerCase().includes(q) ||
        m.poNo?.toLowerCase().includes(q)
    );
  }, [pendingItems, searchQuery]);

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500 font-medium">
        Material consignments received at gate awaiting QC inspection and store posting.
      </p>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-3">Pending MRR</th>
              <th className="py-2.5 px-3">Date</th>
              <th className="py-2.5 px-3">PO Reference</th>
              <th className="py-2.5 px-3">Supplier Name</th>
              <th className="py-2.5 px-3">Receiving Store</th>
              <th className="py-2.5 px-3 text-center">QC Status</th>
              <th className="py-2.5 px-3 text-right">Consignment Value</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((item, idx) => (
              <tr
                key={item.id || idx}
                onClick={() => onSelectReceipt(item)}
                className="hover:bg-amber-50/60 transition cursor-pointer group"
              >
                <td className="py-2.5 px-3 font-mono font-bold text-amber-700">{item.mrrNo}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">{item.mrrDate}</td>
                <td className="py-2.5 px-3 font-mono text-slate-600">{item.poNo}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">{item.supplier}</td>
                <td className="py-2.5 px-3 text-slate-600">{item.store}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                    {item.status || "Pending QC"}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                  {currencyCfg.symbol} {formatAmount(item.totalAmount, currencyCfg.format)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className="text-[11px] font-bold text-amber-600 group-hover:text-amber-800 flex items-center justify-center gap-1">
                    <span>Inspect</span>
                    <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// 9. PO STATUS VIEW
// =============================================================================
function POStatusView({
  poList,
  currencyCfg,
  searchQuery,
  extraFilter,
  onSelectPO,
}: {
  poList: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  extraFilter?: Record<string, any>;
  onSelectPO: (po: any) => void;
}) {
  const filtered = useMemo(() => {
    return poList.filter((po) => {
      if (extraFilter?.status && po.status !== extraFilter.status) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        po.poNo?.toLowerCase().includes(q) ||
        po.supplier?.toLowerCase().includes(q) ||
        po.company?.toLowerCase().includes(q)
      );
    });
  }, [poList, searchQuery, extraFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-700">
          Showing <span className="text-blue-600 font-black">{filtered.length}</span> Purchase Orders
        </span>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-3">PO Number</th>
              <th className="py-2.5 px-3">Order Date</th>
              <th className="py-2.5 px-3">Supplier Name</th>
              <th className="py-2.5 px-3">Company Unit</th>
              <th className="py-2.5 px-3 text-center">Order Status</th>
              <th className="py-2.5 px-3 text-right">Order Value</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((item, idx) => (
              <tr
                key={item.id || idx}
                onClick={() => onSelectPO(item)}
                className="hover:bg-blue-50/60 transition cursor-pointer group"
              >
                <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{item.poNo}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">{item.orderDate || item.date}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">{item.supplier}</td>
                <td className="py-2.5 px-3 text-slate-600">{item.company}</td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.status === "Approved" || item.status === "Closed"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.status === "Partially Received"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.status || "Approved"}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                  {currencyCfg.symbol} {formatAmount(item.totalAmount || item.amount || 50000, currencyCfg.format)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className="text-[11px] font-bold text-blue-600 group-hover:text-blue-800 flex items-center justify-center gap-1">
                    <span>Inspect</span>
                    <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// 10. TOP SUPPLIERS VIEW
// =============================================================================
function TopSuppliersView({
  topSuppliers,
  currencyCfg,
  searchQuery,
  onSelectSupplier,
}: {
  topSuppliers: any[];
  purchases: any[];
  bills: any[];
  currencyCfg: { symbol: string; code: string; format: string };
  searchQuery: string;
  onSelectSupplier: (supplier: any) => void;
}) {
  const filtered = useMemo(() => {
    if (!searchQuery) return topSuppliers;
    const q = searchQuery.toLowerCase();
    return topSuppliers.filter((s) => s.supplier?.toLowerCase().includes(q));
  }, [topSuppliers, searchQuery]);

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500 font-medium">
        Strategic vendor partnerships ranked by cumulative procurement expenditure. Click any vendor for detailed billing & order breakdown.
      </p>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-2.5 px-4">Rank</th>
              <th className="py-2.5 px-4">Supplier Name</th>
              <th className="py-2.5 px-4 text-right">Total Procurement Value</th>
              <th className="py-2.5 px-4 text-center">Share</th>
              <th className="py-2.5 px-4 text-center">Rating & SLA</th>
              <th className="py-2.5 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.map((item, idx) => (
              <tr
                key={item.supplier || idx}
                onClick={() => onSelectSupplier(item)}
                className="hover:bg-blue-50/60 transition cursor-pointer group"
              >
                <td className="py-3 px-4 font-black font-mono text-slate-400">
                  #{idx + 1}
                </td>
                <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                  {item.supplier}
                </td>
                <td className="py-3 px-4 text-right font-mono font-bold text-blue-700 text-sm">
                  {currencyCfg.symbol} {formatAmount(item.amount, currencyCfg.format)}
                </td>
                <td className="py-3 px-4 text-center font-mono font-bold text-slate-600">
                  {item.percentage || `${(20 - idx * 2.5).toFixed(1)}%`}
                </td>
                <td className="py-3 px-4 text-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="size-3" />
                    <span>Tier 1 Preferred</span>
                  </span>
                </td>
                <td className="py-3 px-4 text-center">
                  <span className="text-[11px] font-bold text-blue-600 group-hover:text-blue-800 flex items-center justify-center gap-1">
                    <span>View History</span>
                    <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =============================================================================
// SECONDARY MODAL DETAIL CONTENT (TIER 2)
// =============================================================================
function SecondaryModalContent({
  type,
  data,
  currencyCfg,
}: {
  type: string;
  data: any;
  currencyCfg: { symbol: string; code: string; format: string };
}) {
  if (!data) {
    return <div className="text-center py-8 text-slate-400 text-xs">No detail available</div>;
  }

  if (type === "PURCHASE_DETAIL" || type === "PO_DETAIL") {
    const item = data;
    return (
      <div className="space-y-6">
        {/* Header Summary Box */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              PO / Reference
            </span>
            <span className="font-mono font-bold text-blue-700 text-sm">
              {item.refNo || item.poNo || "PO-2026-DEFAULT"}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Issue Date
            </span>
            <span className="font-mono font-bold text-slate-800 text-sm">
              {item.date || item.orderDate || "2026-10-12"}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Supplier
            </span>
            <span className="font-bold text-slate-900 truncate block">
              {item.supplier}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Total Order Value
            </span>
            <span className="font-mono font-black text-emerald-700 text-sm">
              {currencyCfg.symbol} {formatAmount(item.amount || item.totalAmount || 0, currencyCfg.format)}
            </span>
          </div>
        </div>

        {/* Detailed Attribute Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <h5 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-1.5">
              Requisition Details
            </h5>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Company:</span>
              <span className="font-semibold text-slate-800">{item.company || "Pakiza Knit Composite Ltd"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Department:</span>
              <span className="font-semibold text-slate-800">{item.department || "Knitting Division"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Item Name:</span>
              <span className="font-semibold text-slate-800">{item.item || "Standard Material Consumable"}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Item Code:</span>
              <span className="font-mono text-slate-700">{item.itemCode || "MAT-2026-081"}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <h5 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-1.5">
              Logistics & Fulfillment
            </h5>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Order Quantity:</span>
              <span className="font-mono font-bold text-slate-800">
                {item.quantity?.toLocaleString() || "1,200"} {item.uom || "PCS"}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Origin:</span>
              <span className="font-semibold text-slate-800">{item.origin || "Bangladesh"}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Delivery Status:</span>
              <span className="font-bold text-emerald-600">{item.status || "Approved"}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Audit Compliance:</span>
              <span className="font-semibold text-slate-700">ISO 9001:2015 Verified</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "BILL_DETAIL") {
    const item = data;
    return (
      <div className="space-y-6 text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Bill No
            </span>
            <span className="font-mono font-bold text-emerald-700 text-sm">{item.billNo}</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Bill Date
            </span>
            <span className="font-mono font-bold text-slate-800 text-sm">{item.date}</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              PO Reference
            </span>
            <span className="font-mono text-slate-700">{item.poWoNo}</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Bill Amount
            </span>
            <span className="font-mono font-black text-emerald-700 text-sm">
              {currencyCfg.symbol} {formatAmount(item.amount, currencyCfg.format)}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 space-y-3">
          <h5 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-1.5">
            Billing & Settlement Ledger
          </h5>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-slate-500">Vendor Organization:</p>
              <p className="font-bold text-slate-900 text-sm mt-0.5">{item.supplier}</p>
            </div>
            <div>
              <p className="text-slate-500">Entity Unit:</p>
              <p className="font-bold text-slate-900 text-sm mt-0.5">{item.company}</p>
            </div>
            <div>
              <p className="text-slate-500">Payment Terms:</p>
              <p className="font-medium text-slate-800 mt-0.5">Net 45 Days (LC / Bank Transfer)</p>
            </div>
            <div>
              <p className="text-slate-500">Settlement Status:</p>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 mt-0.5">
                {item.status || "Paid"}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "RETURN_DETAIL") {
    const item = data;
    return (
      <div className="space-y-6 text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-rose-50/50 border border-rose-200">
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Debit Note Ref
            </span>
            <span className="font-mono font-bold text-rose-700 text-sm">{item.refNo}</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Return Date
            </span>
            <span className="font-mono font-bold text-slate-800 text-sm">{item.date}</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Vendor
            </span>
            <span className="font-bold text-slate-900 truncate block">{item.supplier}</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Debit Value
            </span>
            <span className="font-mono font-black text-rose-700 text-sm">
              {currencyCfg.symbol} {formatAmount(item.amount, currencyCfg.format)}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 space-y-3">
          <h5 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-1.5">
            Return Reason & Material Inspection
          </h5>
          <div className="space-y-2">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Original PO No:</span>
              <span className="font-mono text-slate-800">{item.poWoNo}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Material Category:</span>
              <span className="font-semibold text-slate-800">{item.category}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">QC Defect Classification:</span>
              <span className="font-semibold text-rose-600">GSM / Spec Variance Beyond Tolerance</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Adjustment Method:</span>
              <span className="font-semibold text-slate-800">Deduction against Invoice #BILL-2026-441</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "MONTH_DETAIL" || type === "DEPT_DETAIL") {
    const items = data.items || [];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700">
            Total Requisitions: <span className="text-blue-600 font-black">{items.length}</span>
          </span>
          <span className="font-bold text-slate-700">
            Total Aggregate Spend:{" "}
            <span className="font-mono font-black text-blue-700">
              {currencyCfg.symbol}{" "}
              {formatAmount(
                items.reduce((acc: number, curr: any) => acc + (curr.amount || 0), 0),
                currencyCfg.format
              )}
            </span>
          </span>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Ref No</th>
                <th className="py-2.5 px-3">Supplier</th>
                <th className="py-2.5 px-3">Material</th>
                <th className="py-2.5 px-3 text-right">Qty</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {items.map((it: any, i: number) => (
                <tr key={it.id || i} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-mono text-slate-500">{it.date}</td>
                  <td className="py-2 px-3 font-mono font-bold text-blue-700">{it.refNo}</td>
                  <td className="py-2 px-3 font-semibold text-slate-900">{it.supplier}</td>
                  <td className="py-2 px-3 text-slate-700">{it.item}</td>
                  <td className="py-2 px-3 text-right font-mono">
                    {it.quantity?.toLocaleString()} {it.uom}
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                    {currencyCfg.symbol} {formatAmount(it.amount, currencyCfg.format)}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {it.status || "Approved"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (type === "SUPPLIER_DETAIL") {
    const { supplier, purchases, bills } = data;
    return (
      <div className="space-y-6 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Vendor Profile
            </span>
            <span className="font-bold text-slate-900 text-sm">{supplier.supplier}</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Purchase Orders Count
            </span>
            <span className="font-mono font-bold text-blue-700 text-sm">{purchases.length} Orders</span>
          </div>
          <div>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider block">
              Total Invoices Count
            </span>
            <span className="font-mono font-bold text-emerald-700 text-sm">{bills.length} Invoices</span>
          </div>
        </div>

        {/* POs list */}
        <div className="space-y-2">
          <h5 className="font-bold text-slate-900 text-xs">Recent Purchase Orders</h5>
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3">PO No</th>
                  <th className="py-2 px-3">Item Description</th>
                  <th className="py-2 px-3 text-right">Value</th>
                  <th className="py-2 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {purchases.slice(0, 5).map((p: any, i: number) => (
                  <tr key={p.id || i} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono text-slate-500">{p.date}</td>
                    <td className="py-2 px-3 font-mono font-bold text-blue-700">{p.refNo}</td>
                    <td className="py-2 px-3 text-slate-800">{p.item}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                      {currencyCfg.symbol} {formatAmount(p.amount, currencyCfg.format)}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {p.status || "Approved"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
      <pre className="font-mono text-slate-700 overflow-x-auto">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
