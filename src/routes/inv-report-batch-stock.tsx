import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { InventoryReportLayout } from "@/components/inventory/InventoryReportLayout";
import {
  FileSpreadsheet,
  Printer,
  FileText,
  Search,
  Filter,
  Eye,
  RotateCcw,
  Layers,
  History,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  X,
  Package,
  Store,
  Tag,
  Building2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import {
  INITIAL_BATCH_STOCK_DATA,
  BatchStockRow,
  INITIAL_LEDGER_DATA,
  resolveInventoryCompany,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-batch-stock")({
  head: () => ({
    meta: [
      { title: "Batch Stock Register — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Dedicated register for batch-controlled products with manufacture, expiry dates, batch health KPIs, and transaction history.",
      },
    ],
  }),
  component: BatchStockRegisterPage,
});

export function BatchStockRegisterPage() {
  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterBatchNo, setFilterBatchNo] = useState("");
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterLocation, setFilterLocation] = useState("");
  const [filterExpiryDate, setFilterExpiryDate] = useState("");
  const [filterBatchStatus, setFilterBatchStatus] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedBatchDrilldown, setSelectedBatchDrilldown] = useState<BatchStockRow | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  // Filter options
  const companies = useMemo(
    () => Array.from(new Set(INITIAL_BATCH_STOCK_DATA.map((b) => resolveInventoryCompany(b)))).sort(),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_BATCH_STOCK_DATA.map((b) => resolveInventoryArea(b)))).sort(),
    []
  );
  const items = useMemo(
    () => Array.from(new Set(INITIAL_BATCH_STOCK_DATA.map((b) => b.itemName))).sort(),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_BATCH_STOCK_DATA.map((b) => b.store))).sort(),
    []
  );
  const batchStatuses = ["Active", "Expiring Soon", "Expired", "Quarantine"];

  const filteredRows = useMemo(() => {
    return INITIAL_BATCH_STOCK_DATA.filter((row) => {
      if (filterCompany.length > 0 && !filterCompany.includes(resolveInventoryCompany(row))) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterItem.length > 0) {
        const matchesItem = filterItem.some(
          (it) => row.itemName === it || row.itemCode === it
        );
        if (!matchesItem) return false;
      }
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterBatchStatus.length > 0 && !filterBatchStatus.includes(row.status)) return false;
      if (filterBatchNo.trim() && !row.batch.toLowerCase().includes(filterBatchNo.toLowerCase().trim()))
        return false;
      if (filterExpiryDate && row.expiryDate > filterExpiryDate) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.batch.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.store.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [
    filterCompany,
    filterArea,
    filterItem,
    filterBatchNo,
    filterStore,
    filterExpiryDate,
    filterBatchStatus,
    searchQuery,
  ]);

  // KPI Calculations
  const kpis = useMemo(() => {
    const totalBatches = filteredRows.length;
    const activeBatches = filteredRows.filter((r) => r.status === "Active").length;
    const expiredBatches = filteredRows.filter((r) => r.status === "Expired").length;
    const expiringSoon = filteredRows.filter((r) => r.status === "Expiring Soon").length;
    const batchStockQty = filteredRows.reduce((s, r) => s + r.quantity, 0);

    return { totalBatches, activeBatches, expiredBatches, expiringSoon, batchStockQty };
  }, [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterItem([]);
    setFilterBatchNo("");
    setFilterStore([]);
    setFilterLocation("");
    setFilterExpiryDate("");
    setFilterBatchStatus([]);
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "Item Code",
      "Item Name",
      "Batch",
      "Mfg Date",
      "Expiry Date",
      "Store",
      "Location",
      "Quantity",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.itemCode,
      r.itemName,
      r.batch,
      r.mfgDate,
      r.expiryDate,
      r.store,
      r.location,
      r.quantity,
      r.status,
    ]);

    exportToCSV("Batch_Stock_Register.csv", headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "Item Code",
      "Item Name",
      "Batch",
      "Mfg Date",
      "Expiry Date",
      "Store",
      "Location",
      "Quantity",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.itemCode,
      r.itemName,
      r.batch,
      r.mfgDate,
      r.expiryDate,
      r.store,
      r.location,
      r.quantity,
      r.status,
    ]);

    exportToExcel(
      "Batch_Stock_Register.xls",
      "Batch Stock Register",
      headers,
      rows,
      [{ label: "Total Batch Stock Qty", value: kpis.batchStockQty.toLocaleString() }]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Item",
      "Batch",
      "Mfg Date",
      "Expiry Date",
      "Store",
      "Location",
      "Quantity",
      "Status",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      `${r.itemName} (${r.itemCode})`,
      r.batch,
      r.mfgDate,
      r.expiryDate,
      r.store,
      r.location,
      r.quantity,
      r.status,
    ]);

    setPdfReportData({
      reportTitle: "BATCH STOCK REGISTER",
      documentNumber: `BATCH-REP-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: "Pakiza Group of Industries",
      department: "Quality Assurance & Batch Inventory",
      metadata: [
        { label: "Active Batches", value: kpis.activeBatches },
        { label: "Expiring Soon", value: kpis.expiringSoon },
        { label: "Expired Batches", value: kpis.expiredBatches },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Batches", value: kpis.totalBatches },
        { label: "Batch Quantity", value: kpis.batchStockQty.toLocaleString(), highlight: true },
      ],
      signatures: [
        { role: "Batch QA Officer", name: "Quality Auditor" },
        { role: "Store Manager", name: "Central Warehouse" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to batch stock records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by Item Code, Name, Batch, Store, Location..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrintPDF}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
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
            icon={<Package className="w-3.5 h-3.5 text-blue-600" />}
            options={items}
            selectedValues={filterItem}
            onSelectionChange={setFilterItem}
            placeholder="All Items"
          />
          <ReportMultiSelect
            label="Store"
            icon={<Store className="w-3.5 h-3.5 text-blue-600" />}
            options={stores}
            selectedValues={filterStore}
            onSelectionChange={setFilterStore}
            placeholder="All Stores"
          />
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1 select-none">
              <Tag className="w-3.5 h-3.5 text-blue-600" />
              Batch No.
            </label>
            <input
              type="text"
              placeholder="Filter Batch..."
              value={filterBatchNo}
              onChange={(e) => setFilterBatchNo(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 select-none">Location</label>
            <input
              type="text"
              placeholder="Filter Location..."
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <ReportMultiSelect
            label="Batch Status"
            options={batchStatuses}
            selectedValues={filterBatchStatus}
            onSelectionChange={setFilterBatchStatus}
            placeholder="All Statuses"
          />
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 select-none">Expiry Date Before</label>
            <input
              type="date"
              value={filterExpiryDate}
              onChange={(e) => setFilterExpiryDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
        </div>
      }
      activeFilterBadges={
        <ReportActiveFilterBadges
          groups={[
            { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany((p) => p.filter((x) => x !== v)), color: "blue" },
            { label: "Area", values: filterArea, onRemove: (v) => setFilterArea((p) => p.filter((x) => x !== v)), color: "indigo" },
            { label: "Item", values: filterItem, onRemove: (v) => setFilterItem((p) => p.filter((x) => x !== v)), color: "emerald" },
            { label: "Store", values: filterStore, onRemove: (v) => setFilterStore((p) => p.filter((x) => x !== v)), color: "purple" },
            { label: "Batch Status", values: filterBatchStatus, onRemove: (v) => setFilterBatchStatus((p) => p.filter((x) => x !== v)), color: "blue" },
          ]}
          onClearAll={() => {
            setFilterCompany([]);
            setFilterArea([]);
            setFilterItem([]);
            setFilterStore([]);
            setFilterBatchStatus([]);
          }}
        />
      }
      modals={
        <>
          
        </>
      }
    >
              <table className="w-full text-xs text-left border-collapse min-w-[1100px]">
                <thead className="bg-muted/80 text-muted-foreground font-semibold uppercase text-[10.5px] sticky top-0 z-10 backdrop-blur-xs border-b border-border">
                  <tr>
                    <th className="py-2.5 px-3">Item Code & Name</th>
                    <th className="py-2.5 px-3">Batch Number</th>
                    <th className="py-2.5 px-3">Manufacture Date</th>
                    <th className="py-2.5 px-3">Expiry Date</th>
                    <th className="py-2.5 px-3">Store</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3 text-right">Value (৳)</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-center">Action / Drill-down</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-muted-foreground">
                        No batch-tracked records found matching filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-2 px-3 font-semibold text-foreground whitespace-nowrap">
                          {row.itemName} <span className="font-mono text-muted-foreground text-[11px]">({row.itemCode})</span>
                        </td>
                        <td className="py-2 px-3 font-mono font-bold text-purple-600 dark:text-purple-400 whitespace-nowrap">
                          {row.batch}
                        </td>
                        <td className="py-2 px-3 text-muted-foreground whitespace-nowrap">{row.mfgDate}</td>
                        <td className="py-2 px-3 text-foreground whitespace-nowrap font-medium">{row.expiryDate}</td>
                        <td className="py-2 px-3 text-foreground whitespace-nowrap">{row.store}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-foreground">
                          {row.quantity.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          ৳{formatAmount(row.quantity * row.unitCost)}
                        </td>
                        <td className="py-2 px-3 text-center whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.status === "Active"
                                ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                                : row.status === "Expiring Soon"
                                ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                                : "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            onClick={() => setSelectedBatchDrilldown(row)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-bold transition cursor-pointer"
                          >
                            <History className="size-3" />
                            <span>Drill-down</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot className="bg-muted/60 font-semibold border-t border-border sticky bottom-0">
                  <tr>
                    <td colSpan={5} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px] text-muted-foreground font-bold">
                      Total
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-black text-foreground">
                      {filteredRows.reduce((s, r) => s + r.quantity, 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-600 dark:text-emerald-400">
                      ৳{formatAmount(filteredRows.reduce((s, r) => s + r.quantity * r.unitCost, 0))}
                    </td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              </table>
    </InventoryReportLayout>
  );
}