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
  Trash2,
  AlertTriangle,
  Calendar,
  X,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Building2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_STOCK_WRITEOFF_DATA,
  StockWriteOffRow,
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

export const Route = createFileRoute("/inv-report-stock-writeoff")({
  head: () => ({
    meta: [
      { title: "Stock Write-Off Register — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Audit permanent inventory derecognitions, damage casualties, obsolescence write-offs, approvals, and cost losses.",
      },
    ],
  }),
  component: StockWriteOffRegisterPage,
});

export function StockWriteOffRegisterPage() {
  const currencyCfg = getActiveCurrencyConfig();

  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterWriteOffId, setFilterWriteOffId] = useState("");
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterBatch, setFilterBatch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [fromDate, setFromDate] = useState("2026-08-01");
  const [toDate, setToDate] = useState("2026-10-31");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedWriteOffModal, setSelectedWriteOffModal] = useState<StockWriteOffRow | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  const companies = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_WRITEOFF_DATA.map((w) => resolveInventoryCompany(w)))).sort(),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_WRITEOFF_DATA.map((w) => resolveInventoryArea(w)))).sort(),
    []
  );
  const items = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_WRITEOFF_DATA.map((w) => w.itemName))),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_WRITEOFF_DATA.map((w) => w.store))),
    []
  );

  const filteredRows = useMemo(() => {
    return INITIAL_STOCK_WRITEOFF_DATA.filter((row) => {
      // Display only approved/posted write-offs
      if (row.status !== "Approved" && row.status !== "Posted") return false;

      if (filterCompany.length > 0 && !filterCompany.includes(resolveInventoryCompany(row))) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;

      if (
        filterWriteOffId.trim() &&
        !row.writeOffId.toLowerCase().includes(filterWriteOffId.toLowerCase().trim())
      )
        return false;
      if (filterItem.length > 0 && !filterItem.some((v) => v === row.itemName || v === row.itemCode)) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterBatch.trim() && !row.batch.toLowerCase().includes(filterBatch.toLowerCase().trim()))
        return false;

      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.writeOffId.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.reason.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [
    filterCompany,
    filterArea,
    filterWriteOffId,
    filterItem,
    filterStore,
    filterBatch,
    fromDate,
    toDate,
    searchQuery,
  ]);

  // KPIs: Total Write-Offs, Total Write-Off Qty, Total Write-Off Value
  const kpis = useMemo(() => {
    const totalCount = filteredRows.length;
    const totalQty = filteredRows.reduce((s, r) => s + r.quantity, 0);
    const totalValue = filteredRows.reduce((s, r) => s + r.value, 0);

    return { totalCount, totalQty, totalValue };
  }, [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterWriteOffId("");
    setFilterItem([]);
    setFilterStore([]);
    setFilterBatch("");
    setFromDate("2026-08-01");
    setToDate("2026-10-31");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "Date",
      "Write-Off ID",
      "Item Code",
      "Item Name",
      "Store",
      "Batch",
      "Quantity",
      "Unit Cost",
      "Value",
      "Reason",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.date,
      r.writeOffId,
      r.itemCode,
      r.itemName,
      r.store,
      r.batch,
      r.quantity,
      formatAmount(r.unitCost),
      formatAmount(r.value),
      r.reason,
      r.status,
    ]);

    exportToCSV(`Stock_WriteOff_Register_${fromDate}_to_${toDate}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "Date",
      "Write-Off ID",
      "Item Code",
      "Item Name",
      "Store",
      "Batch",
      "Quantity",
      "Unit Cost",
      "Value",
      "Reason",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.date,
      r.writeOffId,
      r.itemCode,
      r.itemName,
      r.store,
      r.batch,
      r.quantity,
      formatAmount(r.unitCost),
      formatAmount(r.value),
      r.reason,
      r.status,
    ]);

    exportToExcel(
      `Stock_WriteOff_Register_${fromDate}_to_${toDate}.xls`,
      "Stock Write-Off Register",
      headers,
      rows,
      [
        { label: "Total Write-Off Quantity", value: kpis.totalQty.toLocaleString() },
        { label: "Total Write-Off Value Lost", value: formatAmount(kpis.totalValue, undefined, true) },
      ]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Date",
      "Write-Off ID",
      "Item",
      "Store",
      "Qty",
      "Unit Cost",
      "Value Lost",
      "Status",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      r.date,
      r.writeOffId,
      `${r.itemName} (${r.itemCode})`,
      r.store,
      r.quantity,
      formatAmount(r.unitCost),
      formatAmount(r.value),
      r.status,
    ]);

    setPdfReportData({
      reportTitle: "STOCK WRITE-OFF REGISTER",
      documentNumber: `WOF-REP-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: "Pakiza Group of Industries",
      department: "Internal Audit & Asset Disposal Committee",
      metadata: [
        { label: "Date Range", value: `${fromDate} to ${toDate}` },
        { label: "Total Write-Off Cases", value: filteredRows.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Casualty Qty", value: kpis.totalQty.toLocaleString() },
        { label: "Financial Loss Value", value: formatAmount(kpis.totalValue, undefined, true), isTotal: true, highlight: true },
      ],
      signatures: [
        { role: "Investigation Officer", name: "QA Inspector" },
        { role: "Approved By", name: "Chief Financial Officer" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to stock write-off records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by write-off ID, item, store, batch, reason..."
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
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Write-Off ID</label>
            <input
              type="text"
              placeholder="e.g. WOF-..."
              value={filterWriteOffId}
              onChange={(e) => setFilterWriteOffId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>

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
            { label: "Item", values: filterItem, onRemove: (v) => setFilterItem(filterItem.filter((x) => x !== v)) },
            { label: "Store", values: filterStore, onRemove: (v) => setFilterStore(filterStore.filter((x) => x !== v)) },
          ]}
          onClearAll={handleResetFilters}
        />
      }
      modals={
        <>
          {selectedWriteOffModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/40">
                  <div className="flex items-center gap-2">
                    <Trash2 className="size-4 text-rose-600" />
                    <h3 className="font-bold text-sm text-foreground">
                      Stock Write-Off Dossier — {selectedWriteOffModal.writeOffId}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedWriteOffModal(null)}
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
                        {selectedWriteOffModal.itemName} ({selectedWriteOffModal.batch || "No Batch"})
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Store & Location</span>
                      <p className="font-semibold text-foreground text-xs mt-0.5">
                        {selectedWriteOffModal.store} ({selectedWriteOffModal.location || "-"})
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Quantity Written Off</span>
                      <p className="font-mono font-bold text-rose-600 text-xs mt-0.5">
                        {selectedWriteOffModal.quantity.toLocaleString()} {selectedWriteOffModal.uom}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Value Lost</span>
                      <p className="font-mono font-black text-rose-600 text-xs mt-0.5">
                        {formatAmount(selectedWriteOffModal.value)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/5 space-y-2">
                    <span className="text-[10px] text-rose-600 uppercase font-bold">Write-Off Reason / Cause</span>
                    <p className="font-semibold text-foreground text-xs leading-relaxed">
                      {selectedWriteOffModal.reason}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-border/60 bg-muted/20 flex justify-between items-center text-[11px]">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold block">Authorized Approver</span>
                      <span className="font-semibold text-foreground">{selectedWriteOffModal.approvedBy}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-muted-foreground uppercase font-bold block">GL Posting Status</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        {selectedWriteOffModal.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end px-5 py-3 border-t border-border bg-muted/20">
                  <button
                    onClick={() => setSelectedWriteOffModal(null)}
                    className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 cursor-pointer"
                  >
                    Close Dossier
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
      <table className="w-full text-xs text-left border-collapse min-w-[1200px]">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider select-none">
          <tr>
            <th className="py-2.5 px-3">Date</th>
            <th className="py-2.5 px-3">Write-Off ID</th>
            <th className="py-2.5 px-3">Item Code & Name</th>
            <th className="py-2.5 px-3">Store</th>
            <th className="py-2.5 px-3">Location</th>
            <th className="py-2.5 px-3">Batch</th>
            <th className="py-2.5 px-3 text-right">Quantity</th>
            <th className="py-2.5 px-3 text-right">Unit Cost</th>
            <th className="py-2.5 px-3 text-right">Value Lost</th>
            <th className="py-2.5 px-3">Reason</th>
            <th className="py-2.5 px-3 text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {filteredRows.length === 0 ? (
            <tr>
              <td colSpan={11} className="py-8 text-center text-muted-foreground">
                No approved/posted write-off entries found.
              </td>
            </tr>
          ) : (
            filteredRows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.date}</td>
                <td className="py-2 px-3 font-mono font-bold text-rose-600 whitespace-nowrap">
                  {row.writeOffId}
                </td>
                <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                  {row.itemName} <span className="font-mono text-muted-foreground text-[11px]">({row.itemCode})</span>
                </td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.store}</td>
                <td className="py-2 px-3 text-muted-foreground font-mono text-[11px]">{row.location || "-"}</td>
                <td className="py-2 px-3 font-mono text-[11px] text-purple-700">{row.batch || "-"}</td>
                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                  {row.quantity.toLocaleString()}
                </td>
                <td className="py-2 px-3 text-right font-mono text-slate-600">
                  {formatAmount(row.unitCost)}
                </td>
                <td className="py-2 px-3 text-right font-mono font-black text-rose-600">
                  {formatAmount(row.value)}
                </td>
                <td className="py-2 px-3 text-slate-600 max-w-[200px] truncate" title={row.reason}>
                  {row.reason}
                </td>
                <td className="py-2 px-3 text-center">
                  <button
                    onClick={() => setSelectedWriteOffModal(row)}
                    className="p-1 rounded-md hover:bg-slate-100 text-blue-600 cursor-pointer transition"
                    title="View Write-Off Details"
                  >
                    <Eye className="size-3.5" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot className="bg-slate-50 font-semibold border-t border-slate-200 sticky bottom-0">
          <tr>
            <td colSpan={6} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px] text-muted-foreground font-bold">
              Total
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
              {kpis.totalQty.toLocaleString()}
            </td>
            <td></td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-rose-600">
              {formatAmount(kpis.totalValue, undefined, true)}
            </td>
            <td colSpan={2}></td>
          </tr>
        </tfoot>
      </table>
    </InventoryReportLayout>
  );
}
