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
  RotateCcw,
  Calendar,
  Layers,
  Clock,
  Warehouse,
  Boxes,
  Tag,
  Building2,
  ChevronDown,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { resolveInventoryArea } from "@/lib/reports-mock-data";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import {
  StockAgeingRecord,
  getStockAgeingData,
  AGEING_BUCKETS,
  AgeingBucket,
} from "@/lib/stock-ageing-data";
import { formatAmount, getActiveCurrencyConfig } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-stock-ageing")({
  head: () => ({
    meta: [
      { title: "Stock Ageing Report — Inventory Management | CRIPTON" },
      {
        name: "description",
        content:
          "Batch/Lot and Location-wise stock ageing analysis based on original receipt date with custom day ranges and valuation.",
      },
    ],
  }),
  component: StockAgeingReportPage,
});

export function StockAgeingReportPage() {
  const currencyCfg = getActiveCurrencyConfig();

  // As of Date filter (defaults to today)
  const [asOfDate, setAsOfDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Top Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterItemGroup, setFilterItemGroup] = useState<string[]>([]);
  const [filterItemCategory, setFilterItemCategory] = useState<string[]>([]);
  const [filterItemName, setFilterItemName] = useState("");
  const [filterBrand, setFilterBrand] = useState<string[]>([]);
  const [filterOrigin, setFilterOrigin] = useState<string[]>([]);
  const [filterAgeFrom, setFilterAgeFrom] = useState<string>("");
  const [filterAgeTo, setFilterAgeTo] = useState<string>("");
  const [selectedQuickBucket, setSelectedQuickBucket] = useState<AgeingBucket>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals for PDF / Print
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  // Compute raw stock ageing records based on selected asOfDate
  const rawRecords = useMemo(() => {
    return getStockAgeingData(asOfDate);
  }, [asOfDate]);

  // Distinct filter options
  const companyOptions = useMemo(
    () => Array.from(new Set(rawRecords.map((r) => r.company).filter(Boolean))),
    [rawRecords]
  );
  const areaOptions = useMemo(
    () =>
      Array.from(
        new Set(rawRecords.map((r) => resolveInventoryArea({ company: r.company, store: r.warehouseStore })).filter(Boolean))
      ).sort(),
    [rawRecords]
  );
  const storeOptions = useMemo(
    () => Array.from(new Set(rawRecords.map((r) => r.warehouseStore).filter(Boolean))),
    [rawRecords]
  );
  const groupOptions = useMemo(
    () => Array.from(new Set(rawRecords.map((r) => r.itemGroup).filter(Boolean))),
    [rawRecords]
  );
  const categoryOptions = useMemo(
    () => Array.from(new Set(rawRecords.map((r) => r.itemCategory).filter(Boolean))),
    [rawRecords]
  );
  const brandOptions = useMemo(
    () => Array.from(new Set(rawRecords.map((r) => r.brand).filter(Boolean))),
    [rawRecords]
  );
  const originOptions = useMemo(
    () => Array.from(new Set(rawRecords.map((r) => r.origin).filter(Boolean))),
    [rawRecords]
  );

  // Quick Ageing Option Click Handler
  const handleSelectQuickBucket = (bucket: AgeingBucket) => {
    setSelectedQuickBucket(bucket);
    if (bucket === "All") {
      setFilterAgeFrom("");
      setFilterAgeTo("");
    } else {
      const match = AGEING_BUCKETS.find((b) => b.value === bucket);
      if (match) {
        setFilterAgeFrom(String(match.min));
        setFilterAgeTo(match.max !== undefined ? String(match.max) : "");
      }
    }
  };

  // Filter application
  const filteredRows = useMemo(() => {
    return rawRecords.filter((row) => {
      // Company
      if (filterCompany.length > 0 && !filterCompany.includes(row.company)) return false;

      // Area
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea({ company: row.company, store: row.warehouseStore }))) return false;

      // Warehouse / Store
      if (filterStore.length > 0 && !filterStore.includes(row.warehouseStore)) return false;

      // Item Group
      if (filterItemGroup.length > 0 && !filterItemGroup.includes(row.itemGroup)) return false;

      // Item Category
      if (filterItemCategory.length > 0 && !filterItemCategory.includes(row.itemCategory)) return false;

      // Brand
      if (filterBrand.length > 0 && !filterBrand.includes(row.brand)) return false;

      // Origin
      if (filterOrigin.length > 0 && !filterOrigin.includes(row.origin)) return false;

      // Item Name
      if (filterItemName.trim()) {
        const q = filterItemName.toLowerCase().trim();
        const match =
          row.itemName.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q);
        if (!match) return false;
      }

      // Ageing range (From / To)
      const fromVal = filterAgeFrom.trim() ? Number(filterAgeFrom) : null;
      const toVal = filterAgeTo.trim() ? Number(filterAgeTo) : null;

      if (fromVal !== null && !isNaN(fromVal) && row.ageDays < fromVal) return false;
      if (toVal !== null && !isNaN(toVal) && row.ageDays > toVal) return false;

      // General search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.itemName.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemGroup.toLowerCase().includes(q) ||
          row.location.toLowerCase().includes(q) ||
          row.batchLotNo.toLowerCase().includes(q) ||
          row.warehouseStore.toLowerCase().includes(q) ||
          row.brand.toLowerCase().includes(q) ||
          row.origin.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [
    rawRecords,
    filterCompany,
    filterArea,
    filterStore,
    filterItemGroup,
    filterItemCategory,
    filterItemName,
    filterBrand,
    filterOrigin,
    filterAgeFrom,
    filterAgeTo,
    searchQuery,
  ]);

  // Aggregate totals
  const totalStockQty = useMemo(
    () => filteredRows.reduce((sum, r) => sum + r.availableStockQty, 0),
    [filteredRows]
  );
  const totalStockValue = useMemo(
    () => filteredRows.reduce((sum, r) => sum + r.stockValue, 0),
    [filteredRows]
  );

  // Actions
  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterItemGroup([]);
    setFilterItemCategory([]);
    setFilterItemName("");
    setFilterBrand([]);
    setFilterOrigin([]);
    setFilterAgeFrom("");
    setFilterAgeTo("");
    setSelectedQuickBucket("All");
    setSearchQuery("");
    setAsOfDate(new Date().toISOString().slice(0, 10));
    toast.info("All filters have been reset.");
  };

  const handleExportCSV = () => {
    const headers = [
      "SL",
      "Item Name",
      "Item Code",
      "Item Group",
      "Brand / Origin",
      "Warehouse / Store",
      "Location",
      "Batch / Lot No.",
      "Stock Receive Date",
      "Age (Days)",
      "UOM",
      "Available Stock Qty",
      "Stock Rate (৳)",
      "Stock Value (৳)",
    ];

    const rows = filteredRows.map((r, idx) => [
      idx + 1,
      r.itemName,
      r.itemCode,
      r.itemGroup,
      `${r.brand} / ${r.origin}`,
      r.warehouseStore,
      r.location,
      r.batchLotNo,
      r.stockReceiveDate,
      r.ageDays,
      r.uom,
      r.availableStockQty,
      formatAmount(r.stockRate),
      formatAmount(r.stockValue),
    ]);

    exportToCSV(`Stock_Ageing_Report_As_Of_${asOfDate}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "SL",
      "Item Name",
      "Item Code",
      "Item Group",
      "Brand / Origin",
      "Warehouse / Store",
      "Location",
      "Batch / Lot No.",
      "Stock Receive Date",
      "Age (Days)",
      "UOM",
      "Available Stock Qty",
      "Stock Rate (৳)",
      "Stock Value (৳)",
    ];

    const rows = filteredRows.map((r, idx) => [
      idx + 1,
      r.itemName,
      r.itemCode,
      r.itemGroup,
      `${r.brand} / ${r.origin}`,
      r.warehouseStore,
      r.location,
      r.batchLotNo,
      r.stockReceiveDate,
      r.ageDays,
      r.uom,
      r.availableStockQty,
      formatAmount(r.stockRate),
      formatAmount(r.stockValue),
    ]);

    const subtotals = [
      { label: "Total Filtered Items", value: String(filteredRows.length) },
      { label: "Total Available Stock Qty", value: totalStockQty.toLocaleString() },
      { label: "Total Stock Valuation", value: formatAmount(totalStockValue, undefined, true) },
    ];

    exportToExcel(
      `Stock_Ageing_Report_As_Of_${asOfDate}.xls`,
      `Stock Ageing Report (As of ${asOfDate})`,
      headers,
      rows,
      subtotals
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Item Name",
      "Item Group",
      "Brand / Origin",
      "Warehouse / Store",
      "Location",
      "Batch / Lot No.",
      "Stock Receive Date",
      "Age (Days)",
      "UOM",
      "Available Stock Qty",
      "Stock Rate",
      "Stock Value",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      <div key={idx}>
        <div className="font-bold text-slate-900">{r.itemName}</div>
        <div className="text-[10px] text-slate-500 font-mono">{r.itemCode}</div>
      </div>,
      r.itemGroup,
      `${r.brand} / ${r.origin}`,
      r.warehouseStore,
      r.location,
      r.batchLotNo,
      r.stockReceiveDate,
      <span
        key={idx}
        className={`font-mono font-bold ${
          r.ageDays > 365
            ? "text-rose-600"
            : r.ageDays > 180
              ? "text-amber-600"
              : r.ageDays > 90
                ? "text-blue-600"
                : "text-emerald-600"
        }`}
      >
        {r.ageDays} d
      </span>,
      r.uom,
      r.availableStockQty.toLocaleString(),
      formatAmount(r.stockRate),
      formatAmount(r.stockValue),
    ]);

    setPdfReportData({
      reportTitle: "STOCK AGEING REPORT",
      title: "STOCK AGEING REPORT",
      documentNumber: `AGE-${asOfDate}`,
      reportDate: asOfDate,
      companyName: filterCompany !== "All" ? filterCompany : "Pakiza Group of Industries",
      department: "Central Inventory & Materials Supply",
      orientation: "landscape",
      metadata: [
        { label: "As of Date", value: asOfDate, highlight: true },
        { label: "Warehouse / Store", value: filterStore },
        { label: "Company", value: filterCompany },
        { label: "Total Lots", value: String(filteredRows.length) },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Lots", value: String(filteredRows.length) },
        { label: "Total Available Stock Qty", value: totalStockQty.toLocaleString() },
        {
          label: "Total Stock Value",
          value: formatAmount(totalStockValue, undefined, true),
          isTotal: true,
          highlight: true,
        },
      ],
      signatures: [
        { role: "Store In-charge", name: "Store Operations Desk" },
        { role: "Inventory Controller", name: "Inventory Controller" },
        { role: "Internal Auditor", name: "Audit & Compliance" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  // Helper badge style for age days
  const getAgeBadge = (days: number) => {
    if (days <= 30) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (days <= 60) {
      return "bg-teal-50 text-teal-700 border-teal-200";
    }
    if (days <= 90) {
      return "bg-blue-50 text-blue-700 border-blue-200";
    }
    if (days <= 180) {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    if (days <= 365) {
      return "bg-orange-50 text-orange-700 border-orange-200";
    }
    return "bg-rose-50 text-rose-700 border-rose-200";
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to stock ageing records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by item code, name, store, location, batch..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrintPDF}
      filterFields={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <ReportMultiSelect
              label="Company"
              icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
              options={companyOptions}
              selectedValues={filterCompany}
              onSelectionChange={setFilterCompany}
              placeholder="All Companies"
            />

            <ReportMultiSelect
              label="Area"
              icon={<MapPin className="w-3.5 h-3.5 text-blue-600" />}
              options={areaOptions}
              selectedValues={filterArea}
              onSelectionChange={setFilterArea}
              placeholder="All Areas"
            />

            <ReportMultiSelect
              label="Warehouse / Store"
              options={storeOptions}
              selectedValues={filterStore}
              onSelectionChange={setFilterStore}
              placeholder="All Stores"
            />

            <ReportMultiSelect
              label="Item Group"
              options={groupOptions}
              selectedValues={filterItemGroup}
              onSelectionChange={setFilterItemGroup}
              placeholder="All Groups"
            />

            <ReportMultiSelect
              label="Item Category"
              options={categoryOptions}
              selectedValues={filterItemCategory}
              onSelectionChange={setFilterItemCategory}
              placeholder="All Categories"
            />

            <div>
              <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Item Name</label>
              <input
                type="text"
                placeholder="Filter by Item Name / Code..."
                value={filterItemName}
                onChange={(e) => setFilterItemName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-1">
            <ReportMultiSelect
              label="Brand"
              options={brandOptions}
              selectedValues={filterBrand}
              onSelectionChange={setFilterBrand}
              placeholder="All Brands"
            />

            <ReportMultiSelect
              label="Origin"
              options={originOptions}
              selectedValues={filterOrigin}
              onSelectionChange={setFilterOrigin}
              placeholder="All Origins"
            />

            <div>
              <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Ageing Days (From – To)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min days"
                  value={filterAgeFrom}
                  onChange={(e) => {
                    setFilterAgeFrom(e.target.value);
                    setSelectedQuickBucket("All");
                  }}
                  className="w-1/2 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                />
                <span className="text-slate-400 text-xs">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max days"
                  value={filterAgeTo}
                  onChange={(e) => {
                    setFilterAgeTo(e.target.value);
                    setSelectedQuickBucket("All");
                  }}
                  className="w-1/2 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">As of Date</label>
              <input
                type="date"
                value={asOfDate}
                onChange={(e) => setAsOfDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
              />
            </div>
          </div>
        </div>
      }
      activeFilterBadges={
        <div className="space-y-2">
          <ReportActiveFilterBadges
            filters={[
              { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany(filterCompany.filter((x) => x !== v)) },
              { label: "Area", values: filterArea, onRemove: (v) => setFilterArea(filterArea.filter((x) => x !== v)) },
              { label: "Store", values: filterStore, onRemove: (v) => setFilterStore(filterStore.filter((x) => x !== v)) },
              { label: "Group", values: filterItemGroup, onRemove: (v) => setFilterItemGroup(filterItemGroup.filter((x) => x !== v)) },
              { label: "Category", values: filterItemCategory, onRemove: (v) => setFilterItemCategory(filterItemCategory.filter((x) => x !== v)) },
              { label: "Brand", values: filterBrand, onRemove: (v) => setFilterBrand(filterBrand.filter((x) => x !== v)) },
              { label: "Origin", values: filterOrigin, onRemove: (v) => setFilterOrigin(filterOrigin.filter((x) => x !== v)) },
            ]}
            onClearAll={handleResetFilters}
          />
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              <Clock className="size-3 text-blue-600" /> Quick Ageing Filters:
            </span>
            {AGEING_BUCKETS.map((b) => {
              const isSelected = selectedQuickBucket === b.value;
              return (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => handleSelectQuickBucket(b.value)}
                  className={
                    "px-3 py-1 rounded-xl text-xs font-semibold border transition cursor-pointer " +
                    (isSelected
                      ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900")
                  }
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        </div>
      }
      modals={
        <>
          {isPdfModalOpen && pdfReportData && (
            <StandardPreviewReportModal
              isOpen={isPdfModalOpen}
              onClose={() => setIsPdfModalOpen(false)}
              data={pdfReportData}
            />
          )}
        </>
      }
    >
      <table className="w-full text-left text-xs border-collapse min-w-[1250px]">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider select-none whitespace-nowrap">
            <th className="py-2.5 px-3 text-center w-12">SL</th>
            <th className="py-2.5 px-3">Item Name</th>
            <th className="py-2.5 px-3">Item Group</th>
            <th className="py-2.5 px-3">Brand / Origin</th>
            <th className="py-2.5 px-3">Warehouse / Store</th>
            <th className="py-2.5 px-3">Location</th>
            <th className="py-2.5 px-3">Batch / Lot No.</th>
            <th className="py-2.5 px-3">Stock Receive Date</th>
            <th className="py-2.5 px-3 text-center">Age (Days)</th>
            <th className="py-2.5 px-3 text-center">UOM</th>
            <th className="py-2.5 px-3 text-right">Available Stock Qty</th>
            <th className="py-2.5 px-3 text-right">Stock Rate</th>
            <th className="py-2.5 px-3 text-right">Stock Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
          {filteredRows.length === 0 ? (
            <tr>
              <td colSpan={13} className="py-12 text-center text-slate-400">
                <Clock className="size-8 mx-auto text-slate-300 stroke-[1.5] mb-2" />
                <p className="text-xs font-semibold text-slate-600">
                  No stock ageing records found
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Try adjusting your filters, date ranges, or search query.
                </p>
              </td>
            </tr>
          ) : (
            filteredRows.map((row, idx) => (
              <tr
                key={row.id}
                className="hover:bg-slate-50/60 transition-colors whitespace-nowrap text-xs"
              >
                <td className="py-2.5 px-3 text-center text-slate-400 font-mono text-[10.5px]">
                  {idx + 1}
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-bold text-slate-900 leading-tight">
                    {row.itemName}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {row.itemCode}
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <span className="font-semibold text-slate-800">
                    {row.itemGroup}
                  </span>
                  <div className="text-[10px] text-slate-400">
                    {row.itemCategory}
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-800">
                    {row.brand}
                  </div>
                  <div className="text-[10.5px] text-slate-400">
                    {row.origin}
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-800">
                    {row.warehouseStore}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {row.company}
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-700 bg-blue-50/70 border border-blue-100 px-2 py-0.5 rounded-md text-[11px]">
                    {row.location}
                  </span>
                </td>
                <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                  {row.batchLotNo || "-"}
                </td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                  {row.stockReceiveDate}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={
                      "font-mono font-bold text-[11px] px-2.5 py-0.5 rounded-full border " +
                      getAgeBadge(row.ageDays)
                    }
                  >
                    {row.ageDays} Days
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center font-bold text-slate-600 text-[10.5px]">
                  {row.uom}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                  {row.availableStockQty.toLocaleString()}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                  {formatAmount(row.stockRate)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                  {formatAmount(row.stockValue)}
                </td>
              </tr>
            ))
          )}
        </tbody>

        {filteredRows.length > 0 && (
          <tfoot>
            <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold text-slate-900 whitespace-nowrap text-xs">
              <td colSpan={10} className="py-3 px-3 text-right uppercase tracking-wide">
                Total Summary:
              </td>
              <td className="py-3 px-3 text-right font-mono font-black text-slate-900">
                {totalStockQty.toLocaleString()}
              </td>
              <td className="py-3 px-3 text-right text-slate-400">–</td>
              <td className="py-3 px-3 text-right font-mono font-black text-blue-700">
                {formatAmount(totalStockValue, undefined, true)}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </InventoryReportLayout>
  );
}
