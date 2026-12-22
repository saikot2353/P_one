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
  ArrowDownLeft,
  Calendar,
  X,
  Building2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import {
  INITIAL_RECEIPT_REGISTER_DATA,
  ItemReceiptRow,
  ReceiptSourceType,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-monthly-receive")({
  head: () => ({
    meta: [
      { title: "Month-wise Material Receive Report — Inventory | CRIPTON" },
      {
        name: "description",
        content:
          "Monthly aggregated report of all incoming inventory with subtotals, item specifications, and source analysis.",
      },
    ],
  }),
  component: MonthWiseMaterialReceiveReportPage,
});

export function MonthWiseMaterialReceiveReportPage() {
  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterItemGroup, setFilterItemGroup] = useState<string[]>([]);
  const [filterItemCategory, setFilterItemCategory] = useState<string[]>([]);
  const [filterSupplier, setFilterSupplier] = useState<string[]>([]);
  const [filterReceiptType, setFilterReceiptType] = useState<string[]>([]);
  const [filterBatch, setFilterBatch] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [fromMonth, setFromMonth] = useState("2026-08");
  const [toMonth, setToMonth] = useState("2026-10");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  const receiptTypes: ReceiptSourceType[] = [
    "Material Receipt",
    "Direct Receipt",
    "Transfer Receive",
    "Store Return Receive",
    "Opening Stock",
    "Adjustment +",
  ];

  const companies = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.company))).sort(),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => resolveInventoryArea(r)))).sort(),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.store))).sort(),
    []
  );
  const items = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.itemName))).sort(),
    []
  );
  const itemGroups = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.itemGroup))).sort(),
    []
  );
  const itemCategories = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.itemCategory).filter(Boolean))).sort(),
    []
  );
  const suppliers = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.supplier))).sort(),
    []
  );

  const filteredRows = useMemo(() => {
    return INITIAL_RECEIPT_REGISTER_DATA.filter((row) => {
      if (filterCompany.length > 0 && !filterCompany.includes(row.company)) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterItem.length > 0) {
        const matches = filterItem.some(
          (it) => row.itemName === it || row.itemCode === it
        );
        if (!matches) return false;
      }
      if (filterItemGroup.length > 0 && !filterItemGroup.includes(row.itemGroup)) return false;
      if (filterItemCategory.length > 0 && !filterItemCategory.includes(row.itemCategory)) return false;
      if (filterSupplier.length > 0 && !filterSupplier.includes(row.supplier)) return false;
      if (filterReceiptType.length > 0 && !filterReceiptType.includes(row.receiptType)) return false;
      if (filterBatch.trim() && !row.batch.toLowerCase().includes(filterBatch.toLowerCase().trim()))
        return false;
      if (filterLocation.trim() && !row.location.toLowerCase().includes(filterLocation.toLowerCase().trim()))
        return false;

      if (fromMonth && row.month < fromMonth) return false;
      if (toMonth && row.month > toMonth) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.reference.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.supplier.toLowerCase().includes(q);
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
    filterSupplier,
    filterReceiptType,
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
      existing.totalQty += r.quantity;
      existing.totalVal += r.quantity * (r.unitPrice || 0);
      existing.count += 1;
      map.set(r.month, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month));
  }, [filteredRows]);

  const totalQty = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity, 0), [filteredRows]);
  const totalVal = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity * (r.unitPrice || 0), 0), [filteredRows]);

  // Grouped by Month
  const groupedByMonth = useMemo(() => {
    const groups: { [key: string]: { label: string; rows: ItemReceiptRow[] } } = {};
    const sorted = [...filteredRows].sort((a, b) => b.month.localeCompare(a.month));

    sorted.forEach((row) => {
      if (!groups[row.month]) {
        groups[row.month] = {
          label: row.monthLabel,
          rows: [],
        };
      }
      groups[row.month].rows.push(row);
    });

    return groups;
  }, [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterItem([]);
    setFilterItemGroup([]);
    setFilterItemCategory([]);
    setFilterSupplier([]);
    setFilterReceiptType([]);
    setFilterBatch("");
    setFilterLocation("");
    setFromMonth("2026-08");
    setToMonth("2026-10");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = ["Month", "Received Quantity", "Value (BDT)"];
    const rows = monthlySummaries.map((m) => [m.monthLabel, m.totalQty, m.totalVal]);

    exportToCSV(`Month_wise_Material_Receive_Report_${fromMonth}_to_${toMonth}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = ["Month", "Received Quantity", "Value (BDT)"];
    const rows = monthlySummaries.map((m) => [m.monthLabel, m.totalQty, m.totalVal]);

    exportToExcel(
      `Month_wise_Material_Receive_Report_${fromMonth}_to_${toMonth}.xls`,
      "Month-wise Material Receive Report",
      headers,
      rows,
      [
        { label: "Overall Total Received Quantity", value: totalQty.toLocaleString() },
        { label: "Overall Total Value (BDT)", value: "৳" + formatAmount(totalVal) },
      ]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = ["Month", "Received Quantity", "Value (৳)"];
    const tableRows = monthlySummaries.map((m) => [
      m.monthLabel,
      m.totalQty.toLocaleString(),
      `৳${formatAmount(m.totalVal)}`,
    ]);

    setPdfReportData({
      reportTitle: "MONTH-WISE MATERIAL RECEIVE REPORT",
      documentNumber: `M-REC-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: filterCompany !== "All" ? filterCompany : "Pakiza Group of Industries",
      department: "Material Receiving & Logistics",
      metadata: [
        { label: "Period", value: `${fromMonth} to ${toMonth}` },
        { label: "Total Months", value: monthlySummaries.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Overall Received Qty", value: totalQty.toLocaleString(), highlight: true },
        { label: "Overall Total Value", value: `৳${formatAmount(totalVal)}`, highlight: true },
      ],
      signatures: [
        { role: "Receiving Supervisor", name: "Inward Store Keeper" },
        { role: "Inventory Manager", name: "Central Operations" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to monthly material receipts.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search month, receipts..."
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
            label="Item"
            options={items}
            selectedValues={filterItem}
            onSelectionChange={setFilterItem}
            placeholder="All Items"
          />

          <ReportMultiSelect
            label="Item Category"
            options={itemCategories}
            selectedValues={filterItemCategory}
            onSelectionChange={setFilterItemCategory}
            placeholder="All Categories"
          />

          <ReportMultiSelect
            label="Supplier"
            options={suppliers}
            selectedValues={filterSupplier}
            onSelectionChange={setFilterSupplier}
            placeholder="All Suppliers"
          />

          <ReportMultiSelect
            label="Receipt Type"
            options={receiptTypes}
            selectedValues={filterReceiptType}
            onSelectionChange={setFilterReceiptType}
            placeholder="All Types"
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
        <ReportActiveFilterBadges
          groups={[
            { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany((p) => p.filter((x) => x !== v)), color: "blue" },
            { label: "Area", values: filterArea, onRemove: (v) => setFilterArea((p) => p.filter((x) => x !== v)), color: "indigo" },
            { label: "Store", values: filterStore, onRemove: (v) => setFilterStore((p) => p.filter((x) => x !== v)), color: "purple" },
            { label: "Item", values: filterItem, onRemove: (v) => setFilterItem((p) => p.filter((x) => x !== v)), color: "emerald" },
            { label: "Category", values: filterItemCategory, onRemove: (v) => setFilterItemCategory((p) => p.filter((x) => x !== v)), color: "amber" },
            { label: "Supplier", values: filterSupplier, onRemove: (v) => setFilterSupplier((p) => p.filter((x) => x !== v)), color: "indigo" },
            { label: "Receipt Type", values: filterReceiptType, onRemove: (v) => setFilterReceiptType((p) => p.filter((x) => x !== v)), color: "rose" },
          ]}
          onClearAll={() => {
            setFilterCompany([]);
            setFilterArea([]);
            setFilterStore([]);
            setFilterItem([]);
            setFilterItemCategory([]);
            setFilterSupplier([]);
            setFilterReceiptType([]);
          }}
        />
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
            <th className="py-2.5 px-4 text-right font-bold">Received Quantity</th>
            <th className="py-2.5 px-4 text-right font-bold">Value (৳)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {monthlySummaries.length === 0 ? (
            <tr>
              <td colSpan={3} className="py-8 text-center text-muted-foreground">
                No monthly receive transactions found.
              </td>
            </tr>
          ) : (
            monthlySummaries.map((row) => (
              <tr key={row.month} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-2.5 px-4 font-semibold text-slate-900 flex items-center gap-2">
                  <Calendar className="size-3.5 text-blue-600" />
                  <span>{row.monthLabel}</span>
                  <span className="text-[10px] text-muted-foreground font-normal">
                    ({row.count} receipts)
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-700">
                  {row.totalQty.toLocaleString()}
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                  ৳{formatAmount(row.totalVal)}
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
              <td className="py-3 px-4 text-right font-mono text-sm text-emerald-700 font-black">
                {totalQty.toLocaleString()}
              </td>
              <td className="py-3 px-4 text-right font-mono text-sm text-slate-900 font-black">
                ৳{formatAmount(totalVal)}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </InventoryReportLayout>
  );
}
