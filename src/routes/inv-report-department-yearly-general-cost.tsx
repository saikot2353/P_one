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
} from "lucide-react";
import { toast } from "sonner";
import {
  DepartmentYearlyCostRecord,
  getStoredYearlyCostRecords,
  ALL_YEARLY_GENERAL_COST_ITEMS,
} from "@/lib/department-yearly-general-cost-data";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";

export const Route = createFileRoute("/inv-report-department-yearly-general-cost")({
  head: () => ({
    meta: [
      { title: "Department Wise Yearly General Cost Report – 2026 — CRIPTON" },
      {
        name: "description",
        content:
          "Department Wise Yearly General Cost Report for 2026 with monthly cost analysis, grand totals, and average percentage calculations.",
      },
    ],
  }),
  component: DepartmentYearlyGeneralCostReportPage,
});

export function DepartmentYearlyGeneralCostReportPage() {
  const [records, setRecords] = useState<DepartmentYearlyCostRecord[]>([]);

  // Filter States
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>("2026");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Sort State
  const [sortField, setSortField] = useState<string>("department");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Multi-select dropdown popover state for Departments
  const [isDeptDropdownOpen, setIsDeptDropdownOpen] = useState(false);
  const [deptSearchText, setDeptSearchText] = useState("");
  const deptDropdownRef = useRef<HTMLDivElement>(null);

  // Multi-select dropdown popover state for Items
  const [isItemDropdownOpen, setIsItemDropdownOpen] = useState(false);
  const [itemSearchText, setItemSearchText] = useState("");
  const itemDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRecords(getStoredYearlyCostRecords());
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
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

  // Distinct department names
  const allDepartments = useMemo(() => {
    return Array.from(new Set(records.map((r) => r.department))).sort();
  }, [records]);

  // Distinct item names
  const allItems = useMemo(() => {
    return ALL_YEARLY_GENERAL_COST_ITEMS;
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
    setSelectedDepartments([]);
    setSelectedItems([]);
    setSelectedYear("2026");
    setSearchQuery("");
    setSortField("department");
    setSortDirection("asc");
    toast.info("All report filters have been reset.");
  };

  // Filtered Records calculation
  const filteredRecords = useMemo(() => {
    const yearFactor = selectedYear === "2025" ? 0.88 : 1.0;

    return records
      .filter((r) => {
        // Department multi-select
        if (
          selectedDepartments.length > 0 &&
          !selectedDepartments.includes(r.department)
        ) {
          return false;
        }

        // Item multi-select: show department if it consumes any of the selected items
        if (selectedItems.length > 0) {
          const hasMatchingItem = r.items?.some((it) => selectedItems.includes(it));
          if (!hasMatchingItem) {
            return false;
          }
        }

        // Search text
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          if (!r.department.toLowerCase().includes(q)) {
            return false;
          }
        }

        return true;
      })
      .map((r) => {
        // If year is adjusted
        if (yearFactor !== 1.0) {
          const jan = r.months.jan * yearFactor;
          const feb = r.months.feb * yearFactor;
          const mar = r.months.mar * yearFactor;
          const apr = r.months.apr * yearFactor;
          const may = r.months.may * yearFactor;
          const jun = r.months.jun * yearFactor;
          const jul = r.months.jul * yearFactor;
          const aug = r.months.aug * yearFactor;
          const sep = r.months.sep * yearFactor;
          const oct = r.months.oct * yearFactor;
          const grandTotal =
            jan + feb + mar + apr + may + jun + jul + aug + sep + oct;
          const avgCost = grandTotal / 10;
          return {
            ...r,
            months: { jan, feb, mar, apr, may, jun, jul, aug, sep, oct },
            grandTotal,
            avgCost,
          };
        }
        return r;
      });
  }, [records, selectedDepartments, selectedItems, selectedYear, searchQuery]);

  // Overall Grand Total of currently filtered records
  const overallGrandTotal = useMemo(() => {
    return filteredRecords.reduce((sum, r) => sum + r.grandTotal, 0);
  }, [filteredRecords]);

  // Records with dynamically computed Average Cost % based on overall grand total
  const processedRecords = useMemo(() => {
    const sorted = [...filteredRecords].sort((a, b) => {
      let valA: any = a.department;
      let valB: any = b.department;

      if (sortField === "department") {
        valA = a.department.toLowerCase();
        valB = b.department.toLowerCase();
      } else if (sortField === "grandTotal") {
        valA = a.grandTotal;
        valB = b.grandTotal;
      } else if (sortField === "avgCost") {
        valA = a.avgCost;
        valB = b.avgCost;
      } else if (sortField === "avgPct") {
        valA = overallGrandTotal > 0 ? a.grandTotal / overallGrandTotal : 0;
        valB = overallGrandTotal > 0 ? b.grandTotal / overallGrandTotal : 0;
      } else if (sortField in a.months) {
        valA = (a.months as any)[sortField] || 0;
        valB = (b.months as any)[sortField] || 0;
      }

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredRecords, sortField, sortDirection, overallGrandTotal]);

  // Monthly Column Totals (Monthly Grand Totals)
  const monthlyTotals = useMemo(() => {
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
      avgCost: 0,
    };

    processedRecords.forEach((r) => {
      sums.jan += r.months.jan;
      sums.feb += r.months.feb;
      sums.mar += r.months.mar;
      sums.apr += r.months.apr;
      sums.may += r.months.may;
      sums.jun += r.months.jun;
      sums.jul += r.months.jul;
      sums.aug += r.months.aug;
      sums.sep += r.months.sep;
      sums.oct += r.months.oct;
      sums.grandTotal += r.grandTotal;
    });

    sums.avgCost = sums.grandTotal / 10;
    return sums;
  }, [processedRecords]);

  // Highest cost department info
  const highestDept = useMemo(() => {
    if (processedRecords.length === 0) return null;
    return [...processedRecords].sort((a, b) => b.grandTotal - a.grandTotal)[0];
  }, [processedRecords]);

  // Number formatting helpers (No 'Tk.' suffix in individual cells)
  const formatCellNumber = (val: number | undefined | null) => {
    if (val === undefined || val === null || isNaN(val)) return "0.00";
    return Number(val).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatPercentage = (grandTotal: number) => {
    if (overallGrandTotal <= 0) return "0.0%";
    const pct = (grandTotal / overallGrandTotal) * 100;
    return `${pct.toFixed(1)}%`;
  };

  // Sort handler (No arrow icons displayed beside headers)
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Year short suffix for headers
  const yearSuffix = selectedYear === "2025" ? "'25" : selectedYear === "All" ? "" : "'26";

  // Export to Excel
  const handleExportExcel = () => {
    if (processedRecords.length === 0) {
      toast.error("No data available to export.");
      return;
    }

    const headers = [
      "Department Name",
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
      "Grand Total Cost",
      "Average Cost %",
      "AVG Cost",
    ];

    const rows = processedRecords.map((r) => [
      r.department,
      r.months.jan.toFixed(2),
      r.months.feb.toFixed(2),
      r.months.mar.toFixed(2),
      r.months.apr.toFixed(2),
      r.months.may.toFixed(2),
      r.months.jun.toFixed(2),
      r.months.jul.toFixed(2),
      r.months.aug.toFixed(2),
      r.months.sep.toFixed(2),
      r.months.oct.toFixed(2),
      r.grandTotal.toFixed(2),
      formatPercentage(r.grandTotal),
      (r.grandTotal / 10).toFixed(2),
    ]);

    // Summary row
    rows.push([
      "Grand Total Cost (Tk.)",
      monthlyTotals.jan.toFixed(2),
      monthlyTotals.feb.toFixed(2),
      monthlyTotals.mar.toFixed(2),
      monthlyTotals.apr.toFixed(2),
      monthlyTotals.may.toFixed(2),
      monthlyTotals.jun.toFixed(2),
      monthlyTotals.jul.toFixed(2),
      monthlyTotals.aug.toFixed(2),
      monthlyTotals.sep.toFixed(2),
      monthlyTotals.oct.toFixed(2),
      monthlyTotals.grandTotal.toFixed(2),
      "100.0%",
      monthlyTotals.avgCost.toFixed(2),
    ]);

    exportToExcel(
      `Department_Wise_Yearly_General_Cost_Report_${selectedYear}`,
      `Department Wise Yearly General Cost Report - ${selectedYear}`,
      headers,
      rows,
      [
        { label: "Total Departments", value: processedRecords.length },
        { label: "Grand Total Cost", value: formatCellNumber(monthlyTotals.grandTotal) },
        { label: "Monthly Average Cost", value: formatCellNumber(monthlyTotals.avgCost) },
      ]
    );
    toast.success("Excel report exported successfully.");
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (processedRecords.length === 0) {
      toast.error("No data available to export.");
      return;
    }

    const headers = [
      "Department Name",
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
      "Grand Total Cost",
      "Average Cost %",
      "AVG Cost",
    ];

    const rows = processedRecords.map((r) => [
      r.department,
      r.months.jan.toFixed(2),
      r.months.feb.toFixed(2),
      r.months.mar.toFixed(2),
      r.months.apr.toFixed(2),
      r.months.may.toFixed(2),
      r.months.jun.toFixed(2),
      r.months.jul.toFixed(2),
      r.months.aug.toFixed(2),
      r.months.sep.toFixed(2),
      r.months.oct.toFixed(2),
      r.grandTotal.toFixed(2),
      formatPercentage(r.grandTotal),
      (r.grandTotal / 10).toFixed(2),
    ]);

    rows.push([
      "Grand Total Cost (Tk.)",
      monthlyTotals.jan.toFixed(2),
      monthlyTotals.feb.toFixed(2),
      monthlyTotals.mar.toFixed(2),
      monthlyTotals.apr.toFixed(2),
      monthlyTotals.may.toFixed(2),
      monthlyTotals.jun.toFixed(2),
      monthlyTotals.jul.toFixed(2),
      monthlyTotals.aug.toFixed(2),
      monthlyTotals.sep.toFixed(2),
      monthlyTotals.oct.toFixed(2),
      monthlyTotals.grandTotal.toFixed(2),
      "100.0%",
      monthlyTotals.avgCost.toFixed(2),
    ]);

    exportToCSV(
      `Department_Wise_Yearly_General_Cost_Report_${selectedYear}`,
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
      onSearch={() => toast.info("Filters applied to department yearly cost report.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search department name..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrint}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-xs">
          {/* 1. Multiple Department Selection */}
          <div className="sm:col-span-2 relative" ref={deptDropdownRef}>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                Department Selection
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
                      const record = records.find((r) => r.department === dept);
                      const count = record ? record.items?.length || 0 : 0;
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
                            <span className={isChecked ? "font-bold text-slate-900" : "text-slate-600"}>
                              {dept}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                            {count}
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2. Multiple Item Selection */}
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
                            <span className={isChecked ? "font-bold text-slate-900" : "text-slate-600"}>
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

          {/* 3. Year Selection */}
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              Report Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            >
              <option value="2026">2026 (Active Fiscal Year)</option>
              <option value="2025">2025 (Previous Year)</option>
              <option value="All">All Fiscal Periods</option>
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
        <table className="w-full text-left text-xs border-collapse min-w-[1200px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold select-none text-[11px] uppercase tracking-wider">
              <th
                className="py-3 px-4 sticky left-0 bg-slate-50 z-10 cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("department")}
              >
                Department Name
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("jan")}
              >
                Jan{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("feb")}
              >
                Feb{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("mar")}
              >
                Mar{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("apr")}
              >
                Apr{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("may")}
              >
                May{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("jun")}
              >
                June{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("jul")}
              >
                Jul{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("aug")}
              >
                Aug{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("sep")}
              >
                Sep{yearSuffix}
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("oct")}
              >
                Oct{yearSuffix}
              </th>
              <th
                className="py-3 px-3.5 text-right font-black bg-slate-100/70 cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("grandTotal")}
              >
                Grand Total Cost
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("avgPct")}
              >
                Average Cost %
              </th>
              <th
                className="py-3 px-3.5 text-right cursor-pointer hover:text-blue-600 transition"
                onClick={() => handleSort("avgCost")}
              >
                AVG Cost
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-slate-800">
            {processedRecords.length === 0 ? (
              <tr>
                <td
                  colSpan={14}
                  className="py-12 text-center text-slate-400 text-xs"
                >
                  No department cost records match the selected filter criteria.
                </td>
              </tr>
            ) : (
              processedRecords.map((r, idx) => (
                <tr
                  key={r.id || r.department}
                  className="hover:bg-slate-50/60 transition-colors"
                >
                  <td className="py-2.5 px-4 font-semibold text-slate-900 sticky left-0 bg-white z-10 whitespace-nowrap">
                    {r.department}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.jan)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.feb)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.mar)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.apr)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.may)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.jun)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.jul)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.aug)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.sep)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                    {formatCellNumber(r.months.oct)}
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-bold text-slate-900 bg-slate-50/50 whitespace-nowrap">
                    {formatCellNumber(r.grandTotal)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-700 whitespace-nowrap">
                    {formatPercentage(r.grandTotal)}
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono text-slate-600 whitespace-nowrap">
                    {formatCellNumber(r.grandTotal / 10)}
                  </td>
                </tr>
              ))
            )}
          </tbody>

          {processedRecords.length > 0 && (
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200 font-bold text-slate-900 text-[11px]">
                <td className="py-3.5 px-4 font-black sticky left-0 bg-slate-50 z-10 uppercase tracking-wide">
                  Grand Total Cost (Tk.)
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.jan)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.feb)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.mar)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.apr)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.may)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.jun)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.jul)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.aug)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.sep)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.oct)}
                </td>
                <td className="py-3.5 px-3.5 text-right font-mono font-black text-blue-700 bg-blue-50/50 whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.grandTotal)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-black text-slate-800 whitespace-nowrap">
                  100.0%
                </td>
                <td className="py-3.5 px-3.5 text-right font-mono font-black text-slate-900 whitespace-nowrap">
                  {formatCellNumber(monthlyTotals.avgCost)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>

        {/* Consolidated Summary Section */}
        {processedRecords.length > 0 && (
          <div className="p-4 sm:p-5 rounded-xl border border-slate-200/80 bg-slate-50/50">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Consolidated Yearly Cost Summary ({selectedYear})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                <span className="text-xs font-medium text-slate-500 block mb-1">
                  Total Active Departments
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {processedRecords.length}
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  out of {records.length} enterprise cost centers
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                <span className="text-xs font-medium text-slate-500 block mb-1">
                  Monitored Time Span
                </span>
                <span className="text-lg font-bold text-slate-900">
                  10 Months
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  Jan{yearSuffix} – Oct{yearSuffix}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                <span className="text-xs font-medium text-slate-500 block mb-1">
                  Top Cost Department
                </span>
                <span className="text-lg font-bold text-slate-900 truncate block">
                  {highestDept ? highestDept.department : "—"}
                </span>
                <span className="text-[11px] font-mono font-semibold text-blue-600 block mt-0.5">
                  {highestDept ? formatCellNumber(highestDept.grandTotal) : "0.00"} ({highestDept ? formatPercentage(highestDept.grandTotal) : "0%"})
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200">
                <span className="text-xs font-medium text-blue-700 block mb-1">
                  Grand Total Cost
                </span>
                <span className="text-lg font-black text-blue-700">
                  {formatCellNumber(monthlyTotals.grandTotal)}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 block mt-0.5">
                  AVG: {formatCellNumber(monthlyTotals.avgCost)} / mo
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </InventoryReportLayout>
  );
}
