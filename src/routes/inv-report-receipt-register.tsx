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
  Package,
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
  resolveInventoryCompany,
  resolveInventoryArea,
} from "@/lib/reports-mock-data";
import { formatAmount } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-receipt-register")({
  head: () => ({
    meta: [
      { title: "Item Receipt Register — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Consolidated register of all incoming inventory across MRR, direct purchases, transfer receiving, store returns, opening stock, and positive adjustments.",
      },
    ],
  }),
  component: ItemReceiptRegisterPage,
});

export function ItemReceiptRegisterPage() {
  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterSupplier, setFilterSupplier] = useState<string[]>([]);
  const [filterReceiptType, setFilterReceiptType] = useState<string[]>([]);
  const [filterBatch, setFilterBatch] = useState("");
  const [fromDate, setFromDate] = useState("2026-09-01");
  const [toDate, setToDate] = useState("2026-10-31");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedReceiptModal, setSelectedReceiptModal] = useState<ItemReceiptRow | null>(null);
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
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => resolveInventoryCompany(r)))).sort(),
    []
  );
  const areas = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => resolveInventoryArea(r)))).sort(),
    []
  );
  const items = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.itemName))).sort(),
    []
  );
  const stores = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.store))).sort(),
    []
  );
  const suppliers = useMemo(
    () => Array.from(new Set(INITIAL_RECEIPT_REGISTER_DATA.map((r) => r.supplier))).sort(),
    []
  );

  const filteredRows = useMemo(() => {
    return INITIAL_RECEIPT_REGISTER_DATA.filter((row) => {
      if (filterCompany.length > 0 && !filterCompany.includes(resolveInventoryCompany(row))) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea(row))) return false;
      if (filterItem.length > 0) {
        const matches = filterItem.some(
          (it) => row.itemName === it || row.itemCode === it
        );
        if (!matches) return false;
      }
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;
      if (filterSupplier.length > 0 && !filterSupplier.includes(row.supplier)) return false;
      if (filterReceiptType.length > 0 && !filterReceiptType.includes(row.receiptType)) return false;
      if (filterBatch.trim() && !row.batch.toLowerCase().includes(filterBatch.toLowerCase().trim()))
        return false;

      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.reference.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.supplier.toLowerCase().includes(q) ||
          row.store.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [filterCompany, filterArea, filterItem, filterStore, filterSupplier, filterReceiptType, filterBatch, fromDate, toDate, searchQuery]);

  const totalQty = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity, 0), [filteredRows]);
  const totalVal = useMemo(() => filteredRows.reduce((s, r) => s + r.quantity * (r.unitPrice || 0), 0), [filteredRows]);

  const handleResetFilters = () => {
    setFilterCompany([]);
    setFilterArea([]);
    setFilterItem([]);
    setFilterStore([]);
    setFilterSupplier([]);
    setFilterReceiptType([]);
    setFilterBatch("");
    setFromDate("2026-09-01");
    setToDate("2026-10-31");
    setSearchQuery("");
    toast.info("Filters reset");
  };

  const handleExportCSV = () => {
    const headers = [
      "Date",
      "Receipt Type",
      "Reference",
      "Supplier / Source",
      "Store",
      "Item Code",
      "Item Name",
      "Batch",
      "Location",
      "Quantity",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.date,
      r.receiptType,
      r.reference,
      r.supplier,
      r.store,
      r.itemCode,
      r.itemName,
      r.batch,
      r.location,
      r.quantity,
      r.status,
    ]);

    exportToCSV(`Item_Receipt_Register_${fromDate}_to_${toDate}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "Date",
      "Receipt Type",
      "Reference",
      "Supplier / Source",
      "Store",
      "Item Code",
      "Item Name",
      "Batch",
      "Location",
      "Quantity",
      "Status",
    ];

    const rows = filteredRows.map((r) => [
      r.date,
      r.receiptType,
      r.reference,
      r.supplier,
      r.store,
      r.itemCode,
      r.itemName,
      r.batch,
      r.location,
      r.quantity,
      r.status,
    ]);

    exportToExcel(
      `Item_Receipt_Register_${fromDate}_to_${toDate}.xls`,
      "Item Receipt Register",
      headers,
      rows,
      [{ label: "Total Quantity Received", value: totalQty.toLocaleString() }]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Date",
      "Type",
      "Reference",
      "Supplier / Source",
      "Store",
      "Item",
      "Qty",
      "Status",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      r.date,
      r.receiptType,
      r.reference,
      r.supplier,
      r.store,
      `${r.itemName} (${r.itemCode})`,
      r.quantity,
      r.status,
    ]);

    setPdfReportData({
      reportTitle: "ITEM RECEIPT REGISTER",
      documentNumber: `REC-REP-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: "Pakiza Group of Industries",
      department: "Material Inward & Store Receiving",
      metadata: [
        { label: "Date Range", value: `${fromDate} to ${toDate}` },
        { label: "Total Receipts", value: filteredRows.length },
      ],
      tableHeaders,
      tableRows,
      financials: [{ label: "Total Inward Quantity", value: totalQty.toLocaleString(), highlight: true }],
      signatures: [
        { role: "Receiving In-Charge", name: "Store QA Officer" },
        { role: "Audit Verification", name: "Internal Audit" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to item receipt records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by reference, item, supplier, store, batch..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrintPDF}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-4">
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
            label="Item"
            options={items}
            selectedValues={filterItem}
            onSelectionChange={setFilterItem}
            placeholder="All Items"
          />

          <ReportMultiSelect
            label="Store"
            options={stores}
            selectedValues={filterStore}
            onSelectionChange={setFilterStore}
            placeholder="All Stores"
          />

          <ReportMultiSelect
            label="Supplier / Source"
            options={suppliers}
            selectedValues={filterSupplier}
            onSelectionChange={setFilterSupplier}
            placeholder="All Sources"
          />

          <ReportMultiSelect
            label="Receipt Type"
            options={receiptTypes}
            selectedValues={filterReceiptType}
            onSelectionChange={setFilterReceiptType}
            placeholder="All 6 Types"
          />

          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 select-none">Batch</label>
            <input
              type="text"
              placeholder="Filter batch..."
              value={filterBatch}
              onChange={(e) => setFilterBatch(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>

          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 select-none">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>

          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 select-none">To Date</label>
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
        <ReportActiveFilterBadges
          groups={[
            { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany((p) => p.filter((x) => x !== v)), color: "blue" },
            { label: "Area", values: filterArea, onRemove: (v) => setFilterArea((p) => p.filter((x) => x !== v)), color: "indigo" },
            { label: "Item", values: filterItem, onRemove: (v) => setFilterItem((p) => p.filter((x) => x !== v)), color: "emerald" },
            { label: "Store", values: filterStore, onRemove: (v) => setFilterStore((p) => p.filter((x) => x !== v)), color: "purple" },
            { label: "Supplier", values: filterSupplier, onRemove: (v) => setFilterSupplier((p) => p.filter((x) => x !== v)), color: "indigo" },
            { label: "Type", values: filterReceiptType, onRemove: (v) => setFilterReceiptType((p) => p.filter((x) => x !== v)), color: "rose" },
          ]}
          onClearAll={() => {
            setFilterCompany([]);
            setFilterArea([]);
            setFilterItem([]);
            setFilterStore([]);
            setFilterSupplier([]);
            setFilterReceiptType([]);
          }}
        />
      }
      modals={
        <>
          {selectedReceiptModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/40">
                  <div className="flex items-center gap-2">
                    <ArrowDownLeft className="size-4 text-emerald-600" />
                    <h3 className="font-bold text-sm text-foreground">
                      Receipt Voucher — {selectedReceiptModal.reference}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedReceiptModal(null)}
                    className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Source / Type</span>
                      <p className="font-bold text-primary text-xs mt-0.5">{selectedReceiptModal.receiptType}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Receipt Date</span>
                      <p className="font-semibold text-foreground text-xs mt-0.5">{selectedReceiptModal.date}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Supplier / Sender</span>
                      <p className="font-semibold text-foreground text-xs mt-0.5">{selectedReceiptModal.supplier}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Target Store</span>
                      <p className="font-semibold text-foreground text-xs mt-0.5">{selectedReceiptModal.store}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Item Received</span>
                      <p className="font-bold text-foreground text-sm mt-0.5">{selectedReceiptModal.itemName}</p>
                      <p className="text-[11px] text-muted-foreground font-mono">Code: {selectedReceiptModal.itemCode}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-muted-foreground uppercase font-bold">Received Qty</span>
                      <p className="font-black font-mono text-base text-emerald-600">
                        +{selectedReceiptModal.quantity} {selectedReceiptModal.uom}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end px-5 py-3 border-t border-border bg-muted/20">
                  <button
                    onClick={() => setSelectedReceiptModal(null)}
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
            <th className="py-2.5 px-3">Date</th>
            <th className="py-2.5 px-3">Receipt Type</th>
            <th className="py-2.5 px-3">Reference</th>
            <th className="py-2.5 px-3">Supplier / Source</th>
            <th className="py-2.5 px-3">Store</th>
            <th className="py-2.5 px-3">Item Code & Name</th>
            <th className="py-2.5 px-3">Batch</th>
            <th className="py-2.5 px-3">Location</th>
            <th className="py-2.5 px-3 text-right">Quantity</th>
            <th className="py-2.5 px-3 text-right">Value (৳)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {filteredRows.length === 0 ? (
            <tr>
              <td colSpan={10} className="py-8 text-center text-muted-foreground">
                No inward receipts found.
              </td>
            </tr>
          ) : (
            filteredRows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.date}</td>
                <td className="py-2 px-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {row.receiptType}
                  </span>
                </td>
                <td
                  onClick={() => setSelectedReceiptModal(row)}
                  className="py-2 px-3 font-mono font-semibold text-blue-600 whitespace-nowrap cursor-pointer hover:underline"
                >
                  {row.reference}
                </td>
                <td className="py-2 px-3 font-medium text-slate-800 whitespace-nowrap">
                  {row.supplier}
                </td>
                <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.store}</td>
                <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                  {row.itemName} <span className="font-mono text-muted-foreground text-[11px]">({row.itemCode})</span>
                </td>
                <td className="py-2 px-3 font-mono text-[11px] text-purple-700">{row.batch || "-"}</td>
                <td className="py-2 px-3 text-muted-foreground font-mono text-[11px]">{row.location || "-"}</td>
                <td className="py-2 px-3 text-right font-mono font-black text-emerald-700">
                  +{row.quantity.toLocaleString()} {row.uom}
                </td>
                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                  ৳{formatAmount(row.quantity * (row.unitPrice || 0))}
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot className="bg-slate-50 font-semibold border-t border-slate-200 sticky bottom-0">
          <tr>
            <td colSpan={8} className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px] text-muted-foreground font-bold">
              Total
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-700">
              {totalQty.toLocaleString()}
            </td>
            <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
              ৳{formatAmount(totalVal)}
            </td>
          </tr>
        </tfoot>
      </table>
    </InventoryReportLayout>
  );
}
