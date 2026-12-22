import { InventoryReportLayout } from "@/components/inventory/InventoryReportLayout";
import { useState, useMemo, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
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
  Calendar,
  X,
  Building2,
  ArrowLeft,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import {
  INITIAL_SUPPLIER_RETURN_REPORT_DATA,
  SupplierReturnReportRow,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount, getActiveCurrencyConfig } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-monthly-supplier-return")({
  head: () => ({
    meta: [
      { title: "Month-wise Supplier Stock Return Report — Inventory | CRIPTON" },
      {
        name: "description",
        content:
          "Audit monthly rejected/returned inventory dispatched back to suppliers with debit notes, unit costs, and value subtotals.",
      },
    ],
  }),
  component: MonthWiseSupplierStockReturnReportPage,
});

export function MonthWiseSupplierStockReturnReportPage() {
  const navigate = useNavigate();
  const currencyCfg = getActiveCurrencyConfig();

  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterSupplier, setFilterSupplier] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterItemGroup, setFilterItemGroup] = useState<string[]>([]);
  const [filterItemCategory, setFilterItemCategory] = useState<string[]>([]);
  const [filterBatch, setFilterBatch] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [fromMonth, setFromMonth] = useState("2026-08");
  const [toMonth, setToMonth] = useState("2026-10");
  const [searchQuery, setSearchQuery] = useState("");
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [drillDownInfo, setDrillDownInfo] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const comp = sp.get("company") || sp.get("org");
    const supp = sp.get("supplier");
    const cat = sp.get("category");
    const fromM = sp.get("fromMonth");
    const toM = sp.get("toMonth");
    const month = sp.get("month");
    const ret = sp.get("returnTo");

    const activeBadges: string[] = [];

    if (comp && comp !== "All" && comp !== "All Organizations") {
      setFilterCompany([comp]);
      activeBadges.push(`Org: ${comp}`);
    }
    if (supp && supp !== "All" && supp !== "All Suppliers") {
      setFilterSupplier([supp]);
      activeBadges.push(`Supplier: ${supp}`);
    }
    if (cat && cat !== "All") {
      setFilterItemCategory([cat]);
      activeBadges.push(`Category: ${cat}`);
    }
    if (fromM) setFromMonth(fromM);
    if (toM) setToMonth(toM);

    if (month) {
      if (/^\d{4}-\d{2}$/.test(month)) {
        setFromMonth(month);
        setToMonth(month);
        activeBadges.push(`Month: ${month}`);
      } else {
        const match = INITIAL_SUPPLIER_RETURN_REPORT_DATA.find(
          (r) => r.month === month || r.monthLabel.toLowerCase().includes(month.toLowerCase())
        );
        if (match) {
          setFromMonth(match.month);
          setToMonth(match.month);
          activeBadges.push(`Month: ${match.monthLabel}`);
        }
      }
    }

    if (ret) setReturnTo(ret);
    if (activeBadges.length > 0) {
      setDrillDownInfo(activeBadges.join(" • "));
    }
  }, []);

  // Modals
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  const companies = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_RETURN_REPORT_DATA.map((r) => r.company))),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_RETURN_REPORT_DATA.map((r) => resolveInventoryArea(r)))).sort(),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_RETURN_REPORT_DATA.map((r) => r.store))),
    []
  );
  const suppliers = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_RETURN_REPORT_DATA.map((r) => r.supplier))),
    []
  );
  const items = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_RETURN_REPORT_DATA.map((r) => r.itemName))),
    []
  );
  const itemGroups = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_RETURN_REPORT_DATA.map((r) => r.itemGroup))),
    []
  );
  const itemCategories = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_RETURN_REPORT_DATA.map((r) => r.itemCategory).filter(Boolean))),
    []
  );

  const filteredRows = useMemo(() => {
    return INITIAL_SUPPLIER_RETURN_REPORT_DATA.filter((row) => {
      if (filterCompany.length > 0 && !filterCompany.includes(row.company)) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterSupplier.length > 0 && !filterSupplier.includes(row.supplier)) return false;
      if (filterItem.length > 0) {
        const matches = filterItem.some(
          (it) => row.itemName === it || row.itemCode === it
        );
        if (!matches) return false;
      }
      if (filterItemGroup.length > 0 && !filterItemGroup.includes(row.itemGroup)) return false;
      if (filterItemCategory.length > 0 && !filterItemCategory.includes(row.itemCategory)) return false;
      if (filterBatch.trim() && !row.batch.toLowerCase().includes(filterBatch.toLowerCase().trim()))
        return false;
      if (filterLocation.trim() && !row.location.toLowerCase().includes(filterLocation.toLowerCase().trim()))
        return false;

      if (fromMonth && row.month < fromMonth) return false;
      if (toMonth && row.month > toMonth) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.supplierReturnRef.toLowerCase().includes(q) ||
          row.poWoNo.toLowerCase().includes(q) ||
          row.mrrNo.toLowerCase().includes(q) ||
          row.supplier.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [
    filterCompany,
    filterArea,
    filterStore,
    filterSupplier,
    filterItem,
    filterItemGroup,
    filterItemCategory,
    filterBatch,
    filterLocation,
    fromMonth,
    toMonth,
    searchQuery,
  ]);

  // Monthly Summaries
  const monthlySummaries = useMemo(() => {
    const map = new Map<string, { month: string; monthLabel: string; totalQty: number; totalVal: number; count: number }>();
    filteredRows.forEach((r) => {
      const existing = map.get(r.month) || {
        month: r.month,
        monthLabel: r.monthLabel,
        totalQty: 0,
        totalVal: 0,
        count: 0,
      };
      existing.totalQty += r.returnQuantity;
      existing.totalVal += r.returnValue;
      existing.count += 1;
      map.set(r.month, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month));
  }, [filteredRows]);

  const totalQty = useMemo(() => filteredRows.reduce((s, r) => s + r.returnQuantity, 0), [filteredRows]);
  const totalValue = useMemo(() => filteredRows.reduce((s, r) => s + r.returnValue, 0), [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterSupplier([]);
    setFilterItem([]);
    setFilterItemGroup([]);
    setFilterItemCategory([]);
    setFilterBatch("");
    setFilterLocation("");
    setFromMonth("2026-08");
    setToMonth("2026-10");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = ["Month", "Return Quantity", "Value (BDT)"];
    const rows = monthlySummaries.map((m) => [m.monthLabel, m.totalQty, m.totalVal]);

    exportToCSV(`Month_wise_Supplier_Return_Report_${fromMonth}_to_${toMonth}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = ["Month", "Return Quantity", "Value (BDT)"];
    const rows = monthlySummaries.map((m) => [m.monthLabel, m.totalQty, m.totalVal]);

    exportToExcel(
      `Month_wise_Supplier_Return_Report_${fromMonth}_to_${toMonth}.xls`,
      "Month-wise Supplier Return Report",
      headers,
      rows,
      [
        { label: "Overall Total Return Quantity", value: totalQty.toLocaleString() },
        { label: "Overall Total Return Value", value: formatAmount(totalValue, undefined, true) },
      ]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = ["Month", "Return Quantity", "Value (৳)"];
    const tableRows = monthlySummaries.map((m) => [
      m.monthLabel,
      m.totalQty.toLocaleString(),
      formatAmount(m.totalVal, undefined, true),
    ]);

    setPdfReportData({
      reportTitle: "MONTH-WISE SUPPLIER STOCK RETURN REPORT",
      documentNumber: `M-SRET-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: filterCompany !== "All" ? filterCompany : "Pakiza Group of Industries",
      department: "Supplier Returns & Debit Notes",
      metadata: [
        { label: "Period", value: `${fromMonth} to ${toMonth}` },
        { label: "Supplier Filter", value: filterSupplier },
        { label: "Total Months", value: monthlySummaries.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Overall Return Quantity", value: totalQty.toLocaleString(), highlight: true },
        { label: "Debit Note Financial Value", value: formatAmount(totalValue, undefined, true), isTotal: true, highlight: true },
      ],
      signatures: [
        { role: "Store Return Officer", name: "Gate Dispatcher" },
        { role: "Accounts Payable", name: "Debit Note Team" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to monthly supplier returns.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search month, return records..."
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
            label="Warehouse / Store"
            options={stores}
            selectedValues={filterStore}
            onSelectionChange={setFilterStore}
            placeholder="All Stores"
          />

          <ReportMultiSelect
            label="Supplier / Vendor"
            options={suppliers}
            selectedValues={filterSupplier}
            onSelectionChange={setFilterSupplier}
            placeholder="All Suppliers"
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
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 select-none">From Month</label>
            <input
              type="month"
              value={fromMonth}
              onChange={(e) => setFromMonth(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>

          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 select-none">To Month</label>
            <input
              type="month"
              value={toMonth}
              onChange={(e) => setToMonth(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
        </div>
      }
      activeFilterBadges={
        <div className="space-y-2">
          {returnTo && (
            <div className="bg-gradient-to-r from-rose-50 via-amber-50 to-rose-50 border border-rose-200 text-rose-950 px-4 py-2.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-rose-600 text-white shadow-xs">
                  <ArrowLeft className="size-3.5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-900">
                      Procurement Dashboard Drill-Down
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-rose-100 text-rose-800 border border-rose-200">
                      Active Filter Applied
                    </span>
                  </div>
                  <p className="text-xs text-rose-700 font-medium mt-0.5">
                    {drillDownInfo ? drillDownInfo : "Detailed supplier return debit notes linked from the dashboard."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate({ to: returnTo as any })}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer self-start sm:self-auto shrink-0"
              >
                <ArrowLeft className="size-3.5" /> Back to Dashboard
              </button>
            </div>
          )}
          <ReportActiveFilterBadges
            groups={[
              { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany((p) => p.filter((x) => x !== v)), color: "blue" },
              { label: "Area", values: filterArea, onRemove: (v) => setFilterArea((p) => p.filter((x) => x !== v)), color: "indigo" },
              { label: "Store", values: filterStore, onRemove: (v) => setFilterStore((p) => p.filter((x) => x !== v)), color: "purple" },
              { label: "Supplier", values: filterSupplier, onRemove: (v) => setFilterSupplier((p) => p.filter((x) => x !== v)), color: "indigo" },
              { label: "Item", values: filterItem, onRemove: (v) => setFilterItem((p) => p.filter((x) => x !== v)), color: "emerald" },
              { label: "Group", values: filterItemGroup, onRemove: (v) => setFilterItemGroup((p) => p.filter((x) => x !== v)), color: "slate" },
              { label: "Category", values: filterItemCategory, onRemove: (v) => setFilterItemCategory((p) => p.filter((x) => x !== v)), color: "amber" },
            ]}
            onClearAll={() => {
              setFilterCompany([]);
              setFilterArea([]);
              setFilterStore([]);
              setFilterSupplier([]);
              setFilterItem([]);
              setFilterItemGroup([]);
              setFilterItemCategory([]);
            }}
          />
        </div>
      }
      modals={
        <>
          <StandardPreviewReportModal
            isOpen={isPdfModalOpen}
            onClose={() => setIsPdfModalOpen(false)}
            data={pdfReportData}
          />
        </>
      }
    >
      <table className="w-full text-xs text-left border-collapse min-w-[700px]">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider select-none">
          <tr>
            <th className="py-2.5 px-4 font-bold">Month</th>
            <th className="py-2.5 px-4 text-right font-bold">Return Quantity</th>
            <th className="py-2.5 px-4 text-right font-bold">Value (৳)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {monthlySummaries.length === 0 ? (
            <tr>
              <td colSpan={3} className="py-8 text-center text-muted-foreground">
                No supplier return records found.
              </td>
            </tr>
          ) : (
            monthlySummaries.map((row) => (
              <tr key={row.month} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-2.5 px-4 font-semibold text-slate-900 flex items-center gap-2">
                  <Calendar className="size-3.5 text-blue-600" />
                  <span>{row.monthLabel}</span>
                  <span className="text-[10px] text-muted-foreground font-normal">
                    ({row.count} records)
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-bold text-amber-600">
                  {row.totalQty.toLocaleString()}
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                  {formatAmount(row.totalVal, undefined, true)}
                </td>
              </tr>
            ))
          )}
        </tbody>

        {monthlySummaries.length > 0 && (
          <tfoot className="bg-slate-50 text-slate-900 font-black border-t-2 border-slate-200">
            <tr>
              <td className="py-3 px-4 text-left text-xs uppercase tracking-wider text-blue-700 font-bold">
                OVERALL TOTAL
              </td>
              <td className="py-3 px-4 text-right font-mono text-sm text-slate-900 font-bold">
                {totalQty.toLocaleString()}
              </td>
              <td className="py-3 px-4 text-right font-mono text-sm text-amber-600 font-black">
                {formatAmount(totalValue, undefined, true)}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </InventoryReportLayout>
  );
}
