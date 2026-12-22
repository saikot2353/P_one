import { InventoryReportLayout } from "@/components/inventory/InventoryReportLayout";
import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import {
  FileSpreadsheet,
  Printer,
  FileText,
  Search,
  Filter,
  Eye,
  RotateCcw,
  Truck,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  Layers,
  Building2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_STOCK_TRANSFER_DATA,
  StockTransferRow,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-stock-transfer")({
  head: () => ({
    meta: [
      { title: "Stock Transfer Register — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Track Inter-Company and Intra-Company stock movements across Dispatch, Transit, Receive, and QA variance acceptance workflows.",
      },
    ],
  }),
  component: StockTransferRegisterPage,
});

export function StockTransferRegisterPage() {
  // Filters
  const [filterTransferId, setFilterTransferId] = useState("");
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterFromCompany, setFilterFromCompany] = useState<string[]>([]);
  const [filterToCompany, setFilterToCompany] = useState<string[]>([]);
  const [filterFromStore, setFilterFromStore] = useState<string[]>([]);
  const [filterToStore, setFilterToStore] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterBatch, setFilterBatch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState("2026-09-01");
  const [toDate, setToDate] = useState("2026-10-31");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedTransferModal, setSelectedTransferModal] = useState<StockTransferRow | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  const companies = useMemo(() => {
    const froms = INITIAL_STOCK_TRANSFER_DATA.map((t) => t.fromCompany);
    const tos = INITIAL_STOCK_TRANSFER_DATA.map((t) => t.toCompany);
    return Array.from(new Set([...froms, ...tos])).sort();
  }, []);

  const areas = useMemo(() => {
    const fromAreas = INITIAL_STOCK_TRANSFER_DATA.map((t) =>
      resolveInventoryArea({ company: t.fromCompany, store: t.fromStore })
    );
    const toAreas = INITIAL_STOCK_TRANSFER_DATA.map((t) =>
      resolveInventoryArea({ company: t.toCompany, store: t.toStore })
    );
    return Array.from(new Set([...fromAreas, ...toAreas])).sort();
  }, []);

  const stores = useMemo(() => {
    const froms = INITIAL_STOCK_TRANSFER_DATA.map((t) => t.fromStore);
    const tos = INITIAL_STOCK_TRANSFER_DATA.map((t) => t.toStore);
    return Array.from(new Set([...froms, ...tos]));
  }, []);

  const items = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_TRANSFER_DATA.map((t) => t.itemName))),
    []
  );

  const filteredRows = useMemo(() => {
    return INITIAL_STOCK_TRANSFER_DATA.filter((row) => {
      if (filterTransferId.trim() && !row.transferId.toLowerCase().includes(filterTransferId.toLowerCase().trim()))
        return false;
      if (
        filterCompany.length > 0 &&
        !filterCompany.includes(row.fromCompany) &&
        !filterCompany.includes(row.toCompany)
      )
        return false;
      if (
        filterArea.length > 0 &&
        !filterArea.includes(resolveInventoryArea({ company: row.fromCompany, store: row.fromStore })) &&
        !filterArea.includes(resolveInventoryArea({ company: row.toCompany, store: row.toStore }))
      )
        return false;
      if (filterFromCompany.length > 0 && !filterFromCompany.includes(row.fromCompany)) return false;
      if (filterToCompany.length > 0 && !filterToCompany.includes(row.toCompany)) return false;
      if (filterFromStore.length > 0 && !filterFromStore.includes(row.fromStore)) return false;
      if (filterToStore.length > 0 && !filterToStore.includes(row.toStore)) return false;
      if (filterItem.length > 0 && !filterItem.some((v) => v === row.itemName || v === row.itemCode)) return false;
      if (filterBatch.trim() && !row.batch.toLowerCase().includes(filterBatch.toLowerCase().trim()))
        return false;
      if (filterStatus.length > 0 && !filterStatus.includes(row.status)) return false;

      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.transferId.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.fromStore.toLowerCase().includes(q) ||
          row.toStore.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [
    filterTransferId,
    filterCompany,
    filterArea,
    filterFromCompany,
    filterToCompany,
    filterFromStore,
    filterToStore,
    filterItem,
    filterBatch,
    filterStatus,
    fromDate,
    toDate,
    searchQuery,
  ]);

  const totalTransferQty = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity, 0), [filteredRows]);
  const totalReceivedQty = useMemo(() => filteredRows.reduce((s, r) => s + r.receivedQty, 0), [filteredRows]);
  const totalPendingQty = useMemo(() => filteredRows.reduce((s, r) => s + r.pendingQty, 0), [filteredRows]);
  const totalTransferVal = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity * 150, 0), [filteredRows]);

  const handleResetFilters = () => {
    setFilterTransferId("");
    setFilterCompany([]);
    setFilterArea([]);
    setFilterFromCompany([]);
    setFilterToCompany([]);
    setFilterFromStore([]);
    setFilterToStore([]);
    setFilterItem([]);
    setFilterBatch("");
    setFilterStatus([]);
    setFromDate("2026-09-01");
    setToDate("2026-10-31");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "Transfer ID",
      "Date",
      "Item Code",
      "Item Name",
      "From Company",
      "To Company",
      "From Store",
      "To Store",
      "Quantity",
      "Received Qty",
      "Pending Qty",
      "Variance",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.transferId,
      r.date,
      r.itemCode,
      r.itemName,
      r.fromCompany,
      r.toCompany,
      r.fromStore,
      r.toStore,
      r.quantity,
      r.receivedQty,
      r.pendingQty,
      r.varianceQty,
      r.status,
    ]);

    exportToCSV(`Stock_Transfer_Register_${fromDate}_to_${toDate}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "Transfer ID",
      "Date",
      "Item Code",
      "Item Name",
      "From Company",
      "To Company",
      "From Store",
      "To Store",
      "Quantity",
      "Received Qty",
      "Pending Qty",
      "Variance",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.transferId,
      r.date,
      r.itemCode,
      r.itemName,
      r.fromCompany,
      r.toCompany,
      r.fromStore,
      r.toStore,
      r.quantity,
      r.receivedQty,
      r.pendingQty,
      r.varianceQty,
      r.status,
    ]);

    exportToExcel(
      `Stock_Transfer_Register_${fromDate}_to_${toDate}.xls`,
      "Stock Transfer Register",
      headers,
      rows,
      [
        {
          label: "Total Transfer Volume",
          value: filteredRows.reduce((s, r) => s + r.quantity, 0).toLocaleString(),
        },
      ]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Transfer ID",
      "Date",
      "Item",
      "From Store",
      "To Store",
      "Qty",
      "Received",
      "Status",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      r.transferId,
      r.date,
      `${r.itemName} (${r.itemCode})`,
      r.fromStore,
      r.toStore,
      r.quantity,
      r.receivedQty,
      r.status,
    ]);

    setPdfReportData({
      reportTitle: "STOCK TRANSFER REGISTER",
      documentNumber: `TRF-REP-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: "Pakiza Group of Industries",
      department: "Supply Chain & Inter-Unit Logistics",
      metadata: [
        { label: "Date Range", value: `${fromDate} to ${toDate}` },
        { label: "Total Transfers", value: filteredRows.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Transfer Quantity", value: filteredRows.reduce((s, r) => s + r.quantity, 0).toLocaleString(), highlight: true },
      ],
      signatures: [
        { role: "Dispatch Gate In-Charge", name: "Central Transport Desk" },
        { role: "Destination Store Keeper", name: "Inward Gate" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to stock transfer records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by transfer ID, item, store, batch..."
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

          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Transfer ID</label>
            <input
              type="text"
              placeholder="e.g. TRF-..."
              value={filterTransferId}
              onChange={(e) => setFilterTransferId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>

          <ReportMultiSelect
            label="From Store"
            options={stores}
            selectedValues={filterFromStore}
            onSelectionChange={setFilterFromStore}
            placeholder="All Sources"
          />

          <ReportMultiSelect
            label="To Store"
            options={stores}
            selectedValues={filterToStore}
            onSelectionChange={setFilterToStore}
            placeholder="All Destinations"
          />

          <ReportMultiSelect
            label="Item"
            options={items}
            selectedValues={filterItem}
            onSelectionChange={setFilterItem}
            placeholder="All Items"
          />

          <ReportMultiSelect
            label="Status"
            options={["In Transit", "Partially Received", "Fully Received"]}
            selectedValues={filterStatus}
            onSelectionChange={setFilterStatus}
            placeholder="All Statuses"
          />

          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Batch</label>
            <input
              type="text"
              placeholder="Filter batch..."
              value={filterBatch}
              onChange={(e) => setFilterBatch(e.target.value)}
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
            { label: "From Store", values: filterFromStore, onRemove: (v) => setFilterFromStore(filterFromStore.filter((x) => x !== v)) },
            { label: "To Store", values: filterToStore, onRemove: (v) => setFilterToStore(filterToStore.filter((x) => x !== v)) },
            { label: "Item", values: filterItem, onRemove: (v) => setFilterItem(filterItem.filter((x) => x !== v)) },
            { label: "Status", values: filterStatus, onRemove: (v) => setFilterStatus(filterStatus.filter((x) => x !== v)) },
          ]}
          onClearAll={handleResetFilters}
        />
      }
      modals={
        <>
          {selectedTransferModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/40">
                  <div className="flex items-center gap-2">
                    <Truck className="size-4 text-blue-600" />
                    <h3 className="font-bold text-sm text-foreground">
                      Transfer Lifecycle Flow — {selectedTransferModal.transferId}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedTransferModal(null)}
                    className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Item & Batch</span>
                      <p className="font-semibold text-foreground text-xs mt-0.5">
                        {selectedTransferModal.itemName} ({selectedTransferModal.batch || "No Batch"})
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Transfer Status</span>
                      <p className="font-bold text-blue-600 text-xs mt-0.5">{selectedTransferModal.status}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">From Store</span>
                      <p className="font-semibold text-foreground text-xs mt-0.5">{selectedTransferModal.fromStore}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">To Store</span>
                      <p className="font-semibold text-foreground text-xs mt-0.5">{selectedTransferModal.toStore}</p>
                    </div>
                  </div>

                  {/* 5-Stage Visual Workflow */}
                  <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-3">
                    <h4 className="font-bold text-blue-700 text-xs uppercase tracking-wide">
                      5-Stage Workflow Audit:
                    </h4>

                    <div className="space-y-2.5 font-mono text-[11px]">
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                        <span>1. Transfer Requisition Approved: {selectedTransferModal.quantity} units</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold pl-4">
                        <span>↓</span>
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                        <span>2. Dispatched from Origin: {selectedTransferModal.quantity} units</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold pl-8">
                        <span>↓</span>
                        <Truck className="size-3.5 text-blue-600" />
                        <span>3. In Transit (Logistics Vehicle Tracked)</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold pl-12">
                        <span>↓</span>
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                        <span>4. Destination Inward Receive: {selectedTransferModal.receivedQty} units</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground font-semibold pl-16">
                        <span>↓</span>
                        <AlertTriangle className="size-3.5 text-amber-600" />
                        <span>
                          5. QA Clearance: Accepted ({selectedTransferModal.stages.accepted}), Damaged ({selectedTransferModal.stages.damaged}), Variance ({selectedTransferModal.varianceQty})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-blue-700 font-black pl-20">
                        <span>↓</span>
                        <span>Final Available Stock Posted: {selectedTransferModal.stages.finalStock || selectedTransferModal.receivedQty} units</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end px-5 py-3 border-t border-border bg-muted/20">
                  <button
                    onClick={() => setSelectedTransferModal(null)}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                  >
                    Close View Flow
                  </button>
                </div>
              </div>
            </div>
          )}

          <StandardPreviewReportModal
            isOpen={isPdfModalOpen}
            onClose={() => setIsPdfModalOpen(false)}
            data={pdfReportData}
          />
        </>
      }
    >
      <table className="w-full text-xs text-left border-collapse min-w-[1250px]">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider select-none">
          <tr>
            <th className="py-2.5 px-3">Transfer ID</th>
            <th className="py-2.5 px-3">Date</th>
            <th className="py-2.5 px-3">Item Code & Name</th>
            <th className="py-2.5 px-3">From Store</th>
            <th className="py-2.5 px-3">To Store</th>
            <th className="py-2.5 px-3 text-right">Transfer Qty</th>
            <th className="py-2.5 px-3 text-right">Received Qty</th>
            <th className="py-2.5 px-3 text-right">Pending Qty</th>
            <th className="py-2.5 px-3 text-right">Value (৳)</th>
            <th className="py-2.5 px-3 text-center">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {filteredRows.length === 0 ? (
            <tr>
              <td colSpan={10} className="py-8 text-center text-muted-foreground">
                No stock transfer records found.
              </td>
            </tr>
          ) : (
            filteredRows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                <td
                  onClick={() => setSelectedTransferModal(row)}
                  className="py-2 px-3 font-mono font-bold text-blue-600 whitespace-nowrap cursor-pointer hover:underline"
                >
                  {row.transferId}
                </td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.date}</td>
                <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                  {row.itemName} <span className="font-mono text-muted-foreground text-[11px]">({row.itemCode})</span>
                </td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.fromStore}</td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.toStore}</td>
                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                  {row.quantity.toLocaleString()}
                </td>
                <td className="py-2 px-3 text-right font-mono text-emerald-700 font-semibold">
                  {row.receivedQty.toLocaleString()}
                </td>
                <td className="py-2 px-3 text-right font-mono text-amber-700 font-semibold">
                  {row.pendingQty.toLocaleString()}
                </td>
                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                  ৳{formatAmount(row.quantity * 150)}
                </td>
                <td className="py-2 px-3 text-center whitespace-nowrap">
                  <span
                    className={
                      "px-2.5 py-0.5 rounded-full text-[10px] font-bold " +
                      (row.status === "Fully Received"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : row.status === "In Transit"
                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                        : row.status === "Short / Variance"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200")
                    }
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot className="bg-slate-50 font-semibold border-t border-slate-200 sticky bottom-0">
          <tr>
            <td colSpan={5} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px] text-muted-foreground font-bold">
              Total
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
              {totalTransferQty.toLocaleString()}
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-700">
              {totalReceivedQty.toLocaleString()}
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-amber-700">
              {totalPendingQty.toLocaleString()}
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
              ৳{formatAmount(totalTransferVal)}
            </td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </InventoryReportLayout>
  );
}
