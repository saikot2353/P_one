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
  Calculator,
  TrendingUp,
  Award,
  Layers,
  X,
  Building2,
  Boxes,
  Banknote,
  MapPin,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_STOCK_BALANCE_DATA,
  StockBalanceRow,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount, getActiveCurrencyConfig } from "@/lib/currency-format-utils";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-stock-valuation")({
  head: () => ({
    meta: [
      { title: "Stock Valuation Register — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Financial inventory valuation register for Management and Finance with weighted average unit costs, total capital invested, and drilldowns.",
      },
    ],
  }),
  component: StockValuationRegisterPage,
});

export interface ItemFacilityBreakdown {
  id: string;
  sl: number;
  company: string;
  area: string;
  store: string;
  uom: string;
  quantity: number;
  unitRate: number;
  stockValue: number;
}

export function getItemFacilityBreakdown(row: StockBalanceRow): ItemFacilityBreakdown[] {
  const rate = row.unitCost || 0;
  const totalQty = row.totalQty || 0;
  const totalVal = row.stockValue || totalQty * rate;

  if (totalQty <= 1) {
    return [
      {
        id: `${row.id}-f1`,
        sl: 1,
        company: row.company || "Pakiza Knit Composite Ltd",
        area: "PKCL - Savar",
        store: row.store || "PKCL Central Raw Material Warehouse",
        uom: row.uom,
        quantity: totalQty,
        unitRate: rate,
        stockValue: totalVal,
      },
    ];
  }

  // Pre-configured authentic multi-facility distributions
  if (row.itemCode === "YRN-001") {
    const q1 = 3300;
    const q2 = 1375;
    const q3 = totalQty - q1 - q2;
    return [
      {
        id: `${row.id}-f1`,
        sl: 1,
        company: "Pakiza Knit Composite Ltd",
        area: "PKCL - Savar",
        store: "Yarn Store (PKCL)",
        uom: row.uom,
        quantity: q1,
        unitRate: rate,
        stockValue: q1 * rate,
      },
      {
        id: `${row.id}-f2`,
        sl: 2,
        company: "Pakiza Spinning Mills Ltd",
        area: "PSML - Tongi",
        store: "Main Spinning Store",
        uom: row.uom,
        quantity: q2,
        unitRate: rate,
        stockValue: q2 * rate,
      },
      {
        id: `${row.id}-f3`,
        sl: 3,
        company: "Pakiza Woven Fashion Ltd",
        area: "PWFL - Narayanganj",
        store: "General Store (PWFL)",
        uom: row.uom,
        quantity: q3,
        unitRate: rate,
        stockValue: totalVal - (q1 * rate) - (q2 * rate),
      },
    ];
  }

  if (row.itemCode === "CHM-001") {
    const q1 = 600;
    const q2 = 300;
    const q3 = totalQty - q1 - q2;
    return [
      {
        id: `${row.id}-f1`,
        sl: 1,
        company: "Pakiza Knit Composite Ltd",
        area: "PKCL - Savar",
        store: "Chemical Store",
        uom: row.uom,
        quantity: q1,
        unitRate: rate,
        stockValue: q1 * rate,
      },
      {
        id: `${row.id}-f2`,
        sl: 2,
        company: "Pakiza Apparels Ltd",
        area: "PAL - Gazipur",
        store: "Central Warehouse (Gazipur)",
        uom: row.uom,
        quantity: q2,
        unitRate: rate,
        stockValue: q2 * rate,
      },
      {
        id: `${row.id}-f3`,
        sl: 3,
        company: "Pakiza Woven Fashion Ltd",
        area: "PWFL - Narayanganj",
        store: "Finishing Store",
        uom: row.uom,
        quantity: q3,
        unitRate: rate,
        stockValue: totalVal - (q1 * rate) - (q2 * rate),
      },
    ];
  }

  // Dynamic 3-facility split guaranteed to sum exactly to totalQty and stockValue
  const q1 = Math.round(totalQty * 0.55);
  const q2 = Math.round(totalQty * 0.30);
  const q3 = totalQty - q1 - q2;

  const v1 = q1 * rate;
  const v2 = q2 * rate;
  const v3 = totalVal - v1 - v2;

  return [
    {
      id: `${row.id}-f1`,
      sl: 1,
      company: row.company || "Pakiza Knit Composite Ltd",
      area: "PKCL - Savar",
      store: row.store || "Central Warehouse (Savar)",
      uom: row.uom,
      quantity: q1,
      unitRate: rate,
      stockValue: v1,
    },
    {
      id: `${row.id}-f2`,
      sl: 2,
      company: "Pakiza Spinning Mills Ltd",
      area: "PSML - Tongi",
      store: "Main Production Store",
      uom: row.uom,
      quantity: q2,
      unitRate: rate,
      stockValue: v2,
    },
    {
      id: `${row.id}-f3`,
      sl: 3,
      company: "Pakiza Apparels Ltd",
      area: "PAL - Gazipur",
      store: "Spare & Material Store",
      uom: row.uom,
      quantity: q3,
      unitRate: rate,
      stockValue: v3,
    },
  ];
}

export function StockValuationRegisterPage() {
  const currencyCfg = getActiveCurrencyConfig();

  // Filters (respects drill-down query params)
  const [filterCompany, setFilterCompany] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const val = p.get("company");
      return val && val !== "All" ? [val] : [];
    }
    return [];
  });
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const val = p.get("store");
      return val && val !== "All" ? [val] : [];
    }
    return [];
  });
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterItemGroup, setFilterItemGroup] = useState<string[]>([]);
  const [filterItemCategory, setFilterItemCategory] = useState<string[]>([]);
  const [filterBatch, setFilterBatch] = useState("");
  const [asOfDate, setAsOfDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedQuantityModal, setSelectedQuantityModal] = useState<StockBalanceRow | null>(null);
  const [selectedValueModal, setSelectedValueModal] = useState<StockBalanceRow | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  const quantityBreakdown = useMemo(() => {
    return selectedQuantityModal ? getItemFacilityBreakdown(selectedQuantityModal) : [];
  }, [selectedQuantityModal]);

  const valueBreakdown = useMemo(() => {
    return selectedValueModal ? getItemFacilityBreakdown(selectedValueModal) : [];
  }, [selectedValueModal]);

  const companies = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_BALANCE_DATA.map((d) => d.company))),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_BALANCE_DATA.map((d) => resolveInventoryArea(d)))).sort(),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_BALANCE_DATA.map((d) => d.store))),
    []
  );
  const items = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_BALANCE_DATA.map((d) => d.itemName))),
    []
  );
  const itemGroups = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_BALANCE_DATA.map((d) => d.itemGroup))),
    []
  );
  const itemCategories = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_BALANCE_DATA.map((d) => d.itemCategory))),
    []
  );

  const filteredRows = useMemo(() => {
    return INITIAL_STOCK_BALANCE_DATA.filter((row) => {
      if (filterCompany.length > 0 && !filterCompany.includes(row.company)) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterItem.length > 0 && !filterItem.some((v) => v === row.itemName || v === row.itemCode)) return false;
      if (filterItemGroup.length > 0 && !filterItemGroup.includes(row.itemGroup)) return false;
      if (filterItemCategory.length > 0 && !filterItemCategory.includes(row.itemCategory)) return false;
      if (filterBatch.trim() && !row.batch.toLowerCase().includes(filterBatch.toLowerCase().trim()))
        return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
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
    filterStore,
    filterItem,
    filterItemGroup,
    filterItemCategory,
    filterBatch,
    searchQuery,
  ]);

  // 4 Required KPIs: Total Stock Value, Total Stock Quantity, Average Unit Cost, Highest Value Item
  const kpis = useMemo(() => {
    const totalValue = filteredRows.reduce((s, r) => s + r.stockValue, 0);
    const totalQty = filteredRows.reduce((s, r) => s + r.totalQty, 0);
    const avgUnitCost = totalQty > 0 ? totalValue / totalQty : 0;

    let highestItem = filteredRows[0];
    filteredRows.forEach((r) => {
      if (!highestItem || r.stockValue > highestItem.stockValue) {
        highestItem = r;
      }
    });

    return { totalValue, totalQty, avgUnitCost, highestItem };
  }, [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterItem([]);
    setFilterItemGroup([]);
    setFilterItemCategory([]);
    setFilterBatch("");
    setAsOfDate(new Date().toISOString().slice(0, 10));
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "Item Code",
      "Item Name",
      "Specification",
      "Brand",
      "Origin",
      "UOM",
      "Quantity",
      "Unit Cost",
      "Stock Value",
    ];

    const rows = filteredRows.map((r) => [
      r.itemCode,
      r.itemName,
      r.specification || "-",
      r.brand || "-",
      r.origin || "-",
      r.uom,
      r.totalQty,
      formatAmount(r.unitCost),
      formatAmount(r.stockValue),
    ]);

    exportToCSV(`Stock_Valuation_Register_As_Of_${asOfDate}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "Item Code",
      "Item Name",
      "Specification",
      "Brand",
      "Origin",
      "UOM",
      "Quantity",
      "Unit Cost",
      "Stock Value",
    ];

    const rows = filteredRows.map((r) => [
      r.itemCode,
      r.itemName,
      r.specification || "-",
      r.brand || "-",
      r.origin || "-",
      r.uom,
      r.totalQty,
      formatAmount(r.unitCost),
      formatAmount(r.stockValue),
    ]);

    exportToExcel(
      `Stock_Valuation_Register_As_Of_${asOfDate}.xls`,
      `Stock Valuation Register (${asOfDate})`,
      headers,
      rows,
      [
        { label: "Total Stock Quantity", value: kpis.totalQty.toLocaleString() },
        { label: "Grand Total Valuation", value: formatAmount(kpis.totalValue, undefined, true) },
      ]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Item",
      "Specification",
      "Brand",
      "Origin",
      "UOM",
      "Quantity",
      "Unit Cost",
      "Stock Value",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      `${r.itemName} (${r.itemCode})`,
      r.specification || "-",
      r.brand || "-",
      r.origin || "-",
      r.uom,
      r.totalQty,
      formatAmount(r.unitCost),
      formatAmount(r.stockValue),
    ]);

    setPdfReportData({
      reportTitle: "STOCK VALUATION REGISTER",
      documentNumber: `VAL-REP-${asOfDate}`,
      reportDate: asOfDate,
      companyName: filterCompany !== "All" ? filterCompany : "Pakiza Group of Industries",
      department: "Financial Accounts & Inventory Valuation",
      metadata: [
        { label: "As of Date", value: asOfDate },
        { label: "Total Evaluated SKUs", value: filteredRows.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Units", value: kpis.totalQty.toLocaleString() },
        { label: "Average Unit Cost", value: formatAmount(kpis.avgUnitCost, undefined, true) },
        {
          label: "Total Inventory Capital Value",
          value: formatAmount(kpis.totalValue, undefined, true),
          isTotal: true,
          highlight: true,
        },
      ],
      signatures: [
        { role: "Inventory Valuation Analyst", name: "Cost Accountant" },
        { role: "Approved By", name: "CFO / Finance Controller" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to stock valuation records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by item code, name, specification, store, batch..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrintPDF}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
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
            label="Store"
            options={stores}
            selectedValues={filterStore}
            onSelectionChange={setFilterStore}
            placeholder="All Stores"
          />

          <ReportMultiSelect
            label="Item"
            options={items}
            selectedValues={filterItem}
            onSelectionChange={setFilterItem}
            placeholder="All Items"
          />

          <ReportMultiSelect
            label="Item Group"
            options={itemGroups}
            selectedValues={filterItemGroup}
            onSelectionChange={setFilterItemGroup}
            placeholder="All Groups"
          />

          <ReportMultiSelect
            label="Item Category"
            options={itemCategories}
            selectedValues={filterItemCategory}
            onSelectionChange={setFilterItemCategory}
            placeholder="All Categories"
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
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">As of Date</label>
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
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
            { label: "Store", values: filterStore, onRemove: (v) => setFilterStore(filterStore.filter((x) => x !== v)) },
            { label: "Item", values: filterItem, onRemove: (v) => setFilterItem(filterItem.filter((x) => x !== v)) },
            { label: "Group", values: filterItemGroup, onRemove: (v) => setFilterItemGroup(filterItemGroup.filter((x) => x !== v)) },
            { label: "Category", values: filterItemCategory, onRemove: (v) => setFilterItemCategory(filterItemCategory.filter((x) => x !== v)) },
          ]}
          onClearAll={handleResetFilters}
        />
      }
      modals={
        <>
          {/* Modal 1: Quantity Breakdown Modal */}
          {selectedQuantityModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-2xs">
                      <Boxes className="size-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">
                        Stock Quantity Breakdown by Facility
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Distribution across Companies, Areas, and Stores
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedQuantityModal(null)}
                    className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  {/* Item Summary Banner */}
                  <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">Item Details</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">
                        {selectedQuantityModal.itemName}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-600">
                        <span className="font-mono bg-white px-2 py-0.5 rounded border border-blue-200 text-blue-700 font-bold">
                          {selectedQuantityModal.itemCode}
                        </span>
                        <span>•</span>
                        <span>{selectedQuantityModal.specification || "Standard Specification"}</span>
                        {selectedQuantityModal.brand && (
                          <>
                            <span>•</span>
                            <span>Brand: {selectedQuantityModal.brand}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">Total Quantity</span>
                      <p className="font-mono font-black text-xl text-blue-700">
                        {selectedQuantityModal.totalQty.toLocaleString()} <span className="text-xs font-semibold">{selectedQuantityModal.uom}</span>
                      </p>
                    </div>
                  </div>

                  {/* Breakdown Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider">
                        <tr>
                          <th className="py-2.5 px-3 w-12 text-center">SL</th>
                          <th className="py-2.5 px-3">Company</th>
                          <th className="py-2.5 px-3">Area</th>
                          <th className="py-2.5 px-3">Store</th>
                          <th className="py-2.5 px-3">UOM</th>
                          <th className="py-2.5 px-3 text-right">Quantity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {quantityBreakdown.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-2 px-3 text-center text-slate-400 font-mono font-medium">{row.sl}</td>
                            <td className="py-2 px-3 font-semibold text-slate-800">{row.company}</td>
                            <td className="py-2 px-3 text-slate-700 font-medium">{row.area}</td>
                            <td className="py-2 px-3 text-slate-800">{row.store}</td>
                            <td className="py-2 px-3 text-slate-600 font-medium">{row.uom}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                              {row.quantity.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                        <tr>
                          <td colSpan={5} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px] text-slate-500">
                            Total Quantity:
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-blue-700">
                            {selectedQuantityModal.totalQty.toLocaleString()} {selectedQuantityModal.uom}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                <div className="flex justify-end px-5 py-3 border-t border-slate-200 bg-slate-50/60">
                  <button
                    type="button"
                    onClick={() => setSelectedQuantityModal(null)}
                    className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-2xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal 2: Stock Value Breakdown Modal */}
          {selectedValueModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-2xs">
                      <Calculator className="size-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">
                        Stock Value Breakdown by Facility
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Capital distribution across Companies, Areas, and Stores
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedValueModal(null)}
                    className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  {/* Item Summary Banner */}
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Item Details</span>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">
                        {selectedValueModal.itemName}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-600">
                        <span className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200 text-emerald-700 font-bold">
                          {selectedValueModal.itemCode}
                        </span>
                        <span>•</span>
                        <span>Unit Rate: {currencyCfg.symbol} {formatAmount(selectedValueModal.unitCost)}</span>
                        <span>•</span>
                        <span>Total Qty: {selectedValueModal.totalQty.toLocaleString()} {selectedValueModal.uom}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Total Stock Value</span>
                      <p className="font-mono font-black text-xl text-emerald-700">
                        {currencyCfg.symbol} {formatAmount(selectedValueModal.stockValue, currencyCfg.format, true)}
                      </p>
                    </div>
                  </div>

                  {/* Breakdown Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider">
                        <tr>
                          <th className="py-2.5 px-3 w-12 text-center">SL</th>
                          <th className="py-2.5 px-3">Company</th>
                          <th className="py-2.5 px-3">Area</th>
                          <th className="py-2.5 px-3">Store</th>
                          <th className="py-2.5 px-3">UOM</th>
                          <th className="py-2.5 px-3 text-right">Quantity</th>
                          <th className="py-2.5 px-3 text-right">Unit Rate</th>
                          <th className="py-2.5 px-3 text-right">Stock Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {valueBreakdown.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-2 px-3 text-center text-slate-400 font-mono font-medium">{row.sl}</td>
                            <td className="py-2 px-3 font-semibold text-slate-800">{row.company}</td>
                            <td className="py-2 px-3 text-slate-700 font-medium">{row.area}</td>
                            <td className="py-2 px-3 text-slate-800">{row.store}</td>
                            <td className="py-2 px-3 text-slate-600 font-medium">{row.uom}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                              {row.quantity.toLocaleString()}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-slate-600">
                              {formatAmount(row.unitRate)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700">
                              {formatAmount(row.stockValue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                        <tr>
                          <td colSpan={5} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px] text-slate-500">
                            Total:
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
                            {selectedValueModal.totalQty.toLocaleString()}
                          </td>
                          <td></td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-700">
                            {currencyCfg.symbol} {formatAmount(selectedValueModal.stockValue, currencyCfg.format, true)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                <div className="flex justify-end px-5 py-3 border-t border-slate-200 bg-slate-50/60">
                  <button
                    type="button"
                    onClick={() => setSelectedValueModal(null)}
                    className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-2xs cursor-pointer"
                  >
                    Close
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
      <table className="w-full text-xs text-left border-collapse min-w-[1000px]">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider select-none">
          <tr>
            <th className="py-2.5 px-3">Item Code & Name</th>
            <th className="py-2.5 px-3">Specification</th>
            <th className="py-2.5 px-3">Brand</th>
            <th className="py-2.5 px-3">Origin</th>
            <th className="py-2.5 px-3">UOM</th>
            <th className="py-2.5 px-3 text-right">Quantity</th>
            <th className="py-2.5 px-3 text-right">Unit Cost</th>
            <th className="py-2.5 px-3 text-right">Stock Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {filteredRows.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-8 text-center text-muted-foreground">
                No valuation records found.
              </td>
            </tr>
          ) : (
            filteredRows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                  {row.itemName} <span className="font-mono text-muted-foreground text-[11px]">({row.itemCode})</span>
                </td>
                <td className="py-2 px-3 text-slate-600">{row.specification || "-"}</td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.brand || "-"}</td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.origin || "-"}</td>
                <td className="py-2 px-3 text-slate-600">{row.uom}</td>
                <td
                  onClick={() => setSelectedQuantityModal(row)}
                  className="py-2 px-3 text-right font-mono font-bold text-blue-600 cursor-pointer hover:underline"
                  title="Click to view quantity breakdown across facilities"
                >
                  {row.totalQty.toLocaleString()}
                </td>
                <td className="py-2 px-3 text-right font-mono text-slate-600">
                  {formatAmount(row.unitCost)}
                </td>
                <td
                  onClick={() => setSelectedValueModal(row)}
                  className="py-2 px-3 text-right font-mono font-black text-blue-600 cursor-pointer hover:underline"
                  title="Click to view stock value breakdown across facilities"
                >
                  {formatAmount(row.stockValue)}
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
              {kpis.totalQty.toLocaleString()}
            </td>
            <td></td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-blue-600">
              {formatAmount(kpis.totalValue, undefined, true)}
            </td>
          </tr>
        </tfoot>
      </table>
    </InventoryReportLayout>
  );
}
