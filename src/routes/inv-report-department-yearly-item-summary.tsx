import { InventoryReportLayout } from "@/components/inventory/InventoryReportLayout";
import React, { useState, useMemo, useRef, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import {
  FileSpreadsheet,
  Printer,
  Search,
  Filter,
  RotateCcw,
  Calendar,
  Building2,
  ChevronDown,
  X,
  Package,
  Download,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { resolveInventoryArea } from "@/lib/reports-mock-data";
import {
  DepartmentItemUsageRecord,
  getStoredDepartmentItemUsageRecords,
  ALL_USAGE_COMPANIES,
  ALL_USAGE_STORES,
  ALL_USAGE_DEPARTMENTS,
  ALL_USAGE_ITEMS,
} from "@/lib/department-yearly-item-summary-data";
import { MultiSelectDropdownFilter } from "@/components/inventory/MultiSelectDropdownFilter";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";

export const Route = createFileRoute("/inv-report-department-yearly-item-summary")({
  head: () => ({
    meta: [
      { title: "Yearly Department Wise Item Used Summary Report — CRIPTON" },
      {
        name: "description",
        content:
          "Yearly Department Wise Item Used Summary Report showing monthly usage quantities, department groupings, subtotals, and usage percentages.",
      },
    ],
  }),
  component: YearlyDepartmentItemSummaryReportPage,
});

export function YearlyDepartmentItemSummaryReportPage() {
  const [records, setRecords] = useState<DepartmentItemUsageRecord[]>([]);

  // Filter States
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>("2026");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Multi-select dropdown popover state for Companies
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [companySearchText, setCompanySearchText] = useState("");
  const companyDropdownRef = useRef<HTMLDivElement>(null);

  // Multi-select dropdown popover state for Departments
  const [isDeptDropdownOpen, setIsDeptDropdownOpen] = useState(false);
  const [deptSearchText, setDeptSearchText] = useState("");
  const deptDropdownRef = useRef<HTMLDivElement>(null);

  // Multi-select dropdown popover state for Items
  const [isItemDropdownOpen, setIsItemDropdownOpen] = useState(false);
  const [itemSearchText, setItemSearchText] = useState("");
  const itemDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRecords(getStoredDepartmentItemUsageRecords());
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        companyDropdownRef.current &&
        !companyDropdownRef.current.contains(event.target as Node)
      ) {
        setIsCompanyDropdownOpen(false);
      }
      if (
        deptDropdownRef.current &&
        !deptDropdownRef.current.contains(event.target as Node)
      ) {
        setIsDeptDropdownOpen(false);
      }
      if (
        itemDropdownRef.current &&
        !itemDropdownRef.current.contains(event.target as Node)
      ) {
        setIsItemDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCompanyOptions = useMemo(() => {
    if (!companySearchText.trim()) return ALL_USAGE_COMPANIES;
    return ALL_USAGE_COMPANIES.filter((c) =>
      c.toLowerCase().includes(companySearchText.toLowerCase())
    );
  }, [companySearchText]);

  const handleToggleCompany = (company: string) => {
    setSelectedCompanies((prev) =>
      prev.includes(company)
        ? prev.filter((c) => c !== company)
        : [...prev, company]
    );
    setSelectedDepartments([]);
  };

  const handleSelectAllCompanies = () => {
    setSelectedCompanies([...ALL_USAGE_COMPANIES]);
    setSelectedDepartments([]);
  };

  const handleClearAllCompanies = () => {
    setSelectedCompanies([]);
    setSelectedDepartments([]);
  };

  // Distinct department names (filtered by selectedCompanies when applicable)
  const allDepartments = useMemo(() => {
    if (selectedCompanies.length === 0) return ALL_USAGE_DEPARTMENTS;
    const set = new Set(
      records
        .filter((r) => r.company && selectedCompanies.includes(r.company))
        .map((r) => r.department)
    );
    return ALL_USAGE_DEPARTMENTS.filter((d) => set.has(d));
  }, [records, selectedCompanies]);

  // Distinct item names
  const allItems = useMemo(() => {
    return ALL_USAGE_ITEMS;
  }, []);

  // Filtered dropdown options
  const filteredDeptOptions = useMemo(() => {
    if (!deptSearchText.trim()) return allDepartments;
    return allDepartments.filter((d) =>
      d.toLowerCase().includes(deptSearchText.toLowerCase())
    );
  }, [allDepartments, deptSearchText]);

  const filteredItemOptions = useMemo(() => {
    if (!itemSearchText.trim()) return allItems;
    return allItems.filter((it) =>
      it.toLowerCase().includes(itemSearchText.toLowerCase())
    );
  }, [allItems, itemSearchText]);

  // Department multi-select handlers
  const handleToggleDepartment = (dept: string) => {
    setSelectedDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
  };

  const handleSelectAllDepartments = () => {
    setSelectedDepartments([...allDepartments]);
  };

  const handleClearAllDepartments = () => {
    setSelectedDepartments([]);
  };

  // Item multi-select handlers
  const handleToggleItem = (item: string) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSelectAllItems = () => {
    setSelectedItems([...allItems]);
  };

  const handleClearAllItems = () => {
    setSelectedItems([]);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCompanies([]);
    setSelectedAreas([]);
    setSelectedStores([]);
    setSelectedDepartments([]);
    setSelectedItems([]);
    setSelectedYear("2026");
    setSearchQuery("");
    toast.info("All report filters have been reset.");
  };

  // Year factor
  const yearFactor = selectedYear === "2025" ? 0.9 : 1.0;

  // Filter raw records based on user selection
  const filteredRawRecords = useMemo(() => {
    return records
      .filter((r) => {
        // Company multi-select
        if (
          selectedCompanies.length > 0 &&
          (!r.company || !selectedCompanies.includes(r.company))
        ) {
          return false;
        }

        // Area multi-select
        if (
          selectedAreas.length > 0 &&
          !selectedAreas.includes(resolveInventoryArea(r))
        ) {
          return false;
        }

        // Store multi-select
        if (
          selectedStores.length > 0 &&
          (!r.store || !selectedStores.includes(r.store))
        ) {
          return false;
        }

        // Department multi-select
        if (
          selectedDepartments.length > 0 &&
          !selectedDepartments.includes(r.department)
        ) {
          return false;
        }

        // Item multi-select
        if (selectedItems.length > 0 && !selectedItems.includes(r.itemName)) {
          return false;
        }

        // Search text
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchDept = r.department.toLowerCase().includes(q);
          const matchItem = r.itemName.toLowerCase().includes(q);
          if (!matchDept && !matchItem) {
            return false;
          }
        }

        return true;
      })
      .map((r) => {
        const jan = r.jan * yearFactor;
        const feb = r.feb * yearFactor;
        const mar = r.mar * yearFactor;
        const apr = r.apr * yearFactor;
        const may = r.may * yearFactor;
        const jun = r.jun * yearFactor;
        const jul = r.jul * yearFactor;
        const aug = r.aug * yearFactor;
        const sep = r.sep * yearFactor;
        const oct = r.oct * yearFactor;
        const grandTotal =
          jan + feb + mar + apr + may + jun + jul + aug + sep + oct;

        return {
          ...r,
          jan,
          feb,
          mar,
          apr,
          may,
          jun,
          jul,
          aug,
          sep,
          oct,
          grandTotal,
        };
      });
  }, [records, selectedCompanies, selectedAreas, selectedStores, selectedDepartments, selectedItems, selectedYear, searchQuery, yearFactor]);

  // Overall Grand Total of all filtered records
  const overallGrandTotal = useMemo(() => {
    return filteredRawRecords.reduce((sum, r) => sum + r.grandTotal, 0);
  }, [filteredRawRecords]);

  // Group filtered records by Department and calculate subtotals
  const groupedDepartments = useMemo(() => {
    const map = new Map<
      string,
      {
        department: string;
        items: (DepartmentItemUsageRecord & { grandTotal: number; aveUsePct: number })[];
        subtotal: {
          jan: number;
          feb: number;
          mar: number;
          apr: number;
          may: number;
          jun: number;
          jul: number;
          aug: number;
          sep: number;
          oct: number;
          grandTotal: number;
          aveUsePct: number;
        };
      }
    >();

    filteredRawRecords.forEach((r) => {
      if (!map.has(r.department)) {
        map.set(r.department, {
          department: r.department,
          items: [],
          subtotal: {
            jan: 0,
            feb: 0,
            mar: 0,
            apr: 0,
            may: 0,
            jun: 0,
            jul: 0,
            aug: 0,
            sep: 0,
            oct: 0,
            grandTotal: 0,
            aveUsePct: 0,
          },
        });
      }

      const group = map.get(r.department)!;
      const aveUsePct =
        overallGrandTotal > 0 ? (r.grandTotal / overallGrandTotal) * 100 : 0;

      group.items.push({
        ...r,
        aveUsePct,
      });

      group.subtotal.jan += r.jan;
      group.subtotal.feb += r.feb;
      group.subtotal.mar += r.mar;
      group.subtotal.apr += r.apr;
      group.subtotal.may += r.may;
      group.subtotal.jun += r.jun;
      group.subtotal.jul += r.jul;
      group.subtotal.aug += r.aug;
      group.subtotal.sep += r.sep;
      group.subtotal.oct += r.oct;
      group.subtotal.grandTotal += r.grandTotal;
    });

    // Compute aveUsePct for subtotals
    map.forEach((group) => {
      group.subtotal.aveUsePct =
        overallGrandTotal > 0
          ? (group.subtotal.grandTotal / overallGrandTotal) * 100
          : 0;
    });

    return Array.from(map.values());
  }, [filteredRawRecords, overallGrandTotal]);

  // Monthly Grand Totals across all departments
  const monthlyGrandTotals = useMemo(() => {
    const sums = {
      jan: 0,
      feb: 0,
      mar: 0,
      apr: 0,
      may: 0,
      jun: 0,
      jul: 0,
      aug: 0,
      sep: 0,
      oct: 0,
      grandTotal: 0,
    };

    groupedDepartments.forEach((g) => {
      sums.jan += g.subtotal.jan;
      sums.feb += g.subtotal.feb;
      sums.mar += g.subtotal.mar;
      sums.apr += g.subtotal.apr;
      sums.may += g.subtotal.may;
      sums.jun += g.subtotal.jun;
      sums.jul += g.subtotal.jul;
      sums.aug += g.subtotal.aug;
      sums.sep += g.subtotal.sep;
      sums.oct += g.subtotal.oct;
      sums.grandTotal += g.subtotal.grandTotal;
    });

    return sums;
  }, [groupedDepartments]);

  // Top consuming department
  const topDepartment = useMemo(() => {
    if (groupedDepartments.length === 0) return null;
    return [...groupedDepartments].sort(
      (a, b) => b.subtotal.grandTotal - a.subtotal.grandTotal
    )[0];
  }, [groupedDepartments]);

  // Number formatting helpers (No currency suffixes as requested)
  const formatQty = (val: number | undefined | null) => {
    if (val === undefined || val === null || val === 0) return "-";
    return Number(val).toLocaleString("en-US", {
      minimumFractionDigits: val % 1 === 0 ? 0 : 1,
      maximumFractionDigits: 2,
    });
  };

  const formatRate = (val: number | undefined | null) => {
    if (val === undefined || val === null) return "0.00";
    return Number(val).toLocaleString("en-US", {
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  };

  const formatPct = (val: number | undefined | null) => {
    if (val === undefined || val === null || val === 0) return "0.00%";
    return `${val.toFixed(2)}%`;
  };

  // Year short suffix for headers
  const yearSuffix = selectedYear === "2025" ? "'25" : selectedYear === "All" ? "" : "'26";

  // Export to Excel
  const handleExportExcel = () => {
    if (groupedDepartments.length === 0) {
      toast.error("No data available to export.");
      return;
    }

    const headers = [
      "Department Name",
      "Name of Items",
      "Unit",
      "Rate",
      `Jan${yearSuffix}`,
      `Feb${yearSuffix}`,
      `Mar${yearSuffix}`,
      `Apr${yearSuffix}`,
      `May${yearSuffix}`,
      `June${yearSuffix}`,
      `Jul${yearSuffix}`,
      `Aug${yearSuffix}`,
      `Sep${yearSuffix}`,
      `Oct${yearSuffix}`,
      "Grand Total",
      "Ave. Use %",
    ];

    const rows: (string | number)[][] = [];

    groupedDepartments.forEach((g) => {
      g.items.forEach((it, idx) => {
        rows.push([
          idx === 0 ? g.department : "",
          it.itemName,
          it.unit,
          it.rate,
          it.jan || "",
          it.feb || "",
          it.mar || "",
          it.apr || "",
          it.may || "",
          it.jun || "",
          it.jul || "",
          it.aug || "",
          it.sep || "",
          it.oct || "",
          it.grandTotal,
          formatPct(it.aveUsePct),
        ]);
      });

      // Subtotal row
      rows.push([
        `${g.department} Total`,
        "",
        "",
        "",
        g.subtotal.jan || "",
        g.subtotal.feb || "",
        g.subtotal.mar || "",
        g.subtotal.apr || "",
        g.subtotal.may || "",
        g.subtotal.jun || "",
        g.subtotal.jul || "",
        g.subtotal.aug || "",
        g.subtotal.sep || "",
        g.subtotal.oct || "",
        g.subtotal.grandTotal,
        formatPct(g.subtotal.aveUsePct),
      ]);
    });

    // Grand total row
    rows.push([
      "Grand Total",
      "",
      "",
      "",
      monthlyGrandTotals.jan,
      monthlyGrandTotals.feb,
      monthlyGrandTotals.mar,
      monthlyGrandTotals.apr,
      monthlyGrandTotals.may,
      monthlyGrandTotals.jun,
      monthlyGrandTotals.jul,
      monthlyGrandTotals.aug,
      monthlyGrandTotals.sep,
      monthlyGrandTotals.oct,
      monthlyGrandTotals.grandTotal,
      "100.0%",
    ]);

    exportToExcel(
      `Yearly_Department_Wise_Item_Used_Summary_${selectedYear}`,
      `Yearly Department Wise Item Used Summary Report - ${selectedYear}`,
      headers,
      rows,
      [
        { label: "Total Departments", value: groupedDepartments.length },
        { label: "Grand Total Usage Qty", value: formatQty(monthlyGrandTotals.grandTotal) },
      ]
    );
    toast.success("Excel report exported successfully.");
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (groupedDepartments.length === 0) {
      toast.error("No data available to export.");
      return;
    }

    const headers = [
      "Department Name",
      "Name of Items",
      "Unit",
      "Rate",
      `Jan${yearSuffix}`,
      `Feb${yearSuffix}`,
      `Mar${yearSuffix}`,
      `Apr${yearSuffix}`,
      `May${yearSuffix}`,
      `June${yearSuffix}`,
      `Jul${yearSuffix}`,
      `Aug${yearSuffix}`,
      `Sep${yearSuffix}`,
      `Oct${yearSuffix}`,
      "Grand Total",
      "Ave. Use %",
    ];

    const rows: (string | number)[][] = [];

    groupedDepartments.forEach((g) => {
      g.items.forEach((it, idx) => {
        rows.push([
          idx === 0 ? g.department : "",
          it.itemName,
          it.unit,
          it.rate,
          it.jan || "",
          it.feb || "",
          it.mar || "",
          it.apr || "",
          it.may || "",
          it.jun || "",
          it.jul || "",
          it.aug || "",
          it.sep || "",
          it.oct || "",
          it.grandTotal,
          formatPct(it.aveUsePct),
        ]);
      });

      // Subtotal row
      rows.push([
        `${g.department} Total`,
        "",
        "",
        "",
        g.subtotal.jan || "",
        g.subtotal.feb || "",
        g.subtotal.mar || "",
        g.subtotal.apr || "",
        g.subtotal.may || "",
        g.subtotal.jun || "",
        g.subtotal.jul || "",
        g.subtotal.aug || "",
        g.subtotal.sep || "",
        g.subtotal.oct || "",
        g.subtotal.grandTotal,
        formatPct(g.subtotal.aveUsePct),
      ]);
    });

    // Grand total row
    rows.push([
      "Grand Total",
      "",
      "",
      "",
      monthlyGrandTotals.jan,
      monthlyGrandTotals.feb,
      monthlyGrandTotals.mar,
      monthlyGrandTotals.apr,
      monthlyGrandTotals.may,
      monthlyGrandTotals.jun,
      monthlyGrandTotals.jul,
      monthlyGrandTotals.aug,
      monthlyGrandTotals.sep,
      monthlyGrandTotals.oct,
      monthlyGrandTotals.grandTotal,
      "100.0%",
    ]);

    exportToCSV(
      `Yearly_Department_Wise_Item_Used_Summary_${selectedYear}`,
      headers,
      rows
    );
    toast.success("CSV report exported successfully.");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to item usage summary report.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search department, item..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrint}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4 text-xs">
          {/* 0. Company Filter (Multi-Select, Before Store & Department) */}
          <MultiSelectDropdownFilter
            label="Company"
            icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
            options={ALL_USAGE_COMPANIES}
            selectedValues={selectedCompanies}
            onChange={(vals) => {
              setSelectedCompanies(vals);
              setSelectedDepartments([]);
            }}
            placeholder="All Companies"
            searchPlaceholder="Search company..."
            className="lg:col-span-1"
          />

          {/* 0.25 Area Filter */}
          <MultiSelectDropdownFilter
            label="Area"
            icon={<MapPin className="w-3.5 h-3.5 text-blue-600" />}
            options={["PKCL - Savar", "PAL - Gazipur", "PSML - Tongi", "PWFL - Narayanganj"]}
            selectedValues={selectedAreas}
            onChange={setSelectedAreas}
            placeholder="All Areas"
            searchPlaceholder="Search area..."
            className="lg:col-span-1"
          />

          {/* 0.5 Store Filter (Multi-Select, After Company, Before Department) */}
          <MultiSelectDropdownFilter
            label="Store"
            icon={<Package className="w-3.5 h-3.5 text-blue-600" />}
            options={ALL_USAGE_STORES}
            selectedValues={selectedStores}
            onChange={setSelectedStores}
            placeholder="All Stores"
            searchPlaceholder="Search store..."
            className="lg:col-span-1"
          />

          {/* 1. Department Filter */}
          <div className="sm:col-span-2 relative" ref={deptDropdownRef}>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                Department
              </span>
              {selectedDepartments.length > 0 && (
                <span className="text-[11px] font-semibold text-blue-600">
                  {selectedDepartments.length} Selected
                </span>
              )}
            </label>

            <button
              type="button"
              onClick={() => setIsDeptDropdownOpen((prev) => !prev)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 flex items-center justify-between hover:border-blue-500/50 transition shadow-2xs cursor-pointer"
            >
              <span className="truncate pr-2">
                {selectedDepartments.length === 0
                  ? "All Departments (No filter applied)"
                  : selectedDepartments.join(", ")}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            {/* Multi-Select Popover */}
            {isDeptDropdownOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-full min-w-[280px] z-50 bg-white rounded-xl border border-slate-200 shadow-xl p-3 animate-in fade-in zoom-in-95">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={deptSearchText}
                    onChange={(e) => setDeptSearchText(e.target.value)}
                    placeholder="Search department..."
                    className="w-full h-8 pl-8 pr-2 text-xs rounded-lg border border-slate-200 focus:border-blue-600 outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[11px]">
                  <button
                    type="button"
                    onClick={handleSelectAllDepartments}
                    className="text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllDepartments}
                    className="text-slate-500 hover:text-slate-900 hover:underline cursor-pointer"
                  >
                    Clear Selection
                  </button>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1">
                  {filteredDeptOptions.length === 0 ? (
                    <span className="text-slate-400 text-xs block py-2 text-center">
                      No department found
                    </span>
                  ) : (
                    filteredDeptOptions.map((dept) => {
                      const isChecked = selectedDepartments.includes(dept);
                      const count = records.filter(
                        (r) => r.department === dept
                      ).length;
                      return (
                        <label
                          key={dept}
                          className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-xs select-none"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleDepartment(dept)}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 size-3.5 cursor-pointer"
                            />
                            <span
                              className={
                                isChecked
                                  ? "font-bold text-slate-900"
                                  : "text-slate-600"
                              }
                            >
                              {dept}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                            {count} items
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2. Item Filter */}
          <div className="sm:col-span-2 relative" ref={itemDropdownRef}>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-blue-600" />
                Item
              </span>
              {selectedItems.length > 0 && (
                <span className="text-[11px] font-semibold text-blue-600">
                  {selectedItems.length} Selected
                </span>
              )}
            </label>

            <button
              type="button"
              onClick={() => setIsItemDropdownOpen((prev) => !prev)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 flex items-center justify-between hover:border-blue-500/50 transition shadow-2xs cursor-pointer"
            >
              <span className="truncate pr-2">
                {selectedItems.length === 0
                  ? "All Items (No filter applied)"
                  : selectedItems.join(", ")}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            {/* Multi-Select Item Popover */}
            {isItemDropdownOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-full min-w-[280px] z-50 bg-white rounded-xl border border-slate-200 shadow-xl p-3 animate-in fade-in zoom-in-95">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={itemSearchText}
                    onChange={(e) => setItemSearchText(e.target.value)}
                    placeholder="Search item..."
                    className="w-full h-8 pl-8 pr-2 text-xs rounded-lg border border-slate-200 focus:border-blue-600 outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[11px]">
                  <button
                    type="button"
                    onClick={handleSelectAllItems}
                    className="text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllItems}
                    className="text-slate-500 hover:text-slate-900 hover:underline cursor-pointer"
                  >
                    Clear Selection
                  </button>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1">
                  {filteredItemOptions.length === 0 ? (
                    <span className="text-slate-400 text-xs block py-2 text-center">
                      No item found
                    </span>
                  ) : (
                    filteredItemOptions.map((item) => {
                      const isChecked = selectedItems.includes(item);
                      return (
                        <label
                          key={item}
                          className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-xs select-none"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleItem(item)}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 size-3.5 cursor-pointer"
                            />
                            <span
                              className={
                                isChecked
                                  ? "font-bold text-slate-900"
                                  : "text-slate-600"
                              }
                            >
                              {item}
                            </span>
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 3. Year Filter */}
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            >
              <option value="2026">2026 (Active Fiscal Year)</option>
              <option value="2025">2025 (Previous Year)</option>
              <option value="All">All Periods</option>
            </select>
          </div>
        </div>
      }
      activeFilterBadges={
        (selectedDepartments.length > 0 || selectedItems.length > 0) ? (
          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-500 mr-1">
              Active Filters:
            </span>
            {selectedDepartments.map((dept) => (
              <span
                key={dept}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200"
              >
                {dept}
                <button
                  type="button"
                  onClick={() => handleToggleDepartment(dept)}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {selectedItems.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200"
              >
                Item: {item}
                <button
                  type="button"
                  onClick={() => handleToggleItem(item)}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => {
                setSelectedDepartments([]);
                setSelectedItems([]);
                setSearchQuery("");
              }}
              className="text-[11px] text-slate-500 hover:text-red-600 underline ml-2 cursor-pointer font-semibold"
            >
              Clear All
            </button>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-4">
        <table className="w-full text-left text-xs border-collapse min-w-[1300px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold select-none text-[11px] uppercase tracking-wider">
              <th className="py-3 px-4 sticky left-0 bg-slate-50 z-20 whitespace-nowrap min-w-[170px]">
                Department Name
              </th>
              <th className="py-3 px-3 min-w-[230px] whitespace-nowrap">
                Name of Items
              </th>
              <th className="py-3 px-2.5 text-center whitespace-nowrap min-w-[60px]">
                Unit
              </th>
              <th className="py-3 px-3 text-right whitespace-nowrap min-w-[80px]">
                Rate
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                Jan{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                Feb{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                Mar{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                Apr{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                May{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                June{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                Jul{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                Aug{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                Sep{yearSuffix}
              </th>
              <th className="py-3 px-2.5 text-right whitespace-nowrap min-w-[70px]">
                Oct{yearSuffix}
              </th>
              <th className="py-3 px-3.5 text-right font-black bg-slate-100/70 whitespace-nowrap min-w-[95px]">
                Grand Total
              </th>
              <th className="py-3 px-3 text-right whitespace-nowrap min-w-[85px]">
                Ave. Use %
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-slate-800">
            {groupedDepartments.length === 0 ? (
              <tr>
                <td
                  colSpan={16}
                  className="py-12 text-center text-slate-400 text-xs"
                >
                  No department item usage records match the selected filter criteria.
                </td>
              </tr>
            ) : (
              groupedDepartments.map((group) => {
                return (
                  <React.Fragment key={group.department}>
                    {/* Item Rows within Department Group */}
                    {group.items.map((it, itemIdx) => {
                      return (
                        <tr
                          key={it.id}
                          className="hover:bg-slate-50/60 transition-colors"
                        >
                          <td className="py-2.5 px-4 font-semibold text-slate-900 sticky left-0 bg-white z-10 whitespace-nowrap">
                            {itemIdx === 0 ? group.department : ""}
                          </td>
                          <td className="py-2.5 px-3 text-slate-800 whitespace-nowrap">
                            {it.itemName}
                          </td>
                          <td className="py-2.5 px-2.5 text-center text-slate-500 whitespace-nowrap">
                            {it.unit}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatRate(it.rate)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.jan)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.feb)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.mar)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.apr)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.may)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.jun)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.jul)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.aug)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.sep)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatQty(it.oct)}
                          </td>
                          <td className="py-2.5 px-3.5 text-right font-mono font-bold text-slate-900 bg-slate-50/50 whitespace-nowrap">
                            {formatQty(it.grandTotal)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatPct(it.aveUsePct)}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Department Subtotal Row */}
                    <tr className="bg-slate-50/90 font-bold border-t border-b border-slate-200 text-[11.5px]">
                      <td className="py-2.5 px-4 sticky left-0 bg-slate-50 z-10 text-slate-900 whitespace-nowrap">
                        {group.department} Total
                      </td>
                      <td className="py-2.5 px-3"></td>
                      <td className="py-2.5 px-2.5"></td>
                      <td className="py-2.5 px-3"></td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.jan)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.feb)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.mar)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.apr)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.may)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.jun)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.jul)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.aug)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.sep)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatQty(group.subtotal.oct)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono font-bold text-slate-900 bg-slate-100/80 whitespace-nowrap">
                        {formatQty(group.subtotal.grandTotal)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800 whitespace-nowrap">
                        {formatPct(group.subtotal.aveUsePct)}
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })
            )}
          </tbody>

          {groupedDepartments.length > 0 && (
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200 font-bold text-slate-900 text-[11px]">
                <td className="py-3.5 px-4 font-black sticky left-0 bg-slate-50 z-10 uppercase tracking-wide">
                  Grand Total
                </td>
                <td className="py-3.5 px-3"></td>
                <td className="py-3.5 px-2.5"></td>
                <td className="py-3.5 px-3"></td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.jan)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.feb)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.mar)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.apr)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.may)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.jun)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.jul)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.aug)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.sep)}
                </td>
                <td className="py-3.5 px-2.5 text-right font-mono font-bold whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.oct)}
                </td>
                <td className="py-3.5 px-3.5 text-right font-mono font-black text-blue-700 bg-blue-50/50 whitespace-nowrap">
                  {formatQty(monthlyGrandTotals.grandTotal)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-black text-slate-800 whitespace-nowrap">
                  100.0%
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </InventoryReportLayout>
  );
}
