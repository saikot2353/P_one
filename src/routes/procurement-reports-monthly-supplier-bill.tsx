import { useState, useMemo, useEffect, Fragment } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
import {
  FileSpreadsheet,
  Printer,
  FileText,
  Search,
  Filter,
  Eye,
  RotateCcw,
  Calendar,
  Receipt,
  X,
  CreditCard,
  Building2,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_SUPPLIER_BILL_REPORT_DATA,
  SupplierBillReportRow,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount, getActiveCurrencyConfig } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";

export const Route = createFileRoute("/procurement-reports-monthly-supplier-bill")({
  head: () => ({
    meta: [
      { title: "Month-wise Supplier Bill Report — Procurement | CRIPTON" },
      {
        name: "description",
        content:
          "Track verified supplier invoices, MRRs, purchase orders, taxes, VAT, and payments month-by-month.",
      },
    ],
  }),
  component: MonthWiseSupplierBillReportPage,
});

export function MonthWiseSupplierBillReportPage() {
  const navigate = useNavigate();
  const currencyCfg = getActiveCurrencyConfig();

  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterSupplier, setFilterSupplier] = useState<string[]>([]);
  const [filterBillStatus, setFilterBillStatus] = useState<string[]>([]);
  const [filterPoWo, setFilterPoWo] = useState("");
  const [filterBillType, setFilterBillType] = useState<string[]>([]);
  const [fromMonth, setFromMonth] = useState("2026-01");
  const [toMonth, setToMonth] = useState("2026-12");
  const [searchQuery, setSearchQuery] = useState("");
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [drillDownInfo, setDrillDownInfo] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const comp = sp.get("company") || sp.get("org");
    const supp = sp.get("supplier");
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
    if (fromM) setFromMonth(fromM);
    if (toM) setToMonth(toM);

    if (month) {
      if (/^\d{4}-\d{2}$/.test(month)) {
        setFromMonth(month);
        setToMonth(month);
        activeBadges.push(`Month: ${month}`);
      } else {
        const match = INITIAL_SUPPLIER_BILL_REPORT_DATA.find(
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
  const [selectedBillModal, setSelectedBillModal] = useState<SupplierBillReportRow | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  // Filter options
  const companies = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_BILL_REPORT_DATA.map((d) => d.company))),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_BILL_REPORT_DATA.map((d) => resolveInventoryArea(d)))).sort(),
    []
  );
  const suppliers = useMemo(
    () => Array.from(new Set(INITIAL_SUPPLIER_BILL_REPORT_DATA.map((d) => d.supplier))),
    []
  );

  // Filtered rows
  const filteredRows = useMemo(() => {
    return INITIAL_SUPPLIER_BILL_REPORT_DATA.filter((row) => {
      if (filterCompany.length > 0 && !filterCompany.includes(row.company)) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterSupplier.length > 0 && !filterSupplier.includes(row.supplier)) return false;
      if (filterBillStatus.length > 0 && !filterBillStatus.includes(row.status)) return false;
      if (filterBillType.length > 0 && !filterBillType.includes(row.billType)) return false;
      if (filterPoWo.trim() && !row.poWoNo.toLowerCase().includes(filterPoWo.toLowerCase().trim()))
        return false;

      // Month range filter
      if (fromMonth && row.month < fromMonth) return false;
      if (toMonth && row.month > toMonth) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.billNo.toLowerCase().includes(q) ||
          row.supplier.toLowerCase().includes(q) ||
          row.poWoNo.toLowerCase().includes(q) ||
          row.mrrNo.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [
    filterCompany,
    filterArea,
    filterSupplier,
    filterBillStatus,
    filterPoWo,
    filterBillType,
    fromMonth,
    toMonth,
    searchQuery,
  ]);

  // Grouped by Month
  const groupedByMonth = useMemo(() => {
    const groups: { [key: string]: { label: string; rows: SupplierBillReportRow[] } } = {};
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

  // Overall totals
  const overallTotals = useMemo(() => {
    return filteredRows.reduce(
      (acc, r) => ({
        quantity: acc.quantity + (r.quantity || 0),
        billAmount: acc.billAmount + r.billAmount,
        discount: acc.discount + r.discount,
        tax: acc.tax + r.tax,
        vat: acc.vat + r.vat,
        other: acc.other + r.otherCharges,
        total: acc.total + r.totalAmount,
      }),
      { quantity: 0, billAmount: 0, discount: 0, tax: 0, vat: 0, other: 0, total: 0 }
    );
  }, [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterSupplier([]);
    setFilterBillStatus([]);
    setFilterPoWo("");
    setFilterBillType([]);
    setFromMonth("2026-01");
    setToMonth("2026-12");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "Month",
      "Bill Date",
      "Bill No.",
      "Supplier / Vendor",
      "PO/WO No.",
      "MRR No.",
      "Total Qty",
      "Bill Amount",
      "Discount",
      "Tax",
      "VAT",
      "Other Charges",
      "Total Amount",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.monthLabel,
      r.billDate,
      r.billNo,
      r.supplier,
      r.poWoNo,
      r.mrrNo,
      (r.quantity || 0).toLocaleString(),
      formatAmount(r.billAmount),
      formatAmount(r.discount),
      formatAmount(r.tax),
      formatAmount(r.vat),
      formatAmount(r.otherCharges),
      formatAmount(r.totalAmount),
      r.status,
    ]);

    exportToCSV(`Month_wise_Supplier_Bill_Report_${fromMonth}_to_${toMonth}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "Month",
      "Bill Date",
      "Bill No.",
      "Supplier / Vendor",
      "PO/WO No.",
      "MRR No.",
      "Total Qty",
      "Bill Amount",
      "Discount",
      "Tax",
      "VAT",
      "Other Charges",
      "Total Amount",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.monthLabel,
      r.billDate,
      r.billNo,
      r.supplier,
      r.poWoNo,
      r.mrrNo,
      r.quantity || 0,
      formatAmount(r.billAmount),
      formatAmount(r.discount),
      formatAmount(r.tax),
      formatAmount(r.vat),
      formatAmount(r.otherCharges),
      formatAmount(r.totalAmount),
      r.status,
    ]);

    const subtotals = [
      { label: "Overall Total Quantity", value: overallTotals.quantity.toLocaleString() },
      { label: "Overall Total Bill Amount", value: formatAmount(overallTotals.billAmount) },
      { label: "Overall Net Total Amount", value: formatAmount(overallTotals.total, undefined, true) },
    ];

    exportToExcel(
      `Month_wise_Supplier_Bill_Report_${fromMonth}_to_${toMonth}.xls`,
      "Month-wise Supplier Bill Report",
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
      "Bill No.",
      "Supplier",
      "PO/WO No.",
      "MRR No.",
      "Total Qty",
      "Bill Amt",
      "Tax & VAT",
      "Net Total",
      "Status",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      r.billDate,
      r.billNo,
      r.supplier,
      r.poWoNo,
      r.mrrNo,
      (r.quantity || 0).toLocaleString(),
      formatAmount(r.billAmount),
      formatAmount(r.tax + r.vat),
      formatAmount(r.totalAmount),
      r.status,
    ]);

    setPdfReportData({
      reportTitle: "MONTH-WISE SUPPLIER BILL REPORT",
      documentNumber: `BILL-REP-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: filterCompany !== "All" ? filterCompany : "Pakiza Group of Industries",
      department: "Procurement Billing & Accounts Payable",
      metadata: [
        { label: "Period Range", value: `${fromMonth} to ${toMonth}` },
        { label: "Supplier Filter", value: filterSupplier },
        { label: "Bill Status", value: filterBillStatus },
        { label: "Total Invoices", value: filteredRows.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Bill Amount", value: formatAmount(overallTotals.billAmount, undefined, true) },
        { label: "Total Tax Incurred", value: formatAmount(overallTotals.tax, undefined, true) },
        { label: "Total VAT Incurred", value: formatAmount(overallTotals.vat, undefined, true) },
        {
          label: "Grand Net Payable",
          value: formatAmount(overallTotals.total, undefined, true),
          isTotal: true,
          highlight: true,
        },
      ],
      signatures: [
        { role: "Checked By", name: "Billing Executive" },
        { role: "Verified By", name: "Accounts Payable Manager" },
        { role: "Approved By", name: "CFO / Finance Controller" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-background text-foreground font-sans antialiased overflow-hidden">
      <ProcurementSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ProcurementTopbar />

        <main className="flex-1 overflow-y-auto px-4 lg:px-7 py-5 space-y-4">
          {returnTo && (
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 border border-blue-200 text-blue-950 px-4 py-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-600 text-white shadow-xs">
                  <ArrowLeft className="size-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-900">
                      Procurement Dashboard Drill-Down
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-blue-100 text-blue-800 border border-blue-200">
                      Active Filter Applied
                    </span>
                  </div>
                  <p className="text-xs text-blue-700 font-medium mt-0.5">
                    {drillDownInfo ? drillDownInfo : "Detailed supplier bill invoices linked from the dashboard."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate({ to: returnTo as any })}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer self-start sm:self-auto shrink-0"
              >
                <ArrowLeft className="size-3.5" /> Back to Dashboard
              </button>
            </div>
          )}

          {/* Header & Export Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-border/60">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                <h1 className="text-xl font-bold tracking-tight text-foreground">
                  Month-wise Supplier Bill Report
                </h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  Procurement Reports
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Audit monthly invoice payables, discount concessions, withholding tax, and VAT liability.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/70 bg-card hover:bg-muted text-xs font-semibold text-emerald-600 dark:text-emerald-400 transition cursor-pointer shadow-xs"
              >
                <FileSpreadsheet className="size-3.5" />
                <span>Excel</span>
              </button>
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/70 bg-card hover:bg-muted text-xs font-semibold text-blue-600 dark:text-blue-400 transition cursor-pointer shadow-xs"
              >
                <FileText className="size-3.5" />
                <span>CSV</span>
              </button>
              <button
                onClick={handlePrintPDF}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/70 bg-card hover:bg-muted text-xs font-semibold text-amber-600 dark:text-amber-400 transition cursor-pointer shadow-xs"
              >
                <Printer className="size-3.5" />
                <span>PDF / Print</span>
              </button>
            </div>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl border border-border/70 bg-card shadow-xs">
              <span className="text-[11px] font-medium text-muted-foreground">Total Invoices</span>
              <p className="text-lg font-bold mt-1 text-foreground">{filteredRows.length} Bills</p>
              <span className="text-[10px] text-muted-foreground">In active date range</span>
            </div>
            <div className="p-3.5 rounded-xl border border-border/70 bg-card shadow-xs">
              <span className="text-[11px] font-medium text-muted-foreground">Base Bill Amount</span>
              <p className="text-lg font-bold mt-1 text-foreground font-mono">
                {formatAmount(overallTotals.billAmount, undefined, true)}
              </p>
              <span className="text-[10px] text-muted-foreground">Excluding tax/charges</span>
            </div>
            <div className="p-3.5 rounded-xl border border-border/70 bg-card shadow-xs">
              <span className="text-[11px] font-medium text-muted-foreground">Tax & VAT Withheld</span>
              <p className="text-lg font-bold mt-1 text-foreground font-mono">
                {formatAmount(overallTotals.tax + overallTotals.vat, undefined, true)}
              </p>
              <span className="text-[10px] text-amber-600 font-medium">Compliance Total</span>
            </div>
            <div className="p-3.5 rounded-xl border border-border/70 bg-primary/5 border-primary/20 shadow-xs">
              <span className="text-[11px] font-medium text-primary">Grand Payable Total</span>
              <p className="text-lg font-bold mt-1 text-primary font-mono">
                {formatAmount(overallTotals.total, undefined, true)}
              </p>
              <span className="text-[10px] text-muted-foreground">
                Format: {currencyCfg.format}
              </span>
            </div>
          </div>

          {/* Dynamic Filter Section */}
          <div className="p-4 rounded-xl border border-border/70 bg-card/60 backdrop-blur-xs space-y-3 shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Filter className="size-3.5 text-primary" />
                <span>Filter Supplier Bills</span>
              </div>
              <button
                onClick={handleResetFilters}
                className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="size-3" /> Reset
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {/* Company */}
              <ReportMultiSelect
                label="Company"
                options={companies}
                selectedValues={filterCompany}
                onSelectionChange={setFilterCompany}
                placeholder="All Companies"
              />

              {/* Area */}
              <ReportMultiSelect
                label="Area"
                options={areas}
                selectedValues={filterArea}
                onSelectionChange={setFilterArea}
                placeholder="All Areas"
              />

              {/* Supplier */}
              <ReportMultiSelect
                label="Supplier / Vendor"
                options={suppliers}
                selectedValues={filterSupplier}
                onSelectionChange={setFilterSupplier}
                placeholder="All Suppliers"
              />

              {/* Bill Status */}
              <ReportMultiSelect
                label="Bill Status"
                options={["Approved", "Submitted", "Paid", "Pending"]}
                selectedValues={filterBillStatus}
                onSelectionChange={setFilterBillStatus}
                placeholder="All Statuses"
              />

              {/* Bill Type */}
              <ReportMultiSelect
                label="Bill Type"
                options={["Local", "Foreign", "Service", "Work Order"]}
                selectedValues={filterBillType}
                onSelectionChange={setFilterBillType}
                placeholder="All Types"
              />

              {/* PO/WO No */}
              <div>
                <label className="text-[10.5px] font-bold text-muted-foreground uppercase">PO/WO No.</label>
                <input
                  type="text"
                  placeholder="e.g. PO-2026-0089"
                  value={filterPoWo}
                  onChange={(e) => setFilterPoWo(e.target.value)}
                  className="w-full mt-1 h-8 px-2 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-primary outline-none"
                />
              </div>

              {/* From Month */}
              <div>
                <label className="text-[10.5px] font-bold text-muted-foreground uppercase">From Month</label>
                <input
                  type="month"
                  value={fromMonth}
                  onChange={(e) => setFromMonth(e.target.value)}
                  className="w-full mt-1 h-8 px-2 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-primary outline-none"
                />
              </div>

              {/* To Month */}
              <div>
                <label className="text-[10.5px] font-bold text-muted-foreground uppercase">To Month</label>
                <input
                  type="month"
                  value={toMonth}
                  onChange={(e) => setToMonth(e.target.value)}
                  className="w-full mt-1 h-8 px-2 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-primary outline-none"
                />
              </div>
            </div>

            <ReportActiveFilterBadges
              filters={[
                { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany(filterCompany.filter((x) => x !== v)) },
                { label: "Area", values: filterArea, onRemove: (v) => setFilterArea(filterArea.filter((x) => x !== v)) },
                { label: "Supplier", values: filterSupplier, onRemove: (v) => setFilterSupplier(filterSupplier.filter((x) => x !== v)) },
                { label: "Status", values: filterBillStatus, onRemove: (v) => setFilterBillStatus(filterBillStatus.filter((x) => x !== v)) },
                { label: "Type", values: filterBillType, onRemove: (v) => setFilterBillType(filterBillType.filter((x) => x !== v)) },
              ]}
              onClearAll={handleResetFilters}
            />
          </div>

          {/* Grouped Month-wise Supplier Bill Table */}
          <div className="rounded-xl border border-border/70 bg-card overflow-hidden shadow-xs">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-xs text-left border-collapse min-w-[1600px]">
                <thead className="bg-muted text-muted-foreground font-semibold uppercase text-[10.5px] sticky top-0 z-10 backdrop-blur-xs border-b border-border">
                  <tr>
                    <th className="py-2.5 px-3 whitespace-nowrap min-w-[95px]">Month</th>
                    <th className="py-2.5 px-3 whitespace-nowrap min-w-[100px]">Bill Date</th>
                    <th className="py-2.5 px-3 whitespace-nowrap min-w-[130px]">Bill No.</th>
                    <th className="py-2.5 px-3 whitespace-nowrap min-w-[190px]">Supplier / Vendor</th>
                    <th className="py-2.5 px-3 whitespace-nowrap min-w-[125px]">PO/WO No.</th>
                    <th className="py-2.5 px-3 whitespace-nowrap min-w-[125px]">MRR No.</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap min-w-[95px]">Total Qty</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap min-w-[115px]">Bill Amount</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap min-w-[95px]">Discount</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap min-w-[95px]">Tax</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap min-w-[95px]">VAT</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap min-w-[115px]">Other Charges</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap min-w-[130px]">Total Amount</th>
                    <th className="py-2.5 px-3 text-center whitespace-nowrap min-w-[90px]">Status</th>
                    <th className="py-2.5 px-3 text-center whitespace-nowrap min-w-[70px]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {Object.keys(groupedByMonth).length === 0 ? (
                    <tr>
                      <td colSpan={15} className="py-8 text-center text-muted-foreground">
                        No supplier bill records found matching the specified filters.
                      </td>
                    </tr>
                  ) : (
                    Object.entries(groupedByMonth).map(([monthKey, group]) => {
                      const groupQty = group.rows.reduce((s, r) => s + (r.quantity || 0), 0);
                      const groupBillAmt = group.rows.reduce((s, r) => s + r.billAmount, 0);
                      const groupDiscount = group.rows.reduce((s, r) => s + r.discount, 0);
                      const groupTax = group.rows.reduce((s, r) => s + r.tax, 0);
                      const groupVat = group.rows.reduce((s, r) => s + r.vat, 0);
                      const groupOther = group.rows.reduce((s, r) => s + r.otherCharges, 0);
                      const groupTotal = group.rows.reduce((s, r) => s + r.totalAmount, 0);

                      return (
                        <Fragment key={monthKey}>
                          {/* Group Header */}
                          <tr className="bg-primary/5 font-bold text-primary border-t-2 border-primary/20">
                            <td colSpan={15} className="py-2 px-3 text-xs tracking-wide">
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                  <Calendar className="size-3.5 text-primary" />
                                  <span>{group.label}</span>
                                  <span className="text-[10px] font-normal text-muted-foreground">
                                    ({group.rows.length} invoices)
                                  </span>
                                </span>
                                <span className="text-xs font-mono font-bold">
                                  Month Net Payable: {formatAmount(groupTotal, undefined, true)}
                                </span>
                              </div>
                            </td>
                          </tr>

                          {/* Rows */}
                          {group.rows.map((row) => (
                            <tr key={row.id} className="hover:bg-muted/40 transition">
                              <td className="py-2 px-3 text-muted-foreground font-mono text-[11px] whitespace-nowrap">
                                {row.monthLabel}
                              </td>
                              <td className="py-2 px-3 text-foreground whitespace-nowrap">
                                {row.billDate}
                              </td>
                              <td className="py-2 px-3 font-semibold text-primary font-mono whitespace-nowrap">
                                {row.billNo}
                              </td>
                              <td className="py-2 px-3 font-medium text-foreground whitespace-nowrap">
                                {row.supplier}
                              </td>
                              <td className="py-2 px-3 font-mono text-muted-foreground whitespace-nowrap">
                                {row.poWoNo}
                              </td>
                              <td className="py-2 px-3 font-mono text-muted-foreground whitespace-nowrap">
                                {row.mrrNo}
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-semibold text-foreground whitespace-nowrap">
                                {(row.quantity || 0).toLocaleString()}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-foreground font-semibold whitespace-nowrap">
                                {formatAmount(row.billAmount)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-muted-foreground whitespace-nowrap">
                                {formatAmount(row.discount)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-muted-foreground whitespace-nowrap">
                                {formatAmount(row.tax)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-muted-foreground whitespace-nowrap">
                                {formatAmount(row.vat)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-muted-foreground whitespace-nowrap">
                                {formatAmount(row.otherCharges)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-primary whitespace-nowrap">
                                {formatAmount(row.totalAmount)}
                              </td>
                              <td className="py-2 px-3 text-center whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    row.status === "Paid"
                                      ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                                      : row.status === "Approved"
                                      ? "bg-blue-500/10 text-blue-600 border border-blue-500/20"
                                      : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                                  }`}
                                >
                                  {row.status}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-center whitespace-nowrap">
                                <button
                                  onClick={() => setSelectedBillModal(row)}
                                  className="p-1 rounded-md hover:bg-muted text-primary cursor-pointer transition"
                                  title="View Supplier Bill Details"
                                >
                                  <Eye className="size-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}

                          {/* Monthly Subtotal */}
                          <tr className="bg-muted/60 font-bold text-foreground border-b-2 border-border/80">
                            <td colSpan={6} className="py-2 px-3 text-right text-[11px] uppercase tracking-wide whitespace-nowrap">
                              Subtotal for {group.label}:
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-foreground whitespace-nowrap">
                              {groupQty.toLocaleString()}
                            </td>
                            <td className="py-2 px-3 text-right font-mono whitespace-nowrap">{formatAmount(groupBillAmt)}</td>
                            <td className="py-2 px-3 text-right font-mono whitespace-nowrap">{formatAmount(groupDiscount)}</td>
                            <td className="py-2 px-3 text-right font-mono whitespace-nowrap">{formatAmount(groupTax)}</td>
                            <td className="py-2 px-3 text-right font-mono whitespace-nowrap">{formatAmount(groupVat)}</td>
                            <td className="py-2 px-3 text-right font-mono whitespace-nowrap">{formatAmount(groupOther)}</td>
                            <td className="py-2 px-3 text-right font-mono text-primary font-bold whitespace-nowrap">
                              {formatAmount(groupTotal)}
                            </td>
                            <td colSpan={2}></td>
                          </tr>
                        </Fragment>
                      );
                    })
                  )}
                </tbody>

                {/* Overall Grand Total Footer */}
                {filteredRows.length > 0 && (
                  <tfoot className="bg-primary/10 text-foreground font-black border-t-2 border-primary/30 sticky bottom-0">
                    <tr>
                      <td colSpan={6} className="py-3 px-3 text-right text-xs uppercase tracking-wider text-primary whitespace-nowrap">
                        OVERALL GRAND TOTAL:
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-black text-primary whitespace-nowrap">
                        {overallTotals.quantity.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs whitespace-nowrap">
                        {formatAmount(overallTotals.billAmount)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs whitespace-nowrap">
                        {formatAmount(overallTotals.discount)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs whitespace-nowrap">
                        {formatAmount(overallTotals.tax)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs whitespace-nowrap">
                        {formatAmount(overallTotals.vat)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs whitespace-nowrap">
                        {formatAmount(overallTotals.other)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-sm text-primary font-black whitespace-nowrap">
                        {formatAmount(overallTotals.total, undefined, true)}
                      </td>
                      <td colSpan={2} className="py-3 px-3 text-center text-[10px] text-muted-foreground whitespace-nowrap">
                        {filteredRows.length} Bills Total
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            {/* Bottom Info Bar */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-muted/30 border-t border-border text-xs text-muted-foreground">
              <div>
                Showing <span className="font-bold text-foreground">{filteredRows.length}</span> supplier bills across {Object.keys(groupedByMonth).length} months.
              </div>
              <div className="text-[11px] font-mono">
                Currency: <span className="font-bold text-foreground">{currencyCfg.currencyCode}</span> ({currencyCfg.symbol}) | Format: <span className="font-bold text-foreground">{currencyCfg.format}</span>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Supplier Bill Detail Modal */}
      {selectedBillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/40">
              <div className="flex items-center gap-2">
                <Receipt className="size-4 text-primary" />
                <h3 className="font-bold text-sm text-foreground">
                  Supplier Bill Voucher — {selectedBillModal.billNo}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBillModal(null)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Supplier</span>
                  <p className="font-semibold text-foreground text-xs mt-0.5">{selectedBillModal.supplier}</p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Company</span>
                  <p className="font-semibold text-foreground text-xs mt-0.5">{selectedBillModal.company}</p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Bill Date</span>
                  <p className="font-semibold text-foreground text-xs mt-0.5">{selectedBillModal.billDate}</p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Bill Type / Status</span>
                  <p className="font-semibold text-foreground text-xs mt-0.5">{selectedBillModal.billType} ({selectedBillModal.status})</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs border border-border/60 rounded-xl p-3">
                <div><span className="text-muted-foreground">PO/WO Ref:</span> <span className="font-bold font-mono ml-1">{selectedBillModal.poWoNo}</span></div>
                <div><span className="text-muted-foreground">MRR / Receipt:</span> <span className="font-bold font-mono ml-1">{selectedBillModal.mrrNo}</span></div>
              </div>

              <div className="space-y-1.5 rounded-xl bg-primary/5 border border-primary/20 p-3 text-xs">
                <div className="flex justify-between py-0.5 text-muted-foreground">
                  <span>Gross Invoice Amount:</span>
                  <span className="font-mono">{formatAmount(selectedBillModal.billAmount)}</span>
                </div>
                <div className="flex justify-between py-0.5 text-muted-foreground">
                  <span>Discount Allowed:</span>
                  <span className="font-mono">-{formatAmount(selectedBillModal.discount)}</span>
                </div>
                <div className="flex justify-between py-0.5 text-muted-foreground">
                  <span>AIT / Tax Withheld:</span>
                  <span className="font-mono">+{formatAmount(selectedBillModal.tax)}</span>
                </div>
                <div className="flex justify-between py-0.5 text-muted-foreground">
                  <span>VAT (Direct Output):</span>
                  <span className="font-mono">+{formatAmount(selectedBillModal.vat)}</span>
                </div>
                <div className="flex justify-between py-0.5 text-muted-foreground">
                  <span>Other Incidental Charges:</span>
                  <span className="font-mono">+{formatAmount(selectedBillModal.otherCharges)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-primary/20 font-bold text-sm text-primary">
                  <span>Net Payable Amount:</span>
                  <span className="font-mono">{formatAmount(selectedBillModal.totalAmount, undefined, true)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-border bg-muted/20">
              <button
                onClick={() => {
                  setSelectedBillModal(null);
                  navigate({ to: "/procurement-billing-supplier-bill-list" });
                }}
                className="px-3.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-semibold cursor-pointer"
              >
                Go to Bill Register
              </button>
              <button
                onClick={() => setSelectedBillModal(null)}
                className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Print Modal */}
      <StandardPreviewReportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        data={pdfReportData}
      />
    </div>
  );
}
