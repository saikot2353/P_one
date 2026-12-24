import { useState, useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import {
  Package,
  Calendar,
  Building2,
  CheckCircle2,
  AlertCircle,
  Truck,
  Plus,
  Trash2,
  Save,
  Search,
  Eye,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  Check,
  Calculator,
  Lock,
  X,
  RotateCcw,
  Sparkles,
  MapPin,
  Layers,
  ArrowLeft,
  Printer,
  Tag,
  ShoppingCart,
  ClipboardList,
} from "lucide-react";
import {
  getStoredPurchaseRequisitions,
  DEFAULT_PURCHASE_REQUISITIONS,
  PurchaseRequisition,
} from "@/lib/procurement-requisition-data";
import {
  ItemIdentificationTagModal,
  ItemIdentificationTagData,
} from "@/components/inventory/ItemIdentificationTagModal";
import { toast } from "sonner";
import {
  DEFAULT_WAREHOUSES,
  DEFAULT_STORE_LOCATIONS,
  DEFAULT_SUPPLIERS,
  DEFAULT_ITEMS,
  SupplierVendorMaster,
  ItemProductMaster,
} from "@/lib/procurement-master-data";
import {
  MaterialReceive,
  MRRItem,
  ReceiveSource,
  getStoredMaterialReceipts,
  setStoredMaterialReceipts,
  getStoredDirectMRRs,
  setStoredDirectMRRs,
  DirectMRRRecord,
  ItemWarrantyDetail,
} from "@/lib/procurement-order-inventory-data";
import { getActiveWarrantyTypes } from "@/lib/warranty-types-data";
import { getItemTrackingMode } from "@/lib/item-tracking-utils";
import {
  LocationAllocationModal,
  BatchAllocationModal,
  ItemTrackingCell,
  LocationEntry,
  BatchEntry,
} from "@/components/inventory/ItemBatchLocationModals";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";
import { DocumentStorageAttachmentControl } from "@/components/shared/DocumentStorageAttachmentControl";

export const Route = createFileRoute("/inv-receive-direct")({
  validateSearch: (search: Record<string, unknown>): { mode?: string; id?: string } => ({
    mode: search.mode as string | undefined,
    id: search.id as string | undefined,
  }),
  head: () => ({
    meta: [
      { title: "Direct MRR — Inventory Management | CRIPTON" },
      {
        name: "description",
        content:
          "Direct Material Receive Report (MRR) without Purchase Order reference with conditional store, batch, and location tracking.",
      },
    ],
  }),
  component: DirectMRRRouteWrapper,
});

function DirectMRRRouteWrapper() {
  const search = Route.useSearch();
  return <DirectMRRPage searchParams={search} />;
}

export interface DirectMRRApprovalProps {
  id: string;
  approvalStatus?: string;
  onBack: () => void;
  onApprove: () => void;
  onReturn: () => void;
  onReject: () => void;
}

interface DirectMRRRow {
  id: string;
  sl: number;
  itemCode: string;
  itemName: string;
  specification: string;
  brand: string;
  origin: string;
  uom: string;
  receiveQuantity: number;
  unitPrice: number;
  estimatedValue: number;
  batchNumber?: string;
  expiryDate?: string;
  location?: string;
  acceptedQuantity: number;
  rejectedQuantity: number;
  remarks?: string;
  warranties?: ItemWarrantyDetail[];
}

interface DirectMRRFocRow {
  id: string;
  sl: number;
  itemCode: string;
  itemName: string;
  specification: string;
  brand: string;
  origin: string;
  uom: string;
  unitPrice: number;
  focQuantity: number;
  batchNumber?: string;
  location?: string;
}

export function DirectMRRPage({
  searchParams: propSearchParams,
  approvalProps,
}: {
  searchParams?: { mode?: string; id?: string };
  approvalProps?: DirectMRRApprovalProps;
} = {}) {
  const navigate = useNavigate();
  const searchParams = approvalProps
    ? { mode: "view", id: approvalProps.id }
    : propSearchParams || {};
  const isViewMode = searchParams.mode === "view";
  const isEditMode = searchParams.mode === "edit";

  const [materialReceipts, setMaterialReceipts] = useState<MaterialReceive[]>(() =>
    getStoredMaterialReceipts()
  );

  // Stored Direct MRRs for loading by ID
  const directMRRs = useMemo(() => getStoredDirectMRRs(), []);
  const loadedDirectMRR = useMemo(() => {
    if (!searchParams.id) return null;
    return directMRRs.find((r) => r.id === searchParams.id || r.directMrrNumber === searchParams.id || r.mrrNumber === searchParams.id) || null;
  }, [directMRRs, searchParams.id]);

  // 1. Receive Header Information
  const [mrrNumber] = useState(
    () => loadedDirectMRR?.mrrNumber || loadedDirectMRR?.directMrrNumber || `DMRR-2026-000${Math.floor(10 + Math.random() * 90)}`
  );
  const [mrrDate, setMrrDate] = useState(() => loadedDirectMRR?.mrrDate || new Date().toISOString().slice(0, 10));
  const [receiveSource] = useState<ReceiveSource>("Direct MRR");
  const [department] = useState(() => loadedDirectMRR?.department || "Dyeing & Finishing");
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierVendorMaster>(() => {
    if (loadedDirectMRR?.supplier) {
      const match = DEFAULT_SUPPLIERS.find((s) => s.vendorName === loadedDirectMRR.supplier);
      if (match) return match;
    }
    return (
      DEFAULT_SUPPLIERS[0] || ({
        id: "sup-1",
        vendorName: "Apex Textile Chemical & Dyestuffs Ltd",
        vendorCode: "SUP-TX-001",
        contactPersonName: "Engr. Rafiqul Islam",
        mobileNumber: "+880 1711-234567",
        address: "Plot 42, Tejgaon I/A, Dhaka-1208",
      } as any)
    );
  });
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [supplierSearchQuery, setSupplierSearchQuery] = useState("");

  const [challanNo, setChallanNo] = useState("CH-DIR-5050");
  const [challanDate, setChallanDate] = useState(new Date().toISOString().slice(0, 10));
  const [vehicleNumber, setVehicleNumber] = useState("Dhaka Metro-TA-14-8899");
  const [receivedBy] = useState(() => loadedDirectMRR?.createdBy || "Easin Mia - Central Store In-Charge");
  const [warehouseStoreCode, setWarehouseStoreCode] = useState(() => {
    if (loadedDirectMRR?.warehouse) {
      const whName = loadedDirectMRR.warehouse;
      const match = DEFAULT_WAREHOUSES.find((w) => w.storeName.includes(whName) || whName.includes(w.storeName));
      if (match) return match.storeCode;
    }
    return "WH-PKCL-01";
  });
  const [remarks, setRemarks] = useState(
    () => loadedDirectMRR?.remarks || "Emergency spot procurement authorized by Plant Manager."
  );

  // Modals & Search for Items
  const [itemSearchOpen, setItemSearchOpen] = useState(false);
  const [itemFilterQuery, setItemFilterQuery] = useState("");

  // Data Selection Mode ("Item Wise" | "Purchase Requisition")
  const [dataSelectionMode, setDataSelectionMode] = useState<"Item Wise" | "Purchase Requisition">("Item Wise");
  const [itemWiseModalOpen, setItemWiseModalOpen] = useState(false);
  const [itemWiseSearchQuery, setItemWiseSearchQuery] = useState("");
  const [itemWisePrFilter, setItemWisePrFilter] = useState("All");
  const [itemWisePrDropdownOpen, setItemWisePrDropdownOpen] = useState(false);
  const [itemWisePrSearch, setItemWisePrSearch] = useState("");
  const [selectedItemWiseKeys, setSelectedItemWiseKeys] = useState<string[]>([]);
  const [itemWiseDraftQty, setItemWiseDraftQty] = useState<Record<string, number>>({});
  const [prModalOpen, setPrModalOpen] = useState(false);
  const [prSearchQuery, setPrSearchQuery] = useState("");

  const availablePurchaseRequisitions = useMemo(() => {
    const stored = getStoredPurchaseRequisitions();
    return stored && stored.length > 0 ? stored : DEFAULT_PURCHASE_REQUISITIONS;
  }, []);

  const itemWiseCatalogRows = useMemo(() => {
    const rows: Array<{
      cartKey: string;
      itemCode: string;
      itemName: string;
      specification: string;
      uom: string;
      brand: string;
      origin: string;
      department: string;
      prNo: string;
      prQty: number;
      availableQty: number;
      unitPrice: number;
    }> = [];
    const seen = new Set<string>();

    availablePurchaseRequisitions.forEach((pr: PurchaseRequisition) => {
      (pr.items || []).forEach((it: any, idx: number) => {
        const code = it.itemCode || `PR-ITM-${idx + 1}`;
        const key = `${pr.prNumber}::${code}`;
        if (seen.has(key)) return;
        seen.add(key);
        const prQty = Number(it.requiredQuantity ?? it.requestedQuantity ?? it.quantity ?? 10) || 10;
        const alreadyUsed = Number(it.orderedQuantity ?? it.receivedQuantity ?? 0) || 0;
        const availableQty = Math.max(1, prQty - alreadyUsed);
        rows.push({
          cartKey: key,
          itemCode: code,
          itemName: it.itemName || it.description || code,
          specification: it.specification || "Standard Commercial Grade",
          uom: it.uom || "PCS",
          brand: it.brand || "Local Standard",
          origin: it.origin || "Bangladesh",
          department: pr.department || "General",
          prNo: pr.prNumber,
          prQty,
          availableQty,
          unitPrice: Number(it.estimatedUnitPrice ?? it.unitPrice ?? 0) || 0,
        });
      });
    });

    return rows;
  }, [availablePurchaseRequisitions]);

  const itemWisePrOptions = useMemo(
    () => Array.from(new Set(itemWiseCatalogRows.map((r) => r.prNo))).sort(),
    [itemWiseCatalogRows]
  );

  const filteredItemWiseRows = useMemo(() => {
    const q = itemWiseSearchQuery.toLowerCase().trim();
    return itemWiseCatalogRows.filter((r) => {
      if (itemWisePrFilter !== "All" && r.prNo !== itemWisePrFilter) return false;
      if (!q) return true;
      return (
        r.itemName.toLowerCase().includes(q) ||
        r.itemCode.toLowerCase().includes(q) ||
        r.specification.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        r.origin.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.prNo.toLowerCase().includes(q)
      );
    });
  }, [itemWiseCatalogRows, itemWisePrFilter, itemWiseSearchQuery]);

  const filteredPrList = useMemo(() => {
    const q = prSearchQuery.toLowerCase().trim();
    if (!q) return availablePurchaseRequisitions;
    return availablePurchaseRequisitions.filter(
      (pr) =>
        pr.prNumber.toLowerCase().includes(q) ||
        pr.prDate.toLowerCase().includes(q) ||
        (pr.department && pr.department.toLowerCase().includes(q))
    );
  }, [availablePurchaseRequisitions, prSearchQuery]);

  const handleOpenSelectionMode = (mode: "Item Wise" | "Purchase Requisition") => {
    setDataSelectionMode(mode);
    if (isViewMode) return;
    if (mode === "Item Wise") {
      setItemWiseModalOpen(true);
    } else {
      setPrModalOpen(true);
    }
  };

  const handleDraftQtyChange = (cartKey: string, maxQty: number, rawValue: string) => {
    const parsed = Number(rawValue);
    if (Number.isNaN(parsed)) return;
    if (parsed > maxQty) {
      toast.error(`Quantity cannot exceed Available Qty (${maxQty}).`);
      setItemWiseDraftQty((prev) => ({ ...prev, [cartKey]: maxQty }));
      return;
    }
    setItemWiseDraftQty((prev) => ({ ...prev, [cartKey]: Math.max(0, parsed) }));
  };

  const handleToggleItemWiseRow = (row: (typeof itemWiseCatalogRows)[number]) => {
    if (items.some((i) => i.itemCode === row.itemCode)) {
      toast.info(`Item ${row.itemCode} is already in the Material Details Table.`);
      return;
    }
    if (selectedItemWiseKeys.includes(row.cartKey)) {
      setSelectedItemWiseKeys((prev) => prev.filter((k) => k !== row.cartKey));
      return;
    }
    const selectedCodes = new Set(
      itemWiseCatalogRows
        .filter((r) => selectedItemWiseKeys.includes(r.cartKey))
        .map((r) => r.itemCode)
    );
    if (selectedCodes.has(row.itemCode)) {
      toast.info(`Item ${row.itemCode} is already selected from another PR.`);
      return;
    }
    setSelectedItemWiseKeys((prev) => [...prev, row.cartKey]);
  };

  const handleToggleSelectAllItemWise = () => {
    const selectableRows = filteredItemWiseRows.filter(
      (r) => !items.some((i) => i.itemCode === r.itemCode)
    );
    const selectableKeys = selectableRows.map((r) => r.cartKey);
    const allFilteredSelected =
      selectableKeys.length > 0 &&
      selectableKeys.every((k) => selectedItemWiseKeys.includes(k));

    if (allFilteredSelected) {
      setSelectedItemWiseKeys((prev) =>
        prev.filter((k) => !selectableKeys.includes(k))
      );
      return;
    }

    setSelectedItemWiseKeys((prev) => {
      const next = new Set(prev);
      const seenCodes = new Set(
        itemWiseCatalogRows
          .filter((r) => next.has(r.cartKey))
          .map((r) => r.itemCode)
      );
      selectableRows.forEach((r) => {
        if (!seenCodes.has(r.itemCode)) {
          next.add(r.cartKey);
          seenCodes.add(r.itemCode);
        }
      });
      return Array.from(next);
    });
  };

  const handleAddSelectedItemWiseItems = () => {
    if (selectedItemWiseKeys.length === 0) {
      toast.error("Please select at least one item.");
      return;
    }
    const selectedRows = itemWiseCatalogRows.filter((r) =>
      selectedItemWiseKeys.includes(r.cartKey)
    );
    for (const r of selectedRows) {
      const qty = itemWiseDraftQty[r.cartKey] ?? r.availableQty;
      if (qty <= 0) {
        toast.error(`Please enter a quantity greater than 0 for ${r.itemName}.`);
        return;
      }
      if (qty > r.availableQty) {
        toast.error(
          `Entered quantity (${qty}) for ${r.itemName} cannot exceed Available Qty (${r.availableQty}).`
        );
        return;
      }
    }

    let addedCount = 0;
    setItems((prev) => {
      const next = [...prev];
      selectedRows.forEach((r) => {
        if (next.some((existing) => existing.itemCode === r.itemCode)) return;
        const qty = itemWiseDraftQty[r.cartKey] ?? r.availableQty;
        next.push({
          id: `dm-iw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sl: next.length + 1,
          itemCode: r.itemCode,
          itemName: r.itemName,
          specification: r.specification,
          brand: r.brand,
          origin: r.origin,
          uom: r.uom,
          receiveQuantity: qty,
          unitPrice: r.unitPrice,
          estimatedValue: qty * r.unitPrice,
          batchNumber: "",
          expiryDate: "",
          location: "",
          acceptedQuantity: qty,
          rejectedQuantity: 0,
          remarks: `Sourced via Item Wise (${r.prNo})`,
        });
        addedCount += 1;
      });
      return next;
    });
    setSelectedItemWiseKeys([]);
    setItemWiseDraftQty({});
    setItemWiseModalOpen(false);
    toast.success(`Added ${addedCount} selected item(s) to Material Details Table.`);
  };

  const handleSelectPurchaseRequisition = (pr: PurchaseRequisition) => {
    const prItems = pr.items || [];
    if (prItems.length === 0) {
      toast.info(`Purchase Requisition ${pr.prNumber} has no line items.`);
      return;
    }
    let addedCount = 0;
    setItems((prev) => {
      const next = [...prev];
      prItems.forEach((it: any, idx: number) => {
        const code = it.itemCode || `PR-ITM-${idx + 1}`;
        if (next.some((existing) => existing.itemCode === code)) return;
        const qty = Number(it.requiredQuantity ?? it.requestedQuantity ?? it.quantity ?? 1) || 1;
        const price = Number(it.estimatedUnitPrice ?? it.unitPrice ?? 0) || 0;
        next.push({
          id: `dm-pr-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
          sl: next.length + 1,
          itemCode: code,
          itemName: it.itemName || it.description || code,
          specification: it.specification || "Standard Commercial Grade",
          brand: it.brand || "Local Standard",
          origin: it.origin || "Bangladesh",
          uom: it.uom || "PCS",
          receiveQuantity: qty,
          unitPrice: price,
          estimatedValue: qty * price,
          batchNumber: "",
          expiryDate: "",
          location: "",
          acceptedQuantity: qty,
          rejectedQuantity: 0,
          remarks: `Loaded from ${pr.prNumber}`,
        });
        addedCount += 1;
      });
      return next;
    });
    setPrModalOpen(false);
    toast.success(
      addedCount > 0
        ? `Loaded ${addedCount} item(s) from ${pr.prNumber}.`
        : `All items from ${pr.prNumber} are already in the table.`
    );
  };

  // Store Configuration
  const selectedStoreConfig = useMemo(() => {
    return (
      DEFAULT_WAREHOUSES.find((w) => w.storeCode === warehouseStoreCode) || DEFAULT_WAREHOUSES[0]
    );
  }, [warehouseStoreCode]);

  // Available Locations for this store
  const storeLocations = useMemo(() => {
    return DEFAULT_STORE_LOCATIONS.filter(
      (l) => l.trackingMode === "Location" || l.locationTrackingEnabled
    );
  }, []);

  const registeredBatches = useMemo(() => {
    return DEFAULT_STORE_LOCATIONS.filter((l) => l.batchNumbering || l.batchTrackingEnabled);
  }, []);

  // Direct MRR Line Items
  const [items, setItems] = useState<DirectMRRRow[]>(() => {
    if (loadedDirectMRR?.items && loadedDirectMRR.items.length > 0) {
      return loadedDirectMRR.items.map((it: any, idx: number) => ({
        id: it.id || `dm-${idx + 1}`,
        sl: it.sl || idx + 1,
        itemCode: it.itemCode,
        itemName: it.itemName,
        specification: it.specification || "",
        brand: it.brand || "Pakiza Standard",
        origin: it.origin || "Local",
        uom: it.uom || "PCS",
        receiveQuantity: it.receiveQuantity ?? 1,
        unitPrice: it.unitPrice ?? 0,
        estimatedValue: it.estimatedValue ?? ((it.receiveQuantity || 0) * (it.unitPrice || 0)),
        batchNumber: it.batchNumber || "",
        expiryDate: it.expiryDate || "",
        location: it.location || "",
        acceptedQuantity: it.acceptedQuantity ?? it.receiveQuantity ?? 1,
        rejectedQuantity: it.rejectedQuantity ?? 0,
        remarks: it.remarks || "",
        warranties: it.warranties || [],
      }));
    }
    return [
      {
        id: "dm-1",
        sl: 1,
        itemCode: "ITM-YRN-30-1",
        itemName: "100% Combed Cotton Yarn Ne 30/1",
        specification: "100% Combed Cotton, Ne 30/1 ring spun, Auto coned",
        brand: "Groz-Beckert",
        origin: "Bangladesh",
        uom: "KG",
        receiveQuantity: 500,
        unitPrice: 420,
        estimatedValue: 210000,
        batchNumber: "BAT-YRN-2026-DIR",
        expiryDate: "",
        location: "Rack A1 - Raw Cotton Pallet",
        acceptedQuantity: 500,
        rejectedQuantity: 0,
        remarks: "Direct urgent delivery for production line #4",
      },
      {
        id: "dm-2",
        sl: 2,
        itemCode: "ITM-IT-LAT-5440",
        itemName: "Dell Latitude 5440 Core i7 Business Laptop",
        specification: "13th Gen Intel Core i7-1370P, 16GB DDR5, 512GB NVMe SSD, 14 FHD IPS",
        brand: "Dell Technologies",
        origin: "Malaysia",
        uom: "PCS",
        receiveQuantity: 2,
        unitPrice: 125000,
        estimatedValue: 250000,
        batchNumber: "",
        expiryDate: "",
        location: "Shelf B - Laptop Storage Units",
        acceptedQuantity: 2,
        rejectedQuantity: 0,
        remarks: "Replacement unit for Head Office",
        warranties: [
          {
            id: "warr-dm-1",
            warrantyType: "Standard Manufacturer Warranty",
            startDate: "2026-09-01",
            endDate: "2029-08-31",
            remarks: "3-Year ProSupport Plus on-site next business day warranty",
          },
        ],
      },
    ];
  });

  // Location and Batch modals state
  const [itemLocations, setItemLocations] = useState<Record<string, LocationEntry[]>>({});
  const [itemBatches, setItemBatches] = useState<Record<string, BatchEntry[]>>({});
  const [activeLocationItemId, setActiveLocationItemId] = useState<string | null>(null);
  const [activeBatchItemId, setActiveBatchItemId] = useState<string | null>(null);

  // FOC (Free of Charge) Item Section State
  const [focEnabled, setFocEnabled] = useState<boolean>(() =>
    Boolean(loadedDirectMRR?.focEnabled || (loadedDirectMRR?.focItems && loadedDirectMRR.focItems.length > 0))
  );
  const [focItems, setFocItems] = useState<DirectMRRFocRow[]>(() => {
    if (loadedDirectMRR?.focItems && loadedDirectMRR.focItems.length > 0) {
      return loadedDirectMRR.focItems.map((it: any, idx: number) => ({
        id: it.id || `foc-dm-${idx + 1}`,
        sl: it.sl || idx + 1,
        itemCode: it.itemCode,
        itemName: it.itemName,
        specification: it.specification || "",
        brand: it.brand || "Local Standard",
        origin: it.origin || "Bangladesh",
        uom: it.uom || "PCS",
        unitPrice: it.unitPrice ?? 0,
        focQuantity: it.focQuantity ?? 1,
        batchNumber: it.batchNumber || "",
        location: it.location || "",
      }));
    }
    return [];
  });
  const [focCategoryFilter, setFocCategoryFilter] = useState<string>("All");
  const [focSearchQuery, setFocSearchQuery] = useState<string>("");
  const [focDropdownOpen, setFocDropdownOpen] = useState<boolean>(false);

  const focCategories = useMemo(() => {
    const cats = new Set<string>();
    DEFAULT_ITEMS.forEach((it: any) => {
      const c = it.category || it.itemCategory || it.categoryName;
      if (c) cats.add(c);
    });
    return Array.from(cats).sort();
  }, []);

  const filteredFocCatalogItems = useMemo(() => {
    const q = focSearchQuery.toLowerCase().trim();
    return DEFAULT_ITEMS.filter((item: any) => {
      if (focCategoryFilter !== "All") {
        const c = item.category || item.itemCategory || item.categoryName || "";
        if (c !== focCategoryFilter) return false;
      }
      if (!q) return true;
      return (
        item.itemCode.toLowerCase().includes(q) ||
        item.itemName.toLowerCase().includes(q) ||
        (item.specification && item.specification.toLowerCase().includes(q))
      );
    });
  }, [focCategoryFilter, focSearchQuery]);

  const handleAddFocItem = (catalogItem: ItemProductMaster) => {
    if (focItems.some((f) => f.itemCode === catalogItem.itemCode)) {
      toast.info(`FOC item ${catalogItem.itemCode} is already added.`);
      return;
    }
    const newFoc: DirectMRRFocRow = {
      id: `foc-dm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sl: focItems.length + 1,
      itemCode: catalogItem.itemCode,
      itemName: catalogItem.itemName,
      specification: catalogItem.specification || "Free of Charge Item",
      brand: catalogItem.brand || "Local Standard",
      origin: catalogItem.origin || "Bangladesh",
      uom: catalogItem.stockUOM || "PCS",
      unitPrice: Number((catalogItem as any).estimatedUnitPrice) || 0,
      focQuantity: 1,
      batchNumber: "",
      location: "",
    };
    setFocItems((prev) => [...prev, newFoc]);
    setFocSearchQuery("");
    setFocDropdownOpen(false);
    toast.success(`Added FOC item "${catalogItem.itemName}".`);
  };

  const handleUpdateFocItem = (id: string, field: "unitPrice" | "focQuantity", value: number) => {
    setFocItems((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: Math.max(0, Number(value) || 0) } : f))
    );
  };

  const handleRemoveFocItem = (id: string) => {
    setFocItems((prev) => prev.filter((f) => f.id !== id).map((it, idx) => ({ ...it, sl: idx + 1 })));
  };

  const totalFocQty = useMemo(() => {
    if (!focEnabled) return 0;
    return focItems.reduce((sum, f) => sum + (Number(f.focQuantity) || 0), 0);
  }, [focEnabled, focItems]);

  const handleOpenLocationModal = (item: DirectMRRRow | DirectMRRFocRow) => {
    setActiveLocationItemId(item.id);
  };

  const handleOpenBatchModal = (item: DirectMRRRow | DirectMRRFocRow) => {
    setActiveBatchItemId(item.id);
  };

  // ── Warranty Details State & Handlers ───────────────────────────
  const [activeWarrantyItemId, setActiveWarrantyItemId] = useState<string | null>(null);
  const [isAddingWarranty, setIsAddingWarranty] = useState(false);
  const [warrSearch, setWarrSearch] = useState("");
  const [warrTypeSelectOpen, setWarrTypeSelectOpen] = useState(false);
  const [newWarrantyType, setNewWarrantyType] = useState("");
  const [newWarrantyStartDate, setNewWarrantyStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [newWarrantyEndDate, setNewWarrantyEndDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [newWarrantyRemarks, setNewWarrantyRemarks] = useState("");

  const activeWarrantyItem = useMemo(
    () => items.find((i) => i.id === activeWarrantyItemId),
    [items, activeWarrantyItemId]
  );

  const activeWarrantyTypes = useMemo(() => getActiveWarrantyTypes(), [activeWarrantyItemId]);

  const handleOpenWarrantyModal = (itemId: string) => {
    setActiveWarrantyItemId(itemId);
    setIsAddingWarranty(false);
    setWarrSearch("");
    setWarrTypeSelectOpen(false);
    const activeTypes = getActiveWarrantyTypes();
    setNewWarrantyType(activeTypes[0]?.warrantyType || "Standard Manufacturer Warranty");
    setNewWarrantyStartDate(mrrDate || new Date().toISOString().slice(0, 10));
    const d = new Date(mrrDate || Date.now());
    d.setFullYear(d.getFullYear() + 1);
    setNewWarrantyEndDate(d.toISOString().slice(0, 10));
    setNewWarrantyRemarks("");
  };

  const handleSaveWarrantyEntry = () => {
    if (!activeWarrantyItemId) return;
    if (!newWarrantyType.trim()) {
      toast.error("Please select a Warranty Type.");
      return;
    }
    if (!newWarrantyStartDate || !newWarrantyEndDate) {
      toast.error("Please specify both Start Date and End Date.");
      return;
    }

    const newEntry: ItemWarrantyDetail = {
      id: `warr-${Date.now()}`,
      warrantyType: newWarrantyType.trim(),
      startDate: newWarrantyStartDate,
      endDate: newWarrantyEndDate,
      remarks: newWarrantyRemarks.trim(),
    };

    setItems((prev) =>
      prev.map((i) => {
        if (i.id === activeWarrantyItemId) {
          const currentWarrs = i.warranties || [];
          return {
            ...i,
            warranties: [...currentWarrs, newEntry],
          };
        }
        return i;
      })
    );

    setIsAddingWarranty(false);
    setNewWarrantyRemarks("");
    toast.success(`Warranty "${newEntry.warrantyType}" added.`);
  };

  const handleDeleteWarrantyEntry = (warrantyId: string) => {
    if (!activeWarrantyItemId) return;
    setItems((prev) =>
      prev.map((i) => {
        if (i.id === activeWarrantyItemId) {
          return {
            ...i,
            warranties: (i.warranties || []).filter((w) => w.id !== warrantyId),
          };
        }
        return i;
      })
    );
    toast.info("Warranty entry removed.");
  };

  // Filter Catalog Items for Search Modal (Large modal, No price column)
  const filteredCatalogItems = useMemo(() => {
    const q = itemFilterQuery.toLowerCase().trim();
    if (!q) return DEFAULT_ITEMS;
    return DEFAULT_ITEMS.filter(
      (item) =>
        item.itemName.toLowerCase().includes(q) ||
        item.itemCode.toLowerCase().includes(q) ||
        (item.specification && item.specification.toLowerCase().includes(q)) ||
        (item.brand && item.brand.toLowerCase().includes(q)) ||
        (item.origin && item.origin.toLowerCase().includes(q)) ||
        item.stockUOM.toLowerCase().includes(q)
    );
  }, [itemFilterQuery]);

  // Add Item from Catalog
  const handleAddItemFromCatalog = (catalogItem: ItemProductMaster) => {
    const exists = items.some((i) => i.itemCode === catalogItem.itemCode);
    if (exists) {
      toast.info(`Item ${catalogItem.itemCode} is already added in this MRR.`);
      return;
    }

    const newItem: DirectMRRRow = {
      id: `dm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sl: items.length + 1,
      itemCode: catalogItem.itemCode,
      itemName: catalogItem.itemName,
      specification: catalogItem.specification || "Standard Quality Grade",
      brand: catalogItem.brand || "Local Standard",
      origin: catalogItem.origin || "Bangladesh",
      uom: catalogItem.stockUOM || "PCS",
      receiveQuantity: 10,
      unitPrice: catalogItem.standardPurchasePrice || 500,
      estimatedValue: 10 * (catalogItem.standardPurchasePrice || 500),
      batchNumber: "",
      location: "",
      acceptedQuantity: 10,
      rejectedQuantity: 0,
    };

    setItems((prev) => [...prev, newItem]);
    setItemSearchOpen(false);
    toast.success(`Added item: ${catalogItem.itemName}`);
  };

  // Update Item Fields
  const handleUpdateItem = (id: string, field: keyof DirectMRRRow, value: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          if (field === "receiveQuantity" || field === "unitPrice") {
            const qty = field === "receiveQuantity" ? Number(value) : item.receiveQuantity;
            const price = field === "unitPrice" ? Number(value) : item.unitPrice;
            updated.estimatedValue = (qty || 0) * (price || 0);
            if (field === "receiveQuantity") {
              updated.acceptedQuantity = qty || 0;
              updated.rejectedQuantity = 0;
            }
          }
          return updated;
        }
        return item;
      })
    );
  };

  // Update Accepted / Rejected at item level
  const handleUpdateAcceptedRejected = (id: string, field: "accepted" | "rejected", value: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const val = Math.max(0, value);
          const accepted = field === "accepted" ? val : item.acceptedQuantity;
          const rejected = field === "rejected" ? val : item.rejectedQuantity;

          if (accepted + rejected > item.receiveQuantity) {
            toast.error(
              `Accepted (${accepted}) + Rejected (${rejected}) cannot exceed Receive Qty (${item.receiveQuantity}).`
            );
            return item;
          }

          return {
            ...item,
            acceptedQuantity: accepted,
            rejectedQuantity: rejected,
          };
        }
        return item;
      })
    );
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id).map((it, idx) => ({ ...it, sl: idx + 1 })));
  };

  // Totals
  const totalReceivedQty = useMemo(() => {
    return items.reduce((sum, i) => sum + (Number(i.receiveQuantity) || 0), 0);
  }, [items]);

  const totalAcceptedQty = useMemo(() => {
    return items.reduce((sum, i) => sum + (Number(i.acceptedQuantity) || 0), 0);
  }, [items]);

  const totalRejectedQty = useMemo(() => {
    return items.reduce((sum, i) => sum + (Number(i.rejectedQuantity) || 0), 0);
  }, [items]);

  const totalEstimatedValue = useMemo(() => {
    return items.reduce((sum, i) => sum + (Number(i.estimatedValue) || 0), 0);
  }, [items]);

  const [previewReportOpen, setPreviewReportOpen] = useState(false);
  const [tagReportOpen, setTagReportOpen] = useState(false);

  const identificationTags: ItemIdentificationTagData[] = useMemo(() => {
    return items.map((item) => {
      const batchList = itemBatches[item.id] || [];
      const batchQtySum =
        batchList.length > 0
          ? batchList.reduce((sum, b) => sum + (Number(b.qty) || 0), 0)
          : Number((item as any).batchQty ?? (item.batchNumber ? item.receivedQty : 0));
      const qtyVal = Number(item.acceptedQty || item.receivedQty || 0);
      const originLower = (item.origin || "").toLowerCase();
      const isLocal =
        originLower.includes("local") ||
        originLower.includes("bangladesh") ||
        originLower === "bd";

      return {
        id: item.id,
        itemCode: item.itemCode || "—",
        itemDescription: item.itemName || "—",
        purpose: item.remarks || remarks || "Production / Store Use",
        supplier: selectedSupplier?.vendorName || "—",
        importOrLocal: isLocal ? "Local" : "Import",
        receiptDate: mrrDate || "—",
        quantity: `${qtyVal.toLocaleString()} ${item.uom || ""}`.trim(),
        lotQuantity:
          batchQtySum > 0
            ? `${batchQtySum.toLocaleString()} ${item.uom || ""}`.trim()
            : "—",
      };
    });
  }, [items, itemBatches, remarks, selectedSupplier, mrrDate]);

  const previewReportData: StandardReportData = useMemo(() => {
    return {
      reportType: "direct-mrr",
      title: "Direct Material Receive Report (MRR)",
      documentNo: mrrNumber,
      documentNumber: mrrNumber,
      documentDate: mrrDate,
      department,
      status: "Approved",
      metadata: [
        { label: "MRR Number", value: mrrNumber, highlight: true },
        { label: "MRR Date", value: mrrDate },
        { label: "Receive Source", value: "Direct MRR (No PO Required)" },
        { label: "Department", value: department },
        {
          label: "Warehouse / Store",
          value: `${selectedStoreConfig.storeName} (${selectedStoreConfig.storeCode})`,
        },
        {
          label: "Supplier / Vendor",
          value: `${selectedSupplier.vendorName} (${selectedSupplier.vendorCode || "SUP"})`,
        },
        { label: "Challan / Invoice No", value: challanNo || "N/A" },
        { label: "Challan Date", value: challanDate || "N/A" },
        { label: "Vehicle / Truck No", value: vehicleNumber || "N/A" },
        { label: "Supplier Contact", value: selectedSupplier.mobileNumber || "N/A" },
      ],
      tableHeaders: [
        "SL",
        "Item Description & Spec",
        "Brand / Origin",
        "UOM",
        "Receive Qty",
        "Accepted Qty",
        "Rejected Qty",
        "Unit Price",
        "Line Total (৳)",
      ],
      tableRows: items.map((i, idx) => [
        idx + 1,
        <div>
          <div className="font-bold text-foreground">{i.itemName}</div>
          <div className="text-[9.5px] text-muted-foreground font-mono">{i.itemCode}</div>
        </div>,
        `${i.brand} / ${i.origin}`,
        i.uom,
        i.receiveQuantity,
        i.acceptedQuantity,
        i.rejectedQuantity,
        `৳ ${i.unitPrice.toLocaleString()}`,
        `৳ ${i.estimatedValue.toLocaleString()}`,
      ]),
      summaryCards: [
        { label: "Total Received Qty", value: `${totalReceivedQty} units` },
        { label: "Total Accepted Qty", value: `${totalAcceptedQty} units` },
        { label: "Total Rejected Qty", value: `${totalRejectedQty} units` },
        {
          label: "Grand Total Value",
          value: `৳ ${totalEstimatedValue.toLocaleString("en-BD", { minimumFractionDigits: 2 })}`,
          isBold: true,
          isHighlight: true,
        },
      ],
      remarks: remarks || "Received directly into warehouse inventory without PO reference. QA inspected.",
      signatures: [
        { role: "Receiving Officer", name: "S. M. Rahman", title: "Assistant Store Incharge", date: mrrDate },
        { role: "Quality Inspector", name: "K. H. Mahmud", title: "Sr. Quality Assurance Executive", date: mrrDate },
        { role: "Warehouse In-Charge", name: "Md. Rafiqul Islam", title: "Manager, Central Store", date: mrrDate },
        { role: "Authorized Signatory", name: "Engr. Tanvir Ahmed", title: "Head of Supply Chain & Logistics", date: mrrDate },
      ],
    };
  }, [
    mrrNumber,
    mrrDate,
    department,
    selectedStoreConfig,
    selectedSupplier,
    challanNo,
    challanDate,
    vehicleNumber,
    items,
    totalReceivedQty,
    totalAcceptedQty,
    totalRejectedQty,
    totalEstimatedValue,
    remarks,
  ]);

  // Submit Direct MRR
  const handleSubmitDirectMRR = () => {
    if (!challanNo.trim()) {
      toast.error("Challan / Delivery Note Number is required");
      return;
    }
    if (items.length === 0 || totalReceivedQty === 0) {
      toast.error("Please add at least one material line item with receive quantity > 0");
      return;
    }

    for (const it of items) {
      if (it.acceptedQuantity + it.rejectedQuantity > it.receiveQuantity) {
        toast.error(`Item "${it.itemName}": Accepted + Rejected exceeds Receive Qty.`);
        return;
      }
    }

    const newRecord: MaterialReceive = {
      id: `dmrr-${Date.now()}`,
      receiveNumber: mrrNumber,
      receiveDate: mrrDate,
      receiveType: "Purchase Order",
      receiveSource: "Direct MRR",
      supplierId: selectedSupplier.id,
      supplierName: selectedSupplier.vendorName,
      supplierCode: selectedSupplier.vendorCode,
      department,
      warehouseStore: selectedStoreConfig.storeName,
      challanNo,
      challanDate,
      vehicleNumber,
      receivedBy,
      inspectionRequired: true,
      inspectionStatus: totalRejectedQty > 0 ? "Partially Accepted" : "Passed",
      inspectionRemarks: "Inspected at line level during Direct MRR.",
      totalReceivedQty,
      totalAcceptedQty,
      totalRejectedQty,
      totalAmount: totalEstimatedValue,
      receiveStatus: "Full Received",
      remarks,
      items: items.map((i) => ({
        id: i.id,
        sl: i.sl,
        itemCode: i.itemCode,
        itemName: i.itemName,
        specification: i.specification,
        brand: i.brand,
        origin: i.origin,
        uom: i.uom,
        orderedQty: i.receiveQuantity,
        previouslyReceivedQty: 0,
        currentReceiveQty: i.receiveQuantity,
        remainingQty: 0,
        unitPrice: i.unitPrice,
        lineTotal: i.estimatedValue,
        batchNumber: i.batchNumber,
        location: i.location,
        acceptedQty: i.acceptedQuantity,
        rejectedQty: i.rejectedQuantity,
        remarks: i.remarks,
        warranties: i.warranties,
      })),
      ...(focEnabled && focItems.length > 0
        ? {
            focEnabled: true,
            totalFocQty,
            focItems: focItems.map((f) => ({ ...f })),
          }
        : {}),
    };

    // Update Direct MRR Record in stored list
    const directRecord: DirectMRRRecord = {
      id: loadedDirectMRR?.id || `dmrr-${Date.now()}`,
      mrrNumber,
      directMrrNumber: mrrNumber,
      mrrDate,
      supplierId: selectedSupplier.id,
      supplier: selectedSupplier.vendorName,
      supplierName: selectedSupplier.vendorName,
      supplierCode: selectedSupplier.vendorCode,
      warehouseStore: selectedStoreConfig.storeName,
      warehouse: selectedStoreConfig.storeName,
      storeName: selectedStoreConfig.storeName,
      department,
      challanNo,
      challanDate,
      vehicleNumber,
      remarks,
      totalItems: items.length,
      totalQuantity: totalReceivedQty,
      totalAmount: totalEstimatedValue,
      status: "Approved",
      createdBy: receivedBy,
      createdDate: loadedDirectMRR?.createdDate || mrrDate,
      items: items.map((i) => ({
        id: i.id,
        sl: i.sl,
        itemCode: i.itemCode,
        itemName: i.itemName,
        specification: i.specification,
        brand: i.brand,
        origin: i.origin,
        uom: i.uom,
        receiveQuantity: i.receiveQuantity,
        unitPrice: i.unitPrice,
        estimatedValue: i.estimatedValue,
        batchNumber: i.batchNumber,
        location: i.location,
        acceptedQuantity: i.acceptedQuantity,
        rejectedQuantity: i.rejectedQuantity,
        remarks: i.remarks,
        warranties: i.warranties,
      })),
      focEnabled,
      totalFocQuantity: totalFocQty,
      focItems: focEnabled ? focItems.map((f) => ({ ...f })) : [],
      attachments: loadedDirectMRR?.attachments || [],
    };

    let updatedDirectList: DirectMRRRecord[];
    if (isEditMode && loadedDirectMRR) {
      updatedDirectList = directMRRs.map((r) =>
        r.id === loadedDirectMRR.id || r.mrrNumber === loadedDirectMRR.mrrNumber || r.directMrrNumber === loadedDirectMRR.directMrrNumber
          ? directRecord
          : r
      );
    } else {
      updatedDirectList = [directRecord, ...directMRRs];
    }
    setStoredDirectMRRs(updatedDirectList);

    const updated = [newRecord, ...materialReceipts.filter(m => m.receiveNumber !== mrrNumber)];
    setMaterialReceipts(updated);
    setStoredMaterialReceipts(updated);

    toast.success(
      isEditMode
        ? `Direct MRR "${mrrNumber}" updated successfully!`
        : `Direct MRR "${mrrNumber}" created! Inventory in ${selectedStoreConfig.storeName} increased by ${totalAcceptedQty} accepted units.`
    );
    navigate({ to: "/inv-direct-mrr-list" });
  };

  return (
    <div className="flex h-screen bg-background font-sans antialiased text-foreground overflow-hidden">
      <InventorySidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <InventoryTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          <div className="w-full max-w-[1550px] mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium mb-1">
                <span>Inventory</span>
                <ChevronRight className="size-3" />
                <span>Stock Receipts</span>
                <ChevronRight className="size-3" />
                <span className="text-primary font-bold">Direct MRR</span>
              </div>
              <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2.5">
                <Truck className="size-7 text-primary" />
                Direct MRR (Material Receive Report)
              </h1>
              {!approvalProps && (
                <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                  Receive spot or emergency stock directly into warehouse inventory without a Purchase Order reference.
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {approvalProps ? (
                <>
                  <button
                    type="button"
                    onClick={approvalProps.onBack}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-border text-xs font-semibold hover:bg-muted transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="size-3.5" /> Back to Approval List
                  </button>
                  {approvalProps.approvalStatus !== "Approved" && (
                    <>
                      <button
                        type="button"
                        onClick={approvalProps.onReturn}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Return
                      </button>
                      <button
                        type="button"
                        onClick={approvalProps.onReject}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={approvalProps.onApprove}
                        className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Approve Receipt
                      </button>
                    </>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate({ to: "/inv-direct-mrr-list" })}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-border text-xs font-semibold hover:bg-muted transition-colors cursor-pointer"
                >
                  <ArrowLeft className="size-3.5" /> Direct MRR List
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewReportOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-primary/30 text-xs font-semibold bg-primary/10 hover:bg-primary/20 text-primary transition-colors cursor-pointer"
              >
                <Printer className="size-3.5" /> Preview Report
              </button>
              <button
                type="button"
                onClick={() => setTagReportOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-colors cursor-pointer"
                title="Preview & Print Item Identification Tags"
              >
                <Tag className="size-3.5 text-amber-700" /> Item Identification Tag
              </button>
              {isViewMode && !approvalProps && (
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                  View Mode
                </span>
              )}
              {!approvalProps && (
                <span className="font-mono font-bold text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-xl border border-primary/20">
                  {mrrNumber}
                </span>
              )}
            </div>
          </div>

          {/* Section 1: Direct MRR Header Information */}
          <div className="bg-card rounded-2xl border border-border/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-border/50 pb-3">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Direct MRR Header Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  MRR Number*
                </label>
                <input
                  type="text"
                  readOnly
                  value={mrrNumber}
                  className="w-full px-3 py-2 font-mono font-bold bg-muted/50 border border-border rounded-lg cursor-not-allowed select-all"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  MRR Date*
                </label>
                <input
                  type="date"
                  value={mrrDate}
                  onChange={(e) => setMrrDate(e.target.value)}
                  className="w-full px-3 py-2 font-semibold bg-background border border-border rounded-lg outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Receive Source*
                </label>
                <input
                  type="text"
                  readOnly
                  value="Direct MRR (No PO Required)"
                  className="w-full px-3 py-2 font-semibold bg-muted/50 border border-border rounded-lg cursor-not-allowed text-foreground"
                />
              </div>

              {/* Department* (non-editable) */}
              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1 mb-1">
                  <Lock className="size-3 text-muted-foreground" /> Department*
                </label>
                <input
                  type="text"
                  readOnly
                  value={department}
                  className="w-full px-3 py-2 font-semibold bg-muted/50 border border-border rounded-lg cursor-not-allowed text-foreground"
                />
              </div>

              {/* Searchable Supplier / Vendor Modal Button & Display */}
              <div className="lg:col-span-2">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Supplier / Vendor*
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3 py-2 bg-muted/30 border border-border rounded-lg text-xs font-semibold text-foreground truncate">
                    <span className="font-bold">{selectedSupplier.vendorName}</span>{" "}
                    <span className="text-muted-foreground font-mono">({selectedSupplier.vendorCode})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSupplierModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 font-bold text-xs border border-primary/20 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Search className="size-3.5" /> Select Supplier
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Challan / Delivery Note No.*
                </label>
                <input
                  type="text"
                  value={challanNo}
                  onChange={(e) => setChallanNo(e.target.value)}
                  className="w-full px-3 py-2 font-mono font-bold bg-background border border-border rounded-lg outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Challan Date*
                </label>
                <input
                  type="date"
                  value={challanDate}
                  onChange={(e) => setChallanDate(e.target.value)}
                  className="w-full px-3 py-2 font-semibold bg-background border border-border rounded-lg outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Data Selection Mode
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    disabled={isViewMode}
                    value={dataSelectionMode}
                    onChange={(e) =>
                      handleOpenSelectionMode(e.target.value as "Item Wise" | "Purchase Requisition")
                    }
                    className="flex-1 px-3 py-2 bg-background border border-border rounded-lg font-semibold outline-none focus:border-primary cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                  >
                    <option value="Item Wise">Item Wise</option>
                    <option value="Purchase Requisition">Purchase Requisition</option>
                  </select>
                  {!isViewMode && (
                    <button
                      type="button"
                      onClick={() => handleOpenSelectionMode(dataSelectionMode)}
                      className="px-2.5 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 transition-colors cursor-pointer shrink-0"
                      title={`Open ${dataSelectionMode} Selection`}
                    >
                      <Search className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Vehicle Number
                </label>
                <input
                  type="text"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg outline-none focus:border-primary font-mono"
                />
              </div>

              {/* Warehouse / Store* (Renamed from Mandatory Destination) */}
              <div className="lg:col-span-2">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Warehouse / Store*
                </label>
                <select
                  value={warehouseStoreCode}
                  onChange={(e) => setWarehouseStoreCode(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg font-bold outline-none focus:border-primary cursor-pointer"
                >
                  {DEFAULT_WAREHOUSES.map((wh) => (
                    <option key={wh.id} value={wh.storeCode}>
                      {wh.storeName} ({wh.storeCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Received By
                </label>
                <input
                  type="text"
                  readOnly
                  value={receivedBy}
                  className="w-full px-3 py-2 font-semibold bg-muted/50 border border-border rounded-lg cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Direct MRR Material Details Table with Search & Add Item, Batch/Location & Quality */}
          <div className="bg-card rounded-2xl border border-border/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-border/50 pb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
                  Material Details Table
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setItemFilterQuery("");
                  setItemSearchOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="size-3.5" /> Search & Add Item
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/70 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border">
                    <th className="py-2.5 px-3 w-10 text-center font-bold">SL</th>
                    <th className="py-2.5 px-3 min-w-[200px] font-bold">Item Description & Spec*</th>
                    <th className="py-2.5 px-3 font-bold w-24">Brand / Origin</th>
                    <th className="py-2.5 px-3 w-16 font-bold text-center">UOM</th>
                    <th className="py-2.5 px-2 text-center font-bold w-20">Warranty</th>
                    <th className="py-2.5 px-3 text-right font-bold w-24 text-primary">
                      Receive Qty*
                    </th>
                    <th className="py-2.5 px-2 text-center font-bold w-24 text-emerald-600">Quality Accepted</th>
                    <th className="py-2.5 px-2 text-center font-bold w-24 text-rose-600">Quality Rejected</th>
                    <th className="py-2.5 px-2 text-center font-bold w-28">Tracking (B/L)</th>
                    <th className="py-2.5 px-3 text-right font-bold w-28">Unit Price (৳)</th>
                    <th className="py-2.5 px-3 text-right font-bold w-28">Est. Value (৳)</th>
                    <th className="py-2.5 px-3 w-12 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((item, idx) => {
                    const trackingMode = getItemTrackingMode(item.itemCode);
                    const itemLocCount = itemLocations[item.id]?.length || (item.location ? 1 : 0);
                    const itemBatchCount = itemBatches[item.id]?.length || (item.batchNumber ? 1 : 0);

                    return (
                      <tr key={item.id} className="hover:bg-muted/20">
                        <td className="py-2.5 px-3 text-center text-muted-foreground font-bold">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-foreground">{item.itemName}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {item.itemCode} • {item.specification}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground text-[11px] whitespace-nowrap">
                          {item.brand} / {item.origin}
                        </td>
                        <td className="py-2.5 px-3 text-center font-semibold text-muted-foreground">
                          {item.uom}
                        </td>
                        {/* Warranty Column */}
                        <td className="py-2.5 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleOpenWarrantyModal(item.id)}
                            className={`inline-flex items-center justify-center size-7 rounded-lg text-xs font-black transition-all cursor-pointer border ${
                              item.warranties && item.warranties.length > 0
                                ? "bg-amber-500 text-white border-amber-600 shadow-xs hover:bg-amber-600"
                                : "bg-muted/70 hover:bg-amber-500/10 hover:text-amber-600 hover:border-amber-500/40 text-muted-foreground border-border"
                            }`}
                            title={`Warranty Details (${item.warranties?.length || 0} registered)`}
                          >
                            W
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            min="1"
                            value={item.receiveQuantity}
                            onChange={(e) =>
                              handleUpdateItem(item.id, "receiveQuantity", Number(e.target.value))
                            }
                            className="w-20 text-right font-mono font-bold px-2 py-1 bg-background border border-primary/40 rounded focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-xs"
                          />
                        </td>

                        {/* Item-level Quality Accepted */}
                        <td className="py-2.5 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max={item.receiveQuantity}
                            value={item.acceptedQuantity}
                            onChange={(e) =>
                              handleUpdateAcceptedRejected(item.id, "accepted", Number(e.target.value))
                            }
                            className="w-16 text-center font-mono font-bold px-1.5 py-1 bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 rounded outline-none focus:border-emerald-600 text-xs"
                          />
                        </td>

                        {/* Item-level Quality Rejected */}
                        <td className="py-2.5 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max={item.receiveQuantity}
                            value={item.rejectedQuantity}
                            onChange={(e) =>
                              handleUpdateAcceptedRejected(item.id, "rejected", Number(e.target.value))
                            }
                            className="w-16 text-center font-mono font-bold px-1.5 py-1 bg-rose-50/50 dark:bg-rose-950/30 border border-rose-500/40 text-rose-700 dark:text-rose-400 rounded outline-none focus:border-rose-600 text-xs"
                          />
                        </td>

                        {/* Tracking (B or L only) Cell */}
                        <td className="py-2.5 px-2 text-center">
                          <ItemTrackingCell
                            mode={trackingMode}
                            locationCount={itemLocCount}
                            batchCount={itemBatchCount}
                            onOpenLocation={() => handleOpenLocationModal(item)}
                            onOpenBatch={() => handleOpenBatchModal(item)}
                          />
                        </td>

                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            min="0"
                            value={item.unitPrice}
                            onChange={(e) =>
                              handleUpdateItem(item.id, "unitPrice", Number(e.target.value))
                            }
                            className="w-20 text-right font-mono px-2 py-1 bg-background border border-border rounded outline-none text-xs"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                          ৳ {item.estimatedValue.toLocaleString()}
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-rose-500 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={13} className="py-8 text-center text-muted-foreground">
                        No items added yet. Click &quot;Search & Add Item&quot; to begin.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Total Strip */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-3.5 rounded-xl bg-muted/20 border border-border text-xs">
              <span className="text-muted-foreground font-medium">
                Items: <strong className="text-foreground">{items.length}</strong> | Receive Units: <strong className="text-primary font-mono">{totalReceivedQty}</strong> | Accepted: <strong className="text-emerald-600 font-mono">{totalAcceptedQty}</strong> | Rejected: <strong className="text-rose-600 font-mono">{totalRejectedQty}</strong>
              </span>
              <span className="font-bold">
                Estimated Value:{" "}
                <span className="font-mono text-sm text-primary font-black">
                  ৳ {totalEstimatedValue.toLocaleString()}
                </span>
              </span>
            </div>
          </div>

          {/* FOC Item Availability Toggle & Section */}
          <div className="bg-card rounded-2xl border border-border/80 p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 text-xs font-bold text-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={focEnabled}
                  disabled={isViewMode}
                  onChange={(e) => setFocEnabled(e.target.checked)}
                  className="size-4 accent-teal-700 rounded cursor-pointer disabled:opacity-60"
                />
                <span>FOC Item Available?</span>
              </label>
              {focEnabled && (
                <span className="text-xs text-muted-foreground font-medium">
                  <strong className="text-teal-700 dark:text-teal-400 font-mono">{focItems.length}</strong> FOC item(s) •{" "}
                  <strong className="text-teal-700 dark:text-teal-400 font-mono">{totalFocQty}</strong> Free Units (Non-payable)
                </span>
              )}
            </div>

            {focEnabled && (
              <div className="space-y-4 pt-2 border-t border-border/60">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-teal-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                      FOC (Free of Charge) Items &amp; Stock Verification
                    </h3>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {focItems.length} item(s) in FOC list
                  </span>
                </div>

                {/* Searchable FOC Item Bar (matches reference screenshot) */}
                {!isViewMode && (
                  <div className="relative">
                    <div className="bg-teal-800 rounded-xl p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-sm">
                      <div className="flex items-center gap-2 px-3 py-1.5 text-white font-bold text-xs shrink-0">
                        <Search className="size-3.5" />
                        <span>Search Item</span>
                        <span className="text-teal-500/70 hidden sm:inline">|</span>
                      </div>
                      <select
                        value={focCategoryFilter}
                        onChange={(e) => setFocCategoryFilter(e.target.value)}
                        className="h-9 px-3 rounded-lg bg-white text-slate-700 text-xs font-medium outline-none min-w-[170px]"
                      >
                        <option value="All">Select Item Category</option>
                        {focCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <div className="relative flex-1">
                        <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={focSearchQuery}
                          onFocus={() => setFocDropdownOpen(true)}
                          onChange={(e) => {
                            setFocSearchQuery(e.target.value);
                            setFocDropdownOpen(true);
                          }}
                          placeholder="Search by item code, name, or description..."
                          className="w-full h-9 pl-9 pr-8 rounded-lg bg-white text-slate-800 text-xs font-medium outline-none placeholder:text-slate-400"
                        />
                        {focDropdownOpen && (
                          <button
                            type="button"
                            onClick={() => setFocDropdownOpen(false)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            title="Close dropdown"
                          >
                            <X className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {focDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-card border border-border rounded-xl shadow-2xl max-h-72 overflow-y-auto divide-y divide-border/60">
                        {filteredFocCatalogItems.length > 0 ? (
                          filteredFocCatalogItems.map((catItem) => {
                            const alreadyAdded = focItems.some((f) => f.itemCode === catItem.itemCode);
                            return (
                              <button
                                key={catItem.id}
                                type="button"
                                onClick={() => handleAddFocItem(catItem)}
                                className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-muted/50 transition-colors cursor-pointer ${
                                  alreadyAdded ? "opacity-55 bg-muted/20" : ""
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="size-7 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                                    <Package className="size-3.5" />
                                  </span>
                                  <span className="text-xs font-semibold text-foreground truncate">
                                    {catItem.itemName}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800 text-[10px] font-mono font-bold shrink-0">
                                    {catItem.itemCode}
                                  </span>
                                </div>
                                <span className="px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-mono font-bold shrink-0">
                                  {catItem.stockUOM || "PCS"}
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <div className="p-4 text-center text-xs text-muted-foreground">
                            No items matched your search criteria.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* FOC Item Details Table */}
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-muted/70 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border">
                        <th className="py-2.5 px-3 w-10 text-center font-bold">SL</th>
                        <th className="py-2.5 px-3 font-bold min-w-[220px]">Item Name</th>
                        <th className="py-2.5 px-3 text-center font-bold w-20">UOM</th>
                        <th className="py-2.5 px-3 text-right font-bold w-32">Unit Price (৳)</th>
                        <th className="py-2.5 px-3 text-right font-bold w-28">FOC Qty</th>
                        <th className="py-2.5 px-3 text-center font-bold w-32">Location/Batch</th>
                        {!isViewMode && (
                          <th className="py-2.5 px-3 text-center font-bold w-16">Action</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {focItems.map((foc, idx) => {
                        const trackingMode = getItemTrackingMode(foc.itemCode);
                        const focLocCount = itemLocations[foc.id]?.length || (foc.location ? 1 : 0);
                        const focBatchCount = itemBatches[foc.id]?.length || (foc.batchNumber ? 1 : 0);
                        return (
                          <tr key={foc.id} className="hover:bg-muted/20">
                            <td className="py-2.5 px-3 text-center text-muted-foreground font-bold">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-foreground">{foc.itemName}</div>
                              <div className="text-[10px] text-muted-foreground font-mono">
                                {foc.itemCode}{foc.specification ? ` • ${foc.specification}` : ""}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-center font-semibold text-muted-foreground">
                              {foc.uom}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              {isViewMode ? (
                                <span className="font-mono font-semibold text-foreground">
                                  ৳ {foc.unitPrice.toLocaleString()}
                                </span>
                              ) : (
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={foc.unitPrice}
                                  onChange={(e) =>
                                    handleUpdateFocItem(foc.id, "unitPrice", Number(e.target.value))
                                  }
                                  className="w-24 text-right font-mono px-2 py-1 bg-background border border-border rounded outline-none text-xs"
                                />
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              {isViewMode ? (
                                <span className="font-mono font-bold text-teal-700 dark:text-teal-400">
                                  {foc.focQuantity}
                                </span>
                              ) : (
                                <input
                                  type="number"
                                  min="1"
                                  value={foc.focQuantity}
                                  onChange={(e) =>
                                    handleUpdateFocItem(foc.id, "focQuantity", Number(e.target.value))
                                  }
                                  className="w-20 text-right font-mono font-bold px-2 py-1 bg-background border border-teal-500/40 rounded focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-xs"
                                />
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <ItemTrackingCell
                                mode={trackingMode}
                                locationCount={focLocCount}
                                batchCount={focBatchCount}
                                onOpenLocation={() => handleOpenLocationModal(foc)}
                                onOpenBatch={() => handleOpenBatchModal(foc)}
                              />
                            </td>
                            {!isViewMode && (
                              <td className="py-2.5 px-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFocItem(foc.id)}
                                  className="text-rose-500 hover:text-rose-600 p-1 cursor-pointer"
                                  title="Remove FOC item"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                      {focItems.length === 0 && (
                        <tr>
                          <td colSpan={isViewMode ? 6 : 7} className="py-8 text-center text-muted-foreground">
                            No FOC items selected yet. Use the search bar above to add Free of Charge items.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Final Stock Update & Action */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-card border border-border/80 shadow-2xs">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-foreground block">
                Total Direct Received: <span className="text-primary font-mono">{totalReceivedQty} Units</span> | Accepted into Stock: <span className="text-emerald-600 font-mono font-bold">{totalAcceptedQty} Units</span>
                {focEnabled && totalFocQty > 0 && (
                  <>
                    {" "}| FOC Stock: <span className="text-teal-600 font-mono font-bold">{totalFocQty} Units</span>
                  </>
                )}
              </span>
              {!approvalProps && (
                <p className="text-[11px] text-muted-foreground">
                  Only accepted quantity will be incremented in inventory under {selectedStoreConfig.storeName}.
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <DocumentStorageAttachmentControl
                attachments={(loadedDirectMRR?.attachments || []) as any}
                readOnly
                modalTitle="Document Storage — Material Receive Attachments"
                referenceText={`Direct MRR: ${mrrNumber}`}
                buttonLabel="Attachment"
              />
              {isViewMode ? (
                !approvalProps ? (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate({ to: "/inv-direct-mrr-list" })}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground cursor-pointer"
                    >
                      Back to Direct MRR List
                    </button>
                    <span className="px-4 py-2 rounded-xl text-xs font-bold bg-muted text-muted-foreground border border-border">
                      Viewing Direct MRR (Read Only)
                    </span>
                  </>
                ) : null
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate({ to: "/inv-direct-mrr-list" })}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitDirectMRR}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-md transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="size-4" /> {isEditMode ? "Update Direct MRR" : "Save Direct MRR"}
                  </button>
                </>
              )}
            </div>
          </div>
          </div>
        </main>
      </div>

      {/* Searchable Supplier / Vendor Modal */}
      {supplierModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-2xl rounded-2xl border border-border shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-sm font-bold text-foreground">Select Supplier / Vendor</h3>
                <p className="text-xs text-muted-foreground">
                  Search and choose an approved supplier for this direct goods receipt.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSupplierModalOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by vendor name, code, contact person, mobile, or address..."
                value={supplierSearchQuery}
                onChange={(e) => setSupplierSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-muted/30 border border-border rounded-xl outline-none focus:border-primary"
              />
            </div>

            <div className="max-h-72 overflow-y-auto rounded-xl border border-border divide-y divide-border">
              {DEFAULT_SUPPLIERS.filter((s) => {
                const q = supplierSearchQuery.toLowerCase().trim();
                if (!q) return true;
                return (
                  s.vendorName.toLowerCase().includes(q) ||
                  s.vendorCode.toLowerCase().includes(q) ||
                  (s.contactPersonName && s.contactPersonName.toLowerCase().includes(q)) ||
                  (s.mobileNumber && s.mobileNumber.toLowerCase().includes(q)) ||
                  (s.address && s.address.toLowerCase().includes(q))
                );
              }).map((s) => (
                <div
                  key={s.id}
                  onClick={() => {
                    setSelectedSupplier(s);
                    setSupplierModalOpen(false);
                    toast.success(`Selected supplier: ${s.vendorName}`);
                  }}
                  className={`p-3 hover:bg-primary/10 transition-colors cursor-pointer flex items-center justify-between gap-3 text-xs ${
                    selectedSupplier.id === s.id ? "bg-primary/15" : ""
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-foreground">{s.vendorName}</div>
                    <div className="text-[11px] text-muted-foreground">
                      Code: <span className="font-mono font-semibold">{s.vendorCode}</span> • Contact: {s.contactPersonName || "N/A"} • Mobile: {s.mobileNumber || "N/A"}
                    </div>
                    {s.address && <div className="text-[10px] text-muted-foreground truncate">{s.address}</div>}
                  </div>
                  <button
                    type="button"
                    className="px-3 py-1 rounded-lg text-xs font-bold bg-primary text-primary-foreground pointer-events-none"
                  >
                    Select
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Larger Item Catalog Search Modal (NO PRICE COLUMN, Item Code, Item Name, Specification, Brand, Origin, UoM) */}
      {itemSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-4xl rounded-2xl border border-border shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">Search & Add Item</h3>
                <p className="text-xs text-muted-foreground">
                  Select an item from the master catalog to add to Direct MRR.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setItemSearchOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="relative">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search items by code, name, specification, brand, origin, UoM..."
                value={itemFilterQuery}
                onChange={(e) => setItemFilterQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-muted/30 border border-border rounded-xl outline-none focus:border-primary font-medium"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-border max-h-80 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-muted/90 backdrop-blur-xs text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                  <tr>
                    <th className="py-2.5 px-3 font-bold w-28">Item Code</th>
                    <th className="py-2.5 px-3 font-bold">Item Name</th>
                    <th className="py-2.5 px-3 font-bold">Specification</th>
                    <th className="py-2.5 px-3 font-bold w-28">Brand</th>
                    <th className="py-2.5 px-3 font-bold w-28">Origin</th>
                    <th className="py-2.5 px-3 font-bold w-16 text-center">UoM</th>
                    <th className="py-2.5 px-3 text-center font-bold w-20">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredCatalogItems.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => handleAddItemFromCatalog(item)}
                      className="hover:bg-primary/10 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-3 font-mono font-bold text-primary whitespace-nowrap">
                        {item.itemCode}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-foreground">
                        {item.itemName}
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground max-w-[200px] truncate" title={item.specification}>
                        {item.specification || "Standard"}
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                        {item.brand || "Standard"}
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                        {item.origin || "Local"}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-muted-foreground">
                        {item.stockUOM}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                        >
                          Select
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredCatalogItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted-foreground">
                        No matching items found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Location Assignment Modal */}
      {activeLocationItemId && (() => {
        const regItem = items.find((i) => i.id === activeLocationItemId);
        const focItem = !regItem ? focItems.find((i) => i.id === activeLocationItemId) : undefined;
        const item = regItem || focItem;
        if (!item) return null;
        const txQty = regItem ? regItem.receiveQuantity : (focItem?.focQuantity || 0);
        return (
          <LocationAllocationModal
            isOpen={true}
            onClose={() => setActiveLocationItemId(null)}
            itemName={item.itemName}
            itemCode={item.itemCode}
            transactionQty={txQty}
            uom={item.uom}
            currentStore={selectedStoreConfig.storeName}
            initialEntries={
              itemLocations[item.id] ||
              (item.location ? [{ locationName: item.location, quantity: txQty }] : [])
            }
            onSave={(entries) => {
              setItemLocations((prev) => ({ ...prev, [item.id]: entries }));
              const locSummary = entries.map((e) => `${e.locationName} (${e.quantity})`).join(", ");
              if (regItem) {
                setItems((prev) =>
                  prev.map((i) => (i.id === item.id ? { ...i, location: locSummary } : i))
                );
              } else {
                setFocItems((prev) =>
                  prev.map((i) => (i.id === item.id ? { ...i, location: locSummary } : i))
                );
              }
              toast.success(`Assigned locations for ${item.itemName}`);
            }}
          />
        );
      })()}

      {/* Batch Assignment Modal */}
      {activeBatchItemId && (() => {
        const regItem = items.find((i) => i.id === activeBatchItemId);
        const focItem = !regItem ? focItems.find((i) => i.id === activeBatchItemId) : undefined;
        const item = regItem || focItem;
        if (!item) return null;
        const txQty = regItem ? regItem.receiveQuantity : (focItem?.focQuantity || 0);
        return (
          <BatchAllocationModal
            isOpen={true}
            onClose={() => setActiveBatchItemId(null)}
            itemName={item.itemName}
            itemCode={item.itemCode}
            transactionQty={txQty}
            uom={item.uom}
            currentStore={selectedStoreConfig.storeName}
            initialEntries={
              itemBatches[item.id] ||
              (item.batchNumber
                ? [
                    {
                      batchNumber: item.batchNumber,
                      quantity: txQty,
                      createDate: new Date().toISOString().slice(0, 10),
                      expiryDate: "2027-12-31",
                    },
                  ]
                : [])
            }
            onSave={(entries) => {
              setItemBatches((prev) => ({ ...prev, [item.id]: entries }));
              const batchSummary = entries.map((b) => `${b.batchNumber} (${b.quantity})`).join(", ");
              if (regItem) {
                setItems((prev) =>
                  prev.map((i) => (i.id === item.id ? { ...i, batchNumber: batchSummary } : i))
                );
              } else {
                setFocItems((prev) =>
                  prev.map((i) => (i.id === item.id ? { ...i, batchNumber: batchSummary } : i))
                );
              }
              toast.success(`Assigned batches for ${item.itemName}`);
            }}
          />
        );
      })()}

      {/* Standard Preview Report Modal */}
      <StandardPreviewReportModal
        isOpen={previewReportOpen}
        onClose={() => setPreviewReportOpen(false)}
        data={previewReportData}
      />

      {/* Item Wise Selection Modal */}
      {itemWiseModalOpen && (() => {
        const selectableFilteredRows = filteredItemWiseRows.filter(
          (r) => !items.some((i) => i.itemCode === r.itemCode)
        );
        const allFilteredSelected =
          selectableFilteredRows.length > 0 &&
          selectableFilteredRows.every((r) => selectedItemWiseKeys.includes(r.cartKey));

        return (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
            <div className="bg-card w-[92vw] max-w-[1160px] h-[82vh] max-h-[82vh] rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="px-5 py-3 border-b border-border bg-muted/30 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Package className="size-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-foreground">
                      Item Wise Selection
                    </h3>
                    <p className="text-[11px] sm:text-xs text-muted-foreground">
                      Search approved requisition items, adjust quantities up to Available Qty, select items, and click Add Items to populate the Material Details Table.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setItemWisePrDropdownOpen(false);
                    setItemWiseModalOpen(false);
                  }}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              {/* Body: Full-Width Searchable Item Table */}
              <div className="flex-1 min-h-0 flex flex-col p-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                  {/* Item Search Input with Clear Button */}
                  <div className="relative flex-1">
                    <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-primary/70 pointer-events-none" />
                    <input
                      type="text"
                      value={itemWiseSearchQuery}
                      onChange={(e) => setItemWiseSearchQuery(e.target.value)}
                      placeholder="Search by Item Name, Item Code, Specification or Brand..."
                      className="w-full pl-9 pr-8 py-2 text-xs bg-background border border-border rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
                    />
                    {itemWiseSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setItemWiseSearchQuery("")}
                        title="Clear search"
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Searchable PR Number Dropdown */}
                  <div className="relative min-w-[220px]">
                    <button
                      type="button"
                      onClick={() => setItemWisePrDropdownOpen((prev) => !prev)}
                      className="w-full px-3 py-2 text-xs bg-background border border-border rounded-xl font-semibold outline-none focus:border-primary hover:border-primary/50 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                    >
                      <span className="truncate font-mono">
                        {itemWisePrFilter === "All" ? "All PR Numbers" : itemWisePrFilter}
                      </span>
                      <ChevronDown
                        className={`size-3.5 text-muted-foreground shrink-0 transition-transform ${
                          itemWisePrDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {itemWisePrDropdownOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setItemWisePrDropdownOpen(false)}
                        />
                        <div className="absolute right-0 mt-1.5 w-64 bg-card border border-border rounded-xl shadow-xl z-30 p-2 space-y-1.5">
                          <div className="relative">
                            <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <input
                              type="text"
                              value={itemWisePrSearch}
                              onChange={(e) => setItemWisePrSearch(e.target.value)}
                              placeholder="Search PR Number..."
                              autoFocus
                              className="w-full pl-8 pr-7 py-1.5 text-xs bg-background border border-border rounded-lg outline-none focus:border-primary"
                            />
                            {itemWisePrSearch && (
                              <button
                                type="button"
                                onClick={() => setItemWisePrSearch("")}
                                title="Clear PR search"
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                              >
                                <X className="size-3" />
                              </button>
                            )}
                          </div>
                          <div className="max-h-52 overflow-y-auto divide-y divide-border/40">
                            {(!itemWisePrSearch.trim() ||
                              "all pr numbers".includes(itemWisePrSearch.toLowerCase().trim())) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setItemWisePrFilter("All");
                                  setItemWisePrDropdownOpen(false);
                                  setItemWisePrSearch("");
                                }}
                                className={`w-full px-2.5 py-1.5 text-left text-xs rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                                  itemWisePrFilter === "All"
                                    ? "bg-primary/10 text-primary font-bold"
                                    : "hover:bg-muted text-foreground font-medium"
                                }`}
                              >
                                <span>All PR Numbers</span>
                                {itemWisePrFilter === "All" && <Check className="size-3.5 shrink-0" />}
                              </button>
                            )}
                            {itemWisePrOptions
                              .filter((prNo) =>
                                prNo.toLowerCase().includes(itemWisePrSearch.toLowerCase().trim())
                              )
                              .map((prNo) => (
                                <button
                                  key={prNo}
                                  type="button"
                                  onClick={() => {
                                    setItemWisePrFilter(prNo);
                                    setItemWisePrDropdownOpen(false);
                                    setItemWisePrSearch("");
                                  }}
                                  className={`w-full px-2.5 py-1.5 text-left text-xs rounded-lg flex items-center justify-between cursor-pointer transition-colors font-mono ${
                                    itemWisePrFilter === prNo
                                      ? "bg-primary/10 text-primary font-bold"
                                      : "hover:bg-muted text-foreground"
                                  }`}
                                >
                                  <span className="truncate">{prNo}</span>
                                  {itemWisePrFilter === prNo && <Check className="size-3.5 shrink-0" />}
                                </button>
                              ))}
                            {itemWisePrOptions.filter((prNo) =>
                              prNo.toLowerCase().includes(itemWisePrSearch.toLowerCase().trim())
                            ).length === 0 &&
                              itemWisePrSearch.trim() &&
                              !"all pr numbers".includes(itemWisePrSearch.toLowerCase().trim()) && (
                                <div className="py-3 text-center text-[11px] text-muted-foreground">
                                  No matching PR numbers
                                </div>
                              )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-xl border border-border">
                  <table className="w-full text-left text-xs border-collapse table-fixed">
                    <thead className="sticky top-0 bg-muted/95 backdrop-blur-xs text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border z-10">
                      <tr>
                        <th className="py-2.5 px-3 font-bold w-[28%]">Item Description</th>
                        <th className="py-2.5 px-2.5 font-bold text-center w-[7%]">UOM</th>
                        <th className="py-2.5 px-2.5 font-bold w-[14%]">Brand / Origin</th>
                        <th className="py-2.5 px-2.5 font-bold w-[13%]">Department</th>
                        <th className="py-2.5 px-2.5 font-bold w-[11%]">PR No.</th>
                        <th className="py-2.5 px-2.5 font-bold text-right w-[7%]">PR Qty</th>
                        <th className="py-2.5 px-2.5 font-bold text-right w-[11%]">Available Qty</th>
                        <th className="py-2.5 px-2.5 font-bold text-center w-[9%]">
                          <label className="inline-flex items-center justify-center gap-1.5 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={allFilteredSelected}
                              disabled={selectableFilteredRows.length === 0}
                              onChange={handleToggleSelectAllItemWise}
                              className="size-3.5 rounded border-border accent-primary cursor-pointer disabled:cursor-not-allowed"
                            />
                            <span>Selection</span>
                          </label>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredItemWiseRows.map((row) => {
                        const isSelected = selectedItemWiseKeys.includes(row.cartKey);
                        const alreadyInTable = items.some((i) => i.itemCode === row.itemCode);
                        const draftVal = itemWiseDraftQty[row.cartKey] ?? row.availableQty;
                        return (
                          <tr
                            key={row.cartKey}
                            className={`transition-colors ${
                              isSelected
                                ? "bg-primary/5 hover:bg-primary/10"
                                : "hover:bg-muted/30"
                            }`}
                          >
                            <td className="py-2.5 px-3 align-top">
                              <div className="font-bold text-foreground leading-snug break-words">
                                {row.itemName}
                              </div>
                              <div className="text-[10.5px] text-muted-foreground leading-snug mt-0.5 break-words">
                                {row.specification}
                              </div>
                              <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                                {row.itemCode}
                              </div>
                            </td>
                            <td className="py-2.5 px-2.5 text-center font-semibold text-muted-foreground align-middle">
                              {row.uom}
                            </td>
                            <td className="py-2.5 px-2.5 text-[11px] text-muted-foreground align-middle break-words">
                              {row.brand} / {row.origin}
                            </td>
                            <td className="py-2.5 px-2.5 text-[11px] font-medium text-foreground align-middle break-words">
                              {row.department}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono font-semibold text-blue-600 dark:text-blue-400 align-middle break-words">
                              {row.prNo}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-mono font-semibold align-middle">
                              {row.prQty}
                            </td>
                            <td className="py-2.5 px-2.5 text-right align-middle">
                              <input
                                type="number"
                                min={1}
                                max={row.availableQty}
                                disabled={alreadyInTable}
                                value={draftVal}
                                onChange={(e) =>
                                  handleDraftQtyChange(row.cartKey, row.availableQty, e.target.value)
                                }
                                className="w-full max-w-[92px] ml-auto block px-2 py-1 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-background border border-emerald-500/40 rounded-md outline-none focus:border-primary disabled:opacity-60 disabled:cursor-not-allowed text-xs"
                              />
                              <div className="text-[9.5px] text-muted-foreground font-mono mt-0.5">
                                Max: {row.availableQty}
                              </div>
                            </td>
                            <td className="py-2.5 px-2.5 text-center align-middle">
                              {alreadyInTable ? (
                                <span className="inline-block px-2 py-1 rounded-lg bg-muted text-muted-foreground text-[10px] font-bold">
                                  Added
                                </span>
                              ) : (
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleItemWiseRow(row)}
                                  aria-label={`Select ${row.itemName}`}
                                  className="size-4 rounded border-border accent-primary cursor-pointer"
                                />
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {filteredItemWiseRows.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-muted-foreground text-xs">
                            No items found matching your filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-3 border-t border-border bg-muted/20 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 text-primary font-bold">
                    {selectedItemWiseKeys.length} item(s) selected
                  </span>
                  {selectedItemWiseKeys.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedItemWiseKeys([])}
                      className="text-xs text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setItemWiseModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddSelectedItemWiseItems}
                    disabled={selectedItemWiseKeys.length === 0}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="size-3.5" /> Add Items ({selectedItemWiseKeys.length})
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Purchase Requisition Selection Modal */}
      {prModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-3xl rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-border bg-muted/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <ClipboardList className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    Select Purchase Requisition
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Choose a Purchase Requisition to automatically load its items into the Material Details Table.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPrModalOpen(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-4 space-y-3 overflow-hidden flex flex-col">
              <div className="relative">
                <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={prSearchQuery}
                  onChange={(e) => setPrSearchQuery(e.target.value)}
                  placeholder="Search by PR No., PR Date, or Department..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-background border border-border rounded-xl outline-none focus:border-primary"
                />
              </div>

              <div className="overflow-auto rounded-xl border border-border max-h-96">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="sticky top-0 bg-muted/90 backdrop-blur-xs text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                    <tr>
                      <th className="py-2.5 px-4 font-bold">PR No.</th>
                      <th className="py-2.5 px-4 font-bold">PR Date</th>
                      <th className="py-2.5 px-4 font-bold">Department</th>
                      <th className="py-2.5 px-4 font-bold text-center w-28">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredPrList.map((pr) => (
                      <tr key={pr.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-2.5 px-4">
                          <span className="font-mono font-bold text-primary">{pr.prNumber}</span>
                          <span className="ml-2 text-[10px] text-muted-foreground">
                            ({(pr.items || []).length} items)
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-muted-foreground">{pr.prDate}</td>
                        <td className="py-2.5 px-4 font-medium text-foreground">{pr.department}</td>
                        <td className="py-2.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleSelectPurchaseRequisition(pr)}
                            className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredPrList.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-muted-foreground text-xs">
                          No Purchase Requisitions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Item Identification Tag Report Modal */}
      <ItemIdentificationTagModal
        open={tagReportOpen}
        onClose={() => setTagReportOpen(false)}
        mrrNumber={mrrNumber}
        tags={identificationTags}
      />

      {/* ── Warranty Details Modal ─────────────────────────────── */}
      {activeWarrantyItemId && activeWarrantyItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-card w-full max-w-3xl rounded-2xl border border-border shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                  <ShieldCheck className="size-4 text-amber-500" />
                  <span>Warranty Details</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Item: <span className="font-bold text-foreground">{activeWarrantyItem.itemName}</span> &bull; Code: <span className="font-mono text-foreground">{activeWarrantyItem.itemCode}</span> &bull; UOM: {activeWarrantyItem.uom}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveWarrantyItemId(null);
                  setIsAddingWarranty(false);
                }}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto">
              {/* Header bar with Add button */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Configured Warranties ({(activeWarrantyItem.warranties || []).length})
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    Multiple warranty policies and coverage periods can be registered for this item.
                  </p>
                </div>

                {!isViewMode && !isAddingWarranty && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingWarranty(true);
                      setWarrSearch("");
                      const activeTypes = getActiveWarrantyTypes();
                      if (activeTypes[0]) setNewWarrantyType(activeTypes[0].warrantyType);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-all cursor-pointer"
                  >
                    <Plus className="size-3.5" /> Add
                  </button>
                )}
              </div>

              {/* Add Warranty Form with Searchable Warranty Type dropdown */}
              {isAddingWarranty && (
                <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/5 space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-border/60 pb-2">
                    <span className="text-[11px] font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="size-3.5 text-amber-500" /> New Warranty Entry
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddingWarranty(false)}
                      className="text-muted-foreground hover:text-foreground text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    {/* Searchable Warranty Type Dropdown */}
                    <div className="sm:col-span-2 relative">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">
                        Warranty Type *
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setWarrTypeSelectOpen((prev) => !prev)}
                          className="w-full px-3 py-2 bg-background border border-border rounded-xl text-left flex items-center justify-between outline-none focus:border-amber-500 cursor-pointer"
                        >
                          <span className={newWarrantyType ? "font-bold text-foreground" : "text-muted-foreground"}>
                            {newWarrantyType || "Select Active Warranty Type..."}
                          </span>
                          <ChevronRight className={`size-3.5 transition-transform ${warrTypeSelectOpen ? "rotate-90" : ""}`} />
                        </button>

                        {warrTypeSelectOpen && (
                          <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-card border border-border rounded-xl shadow-xl p-2 space-y-2 animate-in fade-in">
                            <div className="relative">
                              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
                              <input
                                type="text"
                                placeholder="Search warranty type..."
                                value={warrSearch}
                                onChange={(e) => setWarrSearch(e.target.value)}
                                className="w-full pl-8 pr-2.5 py-1 text-xs bg-muted/40 border border-border rounded-lg outline-none focus:border-amber-500"
                              />
                            </div>
                            <div className="max-h-48 overflow-y-auto divide-y divide-border/50">
                              {activeWarrantyTypes
                                .filter((w) =>
                                  !warrSearch.trim() ||
                                  w.warrantyType.toLowerCase().includes(warrSearch.toLowerCase()) ||
                                  w.description.toLowerCase().includes(warrSearch.toLowerCase())
                                )
                                .map((w) => (
                                  <button
                                    key={w.id}
                                    type="button"
                                    onClick={() => {
                                      setNewWarrantyType(w.warrantyType);
                                      setWarrTypeSelectOpen(false);
                                    }}
                                    className={`w-full text-left p-2 rounded-lg hover:bg-muted/50 transition-colors flex flex-col gap-0.5 cursor-pointer ${
                                      newWarrantyType === w.warrantyType ? "bg-amber-500/10 font-bold" : ""
                                    }`}
                                  >
                                    <span className="text-xs text-foreground font-semibold flex items-center gap-1.5">
                                      <ShieldCheck className="size-3 text-amber-500 shrink-0" />
                                      {w.warrantyType}
                                    </span>
                                    {w.description && (
                                      <span className="text-[10px] text-muted-foreground line-clamp-1">
                                        {w.description}
                                      </span>
                                    )}
                                  </button>
                                ))}
                              {activeWarrantyTypes.filter((w) =>
                                !warrSearch.trim() ||
                                w.warrantyType.toLowerCase().includes(warrSearch.toLowerCase())
                              ).length === 0 && (
                                <div className="p-3 text-center text-[11px] text-muted-foreground">
                                  No active warranty types match &quot;{warrSearch}&quot;.
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Warranty Start Date */}
                    <div>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">
                        Warranty Start Date *
                      </label>
                      <input
                        type="date"
                        value={newWarrantyStartDate}
                        onChange={(e) => setNewWarrantyStartDate(e.target.value)}
                        className="w-full px-2.5 py-2 bg-background border border-border rounded-xl outline-none focus:border-amber-500 font-medium"
                      />
                    </div>

                    {/* Warranty End Date */}
                    <div>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">
                        Warranty End Date *
                      </label>
                      <input
                        type="date"
                        value={newWarrantyEndDate}
                        onChange={(e) => setNewWarrantyEndDate(e.target.value)}
                        className="w-full px-2.5 py-2 bg-background border border-border rounded-xl outline-none focus:border-amber-500 font-medium"
                      />
                    </div>

                    {/* Remarks */}
                    <div className="sm:col-span-3">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">
                        Remarks
                      </label>
                      <input
                        type="text"
                        value={newWarrantyRemarks}
                        onChange={(e) => setNewWarrantyRemarks(e.target.value)}
                        placeholder="e.g. Free parts replacement and quarterly calibration support"
                        className="w-full px-3 py-2 bg-background border border-border rounded-xl outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={handleSaveWarrantyEntry}
                        className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="size-3.5" /> Save Warranty
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Warranties Table */}
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-muted/70 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border">
                      <th className="py-2.5 px-3 w-10 text-center font-bold">SL</th>
                      <th className="py-2.5 px-3 font-bold min-w-[200px]">Warranty Type</th>
                      <th className="py-2.5 px-3 font-bold text-center w-28">Start Date</th>
                      <th className="py-2.5 px-3 font-bold text-center w-28">End Date</th>
                      <th className="py-2.5 px-3 font-bold">Remarks</th>
                      {!isViewMode && (
                        <th className="py-2.5 px-2 w-12 text-center font-bold">Action</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {activeWarrantyItem.warranties && activeWarrantyItem.warranties.length > 0 ? (
                      activeWarrantyItem.warranties.map((w, idx) => (
                        <tr key={w.id || idx} className="hover:bg-muted/30">
                          <td className="py-2.5 px-3 text-center text-muted-foreground font-bold">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-foreground flex items-center gap-1.5">
                              <ShieldCheck className="size-3.5 text-amber-500 shrink-0" />
                              {w.warrantyType}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono text-[11px] text-foreground">
                            {w.startDate}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono text-[11px] text-foreground">
                            {w.endDate}
                          </td>
                          <td className="py-2.5 px-3 text-muted-foreground text-xs">
                            {w.remarks || "—"}
                          </td>
                          {!isViewMode && (
                            <td className="py-2.5 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleDeleteWarrantyEntry(w.id)}
                                className="p-1 text-muted-foreground hover:text-rose-600 transition-colors cursor-pointer"
                                title="Remove warranty"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={isViewMode ? 5 : 6} className="py-8 text-center text-muted-foreground text-xs">
                          <div className="flex flex-col items-center justify-center gap-1.5">
                            <ShieldCheck className="size-6 text-muted-foreground/30" />
                            <span>No warranty details registered for this item yet.</span>
                            {!isViewMode && !isAddingWarranty && (
                              <button
                                type="button"
                                onClick={() => setIsAddingWarranty(true)}
                                className="text-amber-500 hover:underline font-bold text-xs mt-1"
                              >
                                + Click Add to register a warranty
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-border bg-muted/20 flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setActiveWarrantyItemId(null);
                  setIsAddingWarranty(false);
                }}
                className="px-4 py-2 bg-muted text-foreground hover:bg-muted/80 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
