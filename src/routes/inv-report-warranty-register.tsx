import { useState, useMemo, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { InventoryReportLayout } from "@/components/inventory/InventoryReportLayout";
import {
  FileSpreadsheet,
  Printer,
  FileText,
  Search,
  Filter,
  Eye,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  Building2,
  Package,
  Paperclip,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  ChevronRight,
  Download,
  ExternalLink,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { resolveInventoryArea } from "@/lib/reports-mock-data";
import {
  WarrantyRegisterItem,
  WarrantyStatusType,
  WarrantyAttachment,
  calculateWarrantyStatus,
  formatRemainingDaysText,
  getAttachmentTypeCategory,
  getStoredWarrantyRegisterItems,
} from "@/lib/warranty-register-data";
import { getStoredWarrantyTypes } from "@/lib/warranty-types-data";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";

export const Route = createFileRoute("/inv-report-warranty-register")({
  head: () => ({
    meta: [
      { title: "Warranty Register — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Enterprise Warranty Register tracking equipment warranties, SLAs, coverage periods, expiration alerts, and attachments from MRR transactions.",
      },
    ],
  }),
  component: WarrantyRegisterPage,
});

type QuickFilter =
  | "All"
  | "Active"
  | "Expiring in 30 Days"
  | "Expiring in 60 Days"
  | "Expiring in 90 Days"
  | "Expired";

export function WarrantyRegisterPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<WarrantyRegisterItem[]>(() =>
    getStoredWarrantyRegisterItems()
  );

  // Reload data from localStorage on mount & listen for window storage events
  useEffect(() => {
    const refreshData = () => {
      setItems(getStoredWarrantyRegisterItems());
    };
    refreshData();
    window.addEventListener("storage", refreshData);
    return () => window.removeEventListener("storage", refreshData);
  }, []);

  // Quick Filter Tab
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("All");

  // Filters
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterItemGroup, setFilterItemGroup] = useState<string[]>([]);
  const [filterItemCategory, setFilterItemCategory] = useState<string[]>([]);
  const [filterSupplier, setFilterSupplier] = useState<string[]>([]);
  const [filterWarrantyType, setFilterWarrantyType] = useState<string[]>([]);
  const [filterWarrantyStatus, setFilterWarrantyStatus] = useState<string[]>([]);
  const [filterStartDateFrom, setFilterStartDateFrom] = useState("");
  const [filterStartDateTo, setFilterStartDateTo] = useState("");
  const [filterEndDateFrom, setFilterEndDateFrom] = useState("");
  const [filterEndDateTo, setFilterEndDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [attachmentModalItem, setAttachmentModalItem] =
    useState<WarrantyRegisterItem | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(
    null
  );

  // Distinct options from data
  const companies = useMemo(
    () => Array.from(new Set(items.map((d) => d.company).filter(Boolean))),
    [items]
  );
  const areas = useMemo(
    () =>
      Array.from(
        new Set(items.map((d) => resolveInventoryArea({ company: d.company, store: d.warehouseStore })).filter(Boolean))
      ).sort(),
    [items]
  );
  const stores = useMemo(
    () => Array.from(new Set(items.map((d) => d.warehouseStore).filter(Boolean))),
    [items]
  );
  const itemGroups = useMemo(
    () => Array.from(new Set(items.map((d) => d.itemGroup).filter(Boolean))),
    [items]
  );
  const itemCategories = useMemo(
    () => Array.from(new Set(items.map((d) => d.itemCategory).filter(Boolean))),
    [items]
  );
  const suppliers = useMemo(
    () => Array.from(new Set(items.map((d) => d.supplier).filter(Boolean))),
    [items]
  );
  const warrantyTypes = useMemo(() => {
    const configured = getStoredWarrantyTypes().map((w) => w.warrantyType);
    const fromData = items.map((d) => d.warrantyType).filter(Boolean);
    return Array.from(new Set([...configured, ...fromData]));
  }, [items]);

  // Enriched items with dynamic real-time status calculation
  const enrichedItems = useMemo(() => {
    return items.map((item) => {
      const calc = calculateWarrantyStatus(
        item.warrantyStartDate,
        item.warrantyEndDate
      );
      return {
        ...item,
        computedStatus: calc.status,
        remainingDays: calc.remainingDays,
        totalDays: calc.totalDays,
        formattedRemainingDays: formatRemainingDaysText(
          calc.remainingDays,
          calc.status
        ),
      };
    });
  }, [items]);

  // Overall KPI Calculations (based on total dataset)
  const overallKpis = useMemo(() => {
    const totalItems = enrichedItems.length;
    const activeWarranty = enrichedItems.filter(
      (i) => i.computedStatus === "Active"
    ).length;
    const expiringSoon = enrichedItems.filter(
      (i) => i.computedStatus === "Expiring Soon"
    ).length;
    const expiredWarranty = enrichedItems.filter(
      (i) => i.computedStatus === "Expired"
    ).length;

    return {
      totalItems,
      activeWarranty,
      expiringSoon,
      expiredWarranty,
    };
  }, [enrichedItems]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    return enrichedItems.filter((row) => {
      // 1. Quick Filter tab
      if (quickFilter === "Active" && row.computedStatus !== "Active") return false;
      if (quickFilter === "Expiring in 30 Days") {
        if (!(row.remainingDays >= 0 && row.remainingDays <= 30)) return false;
      }
      if (quickFilter === "Expiring in 60 Days") {
        if (!(row.remainingDays >= 0 && row.remainingDays <= 60)) return false;
      }
      if (quickFilter === "Expiring in 90 Days") {
        if (!(row.remainingDays >= 0 && row.remainingDays <= 90)) return false;
      }
      if (
        quickFilter === "Expired" &&
        row.computedStatus !== "Expired" &&
        row.remainingDays >= 0
      )
        return false;

      // 2. Dropdown Filters
      if (filterCompany.length > 0 && !filterCompany.includes(row.company)) return false;
      if (filterArea.length > 0 && !filterArea.includes(resolveInventoryArea({ company: row.company, store: row.warehouseStore }))) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.warehouseStore)) return false;
      if (filterItemGroup.length > 0 && !filterItemGroup.includes(row.itemGroup))
        return false;
      if (filterItemCategory.length > 0 && !filterItemCategory.includes(row.itemCategory))
        return false;
      if (filterSupplier.length > 0 && !filterSupplier.includes(row.supplier)) return false;
      if (
        filterWarrantyType.length > 0 &&
        !filterWarrantyType.includes(row.warrantyType)
      )
        return false;
      if (
        filterWarrantyStatus.length > 0 &&
        !filterWarrantyStatus.includes(row.computedStatus)
      )
        return false;

      // 3. Date Ranges
      if (filterStartDateFrom && row.warrantyStartDate < filterStartDateFrom)
        return false;
      if (filterStartDateTo && row.warrantyStartDate > filterStartDateTo)
        return false;
      if (filterEndDateFrom && row.warrantyEndDate < filterEndDateFrom) return false;
      if (filterEndDateTo && row.warrantyEndDate > filterEndDateTo) return false;

      // 4. Search Query (Item Code, Item Name, MRR No, Brand, Supplier, PO/WO)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.mrrNo.toLowerCase().includes(q) ||
          (row.brand && row.brand.toLowerCase().includes(q)) ||
          (row.supplier && row.supplier.toLowerCase().includes(q)) ||
          (row.poWoNo && row.poWoNo.toLowerCase().includes(q));
        if (!match) return false;
      }

      return true;
    });
  }, [
    enrichedItems,
    quickFilter,
    filterCompany,
    filterArea,
    filterStore,
    filterItemGroup,
    filterItemCategory,
    filterSupplier,
    filterWarrantyType,
    filterWarrantyStatus,
    filterStartDateFrom,
    filterStartDateTo,
    filterEndDateFrom,
    filterEndDateTo,
    searchQuery,
  ]);

  const handleResetFilters = () => {
    setQuickFilter("All");
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterItemGroup([]);
    setFilterItemCategory([]);
    setFilterSupplier([]);
    setFilterWarrantyType([]);
    setFilterWarrantyStatus([]);
    setFilterStartDateFrom("");
    setFilterStartDateTo("");
    setFilterEndDateFrom("");
    setFilterEndDateTo("");
    setSearchQuery("");
    toast.info("All filters reset to default");
  };

  // Download Attachment action helper
  const handleDownloadAttachmentFile = (att: WarrantyAttachment, itemRef: WarrantyRegisterItem) => {
    const docName = att.name;

    try {
      if (att.dataUrl && (att.dataUrl.startsWith("data:") || att.dataUrl.startsWith("blob:"))) {
        const a = document.createElement("a");
        a.href = att.dataUrl;
        a.download = docName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast.success(`Downloaded "${docName}"`);
        return;
      }

      // Generate authentic certificate text blob
      const content =
        `CRIPTON ERP - OFFICIAL WARRANTY CERTIFICATE / AGREEMENT RECORD\n` +
        `============================================================\n\n` +
        `Document Name:      ${docName}\n` +
        `Item Code:          ${itemRef.itemCode}\n` +
        `Item Name:          ${itemRef.itemName}\n` +
        `Brand / Origin:     ${itemRef.brand} (${itemRef.origin})\n` +
        `Supplier / Vendor:  ${itemRef.supplier}\n` +
        `MRR Reference:      ${itemRef.mrrNo}\n` +
        `PO / WO Reference:  ${itemRef.poWoNo}\n` +
        `Challan No:         ${itemRef.challanNo}\n` +
        `Receive Date:       ${itemRef.receiveDate}\n` +
        `Warehouse Store:    ${itemRef.warehouseStore}\n\n` +
        `WARRANTY COVERAGE\n` +
        `-----------------\n` +
        `Warranty Type:      ${itemRef.warrantyType}\n` +
        `Warranty Start:     ${itemRef.warrantyStartDate}\n` +
        `Warranty Expiration:${itemRef.warrantyEndDate}\n` +
        `Total Period:       ${itemRef.totalWarrantyPeriod}\n` +
        `Current Status:     ${calculateWarrantyStatus(itemRef.warrantyStartDate, itemRef.warrantyEndDate).status}\n\n` +
        `Warranty Terms & Scope:\n` +
        `${itemRef.remarks || "Standard manufacturer warranty coverage applicable per purchase agreement."}\n\n` +
        `Digitally recorded and verified in CRIPTON Inventory Management System.\n`;

      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = docName.endsWith(".pdf") ? docName : `${docName}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(`Downloaded "${docName}"`);
    } catch {
      toast.error("Failed to download attachment.");
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      "SL",
      "Item Code",
      "Item Name",
      "Brand",
      "Origin",
      "UOM",
      "Supplier",
      "MRR No",
      "PO / WO No",
      "Warranty Type",
      "Warranty Start Date",
      "Warranty End Date",
      "Remaining Days",
      "Warranty Status",
      "Attachment Count",
      "Store",
      "Company",
    ];

    const rows = filteredRows.map((r, idx) => [
      idx + 1,
      r.itemCode,
      r.itemName,
      r.brand,
      r.origin,
      r.uom,
      r.supplier,
      r.mrrNo,
      r.poWoNo,
      r.warrantyType,
      r.warrantyStartDate,
      r.warrantyEndDate,
      r.formattedRemainingDays,
      r.computedStatus,
      r.attachments ? r.attachments.length : 0,
      r.warehouseStore,
      r.company,
    ]);

    exportToCSV(
      `Warranty_Register_${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
    toast.success("CSV export initiated");
  };

  // Export to Excel
  const handleExportExcel = () => {
    const headers = [
      "SL",
      "Item Code",
      "Item Name",
      "Brand",
      "Origin",
      "UOM",
      "Supplier",
      "MRR No",
      "PO / WO No",
      "Warranty Type",
      "Warranty Start Date",
      "Warranty End Date",
      "Remaining Days",
      "Warranty Status",
      "Attachment Count",
      "Store",
      "Company",
    ];

    const rows = filteredRows.map((r, idx) => [
      idx + 1,
      r.itemCode,
      r.itemName,
      r.brand,
      r.origin,
      r.uom,
      r.supplier,
      r.mrrNo,
      r.poWoNo,
      r.warrantyType,
      r.warrantyStartDate,
      r.warrantyEndDate,
      r.formattedRemainingDays,
      r.computedStatus,
      r.attachments ? r.attachments.length : 0,
      r.warehouseStore,
      r.company,
    ]);

    const subtotals = [
      { label: "Total Filtered Items", value: filteredRows.length.toString() },
      {
        label: "Active Warranties",
        value: filteredRows
          .filter((r) => r.computedStatus === "Active")
          .length.toString(),
      },
      {
        label: "Expiring Soon (<=30d)",
        value: filteredRows
          .filter((r) => r.computedStatus === "Expiring Soon")
          .length.toString(),
      },
      {
        label: "Expired",
        value: filteredRows
          .filter((r) => r.computedStatus === "Expired")
          .length.toString(),
      },
    ];

    exportToExcel(
      `Warranty_Register_${new Date().toISOString().slice(0, 10)}.xls`,
      `CRIPTON - Warranty Register Report (${new Date().toLocaleDateString()})`,
      headers,
      rows,
      subtotals
    );
    toast.success("Excel report generated successfully!");
  };

  // PDF Preview
  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Item Code",
      "Item Name",
      "Supplier",
      "MRR No",
      "Warranty Type",
      "Start Date",
      "End Date",
      "Remaining Days",
      "Status",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      r.itemCode,
      `${r.itemName} (${r.brand})`,
      r.supplier,
      r.mrrNo,
      r.warrantyType,
      r.warrantyStartDate,
      r.warrantyEndDate,
      r.formattedRemainingDays,
      r.computedStatus,
    ]);

    setPdfReportData({
      reportTitle: "WARRANTY REGISTER REPORT",
      documentNumber: `WARR-REG-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString(),
      companyName:
        filterCompany !== "All"
          ? filterCompany
          : "Pakiza Group of Industries / CRIPTON",
      department: "Central Inventory & Equipment Maintenance Management",
      metadata: [
        { label: "Report Type", value: "Master Warranty Register" },
        { label: "Store Filter", value: filterStore },
        { label: "Active Warranties", value: overallKpis.activeWarranty },
        { label: "Expiring in 30 Days", value: overallKpis.expiringSoon },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Warranty Items", value: overallKpis.totalItems },
        { label: "Active Warranties", value: overallKpis.activeWarranty },
        {
          label: "Expiring Soon (<=30 Days)",
          value: overallKpis.expiringSoon,
          highlight: true,
        },
        { label: "Expired Warranties", value: overallKpis.expiredWarranty },
      ],
      signatures: [
        { role: "Inventory Officer", name: "Maintenance Desk" },
        { role: "Store In-Charge", name: "Warehouse Manager" },
        { role: "Head of Procurement", name: "AGM Supply Chain" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to warranty records.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by Item Code, Name, MRR, PO, Brand, Supplier..."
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
            options={stores}
            selectedValues={filterStore}
            onSelectionChange={setFilterStore}
            placeholder="All Stores"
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
            label="Supplier"
            options={suppliers}
            selectedValues={filterSupplier}
            onSelectionChange={setFilterSupplier}
            placeholder="All Suppliers"
          />
          <ReportMultiSelect
            label="Warranty Type"
            options={warrantyTypes}
            selectedValues={filterWarrantyType}
            onSelectionChange={setFilterWarrantyType}
            placeholder="All Types"
          />
          <ReportMultiSelect
            label="Warranty Status"
            options={["Active", "Expiring Soon", "Expired", "Upcoming"]}
            selectedValues={filterWarrantyStatus}
            onSelectionChange={setFilterWarrantyStatus}
            placeholder="All Statuses"
          />
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Quick Filter</label>
            <select
              value={quickFilter}
              onChange={(e) => setQuickFilter(e.target.value as any)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            >
              <option value="All">All Items</option>
              <option value="Active">Active</option>
              <option value="Expiring in 30 Days">Expiring in 30 Days</option>
              <option value="Expiring in 60 Days">Expiring in 60 Days</option>
              <option value="Expiring in 90 Days">Expiring in 90 Days</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Start Date From</label>
            <input
              type="date"
              value={filterStartDateFrom}
              onChange={(e) => setFilterStartDateFrom(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Start Date To</label>
            <input
              type="date"
              value={filterStartDateTo}
              onChange={(e) => setFilterStartDateTo(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Expiry Date From</label>
            <input
              type="date"
              value={filterEndDateFrom}
              onChange={(e) => setFilterEndDateFrom(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5">Expiry Date To</label>
            <input
              type="date"
              value={filterEndDateTo}
              onChange={(e) => setFilterEndDateTo(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>
        </div>
      }
      activeFilterBadges={
        <ReportActiveFilterBadges
          filters={[
            { label: "Company", values: filterCompany, onRemove: (v) => setFilterCompany(filterCompany.filter((x) => x !== v)) },
            { label: "Area", values: filterArea, onRemove: (v) => setFilterArea(filterArea.filter((x) => x !== v)) },
            { label: "Store", values: filterStore, onRemove: (v) => setFilterStore(filterStore.filter((x) => x !== v)) },
            { label: "Group", values: filterItemGroup, onRemove: (v) => setFilterItemGroup(filterItemGroup.filter((x) => x !== v)) },
            { label: "Category", values: filterItemCategory, onRemove: (v) => setFilterItemCategory(filterItemCategory.filter((x) => x !== v)) },
            { label: "Supplier", values: filterSupplier, onRemove: (v) => setFilterSupplier(filterSupplier.filter((x) => x !== v)) },
            { label: "Type", values: filterWarrantyType, onRemove: (v) => setFilterWarrantyType(filterWarrantyType.filter((x) => x !== v)) },
            { label: "Status", values: filterWarrantyStatus, onRemove: (v) => setFilterWarrantyStatus(filterWarrantyStatus.filter((x) => x !== v)) },
          ]}
          onClearAll={handleResetFilters}
        />
      }
      modals={
        <>
                {/* Attachment Modal */}
      {attachmentModalItem && (
        <WarrantyAttachmentModal
          item={attachmentModalItem}
          onClose={() => setAttachmentModalItem(null)}
          onDownload={(att) =>
            handleDownloadAttachmentFile(att, attachmentModalItem)
          }
        />
      )}

      {/* Standard PDF Print Preview Modal */}
      {isPdfModalOpen && pdfReportData && (
        <StandardPreviewReportModal
          data={pdfReportData}
          onClose={() => setIsPdfModalOpen(false)}
        />
      )}
        </>
      }
    >
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider select-none">
                    <th className="py-3 px-3 text-center w-12">SL.</th>
                    <th className="py-3 px-3 min-w-[110px]">Item Code</th>
                    <th className="py-3 px-3 min-w-[220px]">Item Name</th>
                    <th className="py-3 px-3 min-w-[90px]">Brand</th>
                    <th className="py-3 px-3 min-w-[80px]">Origin</th>
                    <th className="py-3 px-2 text-center min-w-[60px]">UoM</th>
                    <th className="py-3 px-3 min-w-[170px]">Supplier</th>
                    <th className="py-3 px-3 min-w-[130px]">MRR No.</th>
                    <th className="py-3 px-3 min-w-[180px]">Warranty Type</th>
                    <th className="py-3 px-3 text-center min-w-[105px]">
                      Warranty Start Date
                    </th>
                    <th className="py-3 px-3 text-center min-w-[105px]">
                      Warranty End Date
                    </th>
                    <th className="py-3 px-3 text-center min-w-[135px]">
                      Remaining Days
                    </th>
                    <th className="py-3 px-3 text-center min-w-[110px]">
                      Warranty Status
                    </th>
                    <th className="py-3 px-3 text-center min-w-[130px]">
                      Attachment
                    </th>
                    <th className="py-3 px-3 text-center w-18 sticky right-0 bg-muted/95 backdrop-blur-xs border-l border-border/70 shadow-xs">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.map((row, idx) => {
                    const status = row.computedStatus;
                    const remaining = row.remainingDays;

                    return (
                      <tr
                        key={row.id}
                        className="hover:bg-slate-50/60 transition-colors group text-foreground"
                      >
                        {/* SL */}
                        <td className="py-2.5 px-3 text-center text-muted-foreground font-mono text-[11px]">
                          {idx + 1}
                        </td>

                        {/* Item Code */}
                        <td className="py-2.5 px-3 font-mono font-semibold text-primary">
                          {row.itemCode}
                        </td>

                        {/* Item Name (Only Item Name, no specification beneath) */}
                        <td className="py-2.5 px-3">
                          <span
                            className="font-semibold text-foreground line-clamp-1"
                            title={row.itemName}
                          >
                            {row.itemName}
                          </span>
                        </td>

                        {/* Brand */}
                        <td className="py-2.5 px-3 text-muted-foreground font-medium">
                          {row.brand || "-"}
                        </td>

                        {/* Origin */}
                        <td className="py-2.5 px-3 text-muted-foreground">
                          {row.origin || "-"}
                        </td>

                        {/* UoM */}
                        <td className="py-2.5 px-2 text-center text-muted-foreground font-mono text-[11px]">
                          {row.uom}
                        </td>

                        {/* Supplier (Only Supplier Name, no supplier code beneath) */}
                        <td className="py-2.5 px-3">
                          <span
                            className="font-medium text-foreground line-clamp-1"
                            title={row.supplier}
                          >
                            {row.supplier}
                          </span>
                        </td>

                        {/* MRR No. */}
                        <td className="py-2.5 px-3 font-mono">
                          <span className="font-semibold text-foreground block">
                            {row.mrrNo}
                          </span>
                          <span
                            className="text-[10px] text-muted-foreground font-sans block"
                            title={`PO/WO Reference: ${row.poWoNo}`}
                          >
                            {row.poWoNo}
                          </span>
                        </td>

                        {/* Warranty Type (Only Warranty Type, no warranty period beneath) */}
                        <td className="py-2.5 px-3">
                          <div
                            className="inline-flex items-center gap-1.5 font-semibold text-foreground max-w-[170px]"
                            title={`${row.warrantyType} (${row.totalWarrantyPeriod}) - ${row.remarks || "No remarks"}`}
                          >
                            <ShieldCheck className="size-3 text-primary shrink-0" />
                            <span className="truncate">{row.warrantyType}</span>
                          </div>
                        </td>

                        {/* Warranty Start Date */}
                        <td className="py-2.5 px-3 text-center font-mono text-[11px] text-muted-foreground">
                          {row.warrantyStartDate}
                        </td>

                        {/* Warranty End Date */}
                        <td className="py-2.5 px-3 text-center font-mono text-[11px] font-semibold text-foreground">
                          {row.warrantyEndDate}
                        </td>

                        {/* Remaining Days */}
                        <td className="py-2.5 px-3 text-center">
                          {status === "Upcoming" ? (
                            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 whitespace-nowrap">
                              {row.formattedRemainingDays}
                            </span>
                          ) : remaining < 0 ? (
                            <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 whitespace-nowrap">
                              {row.formattedRemainingDays}
                            </span>
                          ) : remaining <= 30 ? (
                            <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 whitespace-nowrap">
                              {row.formattedRemainingDays}
                            </span>
                          ) : (
                            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                              {row.formattedRemainingDays}
                            </span>
                          )}
                        </td>

                        {/* Warranty Status Badge */}
                        <td className="py-2.5 px-3 text-center">
                          {status === "Active" && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Active
                            </span>
                          )}
                          {status === "Expiring Soon" && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/35">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                              Expiring Soon
                            </span>
                          )}
                          {status === "Expired" && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                              Expired
                            </span>
                          )}
                          {status === "Upcoming" && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30">
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                              Upcoming
                            </span>
                          )}
                        </td>

                        {/* Attachment Button */}
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => setAttachmentModalItem(row)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground border border-border/80 transition-colors shadow-2xs cursor-pointer"
                            title="View & Download Attachments"
                          >
                            <Paperclip className="size-3 text-primary shrink-0" />
                            <span>Attachment</span>
                            {row.attachments && row.attachments.length > 0 && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-primary/10 text-primary font-mono font-bold">
                                {row.attachments.length}
                              </span>
                            )}
                          </button>
                        </td>

                        {/* Action: View (Navigates directly to MRR transaction, no extra modal) */}
                        <td className="py-2.5 px-3 text-center sticky right-0 bg-card/95 backdrop-blur-xs border-l border-border/70 shadow-xs">
                          <button
                            type="button"
                            onClick={() => {
                              if (row.receiveType === "Direct Receive") {
                                navigate({
                                  to: "/inv-receive-direct",
                                  search: { id: row.mrrNo, mode: "view" } as any,
                                });
                              } else {
                                navigate({
                                  to: "/inv-receive-mrr",
                                  search: {
                                    receiveNo: row.mrrNo,
                                    poNumber: row.poWoNo,
                                    mode: "view",
                                  } as any,
                                });
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xs transition-colors cursor-pointer"
                            title="Open Material Receive / MRR Transaction"
                          >
                            <Eye className="size-3" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredRows.length === 0 && (
                    <tr>
                      <td colSpan={15} className="py-12 text-center text-muted-foreground">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <ShieldAlert className="size-8 text-muted-foreground/40" />
                          <p className="text-sm font-semibold text-foreground">
                            No warranty records match your criteria.
                          </p>
                          <p className="text-xs text-muted-foreground max-w-md">
                            Try adjusting your filters, clearing the search query, or switching the quick status filter tab.
                          </p>
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="mt-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground border border-border cursor-pointer"
                          >
                            <RotateCcw className="size-3" />
                            Reset All Filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
    </InventoryReportLayout>
  );
}


// ─── Attachment Modal Component ─────────────────────────────────────────────

interface WarrantyAttachmentModalProps {
  item: WarrantyRegisterItem;
  onClose: () => void;
  onDownload: (att: WarrantyAttachment) => void;
}

function WarrantyAttachmentModal({
  item,
  onClose,
  onDownload,
}: WarrantyAttachmentModalProps) {
  const attachments = item.attachments || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-card border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 text-foreground">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Paperclip className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-foreground">
                  Transaction Attachments
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono">
                  {attachments.length} {attachments.length === 1 ? "file" : "files"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                MRR: <span className="font-bold text-foreground">{item.mrrNo}</span> &bull; Item:{" "}
                <span className="text-foreground">{item.itemName}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            title="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {attachments.length > 0 ? (
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-muted-foreground font-semibold text-[11px]">
                    <th className="py-2.5 px-3 text-center w-10">SL</th>
                    <th className="py-2.5 px-3 min-w-[200px]">Document Name</th>
                    <th className="py-2.5 px-3 text-center w-24">Type</th>
                    <th className="py-2.5 px-3 text-center w-24">Size</th>
                    <th className="py-2.5 px-3 text-center w-28">Upload Date</th>
                    <th className="py-2.5 px-3 text-center w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {attachments.map((att, idx) => {
                    const typeCat = getAttachmentTypeCategory(att.name);
                    return (
                      <tr key={idx} className="hover:bg-muted/30 transition-colors">
                        <td className="py-2.5 px-3 text-center text-muted-foreground font-mono">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className="font-medium text-foreground block truncate max-w-[240px]"
                            title={att.name}
                          >
                            {att.name}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {typeCat === "pdf" ? (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 uppercase">
                              PDF
                            </span>
                          ) : typeCat === "word" ? (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 uppercase">
                              DOC
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-muted text-muted-foreground border border-border uppercase">
                              FILE
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-muted-foreground text-[11px]">
                          {att.size || "1.5 MB"}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-muted-foreground text-[11px]">
                          {att.uploadDate || item.receiveDate}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => onDownload(att)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xs transition-colors cursor-pointer"
                            title={`Download ${att.name}`}
                          >
                            <Download className="size-3" />
                            <span>Download</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground">
              <Paperclip className="size-6 mx-auto mb-2 text-muted-foreground/40" />
              <p className="font-semibold text-foreground text-sm">
                No Attachments Found
              </p>
              <p className="mt-1 max-w-sm mx-auto text-muted-foreground">
                No physical or digital warranty document was attached to this item during Material Receive / MRR transaction.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-border bg-muted/30">
          <span className="text-xs text-muted-foreground">
            Supplier: <span className="font-semibold text-foreground">{item.supplier}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground border border-border transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
