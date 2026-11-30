import React from "react";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import {
  SlidersHorizontal,
  Search,
  RotateCcw,
  FileSpreadsheet,
  FileText,
} from "lucide-react";

export interface InventoryReportLayoutProps {
  filterFields: React.ReactNode;
  onSearch: () => void;
  onReset: () => void;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  searchPlaceholder?: string;
  onExportExcel: () => void;
  onExportPdf?: () => void;
  activeFilterBadges?: React.ReactNode;
  children: React.ReactNode;
  modals?: React.ReactNode;
}

export function InventoryReportLayout({
  filterFields,
  onSearch,
  onReset,
  searchTerm,
  onSearchTermChange,
  searchPlaceholder = "Search...",
  onExportExcel,
  onExportPdf,
  activeFilterBadges,
  children,
  modals,
}: InventoryReportLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-100/40 font-sans">
      {/* Sidebar (Hidden during print) */}
      <div className="print:hidden">
        <InventorySidebar />
      </div>

      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        {/* Topbar (Hidden during print) */}
        <div className="print:hidden">
          <InventoryTopbar />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-4 print:p-0 print:bg-white print:overflow-visible">
          <div className="max-w-[1850px] mx-auto space-y-4">
            {/* CONTAINER 1: SEARCH & FILTER CRITERIA */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4 print:hidden">
              {/* Header with blue filter icon & blue uppercase text */}
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-600 border-b border-slate-100 pb-3">
                <SlidersHorizontal className="size-4 text-blue-600" />
                <span>SEARCH &amp; FILTER CRITERIA</span>
              </div>

              {/* Filter Form Controls */}
              <div className="space-y-4 text-xs">
                {filterFields}
              </div>

              {/* Active Filter Badges */}
              {activeFilterBadges && (
                <div className="pt-1">
                  {activeFilterBadges}
                </div>
              )}

              {/* Action Buttons Row: SEARCH REPORT + Reset */}
              <div className="flex justify-end items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onSearch}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider transition-all shadow-xs flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Search className="size-3.5" />
                  <span>SEARCH REPORT</span>
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  title="Reset Filters"
                  className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-all cursor-pointer active:scale-95"
                >
                  <RotateCcw className="size-4" />
                </button>
              </div>
            </div>

            {/* CONTAINER 2: REPORT TOOLBAR */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 px-5 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
              {/* Left Side: Table Instant Search */}
              <div className="relative w-full sm:w-80">
                <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => onSearchTermChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-800"
                />
              </div>

              {/* Right Side: Export Buttons (Excel green, PDF red) */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={onExportExcel}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-300 bg-emerald-50/60 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                >
                  <FileSpreadsheet className="size-4" />
                  <span>EXCEL</span>
                </button>
                <button
                  type="button"
                  onClick={onExportPdf || (() => window.print())}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 bg-rose-50/60 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                >
                  <FileText className="size-4" />
                  <span>PDF</span>
                </button>
              </div>
            </div>

            {/* CONTAINER 3: REPORT DATA TABLE */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden print:border-none print:shadow-none">
              <div className="overflow-x-auto">
                {children}
              </div>
            </div>
          </div>
        </main>
      </div>

      {modals}
    </div>
  );
}
