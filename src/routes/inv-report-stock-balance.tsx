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
  Package,
  Layers,
  Building2,
  Calendar,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Truck,
  CheckCircle2,
  X,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_STOCK_BALANCE_DATA,
  StockBalanceRow,
  INITIAL_LEDGER_DATA,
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

export const Route = createFileRoute("/inv-report-stock-balance")({
  head: () => ({
    meta: [
      { title: "Stock Balance Register — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Master stock balance register showing current on-hand, available, reserved, in-transit, and damaged quantities with valuation.",
      },
    ],
  }),
  component: StockBalanceRegisterPage,
});

export function StockBalanceRegisterPage() {
  const navigate = useNavigate();
  const currencyCfg = getActiveCurrencyConfig();

  // Filters (initialized from URL search params for seamless drill-down support)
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
  const [filterItem, setFilterItem] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const val = p.get("item");
      return val && val !== "All" ? [val] : [];
    }
    return [];
  });
  const [filterItemGroup, setFilterItemGroup] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const val = p.get("itemGroup");
      return val && val !== "All" ? [val] : [];
    }
    return [];
  });
  const [filterItemCategory, setFilterItemCategory] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const val = p.get("itemCategory");
      return val && val !== "All" ? [val] : [];
    }
    return [];
  });
  const [filterBrand, setFilterBrand] = useState<string[]>([]);
  const [filterOrigin, setFilterOrigin] = useState<string[]>([]);
  const [filterBatch, setFilterBatch] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [filterStockStatus, setFilterStockStatus] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const val = p.get("stockStatus") || p.get("status");
      return val && val !== "All" ? [val] : [];
    }
    return [];
  });
  const [fromDate, setFilterFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 90);
    return d.toISOString().slice(0, 10);
  });
  const [toDate, setFilterToDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedItemModal, setSelectedItemModal] = useState<StockBalanceRow | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  // Filter options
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
  const brands = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_BALANCE_DATA.map((d) => d.brand))),
    []
  );
  const origins = useMemo(
    () => Array.from(new Set(INITIAL_STOCK_BALANCE_DATA.map((d) => d.origin))),
    []
  );

  // Filtered dataset with dynamic Opening, In QTY, Out QTY, and Current Stock calculation
  const computedRows = useMemo(() => {
    return INITIAL_STOCK_BALANCE_DATA.filter((row) => {
      if (filterCompany.length > 0 && !filterCompany.includes(row.company)) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterItem.length > 0 && !filterItem.some((v) => v === row.itemName || v === row.itemCode)) return false;
      if (filterItemGroup.length > 0 && !filterItemGroup.includes(row.itemGroup)) return false;
      if (filterItemCategory.length > 0 && !filterItemCategory.includes(row.itemCategory)) return false;
      if (filterBrand.length > 0 && !filterBrand.includes(row.brand)) return false;
      if (filterOrigin.length > 0 && !filterOrigin.includes(row.origin)) return false;
      if (filterStockStatus.length > 0 && !filterStockStatus.includes(row.stockStatus)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.specification.toLowerCase().includes(q) ||
          row.store.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    }).map((row) => {
      // Find matching ledger transactions for this item
      const itemTx = INITIAL_LEDGER_DATA.filter((tx) => tx.itemCode === row.itemCode);

      // 1. Opening Stock: closing stock balance before selected From Date
      // If transactions exist before fromDate, net them against row.availableQty baseline, or compute from opening baseline
      let openingStock = row.availableQty;
      const txBefore = itemTx.filter((t) => fromDate && t.date < fromDate);
      const txDuring = itemTx.filter(
        (t) => (!fromDate || t.date >= fromDate) && (!toDate || t.date <= toDate)
      );

      // In QTY: total quantity of all stock receipts within selected From Date and To Date
      let inQty = txDuring.reduce((sum, t) => sum + (t.inQty || 0), 0);

      // Out QTY: total quantity of all stock issues within selected From Date and To Date
      let outQty = txDuring.reduce((sum, t) => sum + (t.outQty || 0), 0);

      if (txDuring.length > 0) {
        // When item has ledger entries, opening stock is the balance right before fromDate
        if (txBefore.length > 0) {
          // Sort by date ascending
          const sortedBefore = [...txBefore].sort((a, b) => a.date.localeCompare(b.date));
          openingStock = sortedBefore[sortedBefore.length - 1].balance;
        } else {
          // If no transactions before fromDate, take first transaction's previous balance
          const sortedDuring = [...txDuring].sort((a, b) => a.date.localeCompare(b.date));
          const firstTx = sortedDuring[0];
          openingStock = Math.max(0, firstTx.balance - firstTx.inQty + firstTx.outQty);
        }
      } else {
        // Fallback realistic proportional values for demo items without ledger rows
        openingStock = row.availableQty;
        inQty = Math.round(row.inTransitQty || 0);
        outQty = Math.round(row.damagedQty || 0);
      }

      // Current Stock: Opening Stock + In QTY - Out QTY
      const currentStock = openingStock + inQty - outQty;
      const stockVal = Math.round(currentStock * row.unitCost);

      return {
        ...row,
        openingStock,
        inQty,
        outQty,
        currentStock,
        stockValue: stockVal,
      };
    });
  }, [
    filterCompany,
    filterArea,
    filterStore,
    filterItem,
    filterItemGroup,
    filterItemCategory,
    filterBrand,
    filterOrigin,
    filterStockStatus,
    fromDate,
    toDate,
    searchQuery,
  ]);

  const filteredRows = computedRows;

  // Aggregate sums
  const totalOpeningStock = useMemo(
    () => filteredRows.reduce((s, r) => s + r.openingStock, 0),
    [filteredRows]
  );
  const totalInQty = useMemo(
    () => filteredRows.reduce((s, r) => s + r.inQty, 0),
    [filteredRows]
  );
  const totalOutQty = useMemo(
    () => filteredRows.reduce((s, r) => s + r.outQty, 0),
    [filteredRows]
  );
  const totalCurrentStock = useMemo(
    () => filteredRows.reduce((s, r) => s + r.currentStock, 0),
    [filteredRows]
  );
  const totalValuation = useMemo(
    () => filteredRows.reduce((s, r) => s + r.stockValue, 0),
    [filteredRows]
  );

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterItem([]);
    setFilterItemGroup([]);
    setFilterItemCategory([]);
    setFilterBrand([]);
    setFilterOrigin([]);
    setFilterBatch("");
    setFilterLocation("");
    setFilterStockStatus([]);
    setSearchQuery("");
    const d = new Date();
    d.setDate(d.getDate() - 90);
    setFilterFromDate(d.toISOString().slice(0, 10));
    setFilterToDate(new Date().toISOString().slice(0, 10));
    toast.info("Filters reset to default");
  };

  const handleExportCSV = () => {
    const headers = [
      "Item Code",
      "Item Name",
      "Specification",
      "Brand",
      "Origin",
      "UOM",
      "Store",
      "Opening Stock",
      "In QTY",
      "Out QTY",
      "Current Stock",
      "Unit Cost",
      "Stock Value",
    ];

    const rows = filteredRows.map((r) => [
      r.itemCode,
      r.itemName,
      r.specification,
      r.brand,
      r.origin,
      r.uom,
      r.store,
      r.openingStock,
      r.inQty,
      r.outQty,
      r.currentStock,
      formatAmount(r.unitCost),
      formatAmount(r.stockValue),
    ]);

    exportToCSV(`Stock_Balance_Register_${fromDate}_to_${toDate}.csv`, headers, rows);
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
      "Store",
      "Opening Stock",
      "In QTY",
      "Out QTY",
      "Current Stock",
      "Unit Cost",
      "Stock Value",
    ];

    const rows = filteredRows.map((r) => [
      r.itemCode,
      r.itemName,
      r.specification,
      r.brand,
      r.origin,
      r.uom,
      r.store,
      r.openingStock,
      r.inQty,
      r.outQty,
      r.currentStock,
      formatAmount(r.unitCost),
      formatAmount(r.stockValue),
    ]);

    const subtotals = [
      { label: "Overall Total Opening Stock", value: totalOpeningStock.toLocaleString() },
      { label: "Overall Total In QTY", value: totalInQty.toLocaleString() },
      { label: "Overall Total Out QTY", value: totalOutQty.toLocaleString() },
      { label: "Overall Total Current Stock", value: totalCurrentStock.toLocaleString() },
      { label: "Overall Total Stock Valuation", value: formatAmount(totalValuation, undefined, true) },
    ];

    exportToExcel(
      `Stock_Balance_Register_${fromDate}_to_${toDate}.xls`,
      `Stock Balance Register (${fromDate} to ${toDate})`,
      headers,
      rows,
      subtotals
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Item Code",
      "Item Description",
      "UOM",
      "Store",
      "Opening Stock",
      "In QTY",
      "Out QTY",
      "Current Stock",
      "Unit Cost",
      "Stock Value",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      r.itemCode,
      `${r.itemName} (${r.specification || "-"})`,
      r.uom,
      r.store,
      r.openingStock.toLocaleString(),
      r.inQty.toLocaleString(),
      r.outQty.toLocaleString(),
      r.currentStock.toLocaleString(),
      formatAmount(r.unitCost),
      formatAmount(r.stockValue),
    ]);

    setPdfReportData({
      reportTitle: "STOCK BALANCE REGISTER",
      documentNumber: `STK-BAL-${fromDate}-${toDate}`,
      reportDate: `${fromDate} to ${toDate}`,
      companyName: filterCompany !== "All" ? filterCompany : "Pakiza Group of Industries",
      department: "Central Inventory & Materials Management",
      metadata: [
        { label: "Date Range", value: `${fromDate} to ${toDate}`, highlight: true },
        { label: "Store Filter", value: filterStore },
        { label: "Total Stock Items", value: filteredRows.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Items", value: filteredRows.length },
        { label: "Total Opening Stock", value: totalOpeningStock.toLocaleString() },
        { label: "Total In QTY", value: totalInQty.toLocaleString() },
        { label: "Total Out QTY", value: totalOutQty.toLocaleString() },
        { label: "Total Current Stock", value: totalCurrentStock.toLocaleString() },
        {
          label: "Total Inventory Value",
          value: formatAmount(totalValuation, undefined, true),
          isTotal: true,
          highlight: true,
        },
      ],
      signatures: [
        { role: "Store Keeper", name: "Inventory Controller" },
        { role: "Warehouse Manager", name: "AGM Supply Chain" },
        { role: "Financial Auditor", name: "Internal Audit Desk" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to stock balance records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by Item Code, Name, Spec, Brand, Store..."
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
          <ReportMultiSelect
            label="Brand"
            options={brands}
            selectedValues={filterBrand}
            onSelectionChange={setFilterBrand}
            placeholder="All Brands"
          />
          <ReportMultiSelect
            label="Origin"
            options={origins}
            selectedValues={filterOrigin}
            onSelectionChange={setFilterOrigin}
            placeholder="All Origins"
          />
          <ReportMultiSelect
            label="Stock Status"
            options={["Normal", "Low Stock", "Out of Stock", "In-Transit"]}
            selectedValues={filterStockStatus}
            onSelectionChange={setFilterStockStatus}
            placeholder="All Statuses"
          />
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFilterFromDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setFilterToDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Batch No.</label>
            <input
              type="text"
              placeholder="Filter Batch..."
              value={filterBatch}
              onChange={(e) => setFilterBatch(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Location</label>
            <input
              type="text"
              placeholder="Filter Location..."
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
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
            { label: "Brand", values: filterBrand, onRemove: (v) => setFilterBrand(filterBrand.filter((x) => x !== v)) },
            { label: "Origin", values: filterOrigin, onRemove: (v) => setFilterOrigin(filterOrigin.filter((x) => x !== v)) },
            { label: "Status", values: filterStockStatus, onRemove: (v) => setFilterStockStatus(filterStockStatus.filter((x) => x !== v)) },
          ]}
          onClearAll={handleResetFilters}
        />
      }
      modals={
        <>
          
        </>
      }
    >
              <table className="w-full text-xs text-left border-collapse min-w-[1400px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider sticky top-0 z-10">
                  <tr>
                    <th className="py-2.5 px-3">Item Code</th>
                    <th className="py-2.5 px-3">Item Name</th>
                    <th className="py-2.5 px-3">Specification</th>
                    <th className="py-2.5 px-3">Brand</th>
                    <th className="py-2.5 px-3">Origin</th>
                    <th className="py-2.5 px-3">UOM</th>
                    <th className="py-2.5 px-3">Store</th>
                    <th className="py-2.5 px-3 text-right">Opening Stock</th>
                    <th className="py-2.5 px-3 text-right">In QTY</th>
                    <th className="py-2.5 px-3 text-right">Out QTY</th>
                    <th className="py-2.5 px-3 text-right">Current Stock</th>
                    <th className="py-2.5 px-3 text-right">Stock Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="py-8 text-center text-muted-foreground">
                        No stock balance records found for the active criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-2 px-3 font-mono text-[11px] font-bold text-primary whitespace-nowrap">
                          {row.itemCode}
                        </td>
                        <td className="py-2 px-3 font-semibold text-foreground whitespace-nowrap">
                          {row.itemName}
                        </td>
                        <td className="py-2 px-3 text-muted-foreground max-w-[200px] truncate" title={row.specification}>
                          {row.specification}
                        </td>
                        <td className="py-2 px-3 text-foreground">{row.brand}</td>
                        <td className="py-2 px-3 text-foreground">{row.origin}</td>
                        <td className="py-2 px-3 text-muted-foreground">{row.uom}</td>
                        <td className="py-2 px-3 text-foreground font-medium whitespace-nowrap">
                          {row.store}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-foreground">
                          {row.openingStock.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                          {row.inQty > 0 ? `+${row.inQty.toLocaleString()}` : "0"}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-rose-500 font-semibold">
                          {row.outQty > 0 ? `-${row.outQty.toLocaleString()}` : "0"}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-black text-foreground">
                          {row.currentStock.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-primary">
                          {formatAmount(row.stockValue)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>

                {filteredRows.length > 0 && (
                  <tfoot className="bg-primary/10 text-foreground font-black border-t-2 border-primary/30">
                    <tr>
                      <td colSpan={7} className="py-3 px-3 text-right text-xs uppercase tracking-wider text-primary">
                        TOTAL REGISTER BALANCE:
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-bold text-foreground">
                        {totalOpeningStock.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-bold text-emerald-600">
                        +{totalInQty.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-bold text-rose-500">
                        -{totalOutQty.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-black text-foreground">
                        {totalCurrentStock.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sm font-black text-primary">
                        {formatAmount(totalValuation, undefined, true)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
    </InventoryReportLayout>
  );
}