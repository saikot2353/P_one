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
  DepartmentGeneralCostRecord,
  getStoredGeneralCostRecords,
  ALL_GENERAL_COST_COMPANIES,
  ALL_GENERAL_COST_STORES,
  ALL_GENERAL_COST_CATEGORIES,
  ALL_GENERAL_COST_GROUPS,
} from "@/lib/department-general-cost-data";
import { MultiSelectDropdownFilter } from "@/components/inventory/MultiSelectDropdownFilter";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";

export const Route = createFileRoute("/inv-report-department-general-cost")({
  head: () => ({
    meta: [
      { title: "Department Wise Cost Report — CRIPTON" },
      {
        name: "description",
        content:
          "Department Wise General Cost Report with multi-department selection, item filtering, date range filtering, and consolidated summary.",
      },
    ],
  }),
  component: DepartmentGeneralCostReportPage,
});

export function DepartmentGeneralCostReportPage() {
  const [records, setRecords] = useState<DepartmentGeneralCostRecord[]>([]);

  // Filters State
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>("2026");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [searchItemName, setSearchItemName] = useState<string>("");

  // Sort State
  const [sortField, setSortField] = useState<keyof DepartmentGeneralCostRecord>("sl");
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
    setRecords(getStoredGeneralCostRecords());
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

  // Distinct options
  const allDepartments = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.department) set.add(r.department);
    });
    return Array.from(set).sort();
  }, [records]);

  const allItems = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.itemName) set.add(r.itemName);
    });
    return Array.from(set).sort();
  }, [records]);

  const allYears = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.year) set.add(String(r.year));
    });
    return Array.from(set).sort().reverse();
  }, [records]);

  // Department multi-select helpers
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

  // Item multi-select helpers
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
    setSelectedCategories([]);
    setSelectedGroups([]);
    setSelectedDepartments([]);
    setSelectedItems([]);
    setSelectedYear("2026");
    setFromDate("");
    setToDate("");
    setSearchItemName("");
    setSortField("sl");
    setSortDirection("asc");
    toast.info("All report filters have been reset.");
  };

  // Filtered & Sorted Records
  const filteredRecords = useMemo(() => {
    return records
      .filter((r) => {
        // Company Filter (Multiple selection)
        if (
          selectedCompanies.length > 0 &&
          (!r.company || !selectedCompanies.includes(r.company))
        ) {
          return false;
        }

        // Area Filter (Multiple selection)
        if (
          selectedAreas.length > 0 &&
          !selectedAreas.includes(resolveInventoryArea(r))
        ) {
          return false;
        }

        // Store Filter (Multiple selection)
        if (
          selectedStores.length > 0 &&
          (!r.store || !selectedStores.includes(r.store))
        ) {
          return false;
        }

        // Item Category Filter (Multiple selection)
        if (
          selectedCategories.length > 0 &&
          (!r.itemCategory || !selectedCategories.includes(r.itemCategory))
        ) {
          return false;
        }

        // Item Group Filter (Multiple selection)
        if (
          selectedGroups.length > 0 &&
          (!r.itemGroup || !selectedGroups.includes(r.itemGroup))
        ) {
          return false;
        }

        // Department Filter (Multiple selection)
        if (
          selectedDepartments.length > 0 &&
          !selectedDepartments.includes(r.department)
        ) {
          return false;
        }

        // Item Filter (Multiple selection)
        if (
          selectedItems.length > 0 &&
          !selectedItems.includes(r.itemName)
        ) {
          return false;
        }

        // Year Filter
        if (selectedYear !== "All" && String(r.year) !== selectedYear) {
          return false;
        }

        // Date Range
        if (fromDate && r.date < fromDate) {
          return false;
        }
        if (toDate && r.date > toDate) {
          return false;
        }

        // Search Item Name / Department
        if (searchItemName.trim()) {
          const q = searchItemName.toLowerCase().trim();
          const matchItem = r.itemName.toLowerCase().includes(q);
          const matchDept = r.department.toLowerCase().includes(q);
          const matchSl = String(r.sl).includes(q);
          if (!matchItem && !matchDept && !matchSl) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        let valA: any = a[sortField];
        let valB: any = b[sortField];

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
  }, [
    records,
    selectedCompanies,
    selectedAreas,
    selectedStores,
    selectedCategories,
    selectedGroups,
    selectedDepartments,
    selectedItems,
    selectedYear,
    fromDate,
    toDate,
    searchItemName,
    sortField,
    sortDirection,
  ]);

  // Summary Totals
  const summaryTotals = useMemo(() => {
    const totalItems = filteredRecords.length;
    const totalQty = filteredRecords.reduce((sum, r) => sum + (r.generalQty || 0), 0);
    const totalCost = filteredRecords.reduce((sum, r) => sum + (r.totalCost || 0), 0);

    return {
      totalItems,
      totalQty,
      totalCost,
    };
  }, [filteredRecords]);

  // Sort handler
  const handleSort = (field: keyof DepartmentGeneralCostRecord) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Export to Excel
  const handleExportExcel = () => {
    if (filteredRecords.length === 0) {
      toast.error("No data available to export.");
      return;
    }
    const headers = [
      "Department Name",
      "Name of Items",
      "Issue Qty",
      "Unit Rate",
      "Total Value",
    ];
    const rows = filteredRecords.map((r) => [
      r.department,
      r.itemName,
      r.generalQty,
      r.rate.toFixed(2),
      r.totalCost.toFixed(2),
    ]);

    exportToExcel(
      `Department_Wise_General_Cost_Report_${selectedYear || "All"}`,
      `Department Wise General Cost Report-${selectedYear || "2026"}`,
      headers,
      rows,
      [
        { label: "Total Number of Items", value: summaryTotals.totalItems },
        { label: "Total Issue Quantity", value: summaryTotals.totalQty.toFixed(2) },
        { label: "Grand Total Value", value: summaryTotals.totalCost.toFixed(2) },
      ]
    );
    toast.success("Excel report exported successfully.");
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredRecords.length === 0) {
      toast.error("No data available to export.");
      return;
    }
    const headers = [
      "Department Name",
      "Name of Items",
      "Issue Qty",
      "Unit Rate",
      "Total Value",
    ];
    const rows = filteredRecords.map((r) => [
      r.department,
      r.itemName,
      r.generalQty,
      r.rate.toFixed(2),
      r.totalCost.toFixed(2),
    ]);

    exportToCSV(`Department_Wise_General_Cost_Report_${selectedYear || "All"}`, headers, rows);
    toast.success("CSV report exported successfully.");
  };

  const handlePrint = () => {
    window.print();
  };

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

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to department general cost report.")}
      onReset={handleResetFilters}
      searchTerm={searchItemName}
      onSearchTermChange={setSearchItemName}
      searchPlaceholder="Search by item name, department, or keyword..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrint}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-xs">
          {/* 0. Company Multi-Select */}
          <MultiSelectDropdownFilter
            label="Company"
            icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
            options={ALL_GENERAL_COST_COMPANIES}
            selectedValues={selectedCompanies}
            onChange={setSelectedCompanies}
            placeholder="All Companies"
            searchPlaceholder="Search company..."
          />

          {/* 0.05 Area Multi-Select */}
          <MultiSelectDropdownFilter
            label="Area"
            icon={<MapPin className="w-3.5 h-3.5 text-blue-600" />}
            options={["PKCL - Savar", "PAL - Gazipur", "PSML - Tongi", "PWFL - Narayanganj"]}
            selectedValues={selectedAreas}
            onChange={setSelectedAreas}
            placeholder="All Areas"
            searchPlaceholder="Search area..."
          />

          {/* 0.1 Store Multi-Select */}
          <MultiSelectDropdownFilter
            label="Store"
            icon={<Package className="w-3.5 h-3.5 text-blue-600" />}
            options={ALL_GENERAL_COST_STORES}
            selectedValues={selectedStores}
            onChange={setSelectedStores}
            placeholder="All Stores"
            searchPlaceholder="Search store..."
          />

          {/* 0.2 Item Category Multi-Select */}
          <MultiSelectDropdownFilter
            label="Item Category"
            icon={<Filter className="w-3.5 h-3.5 text-blue-600" />}
            options={ALL_GENERAL_COST_CATEGORIES}
            selectedValues={selectedCategories}
            onChange={setSelectedCategories}
            placeholder="All Categories"
            searchPlaceholder="Search category..."
          />

          {/* 0.3 Item Group Multi-Select */}
          <MultiSelectDropdownFilter
            label="Item Group"
            icon={<Package className="w-3.5 h-3.5 text-blue-600" />}
            options={ALL_GENERAL_COST_GROUPS}
            selectedValues={selectedGroups}
            onChange={setSelectedGroups}
            placeholder="All Groups"
            searchPlaceholder="Search group..."
          />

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
                      const count = records.filter((r) => r.department === dept).length;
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
                      const count = records.filter((r) => r.itemName === item).length;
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

          {/* 3. Year Filter */}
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
              <option value="All">All Years</option>
              {allYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Date Range: From Date */}
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>

          {/* 5. Date Range: To Date */}
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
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
              onClick={handleResetFilters}
              className="text-[11px] text-slate-500 hover:text-red-600 underline ml-2 cursor-pointer font-semibold"
            >
              Clear All
            </button>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-4">
        <table className="w-full text-xs text-left border-collapse min-w-[900px] print:min-w-0">
          <thead className="bg-slate-50 text-slate-700 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200 select-none">
            <tr>
              <th
                onClick={() => handleSort("department")}
                className="py-3 px-3.5 border-r border-slate-200 min-w-[180px] cursor-pointer hover:bg-slate-100 transition"
              >
                Department Name
              </th>
              <th
                onClick={() => handleSort("itemName")}
                className="py-3 px-3.5 border-r border-slate-200 min-w-[320px] cursor-pointer hover:bg-slate-100 transition"
              >
                Name of Items
              </th>
              <th
                onClick={() => handleSort("generalQty")}
                className="py-3 px-3.5 border-r border-slate-200 text-right min-w-[130px] cursor-pointer hover:bg-slate-100 transition"
              >
                Issue Qty
              </th>
              <th
                onClick={() => handleSort("rate")}
                className="py-3 px-3.5 border-r border-slate-200 text-right min-w-[130px] cursor-pointer hover:bg-slate-100 transition"
              >
                Unit Rate
              </th>
              <th
                onClick={() => handleSort("totalCost")}
                className="py-3 px-3.5 text-right min-w-[160px] cursor-pointer hover:bg-slate-100 transition"
              >
                Total Value
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-400">
                  <div className="max-w-sm mx-auto space-y-2">
                    <span className="text-sm font-bold block text-slate-700">
                      No matching general cost records found
                    </span>
                    <span className="text-xs text-slate-400 block">
                      Try clearing filters or selecting another department or item.
                    </span>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-2 px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredRecords.map((row, idx) => (
                <tr
                  key={row.id || `${row.sl}-${idx}`}
                  className="hover:bg-slate-50/60 transition-colors border-b border-slate-100"
                >
                  <td className="py-2.5 px-3.5 border-r border-slate-100 font-bold text-slate-900">
                    {row.department}
                  </td>
                  <td className="py-2.5 px-3.5 border-r border-slate-100 text-slate-800 font-medium">
                    {row.itemName}
                  </td>
                  <td className="py-2.5 px-3.5 border-r border-slate-100 text-right font-mono font-medium text-slate-800">
                    {row.generalQty.toLocaleString("en-US", {
                      minimumFractionDigits: row.generalQty % 1 !== 0 ? 2 : 0,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-2.5 px-3.5 border-r border-slate-100 text-right font-mono font-medium text-slate-800">
                    {row.rate.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono font-bold text-slate-900">
                    {row.totalCost.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>

          {filteredRecords.length > 0 && (
            <tfoot className="bg-slate-50 font-bold border-t-2 border-slate-200 text-slate-900">
              <tr>
                <td
                  colSpan={2}
                  className="py-3.5 px-3.5 border-r border-slate-200 text-right text-xs uppercase tracking-wider text-blue-700 font-black"
                >
                  CONSOLIDATED SUMMARY (TOTAL ITEMS: {summaryTotals.totalItems})
                </td>
                <td className="py-3.5 px-3.5 border-r border-slate-200 text-right font-mono font-black text-xs text-slate-900">
                  {summaryTotals.totalQty.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td className="py-3.5 px-3.5 border-r border-slate-200 text-right text-xs uppercase tracking-wider text-slate-500 font-semibold">
                  Grand Total:
                </td>
                <td className="py-3.5 px-3.5 text-right font-mono text-sm font-black text-blue-700">
                  {summaryTotals.totalCost.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </InventoryReportLayout>
  );
}
