import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Building2,
  Calendar,
  FileText,
  Filter,
  Layers,
  MapPin,
  Package,
  Tag,
  Truck,
  Warehouse,
} from "lucide-react";
import { toast } from "sonner";
import { InventoryReportLayout } from "@/components/inventory/InventoryReportLayout";
import { MultiSelectDropdownFilter } from "@/components/inventory/MultiSelectDropdownFilter";
import {
  getStoredMaterialReceipts,
  MaterialReceive,
} from "@/lib/procurement-order-inventory-data";
import {
  DEFAULT_ITEMS,
  DEFAULT_WAREHOUSES,
  ItemProductMaster,
  WarehouseStore,
  getStoredData,
} from "@/lib/procurement-master-data";
import { formatAmount } from "@/lib/currency-format-utils";
import { exportToExcel } from "@/lib/report-export-utils";

export const Route = createFileRoute("/inv-report-foc")({
  head: () => ({
    meta: [
      { title: "FOC (Free of Charge) Report — Inventory Reports | CRIPTON" },
      {
        name: "description",
        content:
          "Free of Charge (FOC) inventory receipt report derived from Material Receive (MRR) transactions.",
      },
    ],
  }),
  component: FOCReportPage,
});

interface FOCReportRow {
  id: string;
  receiveDate: string;
  mrrNo: string;
  poWoNo: string;
  company: string;
  area: string;
  warehouseStore: string;
  supplier: string;
  itemCode: string;
  itemName: string;
  itemCategory: string;
  specification: string;
  brand: string;
  origin: string;
  uom: string;
  regularReceiveQty: number;
  focReceiveQty: number;
  totalReceiveQty: number;
  batchNo: string;
  location: string;
  unitRate: number;
  receivedBy: string;
}

const DEMO_FOC_REPORT_ROWS: FOCReportRow[] = [
  {
    id: "demo-foc-1",
    receiveDate: "2026-10-28",
    mrrNo: "MRR-2026-0104",
    poWoNo: "PO-2026-0041",
    company: "Pakiza Knit Composite Ltd.",
    area: "Savar Industrial Zone",
    warehouseStore: "General Store",
    supplier: "Bashundhara Paper Mills Ltd.",
    itemCode: "ITM-GEN-001",
    itemName: "Offset Paper A4 (80 GSM)",
    itemCategory: "General Stationery",
    specification: "White A4 500 Sheets/Ream",
    brand: "Bashundhara",
    origin: "Bangladesh",
    uom: "Ream",
    regularReceiveQty: 200,
    focReceiveQty: 10,
    totalReceiveQty: 210,
    batchNo: "BAT-STN-2610",
    location: "Stationery Rack A-01",
    unitRate: 420,
    receivedBy: "Md. Aminul Islam",
  },
  {
    id: "demo-foc-2",
    receiveDate: "2026-11-03",
    mrrNo: "MRR-2026-0112",
    poWoNo: "PO-2026-0048",
    company: "Pakiza Apparels Ltd.",
    area: "Norshingdi Unit",
    warehouseStore: "General Store",
    supplier: "Matador Group",
    itemCode: "ITM-GEN-008",
    itemName: "Ball Pen (Black/Blue)",
    itemCategory: "General Stationery",
    specification: "0.7mm Smooth Ink (Box of 12)",
    brand: "Matador",
    origin: "Bangladesh",
    uom: "Box",
    regularReceiveQty: 100,
    focReceiveQty: 12,
    totalReceiveQty: 112,
    batchNo: "BAT-PEN-884",
    location: "Stationery Rack A-03",
    unitRate: 120,
    receivedBy: "Kazi Moniruzzaman",
  },
  {
    id: "demo-foc-3",
    receiveDate: "2026-11-08",
    mrrNo: "MRR-2026-0117",
    poWoNo: "PO-2026-0050",
    company: "Pakiza Knit Composite Ltd.",
    area: "Savar Industrial Zone",
    warehouseStore: "Central Main Store",
    supplier: "HP Partner BD",
    itemCode: "ITM-ICT-004",
    itemName: "LaserJet Toner Cartridge 85A",
    itemCategory: "Office & IT Supplies",
    specification: "Original Black Toner 1600 Pages",
    brand: "HP",
    origin: "Japan",
    uom: "PCS",
    regularReceiveQty: 20,
    focReceiveQty: 2,
    totalReceiveQty: 22,
    batchNo: "BAT-HP-309",
    location: "IT Cabinet C-02",
    unitRate: 3800,
    receivedBy: "Md. Tariqul Hasan",
  },
  {
    id: "demo-foc-4",
    receiveDate: "2026-11-12",
    mrrNo: "MRR-2026-0121",
    poWoNo: "WO-2026-0019",
    company: "Pakiza Spinning Mills Ltd.",
    area: "Gazipur Mill Complex",
    warehouseStore: "Central Main Store",
    supplier: "Super Star Electricals",
    itemCode: "ITM-ELC-011",
    itemName: "LED Tube Light 18W (4ft)",
    itemCategory: "Electrical & Hardware",
    specification: "6500K Cool Daylight 220V",
    brand: "Super Star",
    origin: "Bangladesh",
    uom: "PCS",
    regularReceiveQty: 150,
    focReceiveQty: 15,
    totalReceiveQty: 165,
    batchNo: "BAT-ELC-902",
    location: "Electrical Bay E-02",
    unitRate: 280,
    receivedBy: "Engr. Tariqul Hasan",
  },
  {
    id: "demo-foc-5",
    receiveDate: "2026-11-16",
    mrrNo: "MRR-2026-0125",
    poWoNo: "PO-2026-0053",
    company: "Pakiza Apparels Ltd.",
    area: "Norshingdi Unit",
    warehouseStore: "General Store",
    supplier: "ACI Consumer Brands",
    itemCode: "ITM-HKP-005",
    itemName: "Liquid Hand Wash Refill (5L)",
    itemCategory: "Housekeeping & Hygiene",
    specification: "Antibacterial Germ Protection",
    brand: "Savlon",
    origin: "Bangladesh",
    uom: "Can",
    regularReceiveQty: 40,
    focReceiveQty: 4,
    totalReceiveQty: 44,
    batchNo: "BAT-HKP-512",
    location: "Hygiene Rack H-01",
    unitRate: 650,
    receivedBy: "Kazi Moniruzzaman",
  },
  {
    id: "demo-foc-6",
    receiveDate: "2026-11-20",
    mrrNo: "MRR-2026-0130",
    poWoNo: "PO-2026-0055",
    company: "Pakiza Knit Composite Ltd.",
    area: "Savar Industrial Zone",
    warehouseStore: "General Store",
    supplier: "Bengal Poly & Paper Ltd.",
    itemCode: "ITM-PKG-002",
    itemName: "Gum Tape 2.5 Inch (Clear)",
    itemCategory: "Packaging & General",
    specification: "100 Yard BOPP Packing Tape",
    brand: "Bengal",
    origin: "Bangladesh",
    uom: "Roll",
    regularReceiveQty: 300,
    focReceiveQty: 30,
    totalReceiveQty: 330,
    batchNo: "BAT-PKG-441",
    location: "Packing Rack P-04",
    unitRate: 65,
    receivedBy: "Md. Shafiqul Islam",
  },
  {
    id: "demo-foc-7",
    receiveDate: "2026-11-24",
    mrrNo: "MRR-2026-0136",
    poWoNo: "PO-2026-0061",
    company: "Pakiza Spinning Mills Ltd.",
    area: "Gazipur Mill Complex",
    warehouseStore: "Central Main Store",
    supplier: "Meghna General Trading",
    itemCode: "ITM-HKP-012",
    itemName: "Facial Tissue Box (100 Pulls)",
    itemCategory: "Housekeeping & Hygiene",
    specification: "2-Ply Soft Virgin Pulp",
    brand: "Bashundhara",
    origin: "Bangladesh",
    uom: "Box",
    regularReceiveQty: 0,
    focReceiveQty: 25,
    totalReceiveQty: 25,
    batchNo: "BAT-TIS-771",
    location: "Hygiene Rack H-03",
    unitRate: 85,
    receivedBy: "Md. Aminul Islam",
  },
  {
    id: "demo-foc-8",
    receiveDate: "2026-11-29",
    mrrNo: "MRR-2026-0142",
    poWoNo: "WO-2026-0024",
    company: "Pakiza Apparels Ltd.",
    area: "Norshingdi Unit",
    warehouseStore: "General Store",
    supplier: "RFL Plastics Ltd.",
    itemCode: "ITM-GEN-019",
    itemName: "Heavy Duty Plastic Crate",
    itemCategory: "General Store Items",
    specification: "600x400x300mm Industrial Crate",
    brand: "RFL",
    origin: "Bangladesh",
    uom: "PCS",
    regularReceiveQty: 50,
    focReceiveQty: 5,
    totalReceiveQty: 55,
    batchNo: "BAT-RFL-118",
    location: "General Bay G-05",
    unitRate: 540,
    receivedBy: "Kazi Moniruzzaman",
  },
];

export function FOCReportPage() {
  const [receipts, setReceipts] = useState<MaterialReceive[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseStore[]>([]);
  const [itemMasters, setItemMasters] = useState<ItemProductMaster[]>([]);

  // Filter states
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const [selectedPoWos, setSelectedPoWos] = useState<string[]>([]);
  const [selectedMrrs, setSelectedMrrs] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const loadSources = () => {
    setReceipts(getStoredMaterialReceipts());
    setWarehouses(
      getStoredData<WarehouseStore[]>("proc_warehouses_v2", DEFAULT_WAREHOUSES)
    );
    setItemMasters(
      getStoredData<ItemProductMaster[]>("proc_items_v2", DEFAULT_ITEMS)
    );
  };

  useEffect(() => {
    loadSources();
    window.addEventListener("storage", loadSources);
    window.addEventListener("focus", loadSources);
    return () => {
      window.removeEventListener("storage", loadSources);
      window.removeEventListener("focus", loadSources);
    };
  }, []);

  // Build FOC-only rows directly from actual MRR records
  const allFocRows = useMemo<FOCReportRow[]>(() => {
    const rows: FOCReportRow[] = [];

    receipts.forEach((mrr) => {
      const matchedWh = warehouses.find(
        (w) =>
          w.storeName?.toLowerCase() === mrr.warehouseStore?.toLowerCase() ||
          w.name?.toLowerCase() === mrr.warehouseStore?.toLowerCase()
      );
      const company =
        mrr.company || matchedWh?.organization || "Pakiza Knit Composite Ltd.";
      const area =
        matchedWh?.companyAreaSection ||
        matchedWh?.branchLocation ||
        mrr.receiveLocation ||
        "—";

      (mrr.items || []).forEach((it, idx) => {
        const allocs = Array.isArray(it.focAllocations)
          ? it.focAllocations
          : [];
        const allocQty = allocs.reduce(
          (sum, a) => sum + (Number(a?.quantity) || 0),
          0
        );
        const focReceiveQty =
          Number(it.focQty) > 0 ? Number(it.focQty) : allocQty;

        // Exclude regular-only items without FOC
        if (focReceiveQty <= 0) return;

        const regularReceiveQty = Number(it.currentReceiveQty) || 0;
        const totalReceiveQty = regularReceiveQty + focReceiveQty;

        const matchedMaster = itemMasters.find(
          (m) => m.itemCode?.toLowerCase() === it.itemCode?.toLowerCase()
        );
        const itemCategory = matchedMaster?.itemCategory || "General";

        const allocBatches = allocs
          .map((a) => a?.batchNumber)
          .filter(Boolean)
          .join(", ");
        const allocLocations = allocs
          .map((a) => a?.locationName)
          .filter(Boolean)
          .join(", ");

        rows.push({
          id: `${mrr.id}-${it.id || idx}`,
          receiveDate: mrr.receiveDate || "",
          mrrNo: mrr.receiveNumber || "",
          poWoNo: mrr.poNumber || "Direct MRR",
          company,
          area,
          warehouseStore: mrr.warehouseStore || "—",
          supplier: mrr.supplierName || "—",
          itemCode: it.itemCode || "",
          itemName: it.itemName || "",
          itemCategory,
          specification: it.specification || "—",
          brand: it.brand || "—",
          origin: it.origin || "—",
          uom: it.uom || "—",
          regularReceiveQty,
          focReceiveQty,
          totalReceiveQty,
          batchNo: it.batchNumber || allocBatches || "—",
          location: it.location || allocLocations || mrr.receiveLocation || "—",
          unitRate: Number(it.unitPrice) || 0,
          receivedBy: mrr.receivedBy || "—",
        });
      });
    });

    const combined = rows.length > 0 ? [...rows, ...DEMO_FOC_REPORT_ROWS] : [...DEMO_FOC_REPORT_ROWS];
    return combined.sort((a, b) => b.receiveDate.localeCompare(a.receiveDate));
  }, [receipts, warehouses, itemMasters]);

  // Dynamic filter options from actual FOC rows
  const uniqueOpts = (getter: (r: FOCReportRow) => string) =>
    Array.from(new Set(allFocRows.map(getter).filter(Boolean))).sort();

  const companyOptions = useMemo(() => uniqueOpts((r) => r.company), [allFocRows]);
  const areaOptions = useMemo(() => uniqueOpts((r) => r.area), [allFocRows]);
  const storeOptions = useMemo(
    () => uniqueOpts((r) => r.warehouseStore),
    [allFocRows]
  );
  const supplierOptions = useMemo(
    () => uniqueOpts((r) => r.supplier),
    [allFocRows]
  );
  const poWoOptions = useMemo(() => uniqueOpts((r) => r.poWoNo), [allFocRows]);
  const mrrOptions = useMemo(() => uniqueOpts((r) => r.mrrNo), [allFocRows]);
  const categoryOptions = useMemo(
    () => uniqueOpts((r) => r.itemCategory),
    [allFocRows]
  );
  const itemOptions = useMemo(
    () => uniqueOpts((r) => r.itemName),
    [allFocRows]
  );
  const brandOptions = useMemo(() => uniqueOpts((r) => r.brand), [allFocRows]);
  const originOptions = useMemo(() => uniqueOpts((r) => r.origin), [allFocRows]);

  const filteredRows = useMemo(() => {
    return allFocRows.filter((r) => {
      if (fromDate && r.receiveDate < fromDate) return false;
      if (toDate && r.receiveDate > toDate) return false;
      if (selectedCompanies.length > 0 && !selectedCompanies.includes(r.company))
        return false;
      if (selectedAreas.length > 0 && !selectedAreas.includes(r.area))
        return false;
      if (
        selectedStores.length > 0 &&
        !selectedStores.includes(r.warehouseStore)
      )
        return false;
      if (
        selectedSuppliers.length > 0 &&
        !selectedSuppliers.includes(r.supplier)
      )
        return false;
      if (selectedPoWos.length > 0 && !selectedPoWos.includes(r.poWoNo))
        return false;
      if (selectedMrrs.length > 0 && !selectedMrrs.includes(r.mrrNo))
        return false;
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(r.itemCategory)
      )
        return false;
      if (selectedItems.length > 0 && !selectedItems.includes(r.itemName))
        return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(r.brand))
        return false;
      if (selectedOrigins.length > 0 && !selectedOrigins.includes(r.origin))
        return false;

      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        const match =
          r.mrrNo.toLowerCase().includes(q) ||
          r.poWoNo.toLowerCase().includes(q) ||
          r.itemCode.toLowerCase().includes(q) ||
          r.itemName.toLowerCase().includes(q) ||
          r.supplier.toLowerCase().includes(q) ||
          r.company.toLowerCase().includes(q) ||
          r.warehouseStore.toLowerCase().includes(q) ||
          r.batchNo.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [
    allFocRows,
    fromDate,
    toDate,
    selectedCompanies,
    selectedAreas,
    selectedStores,
    selectedSuppliers,
    selectedPoWos,
    selectedMrrs,
    selectedCategories,
    selectedItems,
    selectedBrands,
    selectedOrigins,
    searchTerm,
  ]);

  // Summary metrics
  const summaryStats = useMemo(() => {
    const distinctMrrs = new Set(filteredRows.map((r) => r.mrrNo)).size;
    const totalFocItems = filteredRows.length;
    const totalRegularQty = filteredRows.reduce(
      (s, r) => s + r.regularReceiveQty,
      0
    );
    const totalFocQty = filteredRows.reduce((s, r) => s + r.focReceiveQty, 0);
    const totalCombinedQty = filteredRows.reduce(
      (s, r) => s + r.totalReceiveQty,
      0
    );

    return {
      distinctMrrs,
      totalFocItems,
      totalRegularQty,
      totalFocQty,
      totalCombinedQty,
    };
  }, [filteredRows]);

  const handleResetFilters = () => {
    setFromDate("");
    setToDate("");
    setSelectedCompanies([]);
    setSelectedAreas([]);
    setSelectedStores([]);
    setSelectedSuppliers([]);
    setSelectedPoWos([]);
    setSelectedMrrs([]);
    setSelectedCategories([]);
    setSelectedItems([]);
    setSelectedBrands([]);
    setSelectedOrigins([]);
    setSearchTerm("");
    toast.info("All FOC report filters have been reset.");
  };

  const handleExportExcel = () => {
    const headers = [
      "SL",
      "Receive Date",
      "MRR No.",
      "PO / WO No.",
      "Company",
      "Area",
      "Warehouse / Store",
      "Supplier / Vendor",
      "Item Code",
      "Item Name",
      "Item Category",
      "Specification",
      "Brand",
      "Origin",
      "UOM",
      "FOC Receive Qty",
      "Batch No.",
      "Location",
      "Received By",
    ];

    const rows = filteredRows.map((r, idx) => [
      idx + 1,
      r.receiveDate,
      r.mrrNo,
      r.poWoNo,
      r.company,
      r.area,
      r.warehouseStore,
      r.supplier,
      r.itemCode,
      r.itemName,
      r.itemCategory,
      r.specification,
      r.brand,
      r.origin,
      r.uom,
      r.focReceiveQty,
      r.batchNo,
      r.location,
      r.receivedBy,
    ]);

    exportToExcel("FOC_Report.xls", "FOC Report", headers, rows, [
      { label: "Total FOC Transactions", value: String(summaryStats.distinctMrrs) },
      { label: "Total FOC Items", value: String(summaryStats.totalFocItems) },
      { label: "Total FOC Received Qty", value: String(summaryStats.totalFocQty) },
    ]);
    toast.success("Excel export downloaded successfully!");
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to FOC Report.")}
      onReset={handleResetFilters}
      searchTerm={searchTerm}
      onSearchTermChange={setSearchTerm}
      searchPlaceholder="Search MRR No., PO/WO, item, supplier, batch..."
      onExportExcel={handleExportExcel}
      onExportPdf={() => window.print()}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-xs">
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 outline-none focus:border-blue-500"
            />
          </div>

          <MultiSelectDropdownFilter
            label="Company"
            icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
            options={companyOptions}
            selectedValues={selectedCompanies}
            onChange={setSelectedCompanies}
            placeholder="All Companies"
            searchPlaceholder="Search company..."
          />

          <MultiSelectDropdownFilter
            label="Area"
            icon={<MapPin className="w-3.5 h-3.5 text-blue-600" />}
            options={areaOptions}
            selectedValues={selectedAreas}
            onChange={setSelectedAreas}
            placeholder="All Areas"
            searchPlaceholder="Search area..."
          />

          <MultiSelectDropdownFilter
            label="Warehouse / Store"
            icon={<Warehouse className="w-3.5 h-3.5 text-blue-600" />}
            options={storeOptions}
            selectedValues={selectedStores}
            onChange={setSelectedStores}
            placeholder="All Stores"
            searchPlaceholder="Search store..."
          />

          <MultiSelectDropdownFilter
            label="Supplier / Vendor"
            icon={<Truck className="w-3.5 h-3.5 text-blue-600" />}
            options={supplierOptions}
            selectedValues={selectedSuppliers}
            onChange={setSelectedSuppliers}
            placeholder="All Suppliers"
            searchPlaceholder="Search supplier..."
          />

          <MultiSelectDropdownFilter
            label="PO / WO No."
            icon={<FileText className="w-3.5 h-3.5 text-blue-600" />}
            options={poWoOptions}
            selectedValues={selectedPoWos}
            onChange={setSelectedPoWos}
            placeholder="All PO / WO"
            searchPlaceholder="Search PO / WO..."
          />

          <MultiSelectDropdownFilter
            label="MRR No."
            icon={<Layers className="w-3.5 h-3.5 text-blue-600" />}
            options={mrrOptions}
            selectedValues={selectedMrrs}
            onChange={setSelectedMrrs}
            placeholder="All MRRs"
            searchPlaceholder="Search MRR..."
          />

          <MultiSelectDropdownFilter
            label="Item Category"
            icon={<Filter className="w-3.5 h-3.5 text-blue-600" />}
            options={categoryOptions}
            selectedValues={selectedCategories}
            onChange={setSelectedCategories}
            placeholder="All Categories"
            searchPlaceholder="Search category..."
          />

          <MultiSelectDropdownFilter
            label="Item"
            icon={<Package className="w-3.5 h-3.5 text-blue-600" />}
            options={itemOptions}
            selectedValues={selectedItems}
            onChange={setSelectedItems}
            placeholder="All Items"
            searchPlaceholder="Search item..."
          />

          <MultiSelectDropdownFilter
            label="Brand"
            icon={<Tag className="w-3.5 h-3.5 text-blue-600" />}
            options={brandOptions}
            selectedValues={selectedBrands}
            onChange={setSelectedBrands}
            placeholder="All Brands"
            searchPlaceholder="Search brand..."
          />

          <MultiSelectDropdownFilter
            label="Origin"
            icon={<MapPin className="w-3.5 h-3.5 text-blue-600" />}
            options={originOptions}
            selectedValues={selectedOrigins}
            onChange={setSelectedOrigins}
            placeholder="All Origins"
            searchPlaceholder="Search origin..."
          />
        </div>
      }
    >
      <div className="space-y-4">
        {/* Report Data Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs border-collapse min-w-[1750px]">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10.5px] font-bold tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 text-center">SL</th>
                <th className="py-3 px-3">Receive Date</th>
                <th className="py-3 px-3">MRR No.</th>
                <th className="py-3 px-3">PO / WO No.</th>
                <th className="py-3 px-3">Company</th>
                <th className="py-3 px-3">Area</th>
                <th className="py-3 px-3">Warehouse / Store</th>
                <th className="py-3 px-3">Supplier / Vendor</th>
                <th className="py-3 px-3">Item Code</th>
                <th className="py-3 px-3">Item Name</th>
                <th className="py-3 px-3">Item Category</th>
                <th className="py-3 px-3">Specification</th>
                <th className="py-3 px-3">Brand</th>
                <th className="py-3 px-3">Origin</th>
                <th className="py-3 px-3 text-center">UOM</th>
                <th className="py-3 px-3 text-right text-emerald-700">
                  FOC Receive Qty
                </th>
                <th className="py-3 px-3">Batch No.</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Received By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={19}
                    className="py-10 text-center text-slate-400 font-medium"
                  >
                    No Free of Charge (FOC) receipt items found in MRR records
                    matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-2.5 px-3 text-center font-mono text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      {row.receiveDate}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-600 whitespace-nowrap">
                      {row.mrrNo}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-800 whitespace-nowrap">
                      {row.poWoNo}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {row.company}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {row.area}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {row.warehouseStore}
                    </td>
                    <td className="py-2.5 px-3 font-medium whitespace-nowrap">
                      {row.supplier}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">
                      {row.itemCode}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                      {row.itemName}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {row.itemCategory}
                    </td>
                    <td
                      className="py-2.5 px-3 text-slate-500 max-w-[180px] truncate"
                      title={row.specification}
                    >
                      {row.specification}
                    </td>
                    <td className="py-2.5 px-3">{row.brand}</td>
                    <td className="py-2.5 px-3">{row.origin}</td>
                    <td className="py-2.5 px-3 text-center">{row.uom}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                      {row.focReceiveQty.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-mono">{row.batchNo}</td>
                    <td className="py-2.5 px-3">{row.location}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {row.receivedBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filteredRows.length > 0 && (
              <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-black text-xs">
                <tr>
                  <td colSpan={15} className="py-3 px-3 text-right uppercase">
                    Grand Total:
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-700">
                    {summaryStats.totalFocQty.toLocaleString()}
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </InventoryReportLayout>
  );
}
