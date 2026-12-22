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
  MapPin,
  ChevronRight,
  Layers,
  Building2,
  X,
  History,
} from "lucide-react";
import { toast } from "sonner";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import {
  INITIAL_LOCATION_STOCK_DATA,
  LocationStockRow,
  INITIAL_LEDGER_DATA,
  resolveInventoryCompany,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount, getActiveCurrencyConfig } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-location-stock")({
  head: () => ({
    meta: [
      { title: "Location Stock Register — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Rack, shelf, bin, and floor-wise inventory breakdown with physical location hierarchies and stock valuation.",
      },
    ],
  }),
  component: LocationStockRegisterPage,
});

export function LocationStockRegisterPage() {
  const currencyCfg = getActiveCurrencyConfig();

  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterLocationType, setFilterLocationType] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterLocation, setFilterLocation] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedLocationDrilldown, setSelectedLocationDrilldown] = useState<LocationStockRow | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  // Filter options
  const companies = useMemo(
    () => Array.from(new Set(INITIAL_LOCATION_STOCK_DATA.map((l) => resolveInventoryCompany(l)))).sort(),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_LOCATION_STOCK_DATA.map((l) => resolveInventoryArea(l)))).sort(),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_LOCATION_STOCK_DATA.map((l) => l.store))).sort(),
    []
  );
  const locationTypes = ["Rack", "Shelf", "Bin", "Floor"];
  const items = useMemo(
    () => Array.from(new Set(INITIAL_LOCATION_STOCK_DATA.map((l) => l.itemName))).sort(),
    []
  );
  const locations = useMemo(
    () => Array.from(new Set(INITIAL_LOCATION_STOCK_DATA.map((l) => l.locationName || l.locationCode))).sort(),
    []
  );

  const filteredRows = useMemo(() => {
    return INITIAL_LOCATION_STOCK_DATA.filter((row) => {
      if (filterCompany.length > 0 && !filterCompany.includes(resolveInventoryCompany(row))) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterLocationType.length > 0 && !filterLocationType.includes(row.locationType)) return false;
      if (filterItem.length > 0) {
        const matches = filterItem.some(
          (it) => row.itemName === it || row.itemCode === it
        );
        if (!matches) return false;
      }
      if (filterLocation.trim()) {
        const q = filterLocation.toLowerCase().trim();
        const locName = (row.locationName || "").toLowerCase();
        const locCode = row.locationCode.toLowerCase();
        const bin = row.bin.toLowerCase();
        const rack = row.rack.toLowerCase();
        if (!locName.includes(q) && !locCode.includes(q) && !bin.includes(q) && !rack.includes(q)) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.locationCode.toLowerCase().includes(q) ||
          (row.locationName && row.locationName.toLowerCase().includes(q)) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.rack.toLowerCase().includes(q) ||
          row.shelf.toLowerCase().includes(q) ||
          row.bin.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [filterCompany, filterArea, filterStore, filterLocationType, filterItem, filterLocation, searchQuery]);

  const totalQty = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity, 0), [filteredRows]);
  const totalVal = useMemo(() => filteredRows.reduce((s, r) => s + r.stockValue, 0), [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterLocationType([]);
    setFilterItem([]);
    setFilterLocation("");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "Store",
      "Location Code",
      "Rack",
      "Shelf",
      "Bin",
      "Item Code",
      "Item Name",
      "Batch",
      "UOM",
      "Quantity",
      "Unit Cost",
      "Stock Value",
    ];

    const rows = filteredRows.map((r) => [
      r.store,
      r.locationCode,
      r.rack,
      r.shelf,
      r.bin,
      r.itemCode,
      r.itemName,
      r.batch,
      r.uom,
      r.quantity,
      formatAmount(r.unitCost),
      formatAmount(r.stockValue),
    ]);

    exportToCSV("Location_Stock_Register.csv", headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "Store",
      "Location Code",
      "Rack",
      "Shelf",
      "Bin",
      "Item Code",
      "Item Name",
      "Batch",
      "UOM",
      "Quantity",
      "Unit Cost",
      "Stock Value",
    ];

    const rows = filteredRows.map((r) => [
      r.store,
      r.locationCode,
      r.rack,
      r.shelf,
      r.bin,
      r.itemCode,
      r.itemName,
      r.batch,
      r.uom,
      r.quantity,
      formatAmount(r.unitCost),
      formatAmount(r.stockValue),
    ]);

    exportToExcel(
      "Location_Stock_Register.xls",
      "Location Stock Register",
      headers,
      rows,
      [
        { label: "Total Quantity", value: totalQty.toLocaleString() },
        { label: "Total Stock Value", value: formatAmount(totalVal, undefined, true) },
      ]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Store",
      "Rack / Shelf / Bin",
      "Item Name",
      "UOM",
      "Quantity",
      "Stock Value",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      r.store,
      `${r.rack} > ${r.shelf} > ${r.bin}`,
      `${r.itemName} (${r.itemCode})`,
      r.uom,
      r.quantity,
      formatAmount(r.stockValue),
    ]);

    setPdfReportData({
      reportTitle: "LOCATION STOCK REGISTER",
      documentNumber: `LOC-REP-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: "Pakiza Group of Industries",
      department: "Warehouse & Physical Location Storage",
      metadata: [
        { label: "Store Filter", value: filterStore },
        { label: "Location Type", value: filterLocationType },
        { label: "Total Locations", value: filteredRows.length },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Bin Qty", value: totalQty.toLocaleString() },
        { label: "Total Value", value: formatAmount(totalVal, undefined, true), isTotal: true, highlight: true },
      ],
      signatures: [
        { role: "Warehouse Bin In-Charge", name: "Location Controller" },
        { role: "Store Manager", name: "Central Warehouse" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to location stock records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search rack, shelf, bin, location..."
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
            icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
            options={stores}
            selectedValues={filterStore}
            onSelectionChange={setFilterStore}
            placeholder="All Stores"
          />

          <ReportMultiSelect
            label="Location Type"
            icon={<Layers className="w-3.5 h-3.5 text-blue-600" />}
            options={locationTypes}
            selectedValues={filterLocationType}
            onSelectionChange={setFilterLocationType}
            placeholder="All Types"
          />

          <ReportMultiSelect
            label="Item"
            options={items}
            selectedValues={filterItem}
            onSelectionChange={setFilterItem}
            placeholder="All Items"
          />

          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1 select-none">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              Location
            </label>
            <input
              type="text"
              list="loc-locations-list"
              placeholder="Search location..."
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
            <datalist id="loc-locations-list">
              {locations.map((loc) => (
                <option key={String(loc)} value={String(loc)} />
              ))}
            </datalist>
          </div>
        </div>
      }
      activeFilterBadges={
        <ReportActiveFilterBadges
          groups={[
            { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany((p) => p.filter((x) => x !== v)), color: "blue" },
            { label: "Area", values: filterArea, onRemove: (v) => setFilterArea((p) => p.filter((x) => x !== v)), color: "indigo" },
            { label: "Store", values: filterStore, onRemove: (v) => setFilterStore((p) => p.filter((x) => x !== v)), color: "purple" },
            { label: "Type", values: filterLocationType, onRemove: (v) => setFilterLocationType((p) => p.filter((x) => x !== v)), color: "indigo" },
            { label: "Item", values: filterItem, onRemove: (v) => setFilterItem((p) => p.filter((x) => x !== v)), color: "emerald" },
          ]}
          onClearAll={() => {
            setFilterCompany([]);
            setFilterArea([]);
            setFilterStore([]);
            setFilterLocationType([]);
            setFilterItem([]);
          }}
        />
      }
      modals={
        <>
          {selectedLocationDrilldown && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <div className="bg-card border border-border rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/40">
                  <div className="flex items-center gap-2">
                    <History className="size-4 text-primary" />
                    <h3 className="font-bold text-sm text-foreground">
                      Stock Movement History — {selectedLocationDrilldown.itemName}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedLocationDrilldown(null)}
                    className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="p-5 space-y-3 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-muted/30 border border-border/60">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Item & Code</span>
                      <p className="font-semibold text-foreground mt-0.5">{selectedLocationDrilldown.itemName} ({selectedLocationDrilldown.itemCode})</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Location</span>
                      <p className="font-semibold text-primary mt-0.5">{selectedLocationDrilldown.locationName || selectedLocationDrilldown.locationCode}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Current Balance</span>
                      <p className="font-mono font-bold text-foreground mt-0.5">{selectedLocationDrilldown.quantity} {selectedLocationDrilldown.uom}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border overflow-hidden">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[10px] uppercase tracking-wider select-none">
                        <tr>
                          <th className="py-2 px-3">Date</th>
                          <th className="py-2 px-3">Transaction</th>
                          <th className="py-2 px-3">Reference</th>
                          <th className="py-2 px-3 text-right">In Qty</th>
                          <th className="py-2 px-3 text-right">Out Qty</th>
                          <th className="py-2 px-3 text-right">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {(() => {
                          const ledgerRows = INITIAL_LEDGER_DATA.filter((l) => l.itemCode === selectedLocationDrilldown.itemCode);
                          const rows = ledgerRows.length > 0 ? ledgerRows : [
                            { id: "h1", date: "2026-09-01", transactionType: "Opening Stock", referenceNo: "OPN-2026-001", inQty: selectedLocationDrilldown.quantity + 50, outQty: 0, balance: selectedLocationDrilldown.quantity + 50 },
                            { id: "h2", date: "2026-09-18", transactionType: "Material Issue", referenceNo: "ISS-2026-088", inQty: 0, outQty: 50, balance: selectedLocationDrilldown.quantity },
                          ];
                          return rows.map((r) => (
                            <tr key={r.id} className="hover:bg-muted/40 transition">
                              <td className="py-2 px-3 text-foreground whitespace-nowrap">{r.date}</td>
                              <td className="py-2 px-3">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                  {r.transactionType}
                                </span>
                              </td>
                              <td className="py-2 px-3 font-mono font-semibold text-primary">{r.referenceNo}</td>
                              <td className="py-2 px-3 text-right font-mono text-emerald-600 font-semibold">{r.inQty > 0 ? `+${r.inQty.toLocaleString()}` : "-"}</td>
                              <td className="py-2 px-3 text-right font-mono text-rose-600 font-semibold">{r.outQty > 0 ? `-${r.outQty.toLocaleString()}` : "-"}</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-foreground">{r.balance.toLocaleString()}</td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                      <tfoot className="bg-slate-50 font-semibold border-t border-slate-200">
                        {(() => {
                          const ledgerRows = INITIAL_LEDGER_DATA.filter((l) => l.itemCode === selectedLocationDrilldown.itemCode);
                          const rows = ledgerRows.length > 0 ? ledgerRows : [
                            { id: "h1", date: "2026-09-01", transactionType: "Opening Stock", referenceNo: "OPN-2026-001", inQty: selectedLocationDrilldown.quantity + 50, outQty: 0, balance: selectedLocationDrilldown.quantity + 50 },
                            { id: "h2", date: "2026-09-18", transactionType: "Material Issue", referenceNo: "ISS-2026-088", inQty: 0, outQty: 50, balance: selectedLocationDrilldown.quantity },
                          ];
                          const totalIn = rows.reduce((s, r) => s + r.inQty, 0);
                          const totalOut = rows.reduce((s, r) => s + r.outQty, 0);
                          return (
                            <tr>
                              <td colSpan={3} className="py-2 px-3 text-right uppercase text-[10.5px] text-muted-foreground font-bold">Total Flow</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-emerald-600">+{totalIn.toLocaleString()}</td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-rose-600">-{totalOut.toLocaleString()}</td>
                              <td className="py-2 px-3 text-right font-mono font-black text-foreground">{selectedLocationDrilldown.quantity.toLocaleString()}</td>
                            </tr>
                          );
                        })()}
                      </tfoot>
                    </table>
                  </div>
                </div>

                <div className="flex justify-end px-5 py-3 border-t border-border bg-muted/20">
                  <button
                    onClick={() => setSelectedLocationDrilldown(null)}
                    className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 cursor-pointer"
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
      <table className="w-full text-xs text-left border-collapse min-w-[1200px]">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider select-none">
          <tr>
            <th className="py-2.5 px-3">Store</th>
            <th className="py-2.5 px-3">Location Name</th>
            <th className="py-2.5 px-3">Item Code & Name</th>
            <th className="py-2.5 px-3">Specification</th>
            <th className="py-2.5 px-3">Brand</th>
            <th className="py-2.5 px-3">Origin</th>
            <th className="py-2.5 px-3">UOM</th>
            <th className="py-2.5 px-3 text-right">Quantity</th>
            <th className="py-2.5 px-3 text-right">Stock Value</th>
            <th className="py-2.5 px-3 text-center">Drill-down</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {filteredRows.length === 0 ? (
            <tr>
              <td colSpan={10} className="py-8 text-center text-muted-foreground">
                No location stock records found.
              </td>
            </tr>
          ) : (
            filteredRows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">{row.store}</td>
                <td className="py-2 px-3 font-medium text-slate-900">
                  <span className="font-semibold text-blue-600 flex items-center gap-1">
                    <MapPin className="size-3 text-blue-600 shrink-0" />
                    {row.locationName || `${row.rack} > ${row.shelf} > ${row.bin}`}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">[{row.locationCode}]</span>
                </td>
                <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                  {row.itemName} <span className="font-mono text-muted-foreground text-[11px]">({row.itemCode})</span>
                </td>
                <td className="py-2 px-3 text-muted-foreground">{row.specification || "-"}</td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.brand || "-"}</td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.origin || "-"}</td>
                <td className="py-2 px-3 text-muted-foreground">{row.uom}</td>
                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                  {row.quantity.toLocaleString()}
                </td>
                <td className="py-2 px-3 text-right font-mono font-bold text-blue-600">
                  {formatAmount(row.stockValue)}
                </td>
                <td className="py-2 px-3 text-center">
                  <button
                    onClick={() => setSelectedLocationDrilldown(row)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold transition cursor-pointer border border-blue-200"
                  >
                    <History className="size-3" />
                    <span>Stock History</span>
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot className="bg-slate-50 font-semibold border-t border-slate-200 sticky bottom-0">
          <tr>
            <td colSpan={7} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px] text-muted-foreground font-bold">
              Total
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
              {totalQty.toLocaleString()}
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-blue-600">
              {formatAmount(totalVal, undefined, true)}
            </td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </InventoryReportLayout>
  );
}
