import { useState, useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { InventoryReportLayout } from "@/components/inventory/InventoryReportLayout";
import {
  FileSpreadsheet,
  Printer,
  FileText,
  Search,
  Filter,
  Eye,
  RotateCcw,
  BookOpen,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  X,
  Layers,
  History,
  Building2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_LEDGER_DATA,
  TransactionLedgerRow,
  LedgerTransactionType,
  resolveInventoryCompany,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount, getActiveCurrencyConfig } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-transaction-ledger")({
  head: () => ({
    meta: [
      { title: "Item Transaction Ledger — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Accounting-style running stock ledger recording all 11 transaction types with inflow, outflow, and balances.",
      },
    ],
  }),
  component: ItemTransactionLedgerPage,
});

export function ItemTransactionLedgerPage() {
  const navigate = useNavigate();
  const currencyCfg = getActiveCurrencyConfig();

  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterLocation, setFilterLocation] = useState("");
  const [filterBatch, setFilterBatch] = useState("");
  const [fromDate, setFromDate] = useState("2026-08-01");
  const [toDate, setToDate] = useState("2026-10-31");
  const [filterTxType, setFilterTxType] = useState<string[]>([]);
  const [filterRefNo, setFilterRefNo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedTxModal, setSelectedTxModal] = useState<TransactionLedgerRow | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  // Filter options
  const companies = useMemo(
    () => Array.from(new Set(INITIAL_LEDGER_DATA.map((l) => resolveInventoryCompany(l)))).sort(),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_LEDGER_DATA.map((l) => resolveInventoryArea(l)))).sort(),
    []
  );
  const items = useMemo(
    () => Array.from(new Set(INITIAL_LEDGER_DATA.map((l) => l.itemName))),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_LEDGER_DATA.map((l) => l.store))),
    []
  );

  const transactionTypes: LedgerTransactionType[] = [
    "Opening Stock",
    "Material Receipt",
    "Direct Receipt",
    "Material Issue",
    "Store Return",
    "Supplier Return",
    "Transfer In",
    "Transfer Out",
    "Adjustment +",
    "Adjustment -",
    "Write-Off",
  ];

  // Filtered dataset
  const filteredRows = useMemo(() => {
    return INITIAL_LEDGER_DATA.filter((row: TransactionLedgerRow) => {
      if (filterCompany.length > 0 && !filterCompany.includes(resolveInventoryCompany(row))) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterItem.length > 0 && !filterItem.some((v) => v === row.itemName || v === row.itemCode)) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterTxType.length > 0 && !filterTxType.includes(row.transactionType)) return false;
      if (filterRefNo.trim() && !row.referenceNo.toLowerCase().includes(filterRefNo.toLowerCase().trim()))
        return false;
      if (filterBatch.trim() && !row.batch.toLowerCase().includes(filterBatch.toLowerCase().trim()))
        return false;
      if (filterLocation.trim() && !row.location.toLowerCase().includes(filterLocation.toLowerCase().trim()))
        return false;

      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.referenceNo.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          (row.remarks && row.remarks.toLowerCase().includes(q));
        if (!match) return false;
      }

      return true;
    });
  }, [
    filterCompany,
    filterArea,
    filterItem,
    filterStore,
    filterTxType,
    filterRefNo,
    filterBatch,
    filterLocation,
    fromDate,
    toDate,
    searchQuery,
  ]);

  // Overall inflow and outflow sums
  const totalIn = useMemo(() => filteredRows.reduce((s: number, r: TransactionLedgerRow) => s + r.inQty, 0), [filteredRows]);
  const totalOut = useMemo(() => filteredRows.reduce((s: number, r: TransactionLedgerRow) => s + r.outQty, 0), [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterItem([]);
    setFilterStore([]);
    setFilterTxType([]);
    setFilterRefNo("");
    setFilterBatch("");
    setFilterLocation("");
    setFromDate("2026-08-01");
    setToDate("2026-10-31");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "Date",
      "Transaction Type",
      "Reference No.",
      "Item Code",
      "Item Name",
      "Store",
      "Batch",
      "Location",
      "In Qty",
      "Out Qty",
      "Balance",
      "Remarks",
    ];

    const rows = filteredRows.map((r: TransactionLedgerRow) => [
      r.date,
      r.transactionType,
      r.referenceNo,
      r.itemCode,
      r.itemName,
      r.store,
      r.batch,
      r.location,
      r.inQty,
      r.outQty,
      r.balance,
      r.remarks || "",
    ]);

    exportToCSV(`Item_Transaction_Ledger_${fromDate}_to_${toDate}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "Date",
      "Transaction Type",
      "Reference No.",
      "Item Code",
      "Item Name",
      "Store",
      "Batch",
      "Location",
      "In Qty",
      "Out Qty",
      "Balance",
      "Remarks",
    ];

    const rows = filteredRows.map((r: TransactionLedgerRow) => [
      r.date,
      r.transactionType,
      r.referenceNo,
      r.itemCode,
      r.itemName,
      r.store,
      r.batch,
      r.location,
      r.inQty,
      r.outQty,
      r.balance,
      r.remarks || "",
    ]);

    const subtotals = [
      { label: "Total Inflow Quantity", value: totalIn.toLocaleString() },
      { label: "Total Outflow Quantity", value: totalOut.toLocaleString() },
    ];

    exportToExcel(
      `Item_Transaction_Ledger_${fromDate}_to_${toDate}.xls`,
      "Item Transaction Ledger",
      headers,
      rows,
      subtotals
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Date",
      "Type",
      "Reference No.",
      "Store",
      "Batch/Loc",
      "In",
      "Out",
      "Balance",
    ];

    const tableRows = filteredRows.map((r: TransactionLedgerRow, idx: number) => [
      idx + 1,
      r.date,
      r.transactionType,
      r.referenceNo,
      r.store,
      r.batch || r.location,
      r.inQty > 0 ? `+${r.inQty}` : "-",
      r.outQty > 0 ? `-${r.outQty}` : "-",
      r.balance,
    ]);

    setPdfReportData({
      reportTitle: "ITEM TRANSACTION LEDGER",
      documentNumber: `LEDGER-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: "Pakiza Group of Industries",
      department: "Central Inventory Audit & Store Accounts",
      metadata: [
        { label: "Date Range", value: `${fromDate} to ${toDate}` },
        { label: "Transaction Type", value: filterTxType },
        { label: "Item Filter", value: filterItem },
        { label: "Total Transactions", value: filteredRows.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total In Qty", value: totalIn.toLocaleString() },
        { label: "Total Out Qty", value: totalOut.toLocaleString() },
      ],
      signatures: [
        { role: "Store Ledger Keeper", name: "Accounts Officer" },
        { role: "Inventory Audit", name: "Audit Inspector" },
        { role: "Head of Supply Chain", name: "General Manager" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to transaction ledger records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by Item Code, Name, Ref No, Batch, Remarks..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrintPDF}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <ReportMultiSelect
            label="Company"
            icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
            options={companies}
            selectedValues={filterCompany}
            onSelectionChange={setFilterCompany}
            placeholder="All Companies"
          />
          <ReportMultiSelect
            label="Area"
            icon={<MapPin className="w-3.5 h-3.5 text-blue-600" />}
            options={areas}
            selectedValues={filterArea}
            onSelectionChange={setFilterArea}
            placeholder="All Areas"
          />
          <ReportMultiSelect
            label="Item"
            options={items}
            selectedValues={filterItem}
            onSelectionChange={setFilterItem}
            placeholder="All Items"
          />
          <ReportMultiSelect
            label="Store"
            options={stores}
            selectedValues={filterStore}
            onSelectionChange={setFilterStore}
            placeholder="All Stores"
          />
          <ReportMultiSelect
            label="Tx Type"
            options={transactionTypes}
            selectedValues={filterTxType}
            onSelectionChange={setFilterTxType}
            placeholder="All Types"
          />
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Ref No.</label>
            <input
              type="text"
              placeholder="e.g. MRR-..."
              value={filterRefNo}
              onChange={(e) => setFilterRefNo(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Batch No.</label>
            <input
              type="text"
              placeholder="Filter batch..."
              value={filterBatch}
              onChange={(e) => setFilterBatch(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Location</label>
            <input
              type="text"
              placeholder="Filter location..."
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
        </div>
      }
      activeFilterBadges={
        <ReportActiveFilterBadges
          filters={[
            { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany(filterCompany.filter((x) => x !== v)) },
            { label: "Area", values: filterArea, onRemove: (v) => setFilterArea(filterArea.filter((x) => x !== v)) },
            { label: "Item", values: filterItem, onRemove: (v) => setFilterItem(filterItem.filter((x) => x !== v)) },
            { label: "Store", values: filterStore, onRemove: (v) => setFilterStore(filterStore.filter((x) => x !== v)) },
            { label: "Tx Type", values: filterTxType, onRemove: (v) => setFilterTxType(filterTxType.filter((x) => x !== v)) },
          ]}
          onClearAll={handleResetFilters}
        />
      }
      modals={
        <>
                {/* Transaction Details Modal */}
      {selectedTxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/40">
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 text-primary" />
                <h3 className="font-bold text-sm text-foreground">
                  Transaction Voucher — {selectedTxModal.referenceNo}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTxModal(null)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Transaction Type</span>
                  <p className="font-bold text-primary text-xs mt-0.5">{selectedTxModal.transactionType}</p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Date</span>
                  <p className="font-semibold text-foreground text-xs mt-0.5">{selectedTxModal.date}</p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Item Description</span>
                  <p className="font-semibold text-foreground text-xs mt-0.5">{selectedTxModal.itemName} ({selectedTxModal.itemCode})</p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Store & Location</span>
                  <p className="font-semibold text-foreground text-xs mt-0.5">{selectedTxModal.store} / {selectedTxModal.location || "-"}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
                  <span className="text-[10px] text-emerald-600 font-bold uppercase">Inflow Qty</span>
                  <p className="text-base font-bold text-emerald-600 mt-1 font-mono">
                    {selectedTxModal.inQty > 0 ? `+${selectedTxModal.inQty}` : "-"}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5">
                  <span className="text-[10px] text-rose-600 font-bold uppercase">Outflow Qty</span>
                  <p className="text-base font-bold text-rose-600 mt-1 font-mono">
                    {selectedTxModal.outQty > 0 ? `-${selectedTxModal.outQty}` : "-"}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl border border-primary/20 bg-primary/5">
                  <span className="text-[10px] text-primary font-bold uppercase">Resulting Balance</span>
                  <p className="text-base font-bold text-primary mt-1 font-mono">
                    {selectedTxModal.balance}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-muted/40 border border-border/60 space-y-1">
                <span className="text-[10px] text-muted-foreground uppercase font-bold">Audit Remarks / Narrative</span>
                <p className="text-foreground text-xs">{selectedTxModal.remarks || "Standard inventory transaction entry"}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-border bg-muted/20">
              <button
                onClick={() => setSelectedTxModal(null)}
                className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Modal */}
      <StandardPreviewReportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        data={pdfReportData}
      />
        </>
      }
    >
              <table className="w-full text-xs text-left border-collapse min-w-[1200px]">
                <thead className="bg-muted/80 text-muted-foreground font-semibold uppercase text-[10.5px] sticky top-0 z-10 backdrop-blur-xs border-b border-border">
                  <tr>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Transaction Type</th>
                    <th className="py-2.5 px-3">Reference No.</th>
                    <th className="py-2.5 px-3">Item Name</th>
                    <th className="py-2.5 px-3">Store</th>
                    <th className="py-2.5 px-3">Batch</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3 text-right">In Qty</th>
                    <th className="py-2.5 px-3 text-right">Out Qty</th>
                    <th className="py-2.5 px-3 text-right font-bold text-primary">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-muted-foreground">
                        No transactions found matching the filter parameters.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row: TransactionLedgerRow) => (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedTxModal(row)}
                        className="hover:bg-slate-50/60 cursor-pointer transition"
                      >
                        <td className="py-2 px-3 text-foreground whitespace-nowrap">{row.date}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              row.inQty > 0
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                                : row.outQty > 0
                                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                                : "bg-purple-500/10 text-purple-600 border border-purple-500/20"
                            }`}
                          >
                            {row.transactionType}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-mono font-semibold text-primary whitespace-nowrap">
                          {row.referenceNo}
                        </td>
                        <td className="py-2 px-3 font-medium text-foreground whitespace-nowrap">
                          {row.itemName}
                        </td>
                        <td className="py-2 px-3 text-foreground whitespace-nowrap">{row.store}</td>
                        <td className="py-2 px-3 font-mono text-[11px] text-purple-600 dark:text-purple-400">
                          {row.batch || "-"}
                        </td>
                        <td className="py-2 px-3 text-muted-foreground font-mono text-[11px]">
                          {row.location || "-"}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                          {row.inQty > 0 ? `+${row.inQty.toLocaleString()}` : "-"}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-rose-500">
                          {row.outQty > 0 ? `-${row.outQty.toLocaleString()}` : "-"}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-black text-primary text-sm">
                          {row.balance.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {filteredRows.length > 0 && (
                  <tfoot className="bg-primary/10 text-foreground font-black border-t-2 border-primary/30 sticky bottom-0">
                    <tr>
                      <td colSpan={7} className="py-3 px-3 text-right text-xs uppercase tracking-wider text-primary">
                        TOTAL LEDGER MOVEMENTS:
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        +{totalIn.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-bold text-rose-500">
                        -{totalOut.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sm text-primary font-black">
                        {(filteredRows[filteredRows.length - 1]?.balance ?? 0).toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
    </InventoryReportLayout>
  );
}