import { useState, useMemo, useEffect } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
import {
  FileText,
  Building2,
  Calendar,
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ShieldCheck,
  ChevronRight,
  Package,
  Wrench,
  Search,
  Upload,
  Eye,
  FileSpreadsheet,
  X,
  Layers,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Calculator,
  Lock,
  Printer,
  Check,
  Paperclip,
  Download,
  History,
} from "lucide-react";
import { toast } from "sonner";
import { validatePoAgainstBudget } from "@/lib/procurement-budget-validation";
import {
  deserializeRational,
  divExact,
  formatOrderQtyDisplay,
  mulExact,
  rationalDiv,
  rationalMul,
  rationalToNumber,
  serializeRational,
  subExact,
  toRational,
} from "@/lib/decimal-math";
import {
  DEFAULT_WAREHOUSES,
  DEFAULT_SUPPLIERS,
  DEFAULT_ITEMS,
  DEFAULT_ORIGINS,
  DEFAULT_BRANDS,
  DEFAULT_UOMS,
  getStoredData,
} from "@/lib/procurement-master-data";
import {
  DEFAULT_PURCHASE_REQUISITIONS,
  DEFAULT_COMPARATIVE_STATEMENTS,
  DEFAULT_SERVICE_REQUISITIONS,
  getStoredServiceRequisitions,
} from "@/lib/procurement-requisition-data";
import {
  calculatePoWoLineAmounts,
  VatTaxCalculationType,
} from "@/lib/procurement-order-inventory-data";
import { getOrgAreaSections } from "@/components/procurement/master-data/WarehouseStorePageForm";
import { upsertPOItemExchange } from "@/lib/po-item-exchange";
import { DocumentStorageAttachmentControl } from "@/components/shared/DocumentStorageAttachmentControl";
import {
  PurchaseOrder,
  POItem,
  WOServiceItem,
  OrderAttachment,
  DocumentType,
  getStoredPurchaseOrders,
  setStoredPurchaseOrders,
  getStoredPoItems,
  setStoredPoItems,
  getStoredWoItems,
  setStoredWoItems,
} from "@/lib/procurement-order-inventory-data";
import { PurchaseOrderReportModal, PurchaseOrderReportData } from "@/components/procurement/PurchaseOrderReportModal";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { getEffectiveProcurementConfig } from "@/lib/procurement-config-data";
import pakizaSoftwareLogo from "@/components/Pakiza-Software-bgless-e1692258364537.webp";

const DEFAULT_COMPANIES = [
  "Pakiza Knit Composite Ltd",
  "Pakiza Technovation Limited",
  "Pakiza Software Limited",
  "Pakiza Spinning Mills Ltd",
  "Pakiza Apparels Ltd",
  "Pakiza Dyeing & Printing Industries Ltd",
  "Pakiza Cotton Mills Ltd",
  "Pakiza Woven Composite Ltd",
];

const DEFAULT_AREAS = [
  "Head Office",
  "PAL-Fabric Dyeing",
  "Central Utility & Generator Area",
  "Spinning Unit",
  "Garments Finishing Area",
  "Cutting Section",
  "Knitting Production Floor",
  "Warehouse & Dispatch Deck",
  "Central IT & Hardware Depot",
  "Annex Building Server Room & IT Bay",
  "Savar Sewing Unit",
  "Savar Finishing Unit",
  "Tongipara Dyeing Unit",
  "Ashulia Printing Unit",
  "Narsingdi Weaving",
  "Gazipur Texturizing",
  "Factory Building A",
  "Finished Goods Export Transit Store",
];

const DEFAULT_CONTRACT_PERSONS = [
  { name: "Tahmid Afsar Shapno", mobile: "+880 1750-021154" },
  { name: "Md. Anik Islam", mobile: "+880 1711-209481" },
  { name: "Engr. Rafiqul Islam", mobile: "+880 1713-998822" },
  { name: "Engr. Kabir Hossain", mobile: "+880 1714-332110" },
  { name: "Sohanur Rahman Sohan", mobile: "+880 1750-021160" },
  { name: "Easin Mia", mobile: "+880 1712-334455" },
  { name: "Tanvir Ahmed", mobile: "+880 1718-443322" },
  { name: "Nazmul Huda", mobile: "+880 1715-776655" },
  { name: "Rashidul Islam", mobile: "+880 1716-112233" },
  { name: "Md Johirul Islam", mobile: "+880 1719-012345" },
  { name: "Rajebul Hasan Rajon", mobile: "+880 1819-223344" },
];

function getItemPurchaseHistory(item: { itemName: string; unitPrice?: number; uom?: string }) {
  const basePrice = item.unitPrice || 450;
  return [
    {
      poNumber: "PO-2026-0042",
      supplierName: "Dhaka Industrial Supplies Ltd.",
      purchaseDate: "2026-01-18",
      purchaseQty: 120,
      purchaseRate: Number((basePrice * 0.96).toFixed(2)),
      purchaseAmount: Math.round(120 * basePrice * 0.96),
    },
    {
      poNumber: "PO-2025-0891",
      supplierName: "Bengal Poly & Paper Mills Ltd.",
      purchaseDate: "2025-10-12",
      purchaseQty: 250,
      purchaseRate: Number((basePrice * 1.02).toFixed(2)),
      purchaseAmount: Math.round(250 * basePrice * 1.02),
    },
    {
      poNumber: "PO-2025-0419",
      supplierName: "Apex Materials & Packing Corp",
      purchaseDate: "2025-06-25",
      purchaseQty: 100,
      purchaseRate: Number((basePrice * 0.93).toFixed(2)),
      purchaseAmount: Math.round(100 * basePrice * 0.93),
    },
  ];
}

export const Route = createFileRoute("/procurement-po-new")({
  validateSearch: (search: Record<string, unknown>): { editId?: string; mode?: string } => ({
    editId: search.editId as string | undefined,
    mode: search.mode as string | undefined,
  }),
  head: () => ({
    meta: [
      { title: "Purchase Order / Work Order — CRIPTON Procurement" },
      {
        name: "description",
        content:
          "Extended Purchase Order & Work Order console with 3 creation methods, dynamic remaining PR/CS consumption, Market Unit & Conversion, editable VAT, and official PDF report.",
      },
    ],
  }),
  component: PurchaseOrderWorkOrderPage,
});

const DEFAULT_TNC_TEMPLATES: Record<string, string> = {
  "Standard Local Goods Purchase":
    "1. Delivery must be completed strictly within 10 days of PO issuance date.\n2. Defective or non-conforming items must be replaced by vendor within 7 working days.\n3. Payment term is 30 calendar days from the date of verified store receipt.\n4. Quality inspection will be conducted at destination store upon arrival.",
  "Machinery & Heavy Equipment Terms":
    "1. Vendor must provide 24 months OEM comprehensive warranty including spare parts.\n2. Pre-delivery test run and commissioning at factory site required.\n3. 10% retention money will be released after 6 months of smooth operation.",
  "Service & Work Order Contract Terms":
    "1. Scope of work must be executed strictly following IEEE safety and engineering standards.\n2. Vendor technicians must hold valid safety certifications.\n3. Vendor must provide complete testing and sign-off report before final billing.\n4. Penalty of 0.5% per week applies for unauthorized project milestone delays.",
  "Custom / General Procurement Terms":
    "1. Prices are firm and fixed through completion of this order.\n2. All deliveries must carry valid Delivery Challan and Tax Invoice copies referencing this PO/WO ID.",
};

export function PurchaseOrderWorkOrderPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const editId = search?.editId;
  const isViewMode = search?.mode === "view";

  // 4. Creation Type (Only one method active)
  const [creationMethod, setCreationMethod] = useState<
    "Purchase Requisition" | "Comparative Statement" | "Direct Purchase Order / Work Order" | "Service Requisition"
  >("Purchase Requisition");

  // 2. Order Header Information (4 columns per row)
  const [docType, setDocType] = useState<DocumentType>("Purchase Order");
  const [orderNumber, setOrderNumber] = useState<string>("PO-2026-0004");
  const [orderDate, setOrderDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [prepareBy, setPrepareBy] = useState<string>("Tahmid Afsar Shapno - Asst. Manager");
  const [department, setDepartment] = useState<string>("Information Technology");
  const [selectedPRs, setSelectedPRs] = useState<string[]>([]);
  const [selectedSRs, setSelectedSRs] = useState<string[]>([]);
  const [selectedCS, setSelectedCS] = useState<string>("");
  const [supplierId, setSupplierId] = useState<string>("sup-bengal-02");

  // Load active warehouses & stores from master data
  const availableWarehouses = useMemo(() => {
    const list = getStoredData("proc_warehouses_v2", DEFAULT_WAREHOUSES);
    return list.filter((w: any) => !w.status || w.status === "Active");
  }, []);

  // Load suppliers from master data
  const availableSuppliers = useMemo(() => {
    return getStoredData("proc_suppliers_v2", DEFAULT_SUPPLIERS);
  }, []);

  const [deliveryWarehouse, setDeliveryWarehouse] = useState<string>(() => {
    const list = getStoredData("proc_warehouses_v2", DEFAULT_WAREHOUSES);
    return list[0]?.storeName || "PKCL Central Raw Material Warehouse";
  });
  const [deliveryDate, setDeliveryDate] = useState<string>("2026-10-15");
  const [workLocation, setWorkLocation] = useState<string>("Pakiza Knit Composite Ltd");
  const [workArea, setWorkArea] = useState<string>("PAL-Fabric Dyeing");
  const [contractPerson, setContractPerson] = useState<string>("Tahmid Afsar Shapno (+880 1750-021154)");

  // Options for Work Order Service fields
  const companyOptions = useMemo(() => {
    let orgs: string[] = [];
    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("hris_organizations");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            orgs = parsed.map((o: any) => o.nameEng || o.name || o.shortName).filter(Boolean);
          }
        }
      }
    } catch (e) { }
    const combined = Array.from(new Set([...DEFAULT_COMPANIES, ...orgs]));
    return combined.map((c) => ({ value: c, label: c }));
  }, []);

  const areaOptions = useMemo(() => {
    const orgAreas = getOrgAreaSections(workLocation);
    const onlyAreas = orgAreas.filter((o) => o.type === "area");
    const list = onlyAreas.length > 0 ? onlyAreas : orgAreas;
    if (list.length > 0) {
      return list.map((a) => ({ value: a.value, label: a.value }));
    }
    return DEFAULT_AREAS.map((a) => ({ value: a, label: a }));
  }, [workLocation]);

  // Keep selected Area valid when Company changes (skip auto-fill if Service Requisition allows blank)
  useEffect(() => {
    if (creationMethod === "Service Requisition") return;
    if (areaOptions.length === 0) return;
    const exists = areaOptions.some((a) => a.value === workArea);
    if (!exists) {
      setWorkArea(areaOptions[0].value);
    }
  }, [areaOptions, workArea, creationMethod]);

  // Approved Service Requisitions for Work Order tagging
  const availableApprovedSRs = useMemo(() => {
    const stored = getStoredServiceRequisitions();
    const list = stored.length > 0 ? stored : DEFAULT_SERVICE_REQUISITIONS;
    return list.filter((s) => s.status === "Approved" || s.status === "Submitted");
  }, []);

  const populateItemsFromSRs = (srNumbers: string[]) => {
    if (srNumbers.length === 0) {
      setWoItems([]);
      return;
    }
    const newWos: WOServiceItem[] = [];
    let sl = 1;
    srNumbers.forEach((srNo) => {
      const sr =
        availableApprovedSRs.find((s) => s.prNumber === srNo) ||
        DEFAULT_SERVICE_REQUISITIONS.find((s) => s.prNumber === srNo);
      if (sr) {
        (sr.items || []).forEach((it: any) => {
          const uom = it.uom || "Job";
          const qty = it.requestedQuantity || it.requiredQuantity || it.quantity || 1;
          const rate = it.estimatedUnitPrice || 15000;
          const vatRate = 5;
          const base = qty * rate;
          const vatAmt = (base * vatRate) / 100;
          newWos.push({
            id: `woi-sr-${srNo}-${it.itemCode}-${Date.now()}-${sl}`,
            sl: sl++,
            serviceCode: it.itemCode,
            serviceName: it.itemName,
            workDescription: it.specification || it.remarks || "Service scope from SR",
            specification: it.specification || "Standard commercial specification",
            uom,
            marketUnit: uom,
            conversion: `1 ${uom} = 1 ${uom}`,
            estimatedQuantity: qty,
            workOrderQuantity: qty,
            unitRate: rate,
            vatRate,
            vatAmount: vatAmt,
            taxRate: 0,
            taxAmount: 0,
            otherCharges: 0,
            lineTotal: base + vatAmt,
            serviceStartDate: new Date().toISOString().slice(0, 10),
            serviceEndDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
            remarks: `Sourced from SR: ${srNo}`,
          } as any);
        });
      }
    });
    if (newWos.length > 0) {
      setWoItems(newWos);
      toast.success(`Populated ${newWos.length} service item(s) from SR (${srNumbers.join(", ")}).`);
    }
  };

  const contractPersonOptions = useMemo(() => {
    const list = [...DEFAULT_CONTRACT_PERSONS];
    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("recruitment_synced_employees");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach((e: any) => {
              const name = e.name;
              const mobile = e.officeMob || e.phone || e.mobile;
              if (name && mobile && mobile !== "—") {
                list.push({ name, mobile });
              }
            });
          }
        }
      }
    } catch (e) { }
    const seen = new Set<string>();
    const options: { value: string; label: string }[] = [];
    list.forEach((p) => {
      const formatted = `${p.name} (${p.mobile})`;
      if (!seen.has(formatted)) {
        seen.add(formatted);
        options.push({ value: formatted, label: formatted });
      }
    });
    return options;
  }, []);
  const [currency, setCurrency] = useState<string>("BDT");
  const [exchangeRate, setExchangeRate] = useState<number | "">(1.0);
  const [paymentMode, setPaymentMode] = useState<string>("Credit 30 Days");
  const [poValidDate, setPoValidDate] = useState<string>("2026-11-15");
  const [remarks, setRemarks] = useState<string>("");
  const [orderStatus, setOrderStatus] = useState<string>("Draft");

  // Modals
  const [prSearchOpen, setPrSearchOpen] = useState(false);
  const [srSearchOpen, setSrSearchOpen] = useState(false);
  const [csSearchOpen, setCsSearchOpen] = useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [itemSearchOpen, setItemSearchOpen] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [newTemplateModalOpen, setNewTemplateModalOpen] = useState(false);
  const [historyModalItem, setHistoryModalItem] = useState<{
    itemCode: string;
    itemName: string;
    specification?: string;
    uom?: string;
    unitPrice?: number;
  } | null>(null);
  const [exchangeTargetRow, setExchangeTargetRow] = useState<{
    type: "PO" | "WO";
    rowId: string;
    currentItemCode: string;
    currentItemName: string;
  } | null>(null);
  const [exchangeSearchQuery, setExchangeSearchQuery] = useState("");
  const [exchangeCategoryFilter, setExchangeCategoryFilter] = useState("All");

  // Procurement Company Configuration
  const procConfig = useMemo(() => {
    return getEffectiveProcurementConfig("Pakiza Knit Composite Ltd.");
  }, []);

  // Category Alert Modal State for multiple-category rule
  const [categoryAlert, setCategoryAlert] = useState<{
    attemptedItem: string;
    attemptedCategory: string;
    allowedCategory: string;
  } | null>(null);

  // Search terms inside modals
  const [modalPrQuery, setModalPrQuery] = useState("");
  const [modalSrQuery, setModalSrQuery] = useState("");
  const [modalCsQuery, setModalCsQuery] = useState("");
  const [modalSupplierQuery, setModalSupplierQuery] = useState("");
  const [modalItemQuery, setModalItemQuery] = useState("");

  // Terms and Conditions State
  const [tncTemplates, setTncTemplates] = useState<Record<string, string>>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("cripton_tnc_templates_v1");
      if (saved) {
        try {
          return { ...DEFAULT_TNC_TEMPLATES, ...JSON.parse(saved) };
        } catch (e) {
          // ignore
        }
      }
    }
    return DEFAULT_TNC_TEMPLATES;
  });
  const [selectedTncKey, setSelectedTncKey] = useState<string>("Standard Local Goods Purchase");
  const [tncText, setTncText] = useState<string>(DEFAULT_TNC_TEMPLATES["Standard Local Goods Purchase"]);
  const [newTncTitle, setNewTncTitle] = useState("");
  const [newTncContent, setNewTncContent] = useState("");

  // Attachments State (Simple file upload list)
  const [attachments, setAttachments] = useState<OrderAttachment[]>([
    {
      id: "att-1",
      documentType: "Supporting Document",
      documentName: "Technical_Specifications_Sheet.pdf",
      fileName: "Technical_Specifications_Sheet.pdf",
      fileSize: "1.2 MB",
      description: "Approved technical specification document.",
    },
  ]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Order Items for Purchase Order
  const [poItems, setPoItems] = useState<POItem[]>([]);

  // Work Items for Work Order
  const [woItems, setWoItems] = useState<WOServiceItem[]>([]);

  // 3. PR / CS Consumption Tracking Logic (Using Equivalent Base Quantity)
  // Track total consumed base quantity for each itemCode in each PR
  const consumedItemsByPr = useMemo(() => {
    const existingOrders = getStoredPurchaseOrders();
    const poItemsStore = getStoredPoItems();
    const map: Record<string, Record<string, number>> = {};

    existingOrders.forEach((ord) => {
      if (ord.orderStatus === "Rejected" || ord.orderStatus === "Cancelled") return;
      if (editId && ord.id === editId) return; // ignore current order being edited

      const items = poItemsStore[ord.orderNumber] || ord.items || [];
      if (ord.prIds && ord.prIds.length > 0) {
        ord.prIds.forEach((prNo) => {
          if (!map[prNo]) map[prNo] = {};
          items.forEach((it) => {
            const factor = Number(it.conversionFactor) || 1;
            const eqQty = Number(it.equivalentBaseQty) || (Number(it.orderedQuantity) || 0) * factor;
            map[prNo][it.itemCode] = (map[prNo][it.itemCode] || 0) + eqQty;
          });
        });
      }
    });

    return map;
  }, [editId]);

  const consumedItemsByCs = useMemo(() => {
    const existingOrders = getStoredPurchaseOrders();
    const poItemsStore = getStoredPoItems();
    const map: Record<string, Set<string>> = {};

    existingOrders.forEach((ord) => {
      if (ord.orderStatus === "Rejected" || ord.orderStatus === "Cancelled") return;
      if (editId && ord.id === editId) return; // ignore current order being edited

      const items = poItemsStore[ord.orderNumber] || ord.items || [];
      if (ord.csId) {
        const csKey = ord.csId;
        if (!map[csKey]) map[csKey] = new Set();
        items.forEach((it) => {
          map[csKey].add(it.itemCode);
        });
      }
    });

    return map;
  }, [editId]);

  // Available Approved PRs with Remaining Item Logic (Base UOM comparison)
  const availableApprovedPRs = useMemo(() => {
    const allApproved = DEFAULT_PURCHASE_REQUISITIONS.filter((pr) => pr.status === "Approved");

    return allApproved
      .map((pr) => {
        const prConsumed = consumedItemsByPr[pr.prNumber] || {};
        const remainingItems = pr.items
          .map((it) => {
            const consumedBase = prConsumed[it.itemCode] || 0;
            const remainingBase = Math.max(0, (it.requestedQuantity || 0) - consumedBase);
            return {
              ...it,
              requestedQuantity: remainingBase,
              originalQuantity: it.requestedQuantity,
              consumedBaseQuantity: consumedBase,
            };
          })
          .filter((it) => it.requestedQuantity > 0);

        return {
          ...pr,
          totalItemsCount: pr.items.length,
          remainingItems,
          remainingItemsCount: remainingItems.length,
          isFullyConsumed: remainingItems.length === 0,
        };
      })
      .filter((pr) => !pr.isFullyConsumed); // Fully consumed PRs omitted
  }, [consumedItemsByPr]);

  // Available Approved CSs with Remaining Item Logic
  const availableApprovedCSs = useMemo(() => {
    const allApproved = DEFAULT_COMPARATIVE_STATEMENTS.filter((cs) => cs.status === "Approved");

    return allApproved
      .map((cs) => {
        const consumedCodes = consumedItemsByCs[cs.csNumber] || new Set();
        const csItems = cs.itemComparison || [];
        const remainingItems = csItems.filter((it) => !consumedCodes.has(it.itemCode));
        return {
          ...cs,
          totalItemsCount: csItems.length,
          remainingItems,
          remainingItemsCount: remainingItems.length,
          isFullyConsumed: remainingItems.length === 0,
        };
      })
      .filter((cs) => !cs.isFullyConsumed); // 3. Fully consumed CSs no longer appear in available CS list!
  }, [consumedItemsByCs]);

  // Selected CS record details
  const activeCSDetails = useMemo(() => {
    return DEFAULT_COMPARATIVE_STATEMENTS.find((cs) => cs.csNumber === selectedCS);
  }, [selectedCS]);

  // 3. CS Supplier Lock: If CS is selected, supplier is auto-populated and read-only
  useEffect(() => {
    if (creationMethod === "Comparative Statement" && activeCSDetails) {
      const winnerName = activeCSDetails.recommendedSupplierName || activeCSDetails.suppliers?.[0]?.supplierName;
      if (winnerName) {
        const matched = DEFAULT_SUPPLIERS.find(
          (s) => s.vendorName.toLowerCase().includes(winnerName.toLowerCase()) || winnerName.toLowerCase().includes(s.vendorName.toLowerCase())
        );
        if (matched) {
          setSupplierId(matched.id);
        }
      }
      if (activeCSDetails.subjectDescription && !remarks) {
        setRemarks(activeCSDetails.subjectDescription);
      }
    }
  }, [creationMethod, activeCSDetails]);

  // Current Supplier Object
  const [vatDeductGlobal, setVatDeductGlobal] = useState<boolean>(false);

  const handleToggleGlobalVatDeduct = (checked: boolean) => {
    setVatDeductGlobal(checked);
    setPoItems((prev) => prev.map((it) => ({ ...it, vatDeduct: checked })));
    setWoItems((prev) => prev.map((it) => ({ ...it, vatDeduct: checked })));
  };

  const currentSupplier = useMemo(() => {
    return (
      DEFAULT_SUPPLIERS.find((s) => s.id === supplierId || s.vendorCode === supplierId) ||
      DEFAULT_SUPPLIERS[0]
    );
  }, [supplierId]);

  // Load order data if in edit mode
  useEffect(() => {
    if (editId) {
      const existing = getStoredPurchaseOrders().find((o) => o.id === editId);
      if (existing) {
        setDocType(existing.documentType);
        setOrderNumber(existing.orderNumber);
        setOrderDate(existing.orderDate);
        setPrepareBy(existing.prepareBy);
        setDepartment(existing.department);
        setCreationMethod(
          existing.creationMethod ||
          (existing.csId ? "Comparative Statement" : existing.prIds?.length ? "Purchase Requisition" : "Direct Purchase Order / Work Order")
        );
        setSelectedPRs(existing.prIds || []);
        setSelectedSRs((existing as any).srIds || []);
        setSelectedCS(existing.csId || "");
        setSupplierId(existing.supplierId);
        setDeliveryWarehouse(existing.deliveryWarehouse || "");
        setWorkLocation(existing.workLocation || "Pakiza Knit Composite Ltd");
        setWorkArea((existing as any).area || "PAL-Fabric Dyeing");
        setContractPerson((existing as any).contractPerson || "Tahmid Afsar Shapno (+880 1750-021154)");
        setDeliveryDate(existing.deliveryDate || new Date().toISOString().slice(0, 10));
        setCurrency(existing.currency || "BDT");
        setExchangeRate(existing.exchangeRate || 1.0);
        setPaymentMode(existing.paymentMode || "Credit 30 Days");
        setPoValidDate(existing.poValidDate || "2026-11-15");
        setRemarks(existing.remarks || "");
        setOrderStatus(existing.orderStatus);
        if (existing.termsAndConditions) {
          setTncText(existing.termsAndConditions);
        }
        if (existing.attachments) {
          setAttachments(existing.attachments);
        }

        const itemsMap = getStoredPoItems();
        if (itemsMap[existing.orderNumber]) {
          setPoItems(itemsMap[existing.orderNumber]);
        } else if (existing.items) {
          setPoItems(existing.items);
        }

        const woMap = getStoredWoItems();
        if (woMap[existing.orderNumber]) {
          setWoItems(woMap[existing.orderNumber]);
        } else if (existing.woItems) {
          setWoItems(existing.woItems);
        }

        const loadedVatDeduct = Boolean(
          (existing as any).vatDeductGlobal ??
            (itemsMap[existing.orderNumber] || existing.items || []).some((i: any) => i.vatDeduct) ??
            (woMap[existing.orderNumber] || existing.woItems || []).some((w: any) => w.vatDeduct)
        );
        setVatDeductGlobal(loadedVatDeduct);

        toast.info(`Loaded ${existing.documentType} "${existing.orderNumber}" for editing.`);
      }
    }
  }, [editId]);

  // Auto-generate PO/WO number on type change if not editing
  useEffect(() => {
    if (!editId) {
      const prefix = docType === "Purchase Order" ? "PO" : "WO";
      const randNum = Math.floor(1000 + Math.random() * 9000);
      setOrderNumber(`${prefix}-2026-${randNum}`);
    }
  }, [docType, editId]);

  // 4. Creation method changes control available fields & items dynamically
  const handleCreationMethodChange = (
    method: "Purchase Requisition" | "Comparative Statement" | "Direct Purchase Order / Work Order" | "Service Requisition"
  ) => {
    setCreationMethod(method);
    if (method === "Purchase Requisition") {
      setSelectedCS("");
      setSelectedSRs([]);
    } else if (method === "Service Requisition") {
      setSelectedPRs([]);
      setSelectedCS("");
      setWorkLocation("");
      setWorkArea("");
      setContractPerson("");
    } else if (method === "Comparative Statement") {
      setSelectedPRs([]);
      setSelectedSRs([]);
      if (availableApprovedCSs.length > 0 && !selectedCS) {
        setSelectedCS(availableApprovedCSs[0].csNumber);
      }
    } else {
      setSelectedPRs([]);
      setSelectedSRs([]);
      setSelectedCS("");
    }
    toast.info(`Creation method switched to "${method}". Available catalog items adjusted.`);
  };

  // 7, 8, 9. Order Item Calculations & Financial Summary
  const poTotals = useMemo(() => {
    let sub = 0;
    let itemTotal = 0;
    let disc = 0;
    let vat = 0;
    let tax = 0;
    let vatDeduct = 0;
    let taxDeduct = 0;
    let other = 0;
    let grand = 0;

    poItems.forEach((item) => {
      // Item Amount = Unit Price × Base Qty
      const baseQty =
        item.equivalentBaseQty ??
        mulExact(item.orderedQuantity || 0, Math.max(1e-9, Number(item.conversionFactor) || 1));
      const lineGrossAmt = mulExact(baseQty, item.unitPrice || 0);
      const lineDisc = item.discount || 0;
      const lineItemAmt = Math.max(0, subExact(lineGrossAmt, lineDisc));
      const lineOther = Number((item as any).otherCharges) || 0;
      const calc = calculatePoWoLineAmounts({
        baseAmount: lineGrossAmt,
        vatRate: item.vatRate || 0,
        taxRate: item.taxRate || 0,
        discount: lineDisc,
        otherCharges: lineOther,
        calculationType: (item as any).vatTaxType || "Exclude",
      });

      sub += calc.baseAmount;
      itemTotal += lineItemAmt;
      disc += lineDisc;
      vat += calc.vatAmount;
      tax += calc.taxAmount;
      if (vatDeductGlobal) vatDeduct += calc.vatAmount;
      taxDeduct += calc.taxAmount;
      other += lineOther;
      grand += calc.lineTotal;
    });

    return {
      subtotal: sub,
      itemTotal,
      discount: disc,
      vat: vat,
      tax: tax,
      vatDeductTotal: vatDeduct,
      taxDeductTotal: taxDeduct,
      otherCharges: other,
      grandTotal: grand,
    };
  }, [poItems, vatDeductGlobal]);

  const woTotals = useMemo(() => {
    let sub = 0;
    let itemTotal = 0;
    let vat = 0;
    let tax = 0;
    let vatDeduct = 0;
    let taxDeduct = 0;
    let other = 0;
    let grand = 0;

    woItems.forEach((item) => {
      const lineBase = mulExact(item.workOrderQuantity || 0, item.unitRate || 0);
      const lineItemAmt = lineBase;
      const lineOther = Number((item as any).otherCharges) || 0;
      const calc = calculatePoWoLineAmounts({
        baseAmount: lineBase,
        vatRate: item.vatRate || 0,
        taxRate: item.taxRate || 0,
        discount: 0,
        otherCharges: lineOther,
        calculationType: (item as any).vatTaxType || "Exclude",
      });
      sub += calc.baseAmount;
      itemTotal += lineItemAmt;
      vat += calc.vatAmount;
      tax += calc.taxAmount;
      if (vatDeductGlobal) vatDeduct += calc.vatAmount;
      taxDeduct += calc.taxAmount;
      other += lineOther;
      grand += calc.lineTotal;
    });

    return {
      subtotal: sub,
      itemTotal,
      discount: 0,
      vat: vat,
      tax: tax,
      vatDeductTotal: vatDeduct,
      taxDeductTotal: taxDeduct,
      otherCharges: other,
      grandTotal: grand,
    };
  }, [woItems, vatDeductGlobal]);

  const activeTotals = docType === "Purchase Order" ? poTotals : woTotals;

  const currentReportOrder: PurchaseOrderReportData = useMemo(() => {
    return {
      orderNumber,
      orderDate,
      documentType: docType,
      supplierName: currentSupplier?.vendorName || "Supplier",
      supplierAddress: currentSupplier?.address || "Corporate Facility, Dhaka",
      supplierContact: currentSupplier?.contactPersonName || (currentSupplier as any)?.contactPerson || "Commercial In-charge",
      supplierMobile: currentSupplier?.mobileNumber || (currentSupplier as any)?.mobile || "+880 1711-000000",
      paymentMode,
      deliveryWarehouse,
      workLocation,
      area: workArea,
      contractPerson: docType === "Work Order" ? contractPerson : undefined,
      prepareBy,
      department,
      currency,
      subtotal: activeTotals.subtotal,
      discountTotal: activeTotals.discount,
      taxTotal: activeTotals.tax,
      vatTotal: activeTotals.vat,
      grandTotal: activeTotals.grandTotal,
      termsAndConditions: tncText,
      items: poItems.map((it) => ({
        itemCode: it.itemCode,
        itemName: it.itemName,
        specification: it.specification,
        uom: it.uom,
        quantity: it.orderedQuantity,
        unitPrice: it.unitPrice,
        discount: it.discount || 0,
        vatPercent: it.vatRate ?? 5,
        vatAmount: it.vatAmount,
        taxPercent: it.taxRate ?? 0,
        taxAmount: it.taxAmount,
        lineTotal: it.lineTotal,
      })),
      woItems: woItems.map((w) => ({
        serviceCode: w.serviceCode,
        serviceName: w.serviceName,
        csNumber: (w as any).csNumber || selectedCS || undefined,
        workDescription: w.workDescription,
        specification: w.specification,
        uom: w.uom,
        workOrderQuantity: w.workOrderQuantity,
        unitRate: w.unitRate,
        discount: 0,
        vatPercent: w.vatRate ?? 5,
        vatAmount: w.vatAmount,
        taxPercent: w.taxRate ?? 0,
        taxAmount: w.taxAmount,
        lineTotal: w.lineTotal,
      })),
    };
  }, [
    orderNumber,
    orderDate,
    docType,
    currentSupplier,
    paymentMode,
    deliveryWarehouse,
    workLocation,
    workArea,
    contractPerson,
    prepareBy,
    department,
    currency,
    activeTotals,
    tncText,
    poItems,
    woItems,
  ]);

  // 6. Available Catalog Items based on Creation Method
  const catalogItemsForSelection = useMemo(() => {
    const masterItems = getStoredData("cripton_master_items", DEFAULT_ITEMS) as any[];
    const isService = (code: string) => {
      const match = masterItems.find((m) => m.itemCode === code);
      return match ? !!match.serviceFlag : false;
    };

    let items: any[] = [];
    if (creationMethod === "Purchase Requisition") {
      // Items from tagged PRs that are unconsumed
      selectedPRs.forEach((prNo) => {
        const pr = availableApprovedPRs.find((p) => p.prNumber === prNo);
        if (pr) {
          pr.remainingItems.forEach((it) => {
            items.push({
              itemCode: it.itemCode,
              itemName: it.itemName,
              specification: it.specification || it.specifications || "Standard commercial specification",
              brand: it.brand || it.preferredBrand || "OEM",
              origin: it.origin || it.preferredOrigin || "Bangladesh",
              uom: it.uom || "PCS",
              prQuantity: it.requestedQuantity || it.requiredQuantity || 10,
              estimatedUnitPrice: it.estimatedUnitPrice || 500,
              source: `PR: ${prNo}`,
              serviceFlag: isService(it.itemCode),
            });
          });
        }
      });
    } else if (creationMethod === "Comparative Statement") {
      // Items from selected CS that are unconsumed
      const cs = availableApprovedCSs.find((c) => c.csNumber === selectedCS);
      if (cs) {
        items = cs.remainingItems.map((it) => ({
          itemCode: it.itemCode,
          itemName: it.itemName,
          specification: it.specification || "Standard commercial grade",
          brand: "OEM",
          origin: "Bangladesh",
          uom: it.unit || "PCS",
          prQuantity: it.requiredQty || 10,
          estimatedUnitPrice: it.lowestUnitPrice || it.estimatedUnitPrice || 1000,
          source: `CS: ${selectedCS}`,
          serviceFlag: isService(it.itemCode),
        }));
      }
    } else {
      // Direct PO/WO: All active items from Item Master
      items = masterItems.filter((i) => i.status === "Active").map((it) => ({
        itemCode: it.itemCode,
        itemName: it.itemName,
        specification: it.specification || "Standard commercial specification",
        brand: it.brand || "OEM",
        origin: it.origin || "Bangladesh",
        uom: it.stockUOM || it.purchaseUOM || "PCS",
        prQuantity: 0,
        estimatedUnitPrice: it.standardPurchasePrice || 500,
        source: "Item Master (Direct)",
        serviceFlag: !!it.serviceFlag,
      }));
    }

    // When Document Type = Work Order, show ONLY those items where Service Flag is enabled
    if (docType === "Work Order") {
      return items.filter((it) => it.serviceFlag === true);
    }
    return items;
  }, [creationMethod, selectedPRs, selectedCS, availableApprovedPRs, availableApprovedCSs, docType]);

  // Filter Catalog Items inside Modal
  const filteredCatalogItems = useMemo(() => {
    if (!modalItemQuery.trim()) return catalogItemsForSelection;
    const q = modalItemQuery.toLowerCase();
    return catalogItemsForSelection.filter(
      (it) =>
        it.itemName.toLowerCase().includes(q) ||
        it.itemCode.toLowerCase().includes(q) ||
        it.specification.toLowerCase().includes(q) ||
        it.brand.toLowerCase().includes(q) ||
        it.origin.toLowerCase().includes(q)
    );
  }, [catalogItemsForSelection, modalItemQuery]);

  // Check if item is already added to table (Duplicate prevention)
  const isItemAlreadyAdded = (itemCode: string) => {
    if (docType === "Work Order") {
      return woItems.some((it) => it.serviceCode === itemCode);
    }
    return poItems.some((it) => it.itemCode === itemCode);
  };

  // 6 & 8. Add Item from Catalog (supports both PO and WO)
  const handleAddCatalogItem = (catalogItem: any) => {
    if (isItemAlreadyAdded(catalogItem.itemCode)) {
      toast.error(`Item "${catalogItem.itemName}" is already added. Duplicate items are not allowed.`);
      return;
    }

    if (docType === "Work Order") {
      const defaultUom = catalogItem.uom || "Job";
      const qty = catalogItem.prQuantity > 0 ? catalogItem.prQuantity : 1;
      const rate = catalogItem.estimatedUnitPrice || 1000;
      const vatRate = 5;
      const taxRate = 0;
      const base = qty * rate;
      const vat = (base * vatRate) / 100;
      const tax = (base * taxRate) / 100;

      const newWo: WOServiceItem = {
        id: `woi-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        sl: woItems.length + 1,
        serviceName: catalogItem.itemName,
        serviceCode: catalogItem.itemCode,
        workDescription: remarks || catalogItem.specification || "Standard scope of work",
        specification: catalogItem.specification || "Standard commercial specification",
        uom: defaultUom,
        marketUnit: defaultUom,
        conversion: `1 ${defaultUom} = 1 ${defaultUom}`,
        estimatedQuantity: qty,
        workOrderQuantity: qty,
        unitRate: rate,
        vatRate: vatRate,
        vatAmount: vat,
        taxRate: taxRate,
        taxAmount: tax,
        lineTotal: base + vat + tax,
        serviceStartDate: new Date().toISOString().slice(0, 10),
        serviceEndDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        remarks: remarks || "",
        csNumber: selectedCS || undefined,
      };

      setWoItems((prev) => [...prev, newWo]);
      setItemSearchOpen(false);
      toast.success(`Service item "${catalogItem.itemName}" added to Work Order.`);
      return;
    }

    // Enforce company multiple-category configuration rule
    if (!procConfig.allowMultipleCategories && poItems.length > 0) {
      const incomingCategory =
        (catalogItem as any).category ||
        (catalogItem as any).categoryName ||
        (catalogItem as any).itemCategory ||
        "General Items";
      const existingCategory =
        (poItems[0] as any).category ||
        (poItems[0] as any).itemCategory ||
        "General Items";
      if (incomingCategory !== existingCategory) {
        setItemSearchOpen(false);
        setCategoryAlert({
          attemptedItem: catalogItem.itemName,
          attemptedCategory: incomingCategory,
          allowedCategory: existingCategory,
        });
        return;
      }
    }

    const defaultUom = catalogItem.uom || "PCS";
    const defaultMu = defaultUom;
    const factor = 1;
    const unitPrice = catalogItem.estimatedUnitPrice || 500;
    const qty = catalogItem.prQuantity > 0 ? catalogItem.prQuantity : 1;
    const eqBaseQty = qty * factor;
    const vatRate = 5; // default 5%
    const taxRate = 0; // default 0%
    const lineTotal = qty * unitPrice * (1 + vatRate / 100);

    const newItem: POItem = {
      id: `poi-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      sl: poItems.length + 1,
      itemCode: catalogItem.itemCode,
      itemName: catalogItem.itemName,
      category: (catalogItem as any).category || (catalogItem as any).categoryName || (catalogItem as any).itemCategory || "General Items",
      specification: catalogItem.specification || "Standard commercial specification",
      brand: catalogItem.brand || "OEM",
      origin: catalogItem.origin || "Bangladesh",
      uom: defaultUom, // SKU / Base UOM
      marketUnit: defaultMu, // Market Unit (MU)
      conversion: `1 ${defaultMu} = ${factor} ${defaultUom}`,
      conversionFactor: factor,
      equivalentBaseQty: eqBaseQty,
      remainingPrQuantity: Math.max(0, (catalogItem.prQuantity || 0) - eqBaseQty),
      prQuantity: catalogItem.prQuantity || 0,
      orderedQuantity: qty,
      unitPrice: unitPrice,
      discount: 0,
      vatRate: vatRate, // 7. Editable VAT
      vatAmount: (qty * unitPrice * vatRate) / 100,
      taxRate: taxRate,
      taxAmount: 0,
      lineTotal: lineTotal,
      remarks: "",
    };

    setPoItems((prev) => [...prev, newItem]);
    setItemSearchOpen(false);
    toast.success(`Added "${catalogItem.itemName}" to Order.`);
  };

  const handleAddPoItem = handleAddCatalogItem;

  // Auto-populate item details when PR(s) are selected
  const populateItemsFromPRs = (prNumbers: string[]) => {
    if (prNumbers.length === 0) {
      setPoItems([]);
      return;
    }
    const newItems: POItem[] = [];
    let sl = 1;
    prNumbers.forEach((prNo) => {
      const pr =
        availableApprovedPRs.find((p) => p.prNumber === prNo) ||
        DEFAULT_PURCHASE_REQUISITIONS.find((p) => p.prNumber === prNo);
      if (pr) {
        const itemsToUse =
          (pr as any).remainingItems && (pr as any).remainingItems.length > 0
            ? (pr as any).remainingItems
            : pr.items;
        itemsToUse.forEach((it: any) => {
          const uom = it.uom || "PCS";
          const qty = it.requestedQuantity || it.requiredQuantity || 1;
          const unitPrice = it.estimatedUnitPrice || 500;
          const vatRate = 5;
          const lineTotal = qty * unitPrice * 1.05;
          newItems.push({
            id: `poi-pr-${prNo}-${it.itemCode}-${Date.now()}-${sl}`,
            sl: sl++,
            itemCode: it.itemCode,
            itemName: it.itemName,
            specification:
              it.specification || it.specifications || "Standard specification",
            brand: it.brand || it.preferredBrand || "OEM",
            origin: it.origin || it.preferredOrigin || "Bangladesh",
            uom,
            marketUnit: uom,
            conversion: `1 ${uom} = 1 ${uom}`,
            conversionFactor: 1,
            equivalentBaseQty: qty,
            remainingPrQuantity: qty,
            prQuantity: qty,
            orderedQuantity: qty,
            unitPrice,
            discount: 0,
            vatRate,
            vatAmount: (qty * unitPrice * vatRate) / 100,
            lineTotal,
            remarks: `Sourced from PR: ${prNo}`,
          });
        });
      }
    });
    if (newItems.length > 0) {
      setPoItems(newItems);
      toast.success(`Automatically populated ${newItems.length} item(s) from PR (${prNumbers.join(", ")}).`);
    }
  };

  // Auto-populate item details when CS is selected
  const populateItemsFromCS = (csNo: string) => {
    if (!csNo) return;
    const cs =
      availableApprovedCSs.find((c) => c.csNumber === csNo) ||
      DEFAULT_COMPARATIVE_STATEMENTS.find((c) => c.csNumber === csNo);
    if (!cs) return;

    if (cs.subjectDescription) {
      setRemarks(cs.subjectDescription);
    }

    const itemsToUse =
      (cs as any).remainingItems && (cs as any).remainingItems.length > 0
        ? (cs as any).remainingItems
        : cs.itemComparison || [];

    if (docType === "Work Order") {
      const newWoList: WOServiceItem[] = [];
      let sl = 1;
      itemsToUse.forEach((it: any) => {
        const uom = it.unit || it.uom || "Job";
        const qty = it.requiredQty || 1;
        const unitPrice = it.lowestUnitPrice || it.estimatedUnitPrice || 1000;
        const vatRate = 5;
        const taxRate = 0;
        const base = qty * unitPrice;
        const vat = (base * vatRate) / 100;
        const tax = (base * taxRate) / 100;
        newWoList.push({
          id: `woi-cs-${csNo}-${it.itemCode || sl}-${Date.now()}-${sl}`,
          sl: sl++,
          serviceName: it.itemName || it.serviceName || "Service Item",
          serviceCode: it.itemCode || `SRV-${sl}`,
          workDescription: cs.subjectDescription || it.specification || `Sourced from CS: ${csNo}`,
          specification: it.specification || cs.subjectDescription || "Standard commercial specification",
          uom,
          marketUnit: uom,
          conversion: `1 ${uom} = 1 ${uom}`,
          estimatedQuantity: qty,
          workOrderQuantity: qty,
          unitRate: unitPrice,
          vatRate,
          vatAmount: vat,
          taxRate,
          taxAmount: tax,
          lineTotal: base + vat + tax,
          serviceStartDate: new Date().toISOString().slice(0, 10),
          serviceEndDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
          remarks: cs.subjectDescription || `Sourced from CS: ${csNo}`,
          csNumber: csNo,
        });
      });
      if (newWoList.length > 0) {
        setWoItems(newWoList);
        toast.success(`Automatically populated ${newWoList.length} service item(s) from CS "${csNo}".`);
      }
      return;
    }

    const newItems: POItem[] = [];
    let sl = 1;
    itemsToUse.forEach((it: any) => {
      const uom = it.unit || it.uom || "PCS";
      const qty = it.requiredQty || 1;
      const unitPrice = it.lowestUnitPrice || it.estimatedUnitPrice || 1000;
      const vatRate = 5;
      const lineTotal = qty * unitPrice * 1.05;
      newItems.push({
        id: `poi-cs-${csNo}-${it.itemCode}-${Date.now()}-${sl}`,
        sl: sl++,
        itemCode: it.itemCode,
        itemName: it.itemName,
        specification: it.specification || "Standard commercial grade",
        brand: it.brand || "OEM",
        origin: it.origin || "Bangladesh",
        uom,
        marketUnit: uom,
        conversion: `1 ${uom} = 1 ${uom}`,
        conversionFactor: 1,
        equivalentBaseQty: qty,
        remainingPrQuantity: qty,
        prQuantity: qty,
        orderedQuantity: qty,
        unitPrice,
        discount: 0,
        vatRate,
        vatAmount: (qty * unitPrice * vatRate) / 100,
        lineTotal,
        remarks: `Sourced from CS: ${csNo}`,
      });
    });
    if (newItems.length > 0) {
      setPoItems(newItems);
      toast.success(`Automatically populated ${newItems.length} item(s) from CS "${csNo}".`);
    }
  };

  // Update Item in PO (Exact Decimal / Rational Arithmetic)
  const handleUpdatePoItem = (id: string, field: keyof POItem | "conversionFactor", val: any) => {
    setPoItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: val };
          const oldFactor = Math.max(1e-9, Number(item.conversionFactor) || 1);

          // Helper to get authoritative Base Qty (PR Required Qty or stored requiredBaseQty)
          const getRefBaseQty = () => {
            if (item.prQuantity && item.prQuantity > 0) return item.prQuantity;
            if ((item as any).requiredBaseQty !== undefined) return Number((item as any).requiredBaseQty) || 0;
            if (item.equivalentBaseQty !== undefined) return Number(item.equivalentBaseQty) || 0;
            return mulExact(Number(item.orderedQuantity) || 0, oldFactor);
          };

          // If Market Unit changed, set intelligent default conversion factor & update conversion text
          if (field === "marketUnit") {
            const newMu = String(val);
            let factor = Number(item.conversionFactor) || 1;
            if (newMu.toLowerCase() === "dozen" && item.uom.toLowerCase() === "pcs") {
              factor = 12;
            } else if (newMu.toLowerCase() === item.uom.toLowerCase()) {
              factor = 1;
            }
            updated.conversionFactor = factor;
            updated.conversion = `1 ${newMu} = ${factor} ${item.uom}`;

            const refBaseQty = getRefBaseQty();
            const exactOrder = rationalDiv(toRational(refBaseQty), toRational(factor));
            updated.orderedQuantity = rationalToNumber(exactOrder);
            (updated as any).exactOrderSerialized = serializeRational(exactOrder);
            (updated as any).requiredBaseQty = refBaseQty;
          }

          if (field === "conversionFactor") {
            const factor = Math.max(1e-9, Number(val) || 1);
            updated.conversionFactor = factor;
            updated.conversion = `1 ${updated.marketUnit || updated.uom} = ${factor} ${updated.uom}`;

            const refBaseQty = getRefBaseQty();
            const exactOrder = rationalDiv(toRational(refBaseQty), toRational(factor));
            updated.orderedQuantity = rationalToNumber(exactOrder);
            (updated as any).exactOrderSerialized = serializeRational(exactOrder);
            (updated as any).requiredBaseQty = refBaseQty;
          }

          if (field === "equivalentBaseQty") {
            const factor = Math.max(1e-9, Number(updated.conversionFactor) || 1);
            const targetBase = Math.max(0, Number(val) || 0);
            const exactOrder = rationalDiv(toRational(targetBase), toRational(factor));
            updated.orderedQuantity = rationalToNumber(exactOrder);
            (updated as any).exactOrderSerialized = serializeRational(exactOrder);
            (updated as any).requiredBaseQty = targetBase;
          }

          if (field === "orderedQuantity") {
            const factor = Math.max(1e-9, Number(updated.conversionFactor) || 1);
            let nextQty = Math.max(0, Number(val) || 0);
            const candidateBase = mulExact(nextQty, factor);
            if (updated.prQuantity && updated.prQuantity > 0 && candidateBase > updated.prQuantity + 1e-9) {
              const exactMaxOrder = rationalDiv(toRational(updated.prQuantity), toRational(factor));
              nextQty = rationalToNumber(exactMaxOrder);
              (updated as any).exactOrderSerialized = serializeRational(exactMaxOrder);
              (updated as any).requiredBaseQty = updated.prQuantity;
              toast.error(
                `Order Base Qty cannot exceed remaining PR Required Qty (${updated.prQuantity} ${updated.uom}).`
              );
            } else {
              (updated as any).exactOrderSerialized = undefined;
              if (!updated.prQuantity) {
                (updated as any).requiredBaseQty = candidateBase;
              }
            }
            updated.orderedQuantity = nextQty;
          }

          // Dynamic calculation:
          // Never recalculate Base Qty from rounded display Order Qty.
          // If derived from exact rational (Base Qty / Conversion), compute exact Base Qty = exactOrderRational * factor.
          const qty = Number(updated.orderedQuantity) || 0;
          const factor = Math.max(1e-9, Number(updated.conversionFactor) || 1);
          const exactRat = deserializeRational((updated as any).exactOrderSerialized);
          const eqBaseQty = exactRat
            ? rationalToNumber(rationalMul(exactRat, toRational(factor)))
            : mulExact(qty, factor);
          updated.equivalentBaseQty = eqBaseQty;

          // Remaining PR quantity calculation
          if (updated.prQuantity) {
            updated.remainingPrQuantity = Math.max(0, subExact(updated.prQuantity, eqBaseQty));
          }

          // Item Amount = Unit Price × Base Qty
          const price = Number(updated.unitPrice) || 0;
          const disc = Number(updated.discount) || 0;
          const vatR = Number(updated.vatRate) || 0;
          const taxR = Number(updated.taxRate) || 0;
          const otherC = Number((updated as any).otherCharges) || 0;

          const base = mulExact(eqBaseQty, price);
          const calc = calculatePoWoLineAmounts({
            baseAmount: base,
            vatRate: vatR,
            taxRate: taxR,
            discount: disc,
            otherCharges: otherC,
            calculationType: (updated as any).vatTaxType || "Exclude",
          });

          updated.vatAmount = calc.vatAmount;
          updated.taxAmount = calc.taxAmount;
          updated.lineTotal = calc.lineTotal;

          return updated;
        }
        return item;
      })
    );
  };

  const handleRemovePoItem = (id: string) => {
    setPoItems((prev) => prev.filter((it) => it.id !== id));
    toast.info("Item removed from order list.");
  };

  // Add / Update Work Order items
  const handleAddWoItem = () => {
    const newWo: WOServiceItem = {
      id: `woi-${Date.now()}`,
      sl: woItems.length + 1,
      serviceName: "Equipment Preventive Overhaul & Maintenance",
      serviceCode: `SRV-ENG-${Math.floor(10 + Math.random() * 90)}`,
      workDescription: remarks || "Comprehensive diagnostic inspection, calibration, and replacement of consumable filters.",
      specification: "Strict compliance with OEM technical service manual.",
      uom: "Job",
      marketUnit: "Job",
      conversion: "1 Job = 1 Job",
      estimatedQuantity: 1,
      workOrderQuantity: 1,
      unitRate: 35000,
      vatRate: 5,
      vatAmount: 1750,
      lineTotal: 36750,
      serviceStartDate: new Date().toISOString().slice(0, 10),
      serviceEndDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      remarks: remarks || "Field engineer sign-off required",
      csNumber: selectedCS || undefined,
    };
    setWoItems((prev) => [...prev, newWo]);
    toast.success("Service / Work line added.");
  };

  const handleUpdateWoItem = (id: string, field: keyof WOServiceItem, val: any) => {
    setWoItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: val };
          const qty = Number(updated.workOrderQuantity) || 0;
          const rate = Number(updated.unitRate) || 0;
          const vatR = Number(updated.vatRate) || 0;
          const taxR = Number(updated.taxRate) || 0;
          const otherC = Number((updated as any).otherCharges) || 0;
          const base = mulExact(qty, rate);
          const calc = calculatePoWoLineAmounts({
            baseAmount: base,
            vatRate: vatR,
            taxRate: taxR,
            discount: 0,
            otherCharges: otherC,
            calculationType: (updated as any).vatTaxType || "Exclude",
          });
          updated.vatAmount = calc.vatAmount;
          updated.taxAmount = calc.taxAmount;
          updated.lineTotal = calc.lineTotal;
          return updated;
        }
        return item;
      })
    );
  };

  const handleRemoveWoItem = (id: string) => {
    setWoItems((prev) => prev.filter((it) => it.id !== id));
    toast.info("Service item removed.");
  };

  // Available master catalog items for row-level Item Exchange (E)
  const exchangeCatalogItems = useMemo(() => {
    const masterItems = getStoredData("cripton_master_items", DEFAULT_ITEMS) as any[];
    const active = masterItems.filter((i) => !i.status || i.status === "Active");
    if (exchangeTargetRow?.type === "WO") {
      const services = active.filter((i) => i.serviceFlag === true);
      return services.length > 0 ? services : active;
    }
    return active;
  }, [exchangeTargetRow?.type]);

  const exchangeCategories = useMemo(() => {
    const cats = new Set<string>();
    exchangeCatalogItems.forEach((it) => {
      const cat = it.category || it.categoryName || it.itemCategory || "General Items";
      if (cat) cats.add(cat);
    });
    return ["All", ...Array.from(cats).sort()];
  }, [exchangeCatalogItems]);

  const filteredExchangeItems = useMemo(() => {
    const q = exchangeSearchQuery.trim().toLowerCase();
    return exchangeCatalogItems.filter((it) => {
      const cat = it.category || it.categoryName || it.itemCategory || "General Items";
      if (exchangeCategoryFilter !== "All" && cat !== exchangeCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (it.itemName || "").toLowerCase().includes(q) ||
        (it.itemCode || "").toLowerCase().includes(q) ||
        (it.specification || "").toLowerCase().includes(q) ||
        (it.brand || "").toLowerCase().includes(q) ||
        (it.origin || "").toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [exchangeCatalogItems, exchangeSearchQuery, exchangeCategoryFilter]);

  const handleExchangeItemSelect = (selectedItem: any) => {
    if (!exchangeTargetRow) return;

    if (exchangeTargetRow.type === "PO") {
      const duplicateInOtherRow = poItems.some(
        (it) => it.id !== exchangeTargetRow.rowId && it.itemCode === selectedItem.itemCode
      );
      if (duplicateInOtherRow) {
        toast.error(`"${selectedItem.itemName}" is already present in another row.`);
        return;
      }

      const targetRow = poItems.find((it) => it.id === exchangeTargetRow.rowId);
      const origCode = (targetRow as any)?.originalItemCode || targetRow?.itemCode || exchangeTargetRow.currentItemCode;
      const origName = (targetRow as any)?.originalItemName || targetRow?.itemName || exchangeTargetRow.currentItemName;

      upsertPOItemExchange({
        orderNumber,
        prNumbers: selectedPRs,
        originalItemCode: origCode,
        originalItemName: origName,
        exchangedItemCode: selectedItem.itemCode,
        exchangedItemName: selectedItem.itemName,
      });

      setPoItems((prev) =>
        prev.map((item) => {
          if (item.id !== exchangeTargetRow.rowId) return item;
          const newUom = selectedItem.uom || "PCS";
          const newPrice = Number(selectedItem.estimatedUnitPrice) || item.unitPrice || 500;
          const qty = Number(item.orderedQuantity) || 1;
          const factor = 1;
          const eqBaseQty = qty * factor;
          const disc = Number(item.discount) || 0;
          const vatR = Number(item.vatRate) || 0;
          const taxR = Number(item.taxRate) || 0;
          const otherC = Number((item as any).otherCharges) || 0;
          const base = mulExact(qty, newPrice);
          const calc = calculatePoWoLineAmounts({
            baseAmount: base,
            vatRate: vatR,
            taxRate: taxR,
            discount: disc,
            otherCharges: otherC,
            calculationType: (item as any).vatTaxType || "Exclude",
          });

          return {
            ...item,
            originalItemCode: (item as any).originalItemCode || item.itemCode,
            originalItemName: (item as any).originalItemName || item.itemName,
            itemCode: selectedItem.itemCode,
            itemName: selectedItem.itemName,
            category:
              selectedItem.category ||
              selectedItem.categoryName ||
              selectedItem.itemCategory ||
              "General Items",
            specification: selectedItem.specification || "Standard commercial specification",
            brand: selectedItem.brand || "OEM",
            origin: selectedItem.origin || "Bangladesh",
            uom: newUom,
            marketUnit: newUom,
            conversion: `1 ${newUom} = ${factor} ${newUom}`,
            conversionFactor: factor,
            equivalentBaseQty: eqBaseQty,
            remainingPrQuantity: item.prQuantity
              ? Math.max(0, item.prQuantity - eqBaseQty)
              : item.remainingPrQuantity,
            unitPrice: newPrice,
            vatAmount: calc.vatAmount,
            taxAmount: calc.taxAmount,
            lineTotal: calc.lineTotal,
          };
        })
      );
    } else {
      const duplicateInOtherRow = woItems.some(
        (it) => it.id !== exchangeTargetRow.rowId && it.serviceCode === selectedItem.itemCode
      );
      if (duplicateInOtherRow) {
        toast.error(`"${selectedItem.itemName}" is already present in another row.`);
        return;
      }

      const targetRow = woItems.find((it) => it.id === exchangeTargetRow.rowId);
      const origCode = (targetRow as any)?.originalItemCode || targetRow?.serviceCode || exchangeTargetRow.currentItemCode;
      const origName = (targetRow as any)?.originalItemName || targetRow?.serviceName || exchangeTargetRow.currentItemName;

      upsertPOItemExchange({
        orderNumber,
        prNumbers: selectedPRs,
        originalItemCode: origCode,
        originalItemName: origName,
        exchangedItemCode: selectedItem.itemCode,
        exchangedItemName: selectedItem.itemName,
      });

      setWoItems((prev) =>
        prev.map((item) => {
          if (item.id !== exchangeTargetRow.rowId) return item;
          const newUom = selectedItem.uom || "Job";
          const newRate = Number(selectedItem.estimatedUnitPrice) || item.unitRate || 15000;
          const qty = Number(item.workOrderQuantity) || 1;
          const vatR = Number(item.vatRate) || 0;
          const taxR = Number(item.taxRate) || 0;
          const otherC = Number((item as any).otherCharges) || 0;
          const base = mulExact(qty, newRate);
          const calc = calculatePoWoLineAmounts({
            baseAmount: base,
            vatRate: vatR,
            taxRate: taxR,
            discount: 0,
            otherCharges: otherC,
            calculationType: (item as any).vatTaxType || "Exclude",
          });

          return {
            ...item,
            originalItemCode: (item as any).originalItemCode || item.serviceCode,
            originalItemName: (item as any).originalItemName || item.serviceName,
            serviceCode: selectedItem.itemCode,
            serviceName: selectedItem.itemName,
            specification: selectedItem.specification || "Standard commercial specification",
            workDescription: selectedItem.specification || item.workDescription,
            uom: newUom,
            marketUnit: newUom,
            conversion: `1 ${newUom} = 1 ${newUom}`,
            unitRate: newRate,
            vatAmount: calc.vatAmount,
            taxAmount: calc.taxAmount,
            lineTotal: calc.lineTotal,
          };
        })
      );
    }

    toast.success(`Exchanged "${exchangeTargetRow.currentItemName}" with "${selectedItem.itemName}".`);
    setExchangeTargetRow(null);
    setExchangeSearchQuery("");
    setExchangeCategoryFilter("All");
  };

  // 10. Terms & Conditions Template Selection & Maintenance
  const handleTncSelect = (key: string) => {
    setSelectedTncKey(key);
    if (tncTemplates[key]) {
      setTncText(tncTemplates[key]);
    }
  };

  const handleSaveNewTemplate = () => {
    if (!newTncTitle.trim() || !newTncContent.trim()) {
      toast.error("Please provide both Template Name and Terms Description.");
      return;
    }
    const updated = { ...tncTemplates, [newTncTitle.trim()]: newTncContent.trim() };
    setTncTemplates(updated);
    setSelectedTncKey(newTncTitle.trim());
    setTncText(newTncContent.trim());
    if (typeof window !== "undefined") {
      localStorage.setItem("cripton_tnc_templates_v1", JSON.stringify(updated));
    }
    setNewTemplateModalOpen(false);
    setNewTncTitle("");
    setNewTncContent("");
    toast.success(`Terms Template "${newTncTitle}" saved successfully!`);
  };

  // 11. Simple File Upload (Removed attachment-type dropdown)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const newAtt: OrderAttachment = {
        id: `att-${Date.now()}`,
        documentType: "Supporting Document",
        documentName: file.name,
        fileName: file.name,
        fileSize: `${(file.size / 1024).toFixed(1)} KB`,
        description: "Uploaded order document",
      };
      setAttachments((prev) => [...prev, newAtt]);
      toast.success(`Attached file "${file.name}".`);
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
    toast.info("Attachment removed.");
  };

  // Final Form Submission
  const handleSubmitOrder = (asDraft: boolean) => {
    if (!orderNumber.trim()) {
      toast.error("PO/WO Number is required.");
      return;
    }
    if (docType === "Purchase Order" && poItems.length === 0) {
      toast.error("At least one Order Item is required.");
      return;
    }
    if (docType === "Work Order" && woItems.length === 0) {
      toast.error("At least one Service / Work line is required.");
      return;
    }

    if (docType === "Purchase Order" && !procConfig.allowMultipleCategories && poItems.length > 1) {
      const cats = new Set(poItems.map((p) => (p as any).category || (p as any).itemCategory || "General Items"));
      if (cats.size > 1) {
        toast.error("Multiple item categories are not allowed in this Purchase Order according to procurement configuration.");
        return;
      }
    }

    if (docType === "Purchase Order" && selectedPRs.length > 0) {
      const budgetErr = validatePoAgainstBudget({
        prIds: selectedPRs,
        items: poItems.map((it: any) => ({
          itemCode: it.itemCode,
          itemName: it.itemName,
          qty: Number(it.orderQty ?? it.quantity ?? 0),
        })),
        currentPoId: editId || orderNumber,
      });
      if (budgetErr) {
        toast.error(budgetErr);
        return;
      }
    }

    const newOrderStatus = asDraft ? "Draft" : "Submitted";

    const savedOrder: PurchaseOrder = {
      id: editId || `ord-${Date.now()}`,
      orderNumber,
      documentType: docType,
      creationMethod: creationMethod as any,
      orderDate,
      prepareBy,
      department,
      prIds: selectedPRs,
      ...({ srIds: selectedSRs } as any),
      csId: selectedCS || undefined,
      supplierId: currentSupplier.id,
      supplierName: currentSupplier.vendorName,
      supplierCode: currentSupplier.vendorCode,
      supplierAddress: currentSupplier.address,
      contactPerson: currentSupplier.contactPersonName || (currentSupplier as any).contactPerson,
      designation: currentSupplier.designation,
      contactNumber: currentSupplier.mobileNumber || (currentSupplier as any).mobile,
      supplierEmail: currentSupplier.emailAddress || (currentSupplier as any).email,
      deliveryWarehouse,
      deliveryDate,
      workLocation,
      area: workArea,
      contractPerson: docType === "Work Order" ? contractPerson : undefined,
      currency,
      exchangeRate: typeof exchangeRate === "number" ? exchangeRate : 1.0,
      paymentMode,
      poValidDate,
      subtotal: activeTotals.subtotal,
      discountTotal: activeTotals.discount,
      vatTotal: activeTotals.vat,
      taxTotal: (activeTotals as any).tax || 0,
      vatDeductGlobal,
      vatDeductTotal: (activeTotals as any).vatDeductTotal || 0,
      taxDeductTotal: (activeTotals as any).taxDeductTotal || 0,
      grandTotal: activeTotals.grandTotal,
      termsAndConditions: tncText,
      attachments,
      orderStatus: newOrderStatus,
      currentApprovalLevel: 1,
      approvalHistory: [
        {
          level: 1,
          approver: prepareBy,
          designation: department,
          action: asDraft ? "Draft" : "Submitted",
          dateTime: `${orderDate} ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
          remarks: asDraft ? "Saved as Draft" : "Submitted for Managerial Review & Approval",
        },
      ],
      remarks,
      items: docType === "Purchase Order" ? poItems : undefined,
      woItems: docType === "Work Order" ? woItems : undefined,
    };

    const existing = getStoredPurchaseOrders();
    const updated = [savedOrder, ...existing.filter((o) => o.id !== savedOrder.id && o.orderNumber !== orderNumber)];
    setStoredPurchaseOrders(updated);

    if (docType === "Purchase Order") {
      const storedPo = getStoredPoItems();
      storedPo[orderNumber] = poItems;
      setStoredPoItems(storedPo);
      poItems.forEach((it: any) => {
        if (it.originalItemCode && it.originalItemCode !== it.itemCode) {
          upsertPOItemExchange({
            orderNumber,
            prNumbers: selectedPRs,
            originalItemCode: it.originalItemCode,
            originalItemName: it.originalItemName || it.itemName,
            exchangedItemCode: it.itemCode,
            exchangedItemName: it.itemName,
          });
        }
      });
    } else {
      const storedWo = getStoredWoItems();
      storedWo[orderNumber] = woItems;
      setStoredWoItems(storedWo);
      woItems.forEach((it: any) => {
        if (it.originalItemCode && it.originalItemCode !== it.serviceCode) {
          upsertPOItemExchange({
            orderNumber,
            prNumbers: selectedPRs,
            originalItemCode: it.originalItemCode,
            originalItemName: it.originalItemName || it.serviceName,
            exchangedItemCode: it.serviceCode,
            exchangedItemName: it.serviceName,
          });
        }
      });
    }

    if (asDraft) {
      toast.success(`${docType} "${orderNumber}" saved as Draft.`);
      navigate({ to: "/procurement-po-list" });
    } else {
      toast.success(`${docType} "${orderNumber}" has been Submitted for Approval!`);
      navigate({ to: "/procurement-po-work-order-approval" });
    }
  };

  return (
    <div className="flex h-screen bg-background font-sans antialiased text-foreground overflow-hidden">
      <ProcurementSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ProcurementTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-4 rounded-2xl border border-border/80 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <FileText className="size-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-blue-600 dark:text-blue-400 tracking-wider">
                    {docType === "Work Order" ? "Work Order" : "Purchase Order"}
                  </span>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="text-xs text-muted-foreground font-semibold">
                    {isViewMode ? "Order Details" : editId ? "Edit Order" : "Order Form"}
                  </span>
                </div>
                <h1 className="text-xl font-black text-foreground tracking-tight">
                  {isViewMode
                    ? `${docType}: ${orderNumber}`
                    : editId
                      ? `Edit ${docType}: ${orderNumber}`
                      : `New ${docType} / Work Order`}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setPdfModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition cursor-pointer"
                title="Preview Standard Report"
              >
                <Printer className="size-3.5" />
                <span>Preview Report</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ to: "/procurement-po-list" })}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-border/80 bg-card hover:bg-muted text-foreground text-xs font-bold transition cursor-pointer"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to Orders</span>
              </button>
            </div>
          </div>

          {/* DEDICATED FORM VIEW (Create / Edit / View) */}
          <div className="bg-card rounded-2xl border border-border/80 p-5 lg:p-7 shadow-xs space-y-7">
            {/* Top Navigation Row */}
            <div className="flex items-center justify-between pb-4 border-b border-border/70">
              <button
                type="button"
                onClick={() => navigate({ to: "/procurement-po-list" })}
                className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
              >
                <ArrowLeft className="size-4" />
                <span>Back to Order List</span>
              </button>

              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${isViewMode
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                    : "bg-slate-500/10 text-slate-500 border-slate-500/20"
                    }`}
                >
                  Status: {isViewMode ? "Approved" : "Draft"}
                </span>
              </div>
            </div>

            {/* ORDER CREATION METHOD */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                <Layers className="size-4 text-blue-600 dark:text-blue-400" />
                <h2 className="text-sm font-bold text-foreground">Creation Method *</h2>
              </div>

              <div className={`grid grid-cols-1 ${docType === "Work Order" ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"} gap-3`}>
                {[
                  {
                    id: "Purchase Requisition",
                    title: "Purchase Requisition",
                    desc: "Generate order from approved requisition items",
                    icon: Package,
                  },
                  ...(procConfig.isCSRequired
                    ? [
                      {
                        id: "Comparative Statement",
                        title: "Comparative Statement",
                        desc: "Bind vendor & rates from approved CS",
                        icon: FileSpreadsheet,
                      },
                    ]
                    : []),
                  {
                    id: "Direct Purchase Order / Work Order",
                    title: "Direct PO / WO",
                    desc: "Direct procurement entry without prior PR/CS",
                    icon: Sparkles,
                  },
                  ...(docType === "Work Order"
                    ? [
                      {
                        id: "Service Requisition",
                        title: "Service Requisition",
                        desc: "Generate Work Order from approved Service Req",
                        icon: Wrench,
                      },
                    ]
                    : []),
                ].map((m) => {
                  const isSelected = creationMethod === m.id;
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={isViewMode}
                      onClick={() => handleCreationMethodChange(m.id as any)}
                      className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 cursor-pointer disabled:cursor-not-allowed ${isSelected
                        ? "border-blue-500/60 bg-blue-50/40 dark:bg-blue-950/20 ring-1 ring-blue-500/30"
                        : "border-border/80 bg-muted/20 hover:bg-muted/40"
                        }`}
                    >
                      <div
                        className={`p-2 rounded-lg shrink-0 ${isSelected
                          ? "bg-blue-600 text-white"
                          : "bg-muted text-muted-foreground"
                          }`}
                      >
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-foreground flex items-center gap-1.5">
                          <span>{m.title}</span>
                          {isSelected && <CheckCircle2 className="size-3.5 text-blue-600 dark:text-blue-400 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{m.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ORDER HEADER INFORMATION */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                <FileText className="size-4 text-blue-600 dark:text-blue-400" />
                <h2 className="text-sm font-bold text-foreground">Order Header Information</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Field 1: Document Type */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">Document Type *</label>
                  <select
                    disabled={isViewMode}
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as DocumentType)}
                    className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-blue-500 outline-none disabled:opacity-70 cursor-pointer"
                  >
                    <option value="Purchase Order">Purchase Order (Goods)</option>
                    <option value="Work Order">Work Order (Services)</option>
                  </select>
                </div>

                {/* Field 2: Order Date */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">Order Date *</label>
                  <input
                    type="date"
                    disabled={isViewMode}
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                    className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-blue-500 outline-none disabled:opacity-70"
                  />
                </div>

                {/* Field 3: Prepared By */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">Prepared By</label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={prepareBy}
                    className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-medium text-muted-foreground cursor-not-allowed outline-none"
                  />
                </div>

                {/* Field 4: Department */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">Department</label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={department}
                    className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-medium text-muted-foreground cursor-not-allowed outline-none"
                  />
                </div>

                {/* Field 6: Supplier / Vendor */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground flex items-center justify-between">
                    <span>Supplier / Vendor *</span>
                    {creationMethod === "Comparative Statement" && (
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold flex items-center gap-0.5">
                        <Lock className="size-2.5" /> CS Locked
                      </span>
                    )}
                  </label>
                  {creationMethod === "Comparative Statement" ? (
                    <div className="w-full h-8.5 px-3 bg-muted/50 border border-border/80 rounded-lg text-xs font-semibold flex items-center justify-between text-foreground cursor-not-allowed">
                      <span className="truncate">{currentSupplier.vendorName}</span>
                      <Lock className="size-3 text-muted-foreground shrink-0" />
                    </div>
                  ) : isViewMode ? (
                    <input
                      type="text"
                      disabled
                      value={currentSupplier.vendorName}
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-medium text-muted-foreground outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSupplierModalOpen(true)}
                      className="w-full h-8.5 px-3 bg-background border border-border/80 hover:border-blue-500 rounded-lg text-xs text-left font-semibold flex items-center justify-between cursor-pointer transition"
                    >
                      <span className="truncate">{currentSupplier.vendorName}</span>
                      <Search className="size-3.5 text-muted-foreground shrink-0" />
                    </button>
                  )}
                </div>

                {/* Company (Searchable dropdown immediately after Supplier / Vendor) */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">
                    Company {creationMethod !== "Service Requisition" && "*"}
                  </label>
                  <SearchableSelect
                    disabled={isViewMode}
                    value={workLocation}
                    onChange={setWorkLocation}
                    options={
                      creationMethod === "Service Requisition"
                        ? [{ value: "", label: "— Optional / Blank —" }, ...companyOptions]
                        : companyOptions
                    }
                    placeholder="Select Company..."
                    className="h-8.5 rounded-lg text-xs font-medium"
                  />
                </div>

                {/* Area (Dynamically populated based on selected Company) */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">
                    Area
                  </label>
                  <SearchableSelect
                    disabled={isViewMode}
                    value={workArea}
                    onChange={setWorkArea}
                    options={
                      creationMethod === "Service Requisition"
                        ? [{ value: "", label: "— Optional / Blank —" }, ...areaOptions]
                        : areaOptions
                    }
                    placeholder="Select Area..."
                    className="h-8.5 rounded-lg text-xs font-medium"
                  />
                </div>

                {/* Delivery Warehouse (for Purchase Order only) */}
                {docType === "Purchase Order" && (
                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Delivery Warehouse *
                    </label>
                    <select
                      disabled={isViewMode}
                      value={deliveryWarehouse}
                      onChange={(e) => setDeliveryWarehouse(e.target.value)}
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-blue-500 outline-none disabled:opacity-70 cursor-pointer"
                    >
                      {availableWarehouses.map((w) => (
                        <option key={w.id} value={w.storeName}>
                          {w.storeName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Conditional Field for Work Order (Service): Contract Person */}
                {docType === "Work Order" && (
                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Contract Person
                    </label>
                    <SearchableSelect
                      disabled={isViewMode}
                      value={contractPerson}
                      onChange={setContractPerson}
                      options={contractPersonOptions}
                      placeholder="Select Contract Person..."
                      className="h-8.5 rounded-lg text-xs font-medium"
                    />
                  </div>
                )}

                {/* Field 8: Expected Delivery Date / Expected Service Date */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">
                    {docType === "Work Order" ? "Expected Service Date *" : "Expected Delivery Date *"}
                  </label>
                  <input
                    type="date"
                    disabled={isViewMode}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-blue-500 outline-none disabled:opacity-70"
                  />
                </div>

                {/* Currency */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">Currency</label>
                  <select
                    disabled={isViewMode}
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full h-8.5 px-3 bg-background border border-border/80 rounded-lg text-xs font-bold outline-none focus:border-blue-500 disabled:opacity-70 cursor-pointer"
                  >
                    <option value="BDT">BDT (৳)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>

                {/* Field 10: Payment Mode / Terms */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">Payment Mode / Terms</label>
                  <select
                    disabled={isViewMode}
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-blue-500 outline-none disabled:opacity-70 cursor-pointer"
                  >
                    <option value="Credit 30 Days">Credit 30 Days</option>
                    <option value="Credit 60 Days">Credit 60 Days</option>
                    <option value="Credit / LC 90 Days">Credit / LC 90 Days</option>
                    <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
                    <option value="100% Advance Payment">100% Advance Payment</option>
                  </select>
                </div>

                {/* Field 11: Purchase Requisition (Tag PRs) */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground flex items-center justify-between">
                    <span>Purchase Requisition</span>
                    {creationMethod === "Purchase Requisition" && !isViewMode && (
                      <button
                        type="button"
                        onClick={() => setPrSearchOpen(true)}
                        className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
                      >
                        + Tag PRs
                      </button>
                    )}
                  </label>
                  {creationMethod === "Purchase Requisition" ? (
                    <div
                      onClick={() => !isViewMode && setPrSearchOpen(true)}
                      className={`w-full min-h-[34px] px-2.5 py-1 bg-background border border-border/80 rounded-lg text-xs flex flex-wrap items-center gap-1 ${!isViewMode ? "hover:border-blue-500 cursor-pointer" : "cursor-default"
                        }`}
                    >
                      {selectedPRs.length > 0 ? (
                        selectedPRs.map((prNo) => (
                          <span
                            key={prNo}
                            className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-mono font-bold flex items-center gap-1"
                          >
                            {prNo}
                            {!isViewMode && (
                              <X
                                className="size-3 hover:text-rose-500 cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedPRs(selectedPRs.filter((p) => p !== prNo));
                                }}
                              />
                            )}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
                          <Search className="size-3" /> Tag Approved PRs...
                        </span>
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      disabled
                      value="Disabled (Method: Not PR)"
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-medium text-muted-foreground cursor-not-allowed outline-none"
                    />
                  )}
                </div>

                {/* Field 12: Comparative Statement (CS) */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">Comparative Statement (CS)</label>
                  {creationMethod === "Comparative Statement" ? (
                    isViewMode ? (
                      <input
                        type="text"
                        disabled
                        value={selectedCS || "N/A"}
                        className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-mono font-medium text-muted-foreground outline-none"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCsSearchOpen(true)}
                        className="w-full h-8.5 px-3 bg-background border border-border/80 hover:border-blue-500 rounded-lg text-xs text-left font-mono font-semibold flex items-center justify-between cursor-pointer transition"
                      >
                        <span className="truncate">{selectedCS || "Select Approved CS..."}</span>
                        <Search className="size-3.5 text-muted-foreground shrink-0" />
                      </button>
                    )
                  ) : (
                    <input
                      type="text"
                      disabled
                      value="Disabled (Method: Not CS)"
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-medium text-muted-foreground cursor-not-allowed outline-none"
                    />
                  )}
                </div>

                {/* Field 12B: Service Requisition (Immediately after Comparative Statement) */}
                {docType === "Work Order" && (
                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground flex items-center justify-between">
                      <span>Service Requisition</span>
                      {creationMethod === "Service Requisition" && !isViewMode && (
                        <button
                          type="button"
                          onClick={() => setSrSearchOpen(true)}
                          className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
                        >
                          + Tag SRs
                        </button>
                      )}
                    </label>
                    {creationMethod === "Service Requisition" ? (
                      <div
                        onClick={() => !isViewMode && setSrSearchOpen(true)}
                        className={`w-full min-h-[34px] px-2.5 py-1 bg-background border border-border/80 rounded-lg text-xs flex flex-wrap items-center gap-1 ${!isViewMode ? "hover:border-blue-500 cursor-pointer" : "cursor-default"
                          }`}
                      >
                        {selectedSRs.length > 0 ? (
                          selectedSRs.map((srNo) => (
                            <span
                              key={srNo}
                              className="px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-mono font-bold flex items-center gap-1"
                            >
                              {srNo}
                              {!isViewMode && (
                                <X
                                  className="size-3 hover:text-rose-500 cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const next = selectedSRs.filter((s) => s !== srNo);
                                    setSelectedSRs(next);
                                    populateItemsFromSRs(next);
                                  }}
                                />
                              )}
                            </span>
                          ))
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            Click to tag Service Requisitions...
                          </span>
                        )}
                      </div>
                    ) : (
                      <input
                        type="text"
                        disabled
                        value="Disabled (Method: Not SR)"
                        className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-medium text-muted-foreground cursor-not-allowed outline-none"
                      />
                    )}
                  </div>
                )}

                {/* Field 13: Job Description / Remarks (Immediately after Service Requisition / Comparative Statement) */}
                <div className={docType === "Work Order" ? "sm:col-span-1 lg:col-span-3" : "sm:col-span-1 lg:col-span-1"}>
                  <label className="block text-xs font-bold mb-1 text-foreground">
                    Job Description / Subject Remarks
                  </label>
                  <input
                    type="text"
                    disabled={isViewMode}
                    placeholder="e.g. IT server room networking hardware procurement and installation"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs outline-none focus:border-blue-500 disabled:opacity-70"
                  />
                </div>
              </div>
            </div>

            {/* ORDER ITEM DETAILS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border/50">
                <div className="flex items-center gap-2">
                  <Layers className="size-4 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-sm font-bold text-foreground">
                    {docType === "Purchase Order" ? "Order Item Details" : "Service / Scope of Work Details"}
                  </h2>
                </div>

                {!isViewMode && (
                  <div className="flex items-center gap-2">
                    {docType === "Purchase Order" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setModalItemQuery("");
                          setItemSearchOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                      >
                        <Plus className="size-3.5" />
                        <span>Add Item from Catalog</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setModalItemQuery("");
                            setItemSearchOpen(true);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                        >
                          <Plus className="size-3.5" />
                          <span>Add Service from Catalog</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Table Container */}
              <div className="rounded-xl border border-border/70 overflow-x-auto">
                {docType === "Purchase Order" ? (
                  <table className="w-full text-left text-xs min-w-[1100px]">
                    <thead className="bg-muted/50 border-b border-border/70 text-[11px] font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="py-2.5 px-3 w-10 text-center">SL</th>
                        {!isViewMode && (
                          <th className="py-2.5 px-2 w-12 text-center" title="Exchange">
                            Exc.
                          </th>
                        )}
                        <th className="py-2.5 px-3 min-w-[200px]">Item Description &amp; Code</th>
                        <th className="py-2.5 px-3 min-w-[140px]">Specification</th>
                        <th className="py-2.5 px-3 w-28">Brand / Origin</th>
                        <th className="py-2.5 px-3 text-center w-20">SKU UOM</th>
                        <th className="py-2.5 px-3 text-center w-24">Market Unit (MU)</th>
                        <th className="py-2.5 px-3 min-w-[150px]">Conversion</th>
                        <th className="py-2.5 px-3 text-right w-24">Order Qty</th>
                        <th className="py-2.5 px-3 text-right w-28">Base Qty</th>
                        <th className="py-2.5 px-3 min-w-[110px] w-28 text-right">Unit Price (৳)</th>
                        <th className="py-2.5 px-3 text-right w-20">Discount (৳)</th>
                        <th className="py-2.5 px-3 text-center min-w-[95px] w-24">VAT Type</th>
                        <th className="py-2.5 px-3 text-right min-w-[115px] w-28">
                          <div className="flex flex-col items-end gap-0.5">
                            <span>VAT (%)</span>
                            <label className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-blue-700 dark:text-blue-300 normal-case cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={vatDeductGlobal}
                                disabled={isViewMode}
                                onChange={(e) => handleToggleGlobalVatDeduct(e.target.checked)}
                                className="size-3 accent-blue-600 rounded cursor-pointer disabled:opacity-60"
                              />
                              <span>VAT Deduct</span>
                            </label>
                          </div>
                        </th>
                        <th className="py-2.5 px-3 text-right min-w-[115px] w-28">
                          <div className="flex flex-col items-end gap-0.5">
                            <span>Tax (%)</span>
                            <label className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-amber-700 dark:text-amber-300 normal-case select-none">
                              <input
                                type="checkbox"
                                checked={true}
                                disabled
                                readOnly
                                className="size-3 accent-amber-600 rounded cursor-not-allowed"
                              />
                              <span>TAX Deduct</span>
                            </label>
                          </div>
                        </th>
                        <th className="py-2.5 px-3 text-right min-w-[105px] w-28">Other Charges (৳)</th>
                        <th className="py-2.5 px-3 text-right min-w-[115px] w-28">Item Amount (৳)</th>
                        <th className="py-2.5 px-3 text-right w-28">Total (৳)</th>
                        {!isViewMode && <th className="py-2.5 px-3 text-center w-14">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {poItems.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-muted/30">
                          <td className="py-2 px-3 text-center font-mono font-bold text-muted-foreground">
                            {idx + 1}
                          </td>
                          {!isViewMode && (
                            <td className="py-2 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  setExchangeSearchQuery("");
                                  setExchangeCategoryFilter("All");
                                  setExchangeTargetRow({
                                    type: "PO",
                                    rowId: item.id,
                                    currentItemCode: item.itemCode,
                                    currentItemName: item.itemName,
                                  });
                                }}
                                className="size-5 mx-auto rounded bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-[10px] font-bold flex items-center justify-center cursor-pointer transition border border-indigo-300 shrink-0"
                                title={`Exchange item for ${item.itemName} (E)`}
                              >
                                E
                              </button>
                            </td>
                          )}
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-1.5">
                              <div className="font-bold text-foreground">{item.itemName}</div>
                              <button
                                type="button"
                                onClick={() =>
                                  setHistoryModalItem({
                                    itemCode: item.itemCode,
                                    itemName: item.itemName,
                                    specification: item.specification,
                                    uom: item.marketUnit || item.uom,
                                    unitPrice: item.unitPrice,
                                  })
                                }
                                className="size-5 rounded bg-amber-100 hover:bg-amber-200 text-amber-800 text-[10px] font-bold flex items-center justify-center cursor-pointer transition border border-amber-300 shrink-0"
                                title={`View purchase price history for ${item.itemName} (H)`}
                              >
                                H
                              </button>
                            </div>
                            <div className="text-[10px] text-muted-foreground font-mono">{item.itemCode}</div>
                          </td>
                          <td className="py-2 px-3 text-[11px] text-muted-foreground max-w-[200px] truncate" title={item.specification}>
                            {item.specification}
                          </td>
                          <td className="py-2 px-3 text-[11px] text-muted-foreground whitespace-nowrap">
                            {item.brand} / {item.origin}
                          </td>
                          <td className="py-2 px-3 text-center font-mono font-bold text-foreground">
                            {item.uom}
                          </td>
                          <td className="py-2 px-2 text-center">
                            {isViewMode ? (
                              <span className="font-bold text-blue-600 dark:text-blue-400">{item.marketUnit || item.uom}</span>
                            ) : (
                              <select
                                value={item.marketUnit || item.uom}
                                onChange={(e) => handleUpdatePoItem(item.id, "marketUnit", e.target.value)}
                                className="w-full h-7 px-1.5 bg-background border border-border/80 rounded-md text-xs font-bold text-blue-600 dark:text-blue-400 outline-none focus:border-blue-500 cursor-pointer"
                              >
                                {DEFAULT_UOMS.map((u) => (
                                  <option key={u.id} value={u.uomCode}>
                                    {u.uomCode}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td className="py-2 px-2">
                            {isViewMode ? (
                              <span className="font-mono text-[11px]">
                                1 {item.marketUnit || item.uom} = {item.conversionFactor ?? 1} {item.uom}
                              </span>
                            ) : (
                              <div className="flex items-center gap-1 font-mono text-[11px] whitespace-nowrap bg-muted/30 p-1 rounded-md border border-border/60">
                                <span className="font-semibold text-foreground">1 {item.marketUnit || item.uom} =</span>
                                <input
                                  type="number"
                                  min="0.001"
                                  step="any"
                                  value={item.conversionFactor ?? 1}
                                  onChange={(e) => handleUpdatePoItem(item.id, "conversionFactor", parseFloat(e.target.value) || 1)}
                                  className="w-12 h-6 px-1 text-center font-bold font-mono bg-background border border-border/80 rounded text-[11px] outline-none focus:border-blue-500"
                                />
                                <span className="text-muted-foreground font-semibold">{item.uom}</span>
                              </div>
                            )}
                          </td>
                          <td className="py-2 px-2">
                            {isViewMode ? (
                              <div className="text-right font-mono font-bold">
                                {formatOrderQtyDisplay(item.orderedQuantity || 0, 4).toLocaleString(undefined, {
                                  maximumFractionDigits: 4,
                                })}{" "}
                                {item.marketUnit || item.uom}
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={formatOrderQtyDisplay(item.orderedQuantity || 0, 4)}
                                  onChange={(e) => handleUpdatePoItem(item.id, "orderedQuantity", parseFloat(e.target.value) || 0)}
                                  className="w-24 h-7 px-2 bg-background border border-border/80 rounded-md text-xs font-mono font-bold text-left overflow-x-auto outline-none focus:border-blue-500"
                                />
                                <span className="text-[11px] text-muted-foreground font-semibold whitespace-nowrap">
                                  {item.marketUnit || item.uom}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="py-2 px-2 text-right">
                            {!isViewMode && creationMethod === "Direct Purchase Order / Work Order" ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={
                                    item.equivalentBaseQty ??
                                    mulExact(item.orderedQuantity || 0, item.conversionFactor || 1)
                                  }
                                  onChange={(e) =>
                                    handleUpdatePoItem(
                                      item.id,
                                      "equivalentBaseQty",
                                      parseFloat(e.target.value) || 0
                                    )
                                  }
                                  className="w-24 h-7 px-2 bg-background border border-border/80 rounded-md text-xs font-mono font-bold text-right outline-none focus:border-blue-500"
                                />
                                <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold whitespace-nowrap">
                                  {item.uom}
                                </span>
                              </div>
                            ) : (
                              <div className="font-mono font-black text-xs text-foreground whitespace-nowrap">
                                {(
                                  item.equivalentBaseQty ??
                                  mulExact(item.orderedQuantity || 0, item.conversionFactor || 1)
                                ).toLocaleString(undefined, { maximumFractionDigits: 9 })}{" "}
                                <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold">{item.uom}</span>
                              </div>
                            )}
                          </td>
                          <td className="py-2 px-2 min-w-[110px] w-28">
                            {isViewMode ? (
                              <div className="text-right font-mono font-semibold">৳{(item.unitPrice || 0).toLocaleString()}</div>
                            ) : (
                              <>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={item.unitPrice}
                                  onChange={(e) => handleUpdatePoItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                                  className="w-full h-7 px-2 bg-background border border-border/80 rounded-md text-xs font-mono text-right font-bold outline-none focus:border-blue-500"
                                />
                                <div className="text-[10px] text-muted-foreground font-medium text-right mt-0.5 truncate">
                                  ৳ / {item.marketUnit || item.uom}
                                </div>
                              </>
                            )}
                          </td>
                          <td className="py-2 px-2">
                            {isViewMode ? (
                              <div className="text-right font-mono">৳{(item.discount || 0).toLocaleString()}</div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={item.discount}
                                onChange={(e) => handleUpdatePoItem(item.id, "discount", parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 bg-background border border-border/80 rounded-md text-xs font-mono text-right outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-2 min-w-[95px] w-24">
                            {isViewMode ? (
                              <div className="text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  ((item as any).vatTaxType || "Exclude") === "Include"
                                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                    : "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                                }`}>
                                  {(item as any).vatTaxType || "Exclude"}
                                </span>
                              </div>
                            ) : (
                              <select
                                value={(item as any).vatTaxType || "Exclude"}
                                onChange={(e) => handleUpdatePoItem(item.id, "vatTaxType" as any, e.target.value as VatTaxCalculationType)}
                                className="w-full h-7 px-1.5 bg-background border border-border/80 rounded-md text-[11px] font-semibold outline-none focus:border-blue-500"
                              >
                                <option value="Exclude">Exclude</option>
                                <option value="Include">Include</option>
                              </select>
                            )}
                          </td>
                          <td className="py-2 px-2 min-w-[95px] w-24">
                            {isViewMode ? (
                              <div className="text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                                {item.vatRate}%
                              </div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                value={item.vatRate}
                                onChange={(e) => handleUpdatePoItem(item.id, "vatRate", parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 bg-background border border-border/80 rounded-md text-xs font-mono text-right font-bold text-blue-600 dark:text-blue-400 outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-2 min-w-[95px] w-24">
                            {isViewMode ? (
                              <div className="text-right font-mono font-bold text-amber-600 dark:text-amber-400">
                                {item.taxRate || 0}%
                              </div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                value={item.taxRate ?? 0}
                                onChange={(e) => handleUpdatePoItem(item.id, "taxRate" as any, parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 bg-background border border-border/80 rounded-md text-xs font-mono text-right font-bold text-amber-600 dark:text-amber-400 outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-2 min-w-[105px] w-28">
                            {isViewMode ? (
                              <div className="text-right font-mono font-semibold text-foreground">
                                ৳{((item as any).otherCharges || 0).toLocaleString()}
                              </div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={(item as any).otherCharges ?? 0}
                                onChange={(e) => handleUpdatePoItem(item.id, "otherCharges" as any, parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 bg-background border border-border/80 rounded-md text-xs font-mono text-right font-semibold outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            ৳{Math.max(
                              0,
                              subExact(
                                mulExact(
                                  item.equivalentBaseQty ??
                                    mulExact(item.orderedQuantity || 0, Math.max(1e-9, Number(item.conversionFactor) || 1)),
                                  item.unitPrice || 0
                                ),
                                item.discount || 0
                              )
                            ).toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-foreground whitespace-nowrap">
                            ৳{item.lineTotal.toLocaleString()}
                          </td>
                          {!isViewMode && (
                            <td className="py-2 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemovePoItem(item.id)}
                                className="p-1 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                                title="Remove Item"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}

                      {poItems.length === 0 && (
                        <tr>
                          <td colSpan={16} className="py-10 text-center text-xs text-muted-foreground">
                            <Package className="size-8 mx-auto text-muted-foreground/40 mb-2" />
                            <p className="font-semibold text-foreground">No Items in Order</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              Click &ldquo;Add Item from Catalog&rdquo; above to select items.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                ) : (
                  /* Work Order Services Table */
                  <table className="w-full text-left text-xs min-w-[900px]">
                    <thead className="bg-muted/50 border-b border-border/70 text-[11px] font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="py-2.5 px-3 w-10 text-center">SL</th>
                        {!isViewMode && (
                          <th className="py-2.5 px-2 w-12 text-center" title="Exchange">
                            Exc.
                          </th>
                        )}
                        <th className="py-2.5 px-3 min-w-[200px]">Service / Work Name</th>
                        <th className="py-2.5 px-3 min-w-[220px]">Specification</th>
                        <th className="py-2.5 px-3 text-center w-20">UOM</th>
                        <th className="py-2.5 px-3 text-right w-24">Work Qty</th>
                        <th className="py-2.5 px-3 text-right min-w-[110px] w-28">Unit Rate (৳)</th>
                        <th className="py-2.5 px-3 text-center min-w-[95px] w-24">VAT Type</th>
                        <th className="py-2.5 px-3 text-right min-w-[115px] w-28">
                          <div className="flex flex-col items-end gap-0.5">
                            <span>VAT (%)</span>
                            <label className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-blue-700 dark:text-blue-300 normal-case cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={vatDeductGlobal}
                                disabled={isViewMode}
                                onChange={(e) => handleToggleGlobalVatDeduct(e.target.checked)}
                                className="size-3 accent-blue-600 rounded cursor-pointer disabled:opacity-60"
                              />
                              <span>VAT Deduct</span>
                            </label>
                          </div>
                        </th>
                        <th className="py-2.5 px-3 text-right min-w-[115px] w-28">
                          <div className="flex flex-col items-end gap-0.5">
                            <span>Tax (%)</span>
                            <label className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-amber-700 dark:text-amber-300 normal-case select-none">
                              <input
                                type="checkbox"
                                checked={true}
                                disabled
                                readOnly
                                className="size-3 accent-amber-600 rounded cursor-not-allowed"
                              />
                              <span>TAX Deduct</span>
                            </label>
                          </div>
                        </th>
                        <th className="py-2.5 px-3 text-right min-w-[100px] w-24">Other Charges (৳)</th>
                        <th className="py-2.5 px-3 text-right min-w-[115px] w-28">Item Amount (৳)</th>
                        <th className="py-2.5 px-3 text-right w-28">Total (৳)</th>
                        {!isViewMode && <th className="py-2.5 px-3 text-center w-14">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {woItems.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-muted/30">
                          <td className="py-2 px-3 text-center font-mono font-bold text-muted-foreground">
                            {idx + 1}
                          </td>
                          {!isViewMode && (
                            <td className="py-2 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  setExchangeSearchQuery("");
                                  setExchangeCategoryFilter("All");
                                  setExchangeTargetRow({
                                    type: "WO",
                                    rowId: item.id,
                                    currentItemCode: item.serviceCode,
                                    currentItemName: item.serviceName,
                                  });
                                }}
                                className="size-5 mx-auto rounded bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-[10px] font-bold flex items-center justify-center cursor-pointer transition border border-indigo-300 shrink-0"
                                title={`Exchange item for ${item.serviceName} (E)`}
                              >
                                E
                              </button>
                            </td>
                          )}
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-1.5">
                              {isViewMode ? (
                                <div className="font-bold text-foreground">{item.serviceName}</div>
                              ) : (
                                <input
                                  type="text"
                                  readOnly
                                  disabled
                                  value={item.serviceName}
                                  title="Service / Work Name is read-only once selected"
                                  className="w-full h-7 px-2 bg-muted/50 border border-border/80 rounded-md text-xs font-bold text-foreground cursor-not-allowed outline-none select-none"
                                />
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setHistoryModalItem({
                                    itemCode: item.serviceCode,
                                    itemName: item.serviceName,
                                    specification: item.specification,
                                    uom: item.uom,
                                    unitPrice: item.unitRate,
                                  })
                                }
                                className="size-5 rounded bg-amber-100 hover:bg-amber-200 text-amber-800 text-[10px] font-bold flex items-center justify-center cursor-pointer transition border border-amber-300 shrink-0"
                                title={`View purchase price history for ${item.serviceName} (H)`}
                              >
                                H
                              </button>
                            </div>
                            <div className="text-[10px] text-muted-foreground font-mono">{item.serviceCode}</div>
                          </td>
                          <td className="py-2 px-3">
                            {isViewMode ? (
                              <div className="text-muted-foreground text-xs">{item.workDescription}</div>
                            ) : (
                              <input
                                type="text"
                                value={item.workDescription}
                                onChange={(e) => handleUpdateWoItem(item.id, "workDescription", e.target.value)}
                                placeholder="Specification"
                                className="w-full h-7 px-2 bg-background border border-border/80 rounded-md text-xs outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-2 text-center">
                            <span className="inline-block font-mono font-bold text-foreground text-xs px-2.5 py-1 bg-muted/40 rounded border border-border/60">
                              {item.uom}
                            </span>
                          </td>
                          <td className="py-2 px-2">
                            {isViewMode ? (
                              <div className="text-right font-mono font-bold">{item.workOrderQuantity}</div>
                            ) : (
                              <input
                                type="number"
                                min="1"
                                value={item.workOrderQuantity}
                                onChange={(e) => handleUpdateWoItem(item.id, "workOrderQuantity", parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 text-right bg-background border border-border/80 rounded-md text-xs font-mono font-bold outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-2">
                            {isViewMode ? (
                              <div className="text-right font-mono">৳{(item.unitRate || 0).toLocaleString()}</div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                value={item.unitRate}
                                onChange={(e) => handleUpdateWoItem(item.id, "unitRate", parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 text-right bg-background border border-border/80 rounded-md text-xs font-mono outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-2 min-w-[95px] w-24">
                            {isViewMode ? (
                              <div className="text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  ((item as any).vatTaxType || "Exclude") === "Include"
                                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                    : "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                                }`}>
                                  {(item as any).vatTaxType || "Exclude"}
                                </span>
                              </div>
                            ) : (
                              <select
                                value={(item as any).vatTaxType || "Exclude"}
                                onChange={(e) => handleUpdateWoItem(item.id, "vatTaxType" as any, e.target.value as VatTaxCalculationType)}
                                className="w-full h-7 px-1.5 bg-background border border-border/80 rounded-md text-[11px] font-semibold outline-none focus:border-blue-500"
                              >
                                <option value="Exclude">Exclude</option>
                                <option value="Include">Include</option>
                              </select>
                            )}
                          </td>
                          <td className="py-2 px-2 min-w-[95px] w-24">
                            {isViewMode ? (
                              <div className="text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                                {item.vatRate}%
                              </div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={item.vatRate ?? 5}
                                onChange={(e) => handleUpdateWoItem(item.id, "vatRate", parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 text-right bg-background border border-border/80 rounded-md text-xs font-mono font-bold text-blue-600 outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-2 min-w-[95px] w-24">
                            {isViewMode ? (
                              <div className="text-right font-mono font-bold text-amber-600 dark:text-amber-400">
                                {item.taxRate ?? 0}%
                              </div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={item.taxRate ?? 0}
                                onChange={(e) => handleUpdateWoItem(item.id, "taxRate", parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 text-right bg-background border border-border/80 rounded-md text-xs font-mono font-bold text-amber-600 outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-2">
                            {isViewMode ? (
                              <div className="text-right font-mono font-semibold text-foreground">
                                ৳{((item as any).otherCharges || 0).toLocaleString()}
                              </div>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={(item as any).otherCharges ?? 0}
                                onChange={(e) => handleUpdateWoItem(item.id, "otherCharges" as any, parseFloat(e.target.value) || 0)}
                                className="w-full h-7 px-2 text-right bg-background border border-border/80 rounded-md text-xs font-mono font-semibold outline-none focus:border-blue-500"
                              />
                            )}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            ৳{mulExact(item.workOrderQuantity || 0, item.unitRate || 0).toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-foreground">
                            ৳{item.lineTotal.toLocaleString()}
                          </td>
                          {!isViewMode && (
                            <td className="py-2 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveWoItem(item.id)}
                                className="p-1 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                      {woItems.length === 0 && (
                        <tr>
                          <td colSpan={12} className="py-10 text-center text-xs text-muted-foreground">
                            No Service items added. Click &ldquo;Add Service Line&rdquo; to start.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Financial Summary Card */}
              <div className="p-4 rounded-xl border border-border/80 bg-muted/20 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground font-medium">
                  <span className="font-semibold text-foreground">
                    Line Items: <strong className="text-blue-600 dark:text-blue-400 font-mono">{docType === "Purchase Order" ? poItems.length : woItems.length}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Item Total: <strong className="text-foreground font-mono">৳{((activeTotals as any).itemTotal || 0).toLocaleString()}</strong>
                  </span>
                  <span>•</span>
                  <span className="text-rose-600 dark:text-rose-400">
                    Discount: <strong className="font-mono">-৳{activeTotals.discount.toLocaleString()}</strong>
                  </span>
                  <span>•</span>
                  <span className="text-blue-600 dark:text-blue-400">
                    Total VAT Amount: <strong className="font-mono">৳{activeTotals.vat.toLocaleString()}</strong>
                  </span>
                  <span>•</span>
                  <span className="text-amber-600 dark:text-amber-400">
                    Total TAX Amount: <strong className="font-mono">৳{((activeTotals as any).tax || 0).toLocaleString()}</strong>
                  </span>
                  <span>•</span>
                  <span className="text-sky-700 dark:text-sky-300">
                    VAT Deduct: <strong className="font-mono">৳{((activeTotals as any).vatDeductTotal || 0).toLocaleString()}</strong>
                  </span>
                  <span>•</span>
                  <span className="text-orange-700 dark:text-orange-300">
                    TAX Deduct: <strong className="font-mono">৳{((activeTotals as any).taxDeductTotal || 0).toLocaleString()}</strong>
                  </span>
                  <span>•</span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    Other Charges: <strong className="font-mono">+৳{(activeTotals as any).otherCharges?.toLocaleString() || 0}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-foreground text-xs uppercase tracking-wider">Grand Total ({currency}):</span>
                  <span className="font-mono text-base font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-xl border border-emerald-500/20">
                    ৳{activeTotals.grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* TERMS & CONDITIONS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border/50">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="size-4 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-sm font-bold text-foreground">Terms &amp; Conditions</h2>
                </div>

                {!isViewMode && (
                  <button
                    type="button"
                    onClick={() => setNewTemplateModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/80 bg-card hover:bg-muted text-foreground text-xs font-bold transition cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                    <span>New Template</span>
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">
                    Select Template
                  </label>
                  <select
                    disabled={isViewMode}
                    value={selectedTncKey}
                    onChange={(e) => handleTncSelect(e.target.value)}
                    className="w-full sm:w-80 h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-blue-500 outline-none disabled:opacity-70 cursor-pointer"
                  >
                    {Object.keys(tncTemplates).map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">
                    Template Conditions &amp; Description *
                  </label>
                  <textarea
                    rows={5}
                    disabled={isViewMode}
                    value={tncText}
                    onChange={(e) => setTncText(e.target.value)}
                    placeholder="Enter detailed terms, delivery obligations, payment conditions, penalty clauses..."
                    className="w-full p-3 rounded-xl border border-border/80 bg-background text-xs font-mono leading-relaxed outline-none focus:border-blue-500 disabled:opacity-70 resize-y"
                  />
                </div>
              </div>
            </div>

            {/* ORDER ATTACHMENTS (OPTIONAL) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border/50">
                <div className="flex items-center gap-2">
                  <Paperclip className="size-4 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-sm font-bold text-foreground">Supporting Attachments</h2>
                </div>

                <DocumentStorageAttachmentControl
                  attachments={attachments.map((a) => ({
                    id: a.id,
                    title: a.documentName || a.fileName,
                    fileName: a.fileName,
                    fileSize: a.fileSize,
                    note: a.description,
                  }))}
                  onChange={(next) =>
                    setAttachments(
                      next.map((a) => ({
                        id: a.id,
                        documentType: "Supporting Document",
                        documentName: a.title || a.fileName,
                        fileName: a.fileName,
                        fileSize: a.fileSize || "1.0 MB",
                        description: a.note || "",
                      }))
                    )
                  }
                  readOnly={isViewMode}
                  modalTitle="Document Storage — Material Receive Attachments"
                  referenceText={`${docType}: ${orderNumber}`}
                  uploadedByDefault={prepareBy}
                />
              </div>

              {attachments.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No supporting documents attached.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="p-3 rounded-xl border border-border/80 bg-muted/20 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="size-4 text-blue-600 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-foreground truncate">{att.fileName}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {att.fileSize || "1.2 MB"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toast.info(`Viewing ${att.fileName}`)}
                          className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                          title="Download / View"
                        >
                          <Download className="size-3.5" />
                        </button>
                        {!isViewMode && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachment(att.id)}
                            className="p-1 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 cursor-pointer"
                            title="Remove"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BOTTOM ACTIONS (Matching PR exactly) */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/70">
              <button
                type="button"
                onClick={() => navigate({ to: "/procurement-po-list" })}
                className="px-4 py-2 rounded-xl border border-border/80 bg-card hover:bg-muted text-foreground text-xs font-bold transition cursor-pointer"
              >
                {isViewMode ? "Close" : "Back to Order List"}
              </button>

              {!isViewMode && (
                <>
                  <button
                    type="button"
                    onClick={() => handleSubmitOrder(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-400 text-xs font-bold transition cursor-pointer"
                  >
                    <Save className="size-4" />
                    <span>Save as Draft</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSubmitOrder(false)}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    <CheckCircle2 className="size-4" />
                    <span>Submit for Approval</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* ============================================================== */}
      {/* 2 & 3. MULTIPLE PR SELECTION MODAL (APPROVED ONLY & REMAINING ITEMS) */}
      {/* ============================================================== */}
      {prSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-card border border-border rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="p-4 border-b border-border flex justify-between items-center bg-slate-50/70 dark:bg-slate-900/70">
              <div className="flex items-center gap-2">
                <Package className="size-5 text-blue-600" />
                <div>
                  <h3 className="text-sm font-bold text-foreground">Tag Approved Purchase Requisitions</h3>
                  <p className="text-[11px] text-muted-foreground">
                    Only approved PRs with unconsumed items are displayed.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPrSearchOpen(false)}
                className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search PR No, item name, department..."
                  value={modalPrQuery}
                  onChange={(e) => setModalPrQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-muted/40 border border-border rounded-xl outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-2">
              {availableApprovedPRs
                .filter((pr) => {
                  if (!modalPrQuery.trim()) return true;
                  const q = modalPrQuery.toLowerCase();
                  return (
                    pr.prNumber.toLowerCase().includes(q) ||
                    pr.department.toLowerCase().includes(q) ||
                    pr.remainingItems.some((it) => it.itemName.toLowerCase().includes(q) || it.itemCode.toLowerCase().includes(q))
                  );
                })
                .map((pr) => {
                  const isChecked = selectedPRs.includes(pr.prNumber);
                  return (
                    <div
                      key={pr.prNumber}
                      onClick={() => {
                        if (isChecked) {
                          setSelectedPRs(selectedPRs.filter((p) => p !== pr.prNumber));
                        } else {
                          setSelectedPRs([...selectedPRs, pr.prNumber]);
                        }
                      }}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between ${isChecked
                        ? "bg-blue-50/80 dark:bg-blue-950/40 border-blue-500"
                        : "bg-muted/10 border-border hover:bg-muted/30"
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => { }}
                          className="size-4 accent-blue-600 rounded cursor-pointer shrink-0"
                        />
                        <div>
                          <div className="font-mono font-bold text-foreground flex items-center gap-2">
                            {pr.prNumber}
                            <span className="text-[10px] font-sans font-medium text-muted-foreground">
                              ({pr.prDate})
                            </span>
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {pr.department} • Requested by: {pr.requestedBy}
                          </div>
                        </div>
                      </div>

                      {/* 2. Show Number of Items instead of amount */}
                      <div className="text-right">
                        <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                          {pr.remainingItemsCount} Item(s) Available
                        </span>
                        <span className="text-[10px] text-muted-foreground block mt-0.5">
                          {pr.totalItemsCount - pr.remainingItemsCount} item(s) consumed
                        </span>
                      </div>
                    </div>
                  );
                })}

              {availableApprovedPRs.length === 0 && (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No approved PRs with unconsumed items available.
                </div>
              )}
            </div>

            <div className="p-4 border-t border-border flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={() => {
                  setPrSearchOpen(false);
                  populateItemsFromPRs(selectedPRs);
                }}
                className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Apply Selection ({selectedPRs.length} PRs Tagged)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2 & 3. COMPARATIVE STATEMENT (CS) SEARCH MODAL */}
      {/* Displays: CS ID, Date, Supplier, Amount */}
      {/* ============================================================== */}
      {csSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="p-4 border-b border-border flex justify-between items-center bg-slate-50/70 dark:bg-slate-900/70">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="size-5 text-purple-600" />
                <h3 className="text-sm font-bold text-foreground">Select Approved Comparative Statement (CS)</h3>
              </div>
              <button
                type="button"
                onClick={() => setCsSearchOpen(false)}
                className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search CS ID, Supplier name..."
                  value={modalCsQuery}
                  onChange={(e) => setModalCsQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-muted/40 border border-border rounded-xl outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-2 text-xs">
              {availableApprovedCSs
                .filter((cs) => {
                  if (!modalCsQuery.trim()) return true;
                  const q = modalCsQuery.toLowerCase();
                  return (
                    cs.csNumber.toLowerCase().includes(q) ||
                    (cs.recommendedSupplierName && cs.recommendedSupplierName.toLowerCase().includes(q))
                  );
                })
                .map((cs) => {
                  const supplierName = cs.recommendedSupplierName || cs.suppliers?.[0]?.supplierName || "Awarded Supplier";
                  const amount = cs.recommendedAmount || cs.totalEstimatedValue || 0;
                  const isSelected = selectedCS === cs.csNumber;

                  return (
                    <div
                      key={cs.csNumber}
                      onClick={() => {
                        setSelectedCS(cs.csNumber);
                        setCsSearchOpen(false);
                        populateItemsFromCS(cs.csNumber);
                        toast.success(`Selected CS ${cs.csNumber}. Supplier locked.`);
                      }}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${isSelected
                        ? "bg-purple-50/80 dark:bg-purple-950/40 border-purple-500"
                        : "bg-muted/10 border-border hover:bg-muted/30"
                        }`}
                    >
                      <div className="space-y-1">
                        {/* 2. CS ID, Date, Supplier, Amount */}
                        <div className="font-mono font-bold text-foreground flex items-center gap-2">
                          <span>{cs.csNumber}</span>
                          <span className="text-[10px] font-sans font-medium text-muted-foreground">({cs.csDate})</span>
                        </div>
                        <div className="font-semibold text-foreground">Supplier: {supplierName}</div>
                        <div className="text-[10px] text-muted-foreground">{cs.remainingItemsCount} remaining item(s)</div>
                      </div>

                      <div className="text-right">
                        <span className="font-mono font-bold text-emerald-600 block">
                          ৳{amount.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold underline mt-1 block">
                          Select CS
                        </span>
                      </div>
                    </div>
                  );
                })}

              {availableApprovedCSs.length === 0 && (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No approved Comparative Statements with unconsumed items available.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. DEDICATED SEARCHABLE SUPPLIER / VENDOR MODAL */}
      {/* Displays: Supplier Name, Address, Contact Person, Mobile Number */}
      {/* ============================================================== */}
      {supplierModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-card border border-border rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="p-4 border-b border-border flex justify-between items-center bg-slate-50/70 dark:bg-slate-900/70">
              <div className="flex items-center gap-2">
                <Building2 className="size-5 text-blue-600" />
                <div>
                  <h3 className="text-sm font-bold text-foreground">Select Supplier / Vendor</h3>
                  <p className="text-[11px] text-muted-foreground">
                    Search and select registered suppliers from master data.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSupplierModalOpen(false)}
                className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by vendor name, code, contact person, mobile, or address..."
                  value={modalSupplierQuery}
                  onChange={(e) => setModalSupplierQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-muted/40 border border-border rounded-xl outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Supplier Table */}
            <div className="p-4 overflow-y-auto flex-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/80 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border whitespace-nowrap">
                    <th className="py-2.5 px-3 font-bold">Supplier / Vendor Name</th>
                    <th className="py-2.5 px-3 font-bold">Contact Person</th>
                    <th className="py-2.5 px-3 font-bold">Mobile / Phone</th>
                    <th className="py-2.5 px-3 font-bold">Address</th>
                    <th className="py-2.5 px-3 text-center font-bold w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-normal">
                  {availableSuppliers
                    .filter((s) => {
                      if (!modalSupplierQuery.trim()) return true;
                      const q = modalSupplierQuery.toLowerCase();
                      const contactName = s.contactPersonName || (s as any).contactPerson || "";
                      const mobile = s.mobileNumber || (s as any).mobile || "";
                      return (
                        s.vendorName.toLowerCase().includes(q) ||
                        s.vendorCode.toLowerCase().includes(q) ||
                        contactName.toLowerCase().includes(q) ||
                        mobile.toLowerCase().includes(q) ||
                        (s.address && s.address.toLowerCase().includes(q))
                      );
                    })
                    .map((s) => {
                      const isSelected = supplierId === s.id;
                      const contactName = s.contactPersonName || (s as any).contactPerson || "—";
                      const mobile = s.mobileNumber || (s as any).mobile || "—";
                      return (
                        <tr
                          key={s.id}
                          onClick={() => {
                            setSupplierId(s.id);
                            setSupplierModalOpen(false);
                            toast.success(`Selected vendor "${s.vendorName}".`);
                          }}
                          className={`hover:bg-muted/30 transition cursor-pointer ${isSelected ? "bg-blue-50/70 dark:bg-blue-950/40" : ""
                            }`}
                        >
                          <td className="py-2.5 px-3 font-bold text-foreground">
                            {s.vendorName}
                          </td>
                          <td className="py-2.5 px-3 text-foreground">
                            <span className="font-semibold block">{contactName}</span>
                            <span className="text-[10px] text-muted-foreground">{s.designation}</span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-muted-foreground">
                            {mobile}
                          </td>
                          <td className="py-2.5 px-3 text-muted-foreground max-w-[220px] truncate" title={s.address}>
                            {s.address}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSupplierId(s.id);
                                setSupplierModalOpen(false);
                                toast.success(`Selected vendor "${s.vendorName}".`);
                              }}
                              className={`h-7 px-3 text-[11px] font-bold rounded-lg cursor-pointer transition shadow-2xs whitespace-nowrap shrink-0 ${isSelected
                                ? "bg-emerald-600 text-white"
                                : "bg-blue-600 hover:bg-blue-700 text-white"
                                }`}
                            >
                              {isSelected ? "Selected" : "Select"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                  {availableSuppliers.filter((s) => {
                    if (!modalSupplierQuery.trim()) return true;
                    const q = modalSupplierQuery.toLowerCase();
                    const contactName = s.contactPersonName || (s as any).contactPerson || "";
                    const mobile = s.mobileNumber || (s as any).mobile || "";
                    return (
                      s.vendorName.toLowerCase().includes(q) ||
                      s.vendorCode.toLowerCase().includes(q) ||
                      contactName.toLowerCase().includes(q) ||
                      mobile.toLowerCase().includes(q) ||
                      (s.address && s.address.toLowerCase().includes(q))
                    );
                  }).length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-xs text-muted-foreground">
                          No suppliers found matching your query &ldquo;{modalSupplierQuery}&rdquo;.
                        </td>
                      </tr>
                    )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. ADD ITEM FROM CATALOG MODAL */}
      {/* Displays: Item Name, Item Code, Specification, Brand, Origin, UOM */}
      {/* NO ITEM PRICE SHOWN! DUPLICATES NOT ALLOWED! */}
      {/* ============================================================== */}
      {itemSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-card border border-border rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="p-4 border-b border-border flex justify-between items-center bg-slate-50/70 dark:bg-slate-900/70">
              <div className="flex items-center gap-2">
                <Package className="size-5 text-blue-600" />
                <div>
                  <h3 className="text-sm font-bold text-foreground">Add Item from Catalog</h3>
                  <p className="text-[11px] text-muted-foreground">
                    Items sourced dynamically based on creation method: <strong className="text-foreground">{creationMethod}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setItemSearchOpen(false)}
                className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search item name, code, specification, brand, origin..."
                  value={modalItemQuery}
                  onChange={(e) => setModalItemQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-muted/40 border border-border rounded-xl outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Catalog Items Table */}
            <div className="p-4 overflow-y-auto flex-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/80 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border whitespace-nowrap">
                    <th className="py-2.5 px-3 font-bold">Item Name</th>
                    <th className="py-2.5 px-3 font-bold">Item Code</th>
                    <th className="py-2.5 px-3 font-bold">Specification</th>
                    <th className="py-2.5 px-3 font-bold">Brand</th>
                    <th className="py-2.5 px-3 font-bold">Origin</th>
                    <th className="py-2.5 px-3 font-bold text-center">UOM</th>
                    <th className="py-2.5 px-3 text-center font-bold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-normal">
                  {filteredCatalogItems.map((it, idx) => {
                    const alreadyAdded = isItemAlreadyAdded(it.itemCode);
                    return (
                      <tr key={idx} className="hover:bg-muted/20 transition">
                        {/* 6. Displays: Item Name, Item Code, Specification, Brand, Origin, UOM */}
                        <td className="py-2.5 px-3 font-bold text-foreground">{it.itemName}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-muted-foreground">{it.itemCode}</td>
                        <td className="py-2.5 px-3 text-[11px] text-muted-foreground max-w-[200px] truncate" title={it.specification}>
                          {it.specification}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground">{it.brand}</td>
                        <td className="py-2.5 px-3 text-muted-foreground">{it.origin}</td>
                        <td className="py-2.5 px-3 text-center font-semibold text-muted-foreground">{it.uom}</td>
                        <td className="py-2.5 px-3 text-center">
                          {alreadyAdded ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed">
                              Already Added
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddPoItem(it)}
                              className="h-7 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] rounded-lg cursor-pointer transition shadow-2xs"
                            >
                              + Add Item
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredCatalogItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-muted-foreground">
                        {creationMethod === "Purchase Requisition" && selectedPRs.length === 0 ? (
                          <span>Please tag at least one Purchase Requisition above to see available items.</span>
                        ) : creationMethod === "Comparative Statement" && !selectedCS ? (
                          <span>Please select a Comparative Statement above to view items.</span>
                        ) : (
                          <span>No unconsumed catalog items found matching your search.</span>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 10. SAVE NEW TERMS & CONDITIONS TEMPLATE MODAL */}
      {/* ============================================================== */}
      {newTemplateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-4 border-b border-border flex justify-between items-center bg-slate-50/70 dark:bg-slate-900/70">
              <h3 className="text-sm font-bold text-foreground">Save / Create Terms Template</h3>
              <button
                type="button"
                onClick={() => setNewTemplateModalOpen(false)}
                className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">Template Name*</label>
                <input
                  type="text"
                  placeholder="e.g. Chemical Import Contract Terms"
                  value={newTncTitle}
                  onChange={(e) => setNewTncTitle(e.target.value)}
                  className="w-full h-9 px-3 bg-muted/40 border border-border rounded-xl text-xs outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">Terms Description*</label>
                <textarea
                  rows={5}
                  placeholder="Enter numbered clauses..."
                  value={newTncContent}
                  onChange={(e) => setNewTncContent(e.target.value)}
                  className="w-full p-3 bg-muted/40 border border-border rounded-xl text-xs font-mono outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="p-4 border-t border-border flex justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={() => setNewTemplateModalOpen(false)}
                className="h-9 px-4 bg-muted/60 hover:bg-muted text-muted-foreground font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveNewTemplate}
                className="h-9 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-xs"
              >
                Save Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Purchase Order / Work Order Landscape Report Modal */}
      <PurchaseOrderReportModal
        isOpen={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        order={currentReportOrder}
      />

      {/* Multiple Categories Alert Modal */}
      {categoryAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-xl shadow-2xl border border-rose-200 max-w-md w-full p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-900">Multiple Categories Restricted</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Company procurement configuration restricts combining items from different categories into a single Purchase Order.
                </p>
                <div className="mt-2.5 p-2.5 rounded-lg bg-rose-50/80 border border-rose-100 text-xs space-y-1">
                  <div>
                    <span className="text-slate-500 font-medium">Current Order Category: </span>
                    <strong className="text-slate-900 font-semibold">{categoryAlert.allowedCategory}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Selected Item: </span>
                    <strong className="text-rose-700 font-semibold">{categoryAlert.attemptedItem}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Item Category: </span>
                    <strong className="text-rose-700 font-semibold">{categoryAlert.attemptedCategory}</strong>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Please select an item belonging to the <strong className="text-slate-700 font-semibold">"{categoryAlert.allowedCategory}"</strong> category, or configure multi-category allowance in Procurement Configuration.
                </p>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setCategoryAlert(null)}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition cursor-pointer"
                  >
                    Understand &amp; Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Item-wise Purchase History Modal */}
      {historyModalItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-background border border-border rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-3.5 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-lg bg-amber-500/15 text-amber-600 flex items-center justify-center font-bold text-xs">
                  H
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Purchase Price History
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    {historyModalItem.itemName} ({historyModalItem.itemCode})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHistoryModalItem(null)}
                className="size-7 rounded-lg hover:bg-muted text-muted-foreground flex items-center justify-center transition"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="text-xs text-muted-foreground">
                Previous purchase order history for this item across approved procurement records:
              </div>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border text-[11px] font-semibold text-muted-foreground">
                      <th className="py-2 px-3 text-left">Supplier Name</th>
                      <th className="py-2 px-3 text-left">Purchase Date</th>
                      <th className="py-2 px-3 text-right">Purchase Quantity</th>
                      <th className="py-2 px-3 text-right">Purchase Rate / Price</th>
                      <th className="py-2 px-3 text-right">Purchase Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {getItemPurchaseHistory(historyModalItem).map((hist, i) => (
                      <tr key={i} className="hover:bg-muted/20">
                        <td className="py-2.5 px-3 font-medium text-foreground">{hist.supplierName}</td>
                        <td className="py-2.5 px-3 text-muted-foreground font-mono">{hist.purchaseDate}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-medium">{hist.purchaseQty} {historyModalItem.uom || "PCS"}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-emerald-600 dark:text-emerald-400 font-bold">৳{hist.purchaseRate.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">৳{hist.purchaseAmount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="px-5 py-3 bg-muted/20 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setHistoryModalItem(null)}
                className="px-4 py-1.5 bg-secondary text-secondary-foreground rounded-lg text-xs font-semibold hover:bg-secondary/80 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tag Approved Service Requisitions Modal */}
      {srSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-card border border-border rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="p-4 border-b border-border flex justify-between items-center bg-slate-50/70 dark:bg-slate-900/70">
              <div>
                <h3 className="text-sm font-bold text-foreground">Tag Service Requisitions</h3>
                <p className="text-[11px] text-muted-foreground">
                  Select one or more Service Requisitions to populate Work Order service items
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSrSearchOpen(false)}
                className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search SR number, department, purpose..."
                  value={modalSrQuery}
                  onChange={(e) => setModalSrQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-muted/40 border border-border rounded-xl outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-2">
              {availableApprovedSRs
                .filter((sr) => {
                  const q = modalSrQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    (sr.prNumber || "").toLowerCase().includes(q) ||
                    (sr.department || "").toLowerCase().includes(q) ||
                    (sr.purpose || "").toLowerCase().includes(q)
                  );
                })
                .map((sr) => {
                  const isTagged = selectedSRs.includes(sr.prNumber);
                  return (
                    <div
                      key={sr.id}
                      onClick={() => {
                        const next = isTagged
                          ? selectedSRs.filter((s) => s !== sr.prNumber)
                          : [...selectedSRs, sr.prNumber];
                        setSelectedSRs(next);
                        populateItemsFromSRs(next);
                      }}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between text-xs ${isTagged
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30"
                        : "border-border hover:bg-muted/30"
                        }`}
                    >
                      <div>
                        <div className="font-mono font-bold text-indigo-700 dark:text-indigo-400">
                          {sr.prNumber} <span className="text-muted-foreground font-sans font-normal">• {sr.department}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                          {sr.purpose}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${isTagged
                          ? "bg-indigo-600 text-white"
                          : "bg-muted text-muted-foreground"
                          }`}
                      >
                        {isTagged ? "Tagged" : "+ Tag"}
                      </span>
                    </div>
                  );
                })}
              {availableApprovedSRs.length === 0 && (
                <div className="py-10 text-center text-xs text-muted-foreground">
                  No approved or submitted Service Requisitions found.
                </div>
              )}
            </div>
            <div className="px-5 py-3 bg-muted/20 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setSrSearchOpen(false)}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                Done ({selectedSRs.length} Selected)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Row-Level Item Exchange Modal */}
      {exchangeTargetRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-card border border-border rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[85vh] overflow-hidden">
            <div className="p-4 border-b border-border flex justify-between items-center bg-slate-50/70 dark:bg-slate-900/70">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-lg bg-indigo-100 text-indigo-800 border border-indigo-300 flex items-center justify-center font-bold text-xs">
                  E
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Exchange Item</h3>
                  <p className="text-[11px] text-muted-foreground">
                    Replace <strong className="text-foreground">{exchangeTargetRow.currentItemName}</strong> ({exchangeTargetRow.currentItemCode}) in this row only
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExchangeTargetRow(null)}
                className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search item name, code, specification, brand, origin..."
                  value={exchangeSearchQuery}
                  onChange={(e) => setExchangeSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-muted/40 border border-border rounded-xl outline-none focus:border-indigo-500"
                />
              </div>
              <select
                value={exchangeCategoryFilter}
                onChange={(e) => setExchangeCategoryFilter(e.target.value)}
                className="h-9 px-3 text-xs bg-muted/40 border border-border rounded-xl outline-none focus:border-indigo-500 min-w-[180px]"
              >
                {exchangeCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/80 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border whitespace-nowrap">
                    <th className="py-2.5 px-3 font-bold">Item Name</th>
                    <th className="py-2.5 px-3 font-bold">Item Code</th>
                    <th className="py-2.5 px-3 font-bold">Category</th>
                    <th className="py-2.5 px-3 font-bold">Specification</th>
                    <th className="py-2.5 px-3 font-bold">Brand</th>
                    <th className="py-2.5 px-3 font-bold text-center">UOM</th>
                    <th className="py-2.5 px-3 text-center font-bold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-normal">
                  {filteredExchangeItems.map((it, idx) => {
                    const isCurrent = it.itemCode === exchangeTargetRow.currentItemCode;
                    const inAnotherRow =
                      exchangeTargetRow.type === "PO"
                        ? poItems.some(
                          (row) => row.id !== exchangeTargetRow.rowId && row.itemCode === it.itemCode
                        )
                        : woItems.some(
                          (row) => row.id !== exchangeTargetRow.rowId && row.serviceCode === it.itemCode
                        );
                    const cat = it.category || it.categoryName || it.itemCategory || "General Items";
                    return (
                      <tr
                        key={`${it.itemCode}-${idx}`}
                        className={`transition ${isCurrent ? "bg-indigo-50/60 dark:bg-indigo-950/20" : "hover:bg-muted/20"}`}
                      >
                        <td className="py-2.5 px-3 font-bold text-foreground">{it.itemName}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-muted-foreground">{it.itemCode}</td>
                        <td className="py-2.5 px-3 text-[11px] text-muted-foreground">{cat}</td>
                        <td className="py-2.5 px-3 text-[11px] text-muted-foreground max-w-[180px] truncate" title={it.specification}>
                          {it.specification || "—"}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground">{it.brand || "OEM"}</td>
                        <td className="py-2.5 px-3 text-center font-semibold text-muted-foreground">{it.uom || "PCS"}</td>
                        <td className="py-2.5 px-3 text-center">
                          {isCurrent ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                              Current
                            </span>
                          ) : inAnotherRow ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed">
                              In Order
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleExchangeItemSelect(it)}
                              className="h-7 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-lg cursor-pointer transition shadow-2xs"
                            >
                              Select
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredExchangeItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-muted-foreground">
                        No catalog items found matching your search or category filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3 bg-muted/20 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setExchangeTargetRow(null)}
                className="px-4 py-1.5 bg-secondary text-secondary-foreground rounded-lg text-xs font-semibold hover:bg-secondary/80 transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
