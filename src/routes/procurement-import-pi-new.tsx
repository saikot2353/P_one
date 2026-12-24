import { useState, useMemo, useEffect } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
import {
  FileText,
  Building2,
  Save,
  CheckCircle2,
  Trash2,
  ChevronRight,
  ChevronDown,
  Package,
  Search,
  Eye,
  X,
  ArrowLeft,
  Calculator,
  Printer,
  Check,
  Globe,
  Ship,
  Warehouse,
} from "lucide-react";
import { toast } from "sonner";
import {
  DEFAULT_WAREHOUSES,
  DEFAULT_SUPPLIERS,
  DEFAULT_UOMS,
  DEFAULT_ITEM_CATEGORIES,
} from "@/lib/procurement-master-data";
import { getOrgAreaSections } from "@/components/procurement/master-data/WarehouseStorePageForm";
import { DocumentStorageAttachmentControl, DocumentStorageAttachment } from "@/components/shared/DocumentStorageAttachmentControl";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  ProformaInvoice,
  ProformaInvoiceItem,
  PISourceReference,
  PISourceType,
  LCSourceType,
  LC_SOURCE_OPTIONS,
  PIApprovalHistoryEntry,
  ImportDocStatus,
  IMPORT_CURRENCIES,
  INCOTERMS_OPTIONS,
  IMPORT_PAYMENT_TERMS,
  PORT_OF_LOADING_OPTIONS,
  PORT_OF_DISCHARGE_OPTIONS,
  IMPORT_COUNTRY_OPTIONS,
  getImportEligibleSourcePOs,
  getImportEligibleSourcePRs,
  ImportEligibleSourcePO,
  ImportEligibleSourcePR,
  getStoredProformaInvoices,
  setStoredProformaInvoices,
  generateNextPiNumber,
} from "@/lib/procurement-import-data";

const DEFAULT_COMPANIES = [
  "Pakiza Knit Composite Ltd",
  "Pakiza Spinning Mills Ltd",
  "Pakiza Fabrics Ltd",
  "Pakiza Software Limited",
  "Pakiza Cotton Spinning Mills Ltd",
];

export const Route = createFileRoute("/procurement-import-pi-new")({
  head: () => ({
    meta: [
      { title: "PI Creation — Import Management | CRIPTON Procurement" },
      {
        name: "description",
        content: "Create, edit, preview, and submit Proforma Invoices linked to approved PRs or POs.",
      },
    ],
  }),
  component: PICreationPage,
});

function PICreationPage() {
  const navigate = useNavigate();
  const searchParams = useSearch({ strict: false }) as {
    mode?: string;
    id?: string;
    preview?: string;
  };
  const mode = (searchParams?.mode as "create" | "edit" | "view") || "create";
  const editId = searchParams?.id || "";
  const isViewMode = mode === "view";

  const existingList = useMemo(() => getStoredProformaInvoices(), []);
  const editingRecord = useMemo(
    () => (editId ? existingList.find((p) => p.id === editId) : undefined),
    [editId, existingList]
  );

  // Basic Information
  const [piNumber, setPiNumber] = useState<string>(() =>
    editingRecord?.piNumber || generateNextPiNumber(existingList)
  );
  const [piDate, setPiDate] = useState<string>(
    () => editingRecord?.piDate || new Date().toISOString().split("T")[0]
  );
  const [lcSource, setLcSource] = useState<LCSourceType>(
    () => editingRecord?.lcSource || "Import Foreign"
  );
  const [supplierId, setSupplierId] = useState<string>(() => editingRecord?.supplierId || "");
  const [supplierName, setSupplierName] = useState<string>(() => editingRecord?.supplierName || "");
  const [supplierCountry, setSupplierCountry] = useState<string>(
    () => editingRecord?.supplierCountry || "China"
  );
  const [company, setCompany] = useState<string>(
    () => editingRecord?.company || "Pakiza Knit Composite Ltd"
  );
  const [area, setArea] = useState<string>(() => editingRecord?.area || "Gorai, Tangail");
  const [currency, setCurrency] = useState<string>(() => editingRecord?.currency || "USD");
  const [exchangeRate, setExchangeRate] = useState<number>(
    () => editingRecord?.exchangeRate ?? 122.5
  );
  const [paymentTerms, setPaymentTerms] = useState<string>(
    () => editingRecord?.paymentTerms || "L/C at Sight"
  );
  const [incoterms, setIncoterms] = useState<string>(
    () => editingRecord?.incoterms || "CIF (Cost, Insurance & Freight)"
  );
  const [portOfLoading, setPortOfLoading] = useState<string>(
    () => editingRecord?.portOfLoading || "Ningbo Port, China"
  );
  const [portOfDischarge, setPortOfDischarge] = useState<string>(
    () => editingRecord?.portOfDischarge || "Chattogram Sea Port, Bangladesh"
  );
  const [countryOfOrigin, setCountryOfOrigin] = useState<string>(
    () => editingRecord?.countryOfOrigin || "China"
  );
  const [countryOfShipment, setCountryOfShipment] = useState<string>(
    () => editingRecord?.countryOfShipment || "China"
  );
  const [expectedShipmentDate, setExpectedShipmentDate] = useState<string>(
    () => editingRecord?.expectedShipmentDate || ""
  );
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState<string>(
    () => editingRecord?.expectedDeliveryDate || ""
  );

  // Source Document Selection
  const [sourceType, setSourceType] = useState<PISourceType>(
    () => editingRecord?.sourceType || "Purchase Order"
  );
  const [sourceRefs, setSourceRefs] = useState<PISourceReference[]>(
    () => editingRecord?.sourceRefs || []
  );
  const [sourceDropdownOpen, setSourceDropdownOpen] = useState(false);
  const [sourceSearchQuery, setSourceSearchQuery] = useState("");

  // Delivery & Warehouse
  const [deliveryWarehouseId, setDeliveryWarehouseId] = useState<string>(
    () => editingRecord?.deliveryWarehouseId || ""
  );
  const [deliveryWarehouseName, setDeliveryWarehouseName] = useState<string>(
    () => editingRecord?.deliveryWarehouseName || ""
  );
  const [warehouseAddress, setWarehouseAddress] = useState<string>(
    () => editingRecord?.warehouseAddress || ""
  );
  const [deliveryInstructions, setDeliveryInstructions] = useState<string>(
    () => editingRecord?.deliveryInstructions || ""
  );

  // Items & Financials
  const [items, setItems] = useState<ProformaInvoiceItem[]>(() => editingRecord?.items || []);
  const [freightCharges, setFreightCharges] = useState<number>(
    () => editingRecord?.freightCharges ?? 0
  );
  const [insurance, setInsurance] = useState<number>(() => editingRecord?.insurance ?? 0);
  const [otherCharges, setOtherCharges] = useState<number>(
    () => editingRecord?.otherCharges ?? 0
  );
  const [vatTaxAmount, setVatTaxAmount] = useState<number>(
    () => editingRecord?.vatTaxAmount ?? 0
  );

  // Additional Info
  const [attachments, setAttachments] = useState<DocumentStorageAttachment[]>(
    () => editingRecord?.attachments || []
  );
  const [termsAndConditions, setTermsAndConditions] = useState<string>(
    () =>
      editingRecord?.termsAndConditions ||
      "1. Country of origin certificate and packing list required.\n2. Commercial invoice must reference PI Number."
  );
  const [remarks, setRemarks] = useState<string>(() => editingRecord?.remarks || "");
  const [status, setStatus] = useState<ImportDocStatus>(() => editingRecord?.status || "Draft");
  const [previewOpen, setPreviewOpen] = useState<boolean>(
    () => searchParams?.preview === "1"
  );

  // Sync if editingRecord changes via route search params
  useEffect(() => {
    if (editingRecord) {
      setPiNumber(editingRecord.piNumber);
      setPiDate(editingRecord.piDate);
      setLcSource(editingRecord.lcSource || "Import Foreign");
      setSupplierId(editingRecord.supplierId);
      setSupplierName(editingRecord.supplierName);
      setSupplierCountry(editingRecord.supplierCountry);
      setCompany(editingRecord.company);
      setArea(editingRecord.area);
      setCurrency(editingRecord.currency);
      setExchangeRate(editingRecord.exchangeRate);
      setPaymentTerms(editingRecord.paymentTerms);
      setIncoterms(editingRecord.incoterms);
      setPortOfLoading(editingRecord.portOfLoading);
      setPortOfDischarge(editingRecord.portOfDischarge);
      setCountryOfOrigin(editingRecord.countryOfOrigin);
      setCountryOfShipment(editingRecord.countryOfShipment);
      setExpectedShipmentDate(editingRecord.expectedShipmentDate);
      setExpectedDeliveryDate(editingRecord.expectedDeliveryDate);
      setSourceType(editingRecord.sourceType);
      setSourceRefs(editingRecord.sourceRefs);
      setDeliveryWarehouseId(editingRecord.deliveryWarehouseId);
      setDeliveryWarehouseName(editingRecord.deliveryWarehouseName);
      setWarehouseAddress(editingRecord.warehouseAddress);
      setDeliveryInstructions(editingRecord.deliveryInstructions);
      setItems(editingRecord.items);
      setFreightCharges(editingRecord.freightCharges);
      setInsurance(editingRecord.insurance);
      setOtherCharges(editingRecord.otherCharges);
      setVatTaxAmount(editingRecord.vatTaxAmount);
      setAttachments(editingRecord.attachments || []);
      setTermsAndConditions(editingRecord.termsAndConditions);
      setRemarks(editingRecord.remarks);
      setStatus(editingRecord.status);
    }
  }, [editingRecord]);

  // Master Data Options
  const orgAreaMap = useMemo(() => getOrgAreaSections(), []);
  const companyOptions = useMemo(() => {
    const set = new Set<string>(DEFAULT_COMPANIES);
    Object.keys(orgAreaMap).forEach((c) => set.add(c));
    DEFAULT_WAREHOUSES.forEach((w) => {
      if (w.companyName) set.add(w.companyName);
    });
    return Array.from(set);
  }, [orgAreaMap]);

  const areaOptions = useMemo(() => {
    const areas = orgAreaMap[company];
    if (areas && areas.length > 0) return areas;
    return ["Gorai, Tangail", "Savar, Dhaka", "Dhanmondi, Dhaka", "Narsingdi", "Gazipur"];
  }, [orgAreaMap, company]);

  const supplierOptions = useMemo(
    () =>
      DEFAULT_SUPPLIERS.map((s) => ({
        value: s.id,
        label: `${s.vendorName} (${s.vendorCode})`,
      })),
    []
  );

  const warehouseOptions = useMemo(
    () =>
      DEFAULT_WAREHOUSES.map((w) => ({
        value: w.id,
        label: `${w.storeName} (${w.companyName || "Pakiza"})`,
      })),
    []
  );

  const approvedPRs = useMemo(() => getImportEligibleSourcePRs(), []);

  const approvedPOs = useMemo(() => getImportEligibleSourcePOs(), []);

  const itemCategoryOptions = useMemo(
    () => DEFAULT_ITEM_CATEGORIES.filter((c) => c.status === "Active").map((c) => c.categoryName),
    []
  );

  const marketUnitOptions = useMemo(() => {
    const set = new Set<string>(["PCS", "KG", "BAG", "BOX", "DRUM", "CARTON", "SET", "MTR"]);
    DEFAULT_UOMS.forEach((u) => set.add(u.uomCode));
    return Array.from(set);
  }, []);

  const currencySymbol = useMemo(() => {
    return IMPORT_CURRENCIES.find((c) => c.code === currency)?.symbol || "$";
  }, [currency]);

  // Handlers
  const handleSupplierChange = (id: string) => {
    setSupplierId(id);
    const found = DEFAULT_SUPPLIERS.find((s) => s.id === id);
    if (found) {
      setSupplierName(found.vendorName);
      if (found.country) {
        setSupplierCountry(found.country);
        setCountryOfOrigin(found.country);
        setCountryOfShipment(found.country);
      }
    }
  };

  const handleCurrencyChange = (code: string) => {
    setCurrency(code);
    const found = IMPORT_CURRENCIES.find((c) => c.code === code);
    if (found) setExchangeRate(found.rate);
  };

  const handleWarehouseChange = (whId: string) => {
    setDeliveryWarehouseId(whId);
    const found = DEFAULT_WAREHOUSES.find((w) => w.id === whId);
    if (found) {
      setDeliveryWarehouseName(found.storeName);
      setWarehouseAddress(found.address || `${found.storeName}, ${found.area || area}`);
    }
  };

  const handleSourceTypeChange = (nextType: PISourceType) => {
    if (nextType === sourceType) return;
    setSourceType(nextType);
    setSourceRefs([]);
    setItems([]);
    setSourceSearchQuery("");
  };

  const handleToggleSourceDoc = (docId: string) => {
    if (isViewMode) return;
    const exists = sourceRefs.some((r) => r.id === docId);

    if (exists) {
      setSourceRefs((prev) => prev.filter((r) => r.id !== docId));
      setItems((prev) =>
        prev
          .filter((it) => it.sourceDocId !== docId)
          .map((it, idx) => ({ ...it, sl: idx + 1 }))
      );
      return;
    }

    if (sourceType === "Purchase Order") {
      const po = approvedPOs.find((p: ImportEligibleSourcePO) => p.id === docId);
      if (!po) return;
      const newRef: PISourceReference = { id: po.id, docNo: po.poNumber, date: po.poDate };
      setSourceRefs((prev) => [...prev, newRef]);

      // Auto-populate header fields from first selected PO
      if (sourceRefs.length === 0) {
        if (po.supplierId) handleSupplierChange(po.supplierId);
        else if (po.supplierName) setSupplierName(po.supplierName);
        if (po.company) setCompany(po.company);
        if (po.area) setArea(po.area);
        if (po.deliveryLocation) {
          const wh = DEFAULT_WAREHOUSES.find((w) => w.storeName === po.deliveryLocation);
          if (wh) handleWarehouseChange(wh.id);
          else setDeliveryWarehouseName(po.deliveryLocation);
        }
        if (po.currency && IMPORT_CURRENCIES.some((c) => c.code === po.currency)) {
          handleCurrencyChange(po.currency);
        }
      }

      const rawItems = po.items || [];
      const mappedItems: ProformaInvoiceItem[] = rawItems.map((it, idx: number) => {
        const conv = Number(it.conversion ?? 1) || 1;
        const orderQty = Number(it.orderQuantity ?? 1) || 1;
        const baseQty = Number(it.baseQuantity ?? orderQty * conv) || orderQty * conv;
        const unitPrice = Number(it.unitPrice ?? 0) || 0;
        const discount = Number(it.discountAmount ?? 0) || 0;
        const gross = baseQty * unitPrice;
        return {
          id: `pi-itm-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          sl: items.length + idx + 1,
          itemCategory: it.itemCategory || itemCategoryOptions[0] || "Cotton Yarn",
          itemCode: it.itemCode || `ITM-${idx + 1}`,
          itemName: it.itemName || `Item ${idx + 1}`,
          specification: it.specification || "Standard Specification",
          brand: it.brand || "Standard",
          origin: it.origin || supplierCountry || "China",
          uom: it.uom || "PCS",
          marketUnit: it.marketUnit || it.uom || "PCS",
          conversion: conv,
          orderQty,
          baseQty,
          unitPrice,
          discount,
          itemTotal: Math.max(0, gross - discount),
          sourceDocId: po.id,
          sourceDocNo: po.poNumber,
        };
      });

      setItems((prev) => {
        const existingCodes = new Set(prev.map((x) => `${x.sourceDocId}::${x.itemCode}`));
        const deduped = mappedItems.filter(
          (m) => !existingCodes.has(`${m.sourceDocId}::${m.itemCode}`)
        );
        return [...prev, ...deduped].map((x, idx) => ({ ...x, sl: idx + 1 }));
      });
      toast.success(`Populated items from ${po.poNumber}`);
    } else {
      const pr = approvedPRs.find((p: ImportEligibleSourcePR) => p.id === docId);
      if (!pr) return;
      const newRef: PISourceReference = { id: pr.id, docNo: pr.prNumber, date: pr.prDate };
      setSourceRefs((prev) => [...prev, newRef]);

      if (sourceRefs.length === 0) {
        if (pr.company) setCompany(pr.company);
        if (pr.area) setArea(pr.area);
        if (pr.deliveryWarehouse) {
          const wh = DEFAULT_WAREHOUSES.find((w) => w.storeName === pr.deliveryWarehouse);
          if (wh) handleWarehouseChange(wh.id);
          else setDeliveryWarehouseName(pr.deliveryWarehouse);
        }
      }

      const mappedItems: ProformaInvoiceItem[] = (pr.items || []).map((it, idx: number) => {
        const conv = Number(it.conversion ?? 1) || 1;
        const baseQty = Number(it.requiredQuantity ?? 10) || 10;
        const orderQty = Number((baseQty / conv).toFixed(4));
        const unitPrice = Number(it.estimatedUnitPrice ?? 0) || 0;
        return {
          id: `pi-itm-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          sl: items.length + idx + 1,
          itemCategory: it.itemCategory || itemCategoryOptions[0] || "Cotton Yarn",
          itemCode: it.itemCode || `ITM-${idx + 1}`,
          itemName: it.itemName || `Item ${idx + 1}`,
          specification: it.specification || "Standard Specification",
          brand: it.brand || "Standard",
          origin: it.origin || supplierCountry || "China",
          uom: it.uom || "PCS",
          marketUnit: it.marketUnit || it.uom || "PCS",
          conversion: conv,
          orderQty,
          baseQty,
          unitPrice,
          discount: 0,
          itemTotal: baseQty * unitPrice,
          sourceDocId: pr.id,
          sourceDocNo: pr.prNumber,
        };
      });

      setItems((prev) => {
        const existingCodes = new Set(prev.map((x) => `${x.sourceDocId}::${x.itemCode}`));
        const deduped = mappedItems.filter(
          (m) => !existingCodes.has(`${m.sourceDocId}::${m.itemCode}`)
        );
        return [...prev, ...deduped].map((x, idx) => ({ ...x, sl: idx + 1 }));
      });
      toast.success(`Populated items from ${pr.prNumber}`);
    }
  };

  const handleItemChange = (
    itemId: string,
    field: "itemCategory" | "marketUnit" | "conversion" | "orderQty" | "unitPrice" | "discount",
    rawVal: string
  ) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const updated = { ...it };
        if (field === "itemCategory") {
          updated.itemCategory = rawVal;
        } else if (field === "marketUnit") {
          updated.marketUnit = rawVal;
        } else {
          const num = Math.max(0, Number(rawVal) || 0);
          if (field === "conversion") updated.conversion = Math.max(0.0001, num || 1);
          if (field === "orderQty") updated.orderQty = num;
          if (field === "unitPrice") updated.unitPrice = num;
          if (field === "discount") updated.discount = num;
        }
        updated.baseQty = Number((updated.orderQty * updated.conversion).toFixed(4));
        const gross = updated.baseQty * updated.unitPrice;
        updated.itemTotal = Math.max(0, Number((gross - updated.discount).toFixed(2)));
        return updated;
      })
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setItems((prev) =>
      prev.filter((it) => it.id !== itemId).map((it, idx) => ({ ...it, sl: idx + 1 }))
    );
  };

  // Financial Summary Totals
  const financialSummary = useMemo(() => {
    const totalItemAmount = items.reduce((s, it) => s + it.baseQty * it.unitPrice, 0);
    const totalDiscount = items.reduce((s, it) => s + it.discount, 0);
    const netItems = Math.max(0, totalItemAmount - totalDiscount);
    const totalPiValue =
      netItems +
      (Number(freightCharges) || 0) +
      (Number(insurance) || 0) +
      (Number(otherCharges) || 0) +
      (Number(vatTaxAmount) || 0);
    const equivalentBdtAmount = totalPiValue * (Number(exchangeRate) || 1);
    return {
      totalItemAmount: Number(totalItemAmount.toFixed(2)),
      totalDiscount: Number(totalDiscount.toFixed(2)),
      totalPiValue: Number(totalPiValue.toFixed(2)),
      equivalentBdtAmount: Number(equivalentBdtAmount.toFixed(2)),
    };
  }, [items, freightCharges, insurance, otherCharges, vatTaxAmount, exchangeRate]);

  const handleSave = (targetStatus: ImportDocStatus) => {
    if (!piDate) {
      toast.error("PI Date is required.");
      return;
    }
    if (!supplierName.trim()) {
      toast.error("Please select a Supplier / Foreign Vendor.");
      return;
    }
    if (!company.trim() || !area.trim()) {
      toast.error("Company and Area are required.");
      return;
    }
    if (sourceRefs.length === 0) {
      toast.error(`Please select at least one approved ${sourceType}.`);
      return;
    }
    if (!deliveryWarehouseName.trim()) {
      toast.error("Delivery Warehouse is mandatory.");
      return;
    }
    if (!lcSource) {
      toast.error("LC Source is required.");
      return;
    }
    if (items.length === 0) {
      toast.error("At least one item is required in PI Item Details.");
      return;
    }
    if (items.some((it) => !it.itemCategory?.trim())) {
      toast.error("Please select an Item Category for every item.");
      return;
    }
    if (exchangeRate <= 0) {
      toast.error("Exchange Rate must be greater than 0.");
      return;
    }

    const now = new Date().toISOString();
    const history: PIApprovalHistoryEntry[] = [...(editingRecord?.approvalHistory || [])];
    if (targetStatus === "Pending") {
      history.push({
        id: `ah-${Date.now()}`,
        action: editingRecord?.status === "Returned" ? "Resubmitted" : "Submitted",
        actor: "Tahmid Afsar",
        date: `${now.split("T")[0]} ${now.slice(11, 16)}`,
      });
    }

    const record: ProformaInvoice = {
      id: editingRecord?.id || `pi-${Date.now()}`,
      piNumber,
      piDate,
      lcSource,
      supplierId,
      supplierName,
      supplierCountry,
      company,
      area,
      currency,
      exchangeRate,
      paymentTerms,
      incoterms,
      portOfLoading,
      portOfDischarge,
      countryOfOrigin,
      countryOfShipment,
      expectedShipmentDate,
      expectedDeliveryDate,
      sourceType,
      sourceRefs,
      deliveryWarehouseId,
      deliveryWarehouseName,
      warehouseAddress,
      deliveryInstructions,
      items,
      totalItemAmount: financialSummary.totalItemAmount,
      totalDiscount: financialSummary.totalDiscount,
      freightCharges: Number(freightCharges) || 0,
      insurance: Number(insurance) || 0,
      otherCharges: Number(otherCharges) || 0,
      vatTaxAmount: Number(vatTaxAmount) || 0,
      totalPiValue: financialSummary.totalPiValue,
      equivalentBdtAmount: financialSummary.equivalentBdtAmount,
      attachments,
      termsAndConditions,
      remarks,
      status: targetStatus,
      submittedBy: editingRecord?.submittedBy || "Tahmid Afsar",
      submissionDate:
        targetStatus === "Pending"
          ? now.split("T")[0]
          : editingRecord?.submissionDate,
      reviewerComments: editingRecord?.reviewerComments,
      approvalHistory: history,
      createdAt: editingRecord?.createdAt || now,
      updatedAt: now,
    };

    const current = getStoredProformaInvoices();
    const idx = current.findIndex((p) => p.id === record.id);
    const updated =
      idx >= 0
        ? current.map((p) => (p.id === record.id ? record : p))
        : [record, ...current];
    setStoredProformaInvoices(updated);
    setStatus(targetStatus);
    toast.success(
      targetStatus === "Draft"
        ? `Proforma Invoice ${piNumber} saved as Draft.`
        : `Proforma Invoice ${piNumber} submitted (${targetStatus}).`
    );
    navigate({ to: "/procurement-import-pi-list" });
  };

  const filteredSourceCandidates = useMemo(() => {
    const q = sourceSearchQuery.toLowerCase().trim();
    if (sourceType === "Purchase Order") {
      return approvedPOs.filter(
        (po) =>
          !q ||
          po.poNumber.toLowerCase().includes(q) ||
          po.supplierName.toLowerCase().includes(q) ||
          (po.company || "").toLowerCase().includes(q)
      );
    }
    return approvedPRs.filter(
      (pr) =>
        !q ||
        pr.prNumber.toLowerCase().includes(q) ||
        pr.department.toLowerCase().includes(q) ||
        (pr.company || "").toLowerCase().includes(q)
    );
  }, [sourceType, sourceSearchQuery, approvedPOs, approvedPRs]);

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <ProcurementSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ProcurementTopbar />

        <main className="flex-1 p-4 md:p-6 max-w-[1600px] w-full mx-auto space-y-5">
          {/* Header & Breadcrumb */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <span>Procurement</span>
                <ChevronRight className="size-3.5" />
                <span>Import Management</span>
                <ChevronRight className="size-3.5" />
                <span className="text-foreground font-semibold">
                  {isViewMode ? "View Proforma Invoice" : editingRecord ? "Edit Proforma Invoice" : "PI Creation"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
                  <Globe className="size-6 text-primary" />
                  Proforma Invoice (PI) {isViewMode ? "Details" : editingRecord ? "Edit" : "Creation"}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                    status === "Approved"
                      ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                      : status === "Pending"
                      ? "bg-amber-500/10 text-amber-700 border-amber-500/30"
                      : status === "Rejected"
                      ? "bg-rose-500/10 text-rose-700 border-rose-500/30"
                      : status === "Returned"
                      ? "bg-orange-500/10 text-orange-700 border-orange-500/30"
                      : "bg-slate-500/10 text-slate-600 border-slate-500/30"
                  }`}
                >
                  {status}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate({ to: "/procurement-import-pi-list" })}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="size-3.5" /> Back to PI List
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-400 border border-blue-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="size-3.5" /> Preview
              </button>
            </div>
          </div>

          {/* Section 1: PI Basic Information */}
          <section className="bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2.5 border-b border-border">
              <FileText className="size-4 text-primary" />
              <h2 className="text-sm font-bold uppercase tracking-wider">PI Basic Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  PI Number (System Generated)
                </label>
                <input
                  type="text"
                  value={piNumber}
                  readOnly
                  className="w-full px-3 py-2 rounded-xl bg-muted/50 border border-border font-mono font-bold text-primary outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  PI Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={piDate}
                  disabled={isViewMode}
                  onChange={(e) => setPiDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  LC Source <span className="text-rose-500">*</span>
                </label>
                <select
                  value={lcSource}
                  disabled={isViewMode}
                  onChange={(e) => setLcSource(e.target.value as LCSourceType)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary disabled:opacity-60"
                >
                  {LC_SOURCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Supplier / Foreign Vendor <span className="text-rose-500">*</span>
                </label>
                <SearchableSelect
                  options={supplierOptions}
                  value={supplierId || supplierName}
                  onChange={handleSupplierChange}
                  placeholder="Select Supplier..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Supplier Country <span className="text-rose-500">*</span>
                </label>
                <SearchableSelect
                  options={IMPORT_COUNTRY_OPTIONS}
                  value={supplierCountry}
                  onChange={setSupplierCountry}
                  placeholder="Select Country..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Company <span className="text-rose-500">*</span>
                </label>
                <SearchableSelect
                  options={companyOptions}
                  value={company}
                  onChange={(val) => {
                    setCompany(val);
                    const nextAreas = orgAreaMap[val];
                    if (nextAreas && nextAreas.length > 0) setArea(nextAreas[0]);
                  }}
                  placeholder="Select Company..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Area <span className="text-rose-500">*</span>
                </label>
                <SearchableSelect
                  options={areaOptions}
                  value={area}
                  onChange={setArea}
                  placeholder="Select Area..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Currency <span className="text-rose-500">*</span>
                </label>
                <select
                  value={currency}
                  disabled={isViewMode}
                  onChange={(e) => handleCurrencyChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary font-semibold disabled:opacity-60"
                >
                  {IMPORT_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name} ({c.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Exchange Rate (to BDT) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min={0.01}
                  value={exchangeRate}
                  disabled={isViewMode}
                  onChange={(e) => setExchangeRate(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border font-mono font-bold outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Payment Terms</label>
                <SearchableSelect
                  options={IMPORT_PAYMENT_TERMS}
                  value={paymentTerms}
                  onChange={setPaymentTerms}
                  placeholder="Select Payment Terms..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Incoterms</label>
                <SearchableSelect
                  options={INCOTERMS_OPTIONS}
                  value={incoterms}
                  onChange={setIncoterms}
                  placeholder="Select Incoterms..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Port of Loading</label>
                <SearchableSelect
                  options={PORT_OF_LOADING_OPTIONS}
                  value={portOfLoading}
                  onChange={setPortOfLoading}
                  allowCustom
                  placeholder="Port of Loading..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Port of Discharge</label>
                <SearchableSelect
                  options={PORT_OF_DISCHARGE_OPTIONS}
                  value={portOfDischarge}
                  onChange={setPortOfDischarge}
                  allowCustom
                  placeholder="Port of Discharge..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Country of Origin</label>
                <SearchableSelect
                  options={IMPORT_COUNTRY_OPTIONS}
                  value={countryOfOrigin}
                  onChange={setCountryOfOrigin}
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Country of Shipment</label>
                <SearchableSelect
                  options={IMPORT_COUNTRY_OPTIONS}
                  value={countryOfShipment}
                  onChange={setCountryOfShipment}
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Expected Shipment Date
                </label>
                <input
                  type="date"
                  value={expectedShipmentDate}
                  disabled={isViewMode}
                  onChange={(e) => setExpectedShipmentDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Expected Delivery Date
                </label>
                <input
                  type="date"
                  value={expectedDeliveryDate}
                  disabled={isViewMode}
                  onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>
            </div>
          </section>

          {/* Section 2: Source Document Selection */}
          <section className="bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-border">
              <div className="flex items-center gap-2">
                <Ship className="size-4 text-primary" />
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Source Document Selection
                </h2>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Link approved Purchase Requisitions or Purchase Orders (read-only on original records)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start text-xs">
              <div className="md:col-span-4">
                <label className="block font-semibold text-muted-foreground mb-1">
                  Source Type <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["Purchase Order", "Purchase Requisition"] as PISourceType[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={isViewMode}
                      onClick={() => handleSourceTypeChange(st)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:opacity-60 ${
                        sourceType === st
                          ? "bg-primary text-primary-foreground border-primary shadow-xs"
                          : "bg-background border-border hover:bg-muted text-foreground"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-8 relative">
                <label className="block font-semibold text-muted-foreground mb-1">
                  {sourceType === "Purchase Order" ? "Purchase Order(s)" : "Purchase Requisition(s)"}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  disabled={isViewMode}
                  onClick={() => setSourceDropdownOpen((p) => !p)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border flex items-center justify-between gap-2 text-left cursor-pointer hover:border-primary/50 disabled:opacity-60"
                >
                  <span className="truncate font-semibold">
                    {sourceRefs.length === 0
                      ? `Select Approved ${sourceType}(s)...`
                      : `${sourceRefs.length} ${sourceType}(s) selected: ${sourceRefs
                          .map((r) => r.docNo)
                          .join(", ")}`}
                  </span>
                  <ChevronDown className="size-4 text-muted-foreground shrink-0" />
                </button>

                {sourceDropdownOpen && !isViewMode && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setSourceDropdownOpen(false)}
                    />
                    <div className="absolute left-0 right-0 mt-1.5 bg-card border border-border rounded-xl shadow-xl z-30 p-3 space-y-2">
                      <div className="relative">
                        <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="text"
                          value={sourceSearchQuery}
                          onChange={(e) => setSourceSearchQuery(e.target.value)}
                          placeholder={`Search approved ${sourceType}s by number, supplier, department...`}
                          autoFocus
                          className="w-full pl-8 pr-3 py-1.5 text-xs bg-background border border-border rounded-lg outline-none focus:border-primary"
                        />
                      </div>
                      <div className="max-h-56 overflow-y-auto divide-y divide-border/50">
                        {filteredSourceCandidates.map((doc: any) => {
                          const docNo = sourceType === "Purchase Order" ? doc.poNumber : doc.prNumber;
                          const docDate = sourceType === "Purchase Order" ? doc.poDate : doc.prDate;
                          const subtitle =
                            sourceType === "Purchase Order"
                              ? `${doc.supplierName} • ${doc.company || "Pakiza"}`
                              : `${doc.department} • ${doc.company || "Pakiza"}`;
                          const checked = sourceRefs.some((r) => r.id === doc.id);
                          return (
                            <button
                              key={doc.id}
                              type="button"
                              onClick={() => handleToggleSourceDoc(doc.id)}
                              className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 rounded-lg cursor-pointer transition-colors ${
                                checked ? "bg-primary/10 text-primary" : "hover:bg-muted"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="font-mono font-bold text-xs">{docNo}</div>
                                <div className="text-[11px] text-muted-foreground truncate">
                                  {docDate} • {subtitle}
                                </div>
                              </div>
                              <div
                                className={`size-4 rounded border flex items-center justify-center shrink-0 ${
                                  checked
                                    ? "bg-primary border-primary text-primary-foreground"
                                    : "border-border"
                                }`}
                              >
                                {checked && <Check className="size-3" />}
                              </div>
                            </button>
                          );
                        })}
                        {filteredSourceCandidates.length === 0 && (
                          <div className="py-4 text-center text-muted-foreground text-xs">
                            No approved {sourceType}s found.
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {sourceRefs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {sourceRefs.map((ref) => (
                      <span
                        key={ref.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 font-mono text-[11px] font-bold"
                      >
                        {ref.docNo}
                        {!isViewMode && (
                          <button
                            type="button"
                            onClick={() => handleToggleSourceDoc(ref.id)}
                            className="hover:text-rose-600 cursor-pointer"
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Delivery & Warehouse Information */}
          <section className="bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2.5 border-b border-border">
              <Warehouse className="size-4 text-primary" />
              <h2 className="text-sm font-bold uppercase tracking-wider">
                Delivery & Warehouse Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Delivery Warehouse <span className="text-rose-500">*</span>
                </label>
                <SearchableSelect
                  options={warehouseOptions}
                  value={deliveryWarehouseId || deliveryWarehouseName}
                  onChange={handleWarehouseChange}
                  placeholder="Select Delivery Warehouse..."
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Warehouse Address
                </label>
                <input
                  type="text"
                  value={warehouseAddress}
                  disabled={isViewMode}
                  onChange={(e) => setWarehouseAddress(e.target.value)}
                  placeholder="Warehouse full address..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Delivery Instructions
                </label>
                <input
                  type="text"
                  value={deliveryInstructions}
                  disabled={isViewMode}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Special handling, port clearance or receiving notes..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>
            </div>
          </section>

          {/* Section 4: PI Item Details */}
          <section className="bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-border">
              <div className="flex items-center gap-2">
                <Package className="size-4 text-primary" />
                <h2 className="text-sm font-bold uppercase tracking-wider">PI Item Details</h2>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                {items.length} Item(s)
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs border-collapse min-w-[1100px]">
                <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                  <tr>
                    <th className="py-2.5 px-2.5 font-bold w-10">SL</th>
                    <th className="py-2.5 px-2.5 font-bold min-w-[180px]">Item Category <span className="text-rose-500">*</span></th>
                    <th className="py-2.5 px-2.5 font-bold min-w-[200px]">Item Description & Code</th>
                    <th className="py-2.5 px-2.5 font-bold min-w-[150px]">Specification</th>
                    <th className="py-2.5 px-2.5 font-bold">Brand / Origin</th>
                    <th className="py-2.5 px-2.5 font-bold text-center">UOM</th>
                    <th className="py-2.5 px-2.5 font-bold">Market Unit</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Conv.</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Order Qty</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Base Qty</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Unit Price ({currencySymbol})</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Discount ({currencySymbol})</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Item Total ({currencySymbol})</th>
                    {!isViewMode && <th className="py-2.5 px-2.5 font-bold text-center">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((it) => (
                    <tr key={it.id} className="hover:bg-muted/20">
                      <td className="py-2.5 px-2.5 font-mono font-bold text-muted-foreground">
                        {it.sl}
                      </td>
                      <td className="py-2.5 px-2.5 min-w-[170px]">
                        <SearchableSelect
                          options={itemCategoryOptions}
                          value={it.itemCategory}
                          onChange={(val) => handleItemChange(it.id, "itemCategory", val)}
                          placeholder="Select Category..."
                          disabled={isViewMode}
                        />
                      </td>
                      <td className="py-2.5 px-2.5">
                        <div className="font-bold text-foreground">{it.itemName}</div>
                        <div className="text-[10.5px] text-muted-foreground font-mono">
                          {it.itemCode} {it.sourceDocNo ? `• ${it.sourceDocNo}` : ""}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-[11px] text-muted-foreground">
                        {it.specification}
                      </td>
                      <td className="py-2.5 px-2.5 text-[11px] text-muted-foreground">
                        {it.brand} / {it.origin}
                      </td>
                      <td className="py-2.5 px-2.5 text-center font-semibold">{it.uom}</td>
                      <td className="py-2.5 px-2.5">
                        <select
                          value={it.marketUnit}
                          disabled={isViewMode}
                          onChange={(e) => handleItemChange(it.id, "marketUnit", e.target.value)}
                          className="px-2 py-1 rounded-lg bg-background border border-border text-xs font-semibold outline-none focus:border-primary disabled:opacity-60"
                        >
                          {marketUnitOptions.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-2.5 text-right">
                        <input
                          type="number"
                          step="any"
                          min={0.01}
                          value={it.conversion}
                          disabled={isViewMode}
                          onChange={(e) => handleItemChange(it.id, "conversion", e.target.value)}
                          className="w-16 px-2 py-1 rounded-lg bg-background border border-border text-right font-mono outline-none focus:border-primary disabled:opacity-60"
                        />
                      </td>
                      <td className="py-2.5 px-2.5 text-right">
                        <input
                          type="number"
                          step="any"
                          min={0}
                          value={it.orderQty}
                          disabled={isViewMode}
                          onChange={(e) => handleItemChange(it.id, "orderQty", e.target.value)}
                          className="w-20 px-2 py-1 rounded-lg bg-background border border-border text-right font-mono font-bold outline-none focus:border-primary disabled:opacity-60"
                        />
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                        {it.baseQty.toLocaleString()} {it.uom}
                      </td>
                      <td className="py-2.5 px-2.5 text-right">
                        <input
                          type="number"
                          step="0.01"
                          min={0}
                          value={it.unitPrice}
                          disabled={isViewMode}
                          onChange={(e) => handleItemChange(it.id, "unitPrice", e.target.value)}
                          className="w-24 px-2 py-1 rounded-lg bg-background border border-border text-right font-mono outline-none focus:border-primary disabled:opacity-60"
                        />
                      </td>
                      <td className="py-2.5 px-2.5 text-right">
                        <input
                          type="number"
                          step="0.01"
                          min={0}
                          value={it.discount}
                          disabled={isViewMode}
                          onChange={(e) => handleItemChange(it.id, "discount", e.target.value)}
                          className="w-20 px-2 py-1 rounded-lg bg-background border border-border text-right font-mono outline-none focus:border-primary disabled:opacity-60"
                        />
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {currencySymbol}
                        {it.itemTotal.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      {!isViewMode && (
                        <td className="py-2.5 px-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(it.id)}
                            className="p-1 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td
                        colSpan={isViewMode ? 12 : 13}
                        className="py-8 text-center text-muted-foreground text-xs"
                      >
                        Select an approved {sourceType} above to automatically populate PI item details.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 5 & 6: Financial Summary + Additional Info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-border">
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-primary" />
                  <h2 className="text-sm font-bold uppercase tracking-wider">
                    Additional Information & Attachments
                  </h2>
                </div>
                <DocumentStorageAttachmentControl
                  attachments={attachments}
                  onChange={setAttachments}
                  readOnly={isViewMode}
                  modalTitle="Document Storage — Proforma Invoice Attachments"
                  referenceText={`PI: ${piNumber}`}
                />
              </div>

              {attachments.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="p-2.5 rounded-xl border border-border bg-muted/20 flex items-center gap-2 text-xs"
                    >
                      <FileText className="size-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold truncate">{att.fileName}</div>
                        <div className="text-[10px] text-muted-foreground">{att.fileSize}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">
                    Terms & Conditions
                  </label>
                  <textarea
                    rows={3}
                    value={termsAndConditions}
                    disabled={isViewMode}
                    onChange={(e) => setTermsAndConditions(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">Remarks</label>
                  <textarea
                    rows={2}
                    value={remarks}
                    disabled={isViewMode}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Additional commercial notes..."
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
              </div>
            </section>

            <section className="lg:col-span-5 bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 pb-2.5 border-b border-border">
                <Calculator className="size-4 text-primary" />
                <h2 className="text-sm font-bold uppercase tracking-wider">Financial Summary</h2>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">Total Item Amount</span>
                  <span className="font-mono font-bold">
                    {currencySymbol}
                    {financialSummary.totalItemAmount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">Total Discount</span>
                  <span className="font-mono font-bold text-rose-600">
                    -{currencySymbol}
                    {financialSummary.totalDiscount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                {[
                  { label: "Freight Charges", val: freightCharges, set: setFreightCharges },
                  { label: "Insurance", val: insurance, set: setInsurance },
                  { label: "Other Charges", val: otherCharges, set: setOtherCharges },
                  { label: "VAT / TAX (if applicable)", val: vatTaxAmount, set: setVatTaxAmount },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground font-medium">{row.label}</span>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      value={row.val}
                      disabled={isViewMode}
                      onChange={(e) => row.set(Math.max(0, Number(e.target.value) || 0))}
                      className="w-32 px-2.5 py-1 rounded-lg bg-background border border-border text-right font-mono outline-none focus:border-primary disabled:opacity-60"
                    />
                  </div>
                ))}

                <div className="pt-2.5 border-t border-border flex items-center justify-between">
                  <span className="font-bold text-foreground">Total PI Value ({currency})</span>
                  <span className="text-base font-mono font-extrabold text-primary">
                    {currencySymbol}
                    {financialSummary.totalPiValue.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Currency & Exchange Rate</span>
                  <span className="font-mono font-semibold">
                    1 {currency} = ৳{exchangeRate.toFixed(2)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between">
                  <span className="font-bold text-foreground">Equivalent BDT Amount</span>
                  <span className="text-sm font-mono font-extrabold text-emerald-700 dark:text-emerald-400">
                    ৳
                    {financialSummary.equivalentBdtAmount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Footer Action Bar */}
          {!isViewMode && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 pb-6">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-muted hover:bg-muted/80 text-foreground flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="size-4" /> Preview
              </button>
              <button
                type="button"
                onClick={() => handleSave("Draft")}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="size-4" /> Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSave("Pending")}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="size-4" /> Submit PI
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Print / Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between print:hidden">
              <h3 className="font-bold text-sm">Proforma Invoice Preview — {piNumber}</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="size-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              <div className="flex items-start justify-between border-b-2 border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{company}</h2>
                  <p className="text-slate-600">{area}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-blue-700">PROFORMA INVOICE</div>
                  <div className="font-mono font-bold">{piNumber}</div>
                  <div className="text-slate-500">Date: {piDate} | Status: {status}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="space-y-1">
                  <div><strong>Supplier:</strong> {supplierName || "—"} ({supplierCountry})</div>
                  <div><strong>LC Source:</strong> {lcSource}</div>
                  <div><strong>Source ({sourceType}):</strong> {sourceRefs.map((r) => r.docNo).join(", ") || "—"}</div>
                  <div><strong>Payment Terms:</strong> {paymentTerms}</div>
                  <div><strong>Incoterms:</strong> {incoterms}</div>
                </div>
                <div className="space-y-1">
                  <div><strong>Delivery Warehouse:</strong> {deliveryWarehouseName || "—"}</div>
                  <div><strong>Port of Loading:</strong> {portOfLoading}</div>
                  <div><strong>Port of Discharge:</strong> {portOfDischarge}</div>
                  <div><strong>Currency / Rate:</strong> {currency} (1 = ৳{exchangeRate})</div>
                </div>
              </div>

              <table className="w-full border-collapse border border-slate-300 text-[11px]">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="border border-slate-300 p-2 text-left">SL</th>
                    <th className="border border-slate-300 p-2 text-left">Item & Code</th>
                    <th className="border border-slate-300 p-2 text-center">MKT Unit</th>
                    <th className="border border-slate-300 p-2 text-right">Order Qty</th>
                    <th className="border border-slate-300 p-2 text-right">Base Qty</th>
                    <th className="border border-slate-300 p-2 text-right">Unit Price</th>
                    <th className="border border-slate-300 p-2 text-right">Total ({currency})</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td className="border border-slate-300 p-2">{it.sl}</td>
                      <td className="border border-slate-300 p-2">
                        <div className="font-bold">{it.itemName}</div>
                        <div className="text-slate-500">{it.itemCode}</div>
                      </td>
                      <td className="border border-slate-300 p-2 text-center">{it.marketUnit}</td>
                      <td className="border border-slate-300 p-2 text-right font-mono">{it.orderQty}</td>
                      <td className="border border-slate-300 p-2 text-right font-mono">{it.baseQty} {it.uom}</td>
                      <td className="border border-slate-300 p-2 text-right font-mono">{currencySymbol}{it.unitPrice.toFixed(2)}</td>
                      <td className="border border-slate-300 p-2 text-right font-mono font-bold">{currencySymbol}{it.itemTotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-72 space-y-1.5 border border-slate-200 rounded-xl p-3 bg-slate-50">
                  <div className="flex justify-between"><span>Total Item Amount:</span><span className="font-mono">{currencySymbol}{financialSummary.totalItemAmount.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Discount:</span><span className="font-mono">-{currencySymbol}{financialSummary.totalDiscount.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Freight + Insurance + Other:</span><span className="font-mono">{currencySymbol}{(freightCharges + insurance + otherCharges).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>VAT / TAX:</span><span className="font-mono">{currencySymbol}{vatTaxAmount.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold border-t border-slate-300 pt-1.5 text-sm"><span>Total PI Value:</span><span className="font-mono">{currencySymbol}{financialSummary.totalPiValue.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold text-emerald-700"><span>Equivalent BDT:</span><span className="font-mono">৳{financialSummary.equivalentBdtAmount.toLocaleString()}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
