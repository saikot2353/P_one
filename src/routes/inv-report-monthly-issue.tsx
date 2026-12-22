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
  ArrowUpRight,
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
  INITIAL_ISSUE_REGISTER_DATA,
  ItemIssueRow,
  IssueSourceType,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-monthly-issue")({
  head: () => ({
    meta: [
      { title: "Month-wise Material Issue Report — Inventory | CRIPTON" },
      {
        name: "description",
        content:
          "Monthly aggregated report of all outgoing inventory across issues, transfers, write-offs, and supplier returns.",
      },
    ],
  }),
  component: MonthWiseMaterialIssueReportPage,
});

export function MonthWiseMaterialIssueReportPage() {
  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterItemGroup, setFilterItemGroup] = useState<string[]>([]);
  const [filterItemCategory, setFilterItemCategory] = useState<string[]>([]);
  const [filterIssueType, setFilterIssueType] = useState<string[]>([]);
  const [filterBatch, setFilterBatch] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [fromMonth, setFromMonth] = useState("2026-08");
  const [toMonth, setToMonth] = useState("2026-10");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  const issueTypes: IssueSourceType[] = [
    "Material Issue",
    "Supplier Return",
    "Transfer Out",
    "Write-Off",
    "Adjustment -",
  ];

  const companies = useMemo(
    () => Array.from(new Set(INITIAL_ISSUE_REGISTER_DATA.map((i) => i.company))).sort(),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_ISSUE_REGISTER_DATA.map((i) => resolveInventoryArea(i)))).sort(),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_ISSUE_REGISTER_DATA.map((i) => i.store))).sort(),
    []
  );
  const items = useMemo(
    () => Array.from(new Set(INITIAL_ISSUE_REGISTER_DATA.map((i) => i.itemName))).sort(),
    []
  );
  const itemGroups = useMemo(
    () => Array.from(new Set(INITIAL_ISSUE_REGISTER_DATA.map((i) => i.itemGroup))).sort(),
    []
  );
  const itemCategories = useMemo(
    () => Array.from(new Set(INITIAL_ISSUE_REGISTER_DATA.map((i) => i.itemCategory).filter(Boolean))).sort(),
    []
  );

  const filteredRows = useMemo(() => {
    return INITIAL_ISSUE_REGISTER_DATA.filter((row) => {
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
      if (filterIssueType.length > 0 && !filterIssueType.includes(row.issueType)) return false;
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
          row.issuedTo.toLowerCase().includes(q) ||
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
    filterIssueType,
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
      existing.totalVal += r.quantity * (r.unitCost || 120);
      existing.count += 1;
      map.set(r.month, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month));
  }, [filteredRows]);

  const totalQty = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity, 0), [filteredRows]);
  const totalVal = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity * (r.unitCost || 120), 0), [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterItem([]);
    setFilterItemGroup([]);
    setFilterItemCategory([]);
    setFilterIssueType([]);
    setFilterBatch("");
    setFilterLocation("");
    setFromMonth("2026-08");
    setToMonth("2026-10");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = ["Month", "Issued Quantity", "Value (BDT)"];
    const rows = monthlySummaries.map((m) => [m.monthLabel, m.totalQty, m.totalVal]);

    exportToCSV(`Month_wise_Material_Issue_Report_${fromMonth}_to_${toMonth}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = ["Month", "Issued Quantity", "Value (BDT)"];
    const rows = monthlySummaries.map((m) => [m.monthLabel, m.totalQty, m.totalVal]);

    exportToExcel(
      `Month_wise_Material_Issue_Report_${fromMonth}_to_${toMonth}.xls`,
      "Month-wise Material Issue Report",
      headers,
      rows,
      [
        { label: "Overall Total Issued Quantity", value: totalQty.toLocaleString() },
        { label: "Overall Total Value (BDT)", value: "৳" + formatAmount(totalVal) },
      ]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = ["Month", "Issued Quantity", "Value (৳)"];
    const tableRows = monthlySummaries.map((m) => [
      m.monthLabel,
      m.totalQty.toLocaleString(),
      `৳${formatAmount(m.totalVal)}`,
    ]);

    setPdfReportData({
      reportTitle: "MONTH-WISE MATERIAL ISSUE REPORT",
      documentNumber: `M-ISS-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: filterCompany !== "All" ? filterCompany : "Pakiza Group of Industries",
      department: "Production Outward & Material Issue",
      metadata: [
        { label: "Period", value: `${fromMonth} to ${toMonth}` },
        { label: "Total Months", value: monthlySummaries.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Overall Issued Quantity", value: totalQty.toLocaleString(), highlight: true },
        { label: "Overall Total Value", value: `৳${formatAmount(totalVal)}`, highlight: true },
      ],
      signatures: [
        { role: "Issuing Store Head", name: "Dispatcher Officer" },
        { role: "Internal Audit", name: "Plant Audit Team" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to monthly material issues.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search month, issues..."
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
            label="Issue Type"
            options={issueTypes}
            selectedValues={filterIssueType}
            onSelectionChange={setFilterIssueType}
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
            { label: "Group", values: filterItemGroup, onRemove: (v) => setFilterItemGroup((p) => p.filter((x) => x !== v)), color: "indigo" },
            { label: "Category", values: filterItemCategory, onRemove: (v) => setFilterItemCategory((p) => p.filter((x) => x !== v)), color: "amber" },
            { label: "Type", values: filterIssueType, onRemove: (v) => setFilterIssueType((p) => p.filter((x) => x !== v)), color: "rose" },
          ]}
          onClearAll={() => {
            setFilterCompany([]);
            setFilterArea([]);
            setFilterStore([]);
            setFilterItem([]);
            setFilterItemGroup([]);
            setFilterItemCategory([]);
            setFilterIssueType([]);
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
            <th className="py-2.5 px-4 text-right font-bold">Issued Quantity</th>
            <th className="py-2.5 px-4 text-right font-bold">Value (৳)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {monthlySummaries.length === 0 ? (
            <tr>
              <td colSpan={3} className="py-8 text-center text-muted-foreground">
                No monthly issue transactions found.
              </td>
            </tr>
          ) : (
            monthlySummaries.map((row) => (
              <tr key={row.month} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-2.5 px-4 font-semibold text-slate-900 flex items-center gap-2">
                  <Calendar className="size-3.5 text-blue-600" />
                  <span>{row.monthLabel}</span>
                  <span className="text-[10px] text-muted-foreground font-normal">
                    ({row.count} issues)
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-600">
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
              <td className="py-3 px-4 text-right font-mono text-sm text-rose-600 font-black">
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
