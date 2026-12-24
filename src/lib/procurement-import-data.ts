import { DocumentStorageAttachment } from "@/components/shared/DocumentStorageAttachmentControl";
import {
  getStoredPurchaseOrders,
  getStoredPoItems,
  DEFAULT_PURCHASE_ORDERS,
  DEFAULT_PO_ITEMS,
  PurchaseOrder,
} from "@/lib/procurement-order-inventory-data";
import {
  getStoredPurchaseRequisitions,
  DEFAULT_PURCHASE_REQUISITIONS,
  PurchaseRequisition,
} from "@/lib/procurement-requisition-data";

export type ImportDocStatus = "Draft" | "Pending" | "Approved" | "Rejected" | "Returned";
export type PISourceType = "Purchase Requisition" | "Purchase Order";
export type LCSourceType = "Import Foreign" | "EPZ" | "Import Local";
export type LCType = "Sight" | "Usance";
export type AllowedStatus = "Allowed" | "Not Allowed";

export const LC_SOURCE_OPTIONS: LCSourceType[] = ["Import Foreign", "EPZ", "Import Local"];

export interface PISourceReference {
  id: string;
  docNo: string;
  date: string;
}

export interface PIApprovalHistoryEntry {
  id: string;
  action: "Submitted" | "Approved" | "Rejected" | "Returned" | "Resubmitted";
  actor: string;
  date: string;
  comments?: string;
}

export interface ProformaInvoiceItem {
  id: string;
  sl: number;
  itemCategory: string;
  itemCode: string;
  itemName: string;
  specification: string;
  brand: string;
  origin: string;
  uom: string;
  marketUnit: string;
  conversion: number;
  orderQty: number;
  baseQty: number;
  unitPrice: number;
  discount: number;
  itemTotal: number;
  sourceDocId?: string;
  sourceDocNo?: string;
}

export interface ProformaInvoice {
  id: string;
  piNumber: string;
  piDate: string;
  lcSource: LCSourceType;
  supplierId: string;
  supplierName: string;
  supplierCountry: string;
  company: string;
  area: string;
  currency: string;
  exchangeRate: number;
  paymentTerms: string;
  incoterms: string;
  portOfLoading: string;
  portOfDischarge: string;
  countryOfOrigin: string;
  countryOfShipment: string;
  expectedShipmentDate: string;
  expectedDeliveryDate: string;
  sourceType: PISourceType;
  sourceRefs: PISourceReference[];
  deliveryWarehouseId: string;
  deliveryWarehouseName: string;
  warehouseAddress: string;
  deliveryInstructions: string;
  items: ProformaInvoiceItem[];
  totalItemAmount: number;
  totalDiscount: number;
  freightCharges: number;
  insurance: number;
  otherCharges: number;
  vatTaxAmount: number;
  totalPiValue: number;
  equivalentBdtAmount: number;
  attachments: DocumentStorageAttachment[];
  termsAndConditions: string;
  remarks: string;
  status: ImportDocStatus;
  submittedBy?: string;
  submissionDate?: string;
  reviewerComments?: string;
  approvalHistory?: PIApprovalHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ImportLCPIRef {
  id: string;
  piNumber: string;
  piDate: string;
  totalPiValue: number;
}

export interface ImportLC {
  id: string;
  lcNumber: string;
  lcDate: string;
  lcSource?: LCSourceType;
  lcType: LCType;
  lcCategory: string;
  lcOpeningBank: string;
  bankBranch: string;
  beneficiarySupplierId: string;
  beneficiarySupplierName: string;
  applicantCompany: string;
  applicantAddress: string;
  company: string;
  area: string;
  deliveryWarehouseId: string;
  deliveryWarehouseName: string;
  warehouseAddress: string;
  currency: string;
  lcValue: number;
  exchangeRate: number;
  piRefs: ImportLCPIRef[];
  primaryPiNumber: string;
  issuingBank: string;
  advisingBank: string;
  negotiatingBank: string;
  beneficiaryBank: string;
  portOfLoading: string;
  portOfDischarge: string;
  countryOfOrigin: string;
  countryOfShipment: string;
  incoterms: string;
  paymentTerms: string;
  shipmentDate: string;
  latestShipmentDate: string;
  expiryDate: string;
  expiryPlace: string;
  partialShipment: AllowedStatus;
  transshipment: AllowedStatus;
  items: ProformaInvoiceItem[];
  piTotalValue: number;
  freightCharges: number;
  insurance: number;
  bankCharges: number;
  otherCharges: number;
  totalLcValue: number;
  equivalentBdtValue: number;
  piDocumentName: string;
  proformaInvoiceCopyName: string;
  insuranceDocumentName: string;
  attachments: DocumentStorageAttachment[];
  termsAndConditions: string;
  remarks: string;
  status: ImportDocStatus;
  createdAt: string;
  updatedAt: string;
}

export const IMPORT_CURRENCIES: Array<{ code: string; name: string; symbol: string; rate: number }> = [
  { code: "USD", name: "United States Dollar", symbol: "$", rate: 122.5 },
  { code: "EUR", name: "Euro", symbol: "€", rate: 133.2 },
  { code: "GBP", name: "British Pound", symbol: "£", rate: 155.4 },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", rate: 17.1 },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", rate: 0.82 },
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", rate: 1.0 },
];

export const INCOTERMS_OPTIONS = [
  "FOB (Free On Board)",
  "CIF (Cost, Insurance & Freight)",
  "CFR (Cost & Freight)",
  "EXW (Ex Works)",
  "FCA (Free Carrier)",
  "DAP (Delivered at Place)",
  "DDP (Delivered Duty Paid)",
];

export const IMPORT_PAYMENT_TERMS = [
  "L/C at Sight",
  "L/C 60 Days Usance",
  "L/C 90 Days Usance",
  "L/C 120 Days Usance",
  "TT Advance 100%",
  "30% TT Advance, 70% Against BL",
  "CAD (Cash Against Documents)",
];

export const LC_CATEGORY_OPTIONS = [
  "Back-to-Back L/C",
  "Cash / Sight L/C (Raw Materials)",
  "Capital Machinery L/C",
  "Deferred / Usance L/C",
  "EDF L/C (Export Development Fund)",
];

export const IMPORT_BANK_OPTIONS = [
  { bank: "Standard Chartered Bank", branch: "Gulshan Corporate Branch, Dhaka" },
  { bank: "HSBC Bangladesh", branch: "Motijheel Main Branch, Dhaka" },
  { bank: "Eastern Bank PLC (EBL)", branch: "Principal Branch, Dilkusha, Dhaka" },
  { bank: "BRAC Bank PLC", branch: "Gulshan Avenue Corporate Branch, Dhaka" },
  { bank: "City Bank PLC", branch: "Trade Finance Center, Motijheel, Dhaka" },
  { bank: "Dutch-Bangla Bank PLC", branch: "Local Office, Motijheel, Dhaka" },
  { bank: "Prime Bank PLC", branch: "Motijheel Corporate Branch, Dhaka" },
];

export const PORT_OF_LOADING_OPTIONS = [
  "Shanghai Port, China",
  "Ningbo Port, China",
  "Qingdao Port, China",
  "Singapore Port, Singapore",
  "Hamburg Port, Germany",
  "Rotterdam Port, Netherlands",
  "Nhava Sheva (JNPT), India",
  "Busan Port, South Korea",
  "Kaohsiung Port, Taiwan",
  "Dhaka EPZ / DEPZ Gate, Bangladesh",
];

export const PORT_OF_DISCHARGE_OPTIONS = [
  "Chattogram Sea Port, Bangladesh",
  "Mongla Sea Port, Bangladesh",
  "Hazrat Shahjalal Int'l Airport, Dhaka",
  "Benapole Land Port, Bangladesh",
  "Kamalapur ICD, Dhaka",
  "PKCL Factory Bonded Warehouse",
];

export const IMPORT_COUNTRY_OPTIONS = [
  "China",
  "Germany",
  "Switzerland",
  "India",
  "Japan",
  "South Korea",
  "Taiwan",
  "Italy",
  "Turkey",
  "United States",
  "United Kingdom",
  "Singapore",
  "Bangladesh",
];

// Rich Import-ready PO & PR source documents (merged with stored POs/PRs for PI Creation)
export interface ImportEligibleSourcePO {
  id: string;
  poNumber: string;
  poDate: string;
  supplierId: string;
  supplierName: string;
  company: string;
  area: string;
  deliveryLocation: string;
  currency: string;
  status: string;
  items: Array<{
    itemCategory: string;
    itemCode: string;
    itemName: string;
    specification: string;
    brand: string;
    origin: string;
    uom: string;
    marketUnit: string;
    conversion: number;
    orderQuantity: number;
    baseQuantity: number;
    unitPrice: number;
    discountAmount: number;
  }>;
}

export interface ImportEligibleSourcePR {
  id: string;
  prNumber: string;
  prDate: string;
  department: string;
  company: string;
  area: string;
  deliveryWarehouse: string;
  status: string;
  items: Array<{
    itemCategory: string;
    itemCode: string;
    itemName: string;
    specification: string;
    brand: string;
    origin: string;
    uom: string;
    marketUnit: string;
    conversion: number;
    requiredQuantity: number;
    estimatedUnitPrice: number;
  }>;
}

export const IMPORT_DEMO_SOURCE_POS: ImportEligibleSourcePO[] = [
  {
    id: "imp-po-1",
    poNumber: "PO-2026-0041",
    poDate: "2026-12-01",
    supplierId: "sup-1",
    supplierName: "Zhejiang Yarn Spinning Machinery Co.",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    deliveryLocation: "PKCL Central Raw Material Warehouse",
    currency: "USD",
    status: "Approved",
    items: [
      {
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-YRN-30-1",
        itemName: "100% Combed Cotton Yarn Ne 30/1",
        specification: "Ring Spun, CSP 2400+, A-Grade Knitting",
        brand: "Zhejiang Gold",
        origin: "China",
        uom: "KG",
        marketUnit: "BAG",
        conversion: 50,
        orderQuantity: 120,
        baseQuantity: 6000,
        unitPrice: 3.45,
        discountAmount: 200,
      },
    ],
  },
  {
    id: "imp-po-2",
    poNumber: "PO-2026-0042",
    poDate: "2026-12-04",
    supplierId: "sup-1",
    supplierName: "Zhejiang Yarn Spinning Machinery Co.",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    deliveryLocation: "PKCL Central Raw Material Warehouse",
    currency: "USD",
    status: "Approved",
    items: [
      {
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-YRN-40-1",
        itemName: "100% Combed Compact Cotton Yarn Ne 40/1",
        specification: "Compact Spun, Low Hairiness, BCI Certified",
        brand: "Zhejiang Gold",
        origin: "China",
        uom: "KG",
        marketUnit: "BAG",
        conversion: 50,
        orderQuantity: 80,
        baseQuantity: 4000,
        unitPrice: 3.95,
        discountAmount: 100,
      },
      {
        itemCategory: "Knitting Spares",
        itemCode: "MCH-NDL-24G",
        itemName: "Groz-Beckert Knitting Needles 24G",
        specification: "High-speed circular knitting cylinder needles",
        brand: "Groz-Beckert",
        origin: "Germany",
        uom: "PCS",
        marketUnit: "BOX",
        conversion: 1000,
        orderQuantity: 15,
        baseQuantity: 15000,
        unitPrice: 0.22,
        discountAmount: 0,
      },
    ],
  },
  {
    id: "imp-po-3",
    poNumber: "PO-2026-0048",
    poDate: "2026-12-08",
    supplierId: "sup-2",
    supplierName: "Apex Textile Chemical & Dyestuffs Ltd",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    deliveryLocation: "PKCL Central Chemical Warehouse",
    currency: "EUR",
    status: "Approved",
    items: [
      {
        itemCategory: "Reactive Dyestuffs",
        itemCode: "CHM-DYE-305",
        itemName: "Levafix Amber CA Gran Reactive Dye",
        specification: "Trichromatic reactive dye for exhaust dyeing, ZDHC Level 3",
        brand: "Dystar",
        origin: "Germany",
        uom: "KG",
        marketUnit: "DRUM",
        conversion: 25,
        orderQuantity: 40,
        baseQuantity: 1000,
        unitPrice: 9.8,
        discountAmount: 120,
      },
    ],
  },
  {
    id: "imp-po-4",
    poNumber: "PO-2026-0055",
    poDate: "2026-12-12",
    supplierId: "sup-3",
    supplierName: "Shima Seiki Spare Parts International",
    company: "Pakiza Spinning Mills Ltd",
    area: "Savar, Dhaka",
    deliveryLocation: "PSML Engineering & Spares Store",
    currency: "USD",
    status: "Approved",
    items: [
      {
        itemCategory: "Knitting Spares",
        itemCode: "MCH-SPR-088",
        itemName: "Servo Drive Controller Board v4.2",
        specification: "OEM Original Replacement Part for Knitting Machine",
        brand: "Shima Seiki",
        origin: "Japan",
        uom: "PCS",
        marketUnit: "BOX",
        conversion: 1,
        orderQuantity: 12,
        baseQuantity: 12,
        unitPrice: 480,
        discountAmount: 0,
      },
    ],
  },
  {
    id: "imp-po-5",
    poNumber: "PO-2026-0061",
    poDate: "2026-12-16",
    supplierId: "sup-4",
    supplierName: "Indorama Synthetics Export Corp.",
    company: "Pakiza Fabrics Ltd",
    area: "Narsingdi",
    deliveryLocation: "PFL Yarn & Fiber Store",
    currency: "USD",
    status: "Draft", // Not eligible for selection
    items: [
      {
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-PLY-150",
        itemName: "Polyester DTY 150D/48F Semi-Dull",
        specification: "AA Grade, Intermingled NIM",
        brand: "Indorama",
        origin: "India",
        uom: "KG",
        marketUnit: "CARTON",
        conversion: 30,
        orderQuantity: 100,
        baseQuantity: 3000,
        unitPrice: 1.65,
        discountAmount: 0,
      },
    ],
  },
];

export const IMPORT_DEMO_SOURCE_PRS: ImportEligibleSourcePR[] = [
  {
    id: "imp-pr-1",
    prNumber: "PR-2026-0118",
    prDate: "2026-12-07",
    department: "Dyeing & Finishing",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    deliveryWarehouse: "PKCL Central Chemical Warehouse",
    status: "Approved",
    items: [
      {
        itemCategory: "Reactive Dyestuffs",
        itemCode: "CHM-DYE-101",
        itemName: "Novacron Deep Black W-NN Reactive Dye",
        specification: "High build-up reactive black powder, wash-fastness grade 4-5",
        brand: "Dystar",
        origin: "Germany",
        uom: "KG",
        marketUnit: "DRUM",
        conversion: 25,
        requiredQuantity: 2000,
        estimatedUnitPrice: 7.2,
      },
      {
        itemCategory: "Reactive Dyestuffs",
        itemCode: "CHM-AUX-204",
        itemName: "Ultravon PRE Wetting & Scouring Agent",
        specification: "Concentrated low-foaming biodegradable non-ionic surfactant",
        brand: "Archroma",
        origin: "Switzerland",
        uom: "KG",
        marketUnit: "DRUM",
        conversion: 50,
        requiredQuantity: 1500,
        estimatedUnitPrice: 3.8,
      },
    ],
  },
  {
    id: "imp-pr-2",
    prNumber: "PR-2026-0124",
    prDate: "2026-12-11",
    department: "Information Technology",
    company: "Pakiza Software Limited",
    area: "Dhanmondi, Dhaka",
    deliveryWarehouse: "PSL Corporate IT Store",
    status: "Approved",
    items: [
      {
        itemCategory: "Laptops & Notebooks",
        itemCode: "IT-LPT-019",
        itemName: "Enterprise Developer Workstation Laptop 16\"",
        specification: "Core i7 14th Gen, 32GB DDR5, 1TB NVMe SSD",
        brand: "Lenovo ThinkPad",
        origin: "China",
        uom: "PCS",
        marketUnit: "BOX",
        conversion: 1,
        requiredQuantity: 20,
        estimatedUnitPrice: 1280,
      },
    ],
  },
  {
    id: "imp-pr-3",
    prNumber: "PR-2026-0132",
    prDate: "2026-12-18",
    department: "Weaving & Spinning",
    company: "Pakiza Fabrics Ltd",
    area: "Narsingdi",
    deliveryWarehouse: "PFL Yarn & Fiber Store",
    status: "Approved",
    items: [
      {
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-PLY-150",
        itemName: "Polyester DTY 150D/48F Semi-Dull",
        specification: "AA Grade, Intermingled NIM",
        brand: "Indorama",
        origin: "India",
        uom: "KG",
        marketUnit: "CARTON",
        conversion: 30,
        requiredQuantity: 3000,
        estimatedUnitPrice: 1.65,
      },
      {
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-SPX-40D",
        itemName: "Elastane Spandex Yarn 40D",
        specification: "High recovery stretch filament for knit & denim",
        brand: "Creora",
        origin: "South Korea",
        uom: "KG",
        marketUnit: "CARTON",
        conversion: 24,
        requiredQuantity: 1200,
        estimatedUnitPrice: 4.85,
      },
    ],
  },
  {
    id: "imp-pr-4",
    prNumber: "PR-2026-0139",
    prDate: "2026-12-20",
    department: "Maintenance & Engineering",
    company: "Pakiza Spinning Mills Ltd",
    area: "Savar, Dhaka",
    deliveryWarehouse: "PSML Engineering & Spares Store",
    status: "Pending Approval", // Not eligible for selection
    items: [
      {
        itemCategory: "Knitting Spares",
        itemCode: "MCH-BRG-6205",
        itemName: "SKF Deep Groove Ball Bearing 6205-2Z",
        specification: "High-RPM sealed industrial bearing",
        brand: "SKF",
        origin: "Germany",
        uom: "PCS",
        marketUnit: "BOX",
        conversion: 10,
        requiredQuantity: 200,
        estimatedUnitPrice: 11.5,
      },
    ],
  },
];

export function getImportEligibleSourcePOs(): ImportEligibleSourcePO[] {
  const storedPOs = getStoredPurchaseOrders();
  const baseList = storedPOs && storedPOs.length > 0 ? storedPOs : DEFAULT_PURCHASE_ORDERS;
  const poItemsMap = (() => {
    const stored = getStoredPoItems();
    return Object.keys(stored).length > 0 ? stored : DEFAULT_PO_ITEMS;
  })();

  const fromStore: ImportEligibleSourcePO[] = baseList
    .filter((po: PurchaseOrder) => po.status === "Approved" || po.status === "Submitted")
    .map((po: PurchaseOrder) => ({
      id: po.id,
      poNumber: po.poNumber,
      poDate: po.poDate,
      supplierId: po.supplierId || "",
      supplierName: po.supplierName || "Standard Supplier",
      company: po.company || "Pakiza Knit Composite Ltd",
      area: po.area || "Gorai, Tangail",
      deliveryLocation: po.deliveryLocation || "PKCL Central Raw Material Warehouse",
      currency: po.currency || "USD",
      status: "Approved",
      items: (poItemsMap[po.id] || []).map((it: any) => ({
        itemCategory: it.itemCategory || "Cotton Yarn",
        itemCode: it.itemCode || "ITM-001",
        itemName: it.itemName || it.description || "Item",
        specification: it.specification || "Standard Commercial Grade",
        brand: it.brand || "Standard",
        origin: it.origin || "China",
        uom: it.uom || "PCS",
        marketUnit: it.marketUnit || it.uom || "PCS",
        conversion: Number(it.conversionFactor ?? it.conversion ?? 1) || 1,
        orderQuantity: Number(it.orderQuantity ?? it.quantity ?? 1) || 1,
        baseQuantity: Number(it.baseQuantity ?? it.quantity ?? 1) || 1,
        unitPrice: Number(it.unitPrice ?? 0) || 0,
        discountAmount: Number(it.discountAmount ?? 0) || 0,
      })),
    }));

  const seenNos = new Set(IMPORT_DEMO_SOURCE_POS.map((d) => d.poNumber));
  return [
    ...IMPORT_DEMO_SOURCE_POS.filter((p) => p.status === "Approved"),
    ...fromStore.filter((p) => !seenNos.has(p.poNumber)),
  ];
}

export function getImportEligibleSourcePRs(): ImportEligibleSourcePR[] {
  const storedPRs = getStoredPurchaseRequisitions();
  const baseList = storedPRs && storedPRs.length > 0 ? storedPRs : DEFAULT_PURCHASE_REQUISITIONS;

  const fromStore: ImportEligibleSourcePR[] = baseList
    .filter((pr: PurchaseRequisition) => pr.status === "Approved")
    .map((pr: PurchaseRequisition) => ({
      id: pr.id,
      prNumber: pr.prNumber,
      prDate: pr.prDate,
      department: pr.department || "General",
      company: pr.company || "Pakiza Knit Composite Ltd",
      area: "Gorai, Tangail",
      deliveryWarehouse: pr.deliveryWarehouse || "PKCL Central Raw Material Warehouse",
      status: "Approved",
      items: (pr.items || []).map((it: any) => ({
        itemCategory: it.itemCategory || "Cotton Yarn",
        itemCode: it.itemCode || "ITM-001",
        itemName: it.itemName || it.description || "Item",
        specification: it.specification || "Standard Specification",
        brand: it.brand || "Standard",
        origin: it.origin || "China",
        uom: it.uom || "PCS",
        marketUnit: it.marketUnit || it.uom || "PCS",
        conversion: Number(it.conversion ?? 1) || 1,
        requiredQuantity: Number(it.requiredQuantity ?? it.requestedQuantity ?? 10) || 10,
        estimatedUnitPrice: Number(it.estimatedUnitPrice ?? it.unitPrice ?? 0) || 0,
      })),
    }));

  const seenNos = new Set(IMPORT_DEMO_SOURCE_PRS.map((d) => d.prNumber));
  return [
    ...IMPORT_DEMO_SOURCE_PRS.filter((p) => p.status === "Approved"),
    ...fromStore.filter((p) => !seenNos.has(p.prNumber)),
  ];
}

export const DEFAULT_PROFORMA_INVOICES: ProformaInvoice[] = [
  {
    id: "pi-1001",
    piNumber: "PI-2026-0001",
    piDate: "2026-12-05",
    lcSource: "Import Foreign",
    supplierId: "sup-1",
    supplierName: "Zhejiang Yarn Spinning Machinery Co.",
    supplierCountry: "China",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    currency: "USD",
    exchangeRate: 122.5,
    paymentTerms: "L/C at Sight",
    incoterms: "CIF (Cost, Insurance & Freight)",
    portOfLoading: "Ningbo Port, China",
    portOfDischarge: "Chattogram Sea Port, Bangladesh",
    countryOfOrigin: "China",
    countryOfShipment: "China",
    expectedShipmentDate: "2026-12-28",
    expectedDeliveryDate: "2027-01-18",
    sourceType: "Purchase Order",
    sourceRefs: [{ id: "imp-po-1", docNo: "PO-2026-0041", date: "2026-12-01" }],
    deliveryWarehouseId: "wh-1",
    deliveryWarehouseName: "PKCL Central Raw Material Warehouse",
    warehouseAddress: "Plot 44, BSCIC Industrial Area, Gorai, Tangail-1941",
    deliveryInstructions: "Deliver in weatherproof containerised pallets; notify store QA 48h prior.",
    items: [
      {
        id: "pi-itm-1",
        sl: 1,
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-YRN-30-1",
        itemName: "100% Combed Cotton Yarn Ne 30/1",
        specification: "Ring Spun, CSP 2400+, A-Grade Knitting",
        brand: "Zhejiang Gold",
        origin: "China",
        uom: "KG",
        marketUnit: "BAG",
        conversion: 50,
        orderQty: 120,
        baseQty: 6000,
        unitPrice: 3.45,
        discount: 200,
        itemTotal: 20500,
        sourceDocId: "imp-po-1",
        sourceDocNo: "PO-2026-0041",
      },
    ],
    totalItemAmount: 20700,
    totalDiscount: 200,
    freightCharges: 850,
    insurance: 180,
    otherCharges: 120,
    vatTaxAmount: 0,
    totalPiValue: 21650,
    equivalentBdtAmount: 2652125,
    attachments: [
      {
        id: "att-pi-1",
        title: "Signed Supplier Proforma Invoice",
        fileName: "PI-2026-0001_Signed.pdf",
        fileSize: "640 KB",
        uploadedBy: "Tahmid Afsar",
        uploadTime: "2026-12-05 11:20",
      },
    ],
    termsAndConditions: "1. Country of origin certificate required.\n2. Packing list in triplicate.",
    remarks: "Approved for Back-to-Back / Sight L/C opening.",
    status: "Approved",
    submittedBy: "Tahmid Afsar",
    submissionDate: "2026-12-05",
    reviewerComments: "Verified against PO-2026-0041 and approved for LC opening.",
    approvalHistory: [
      { id: "ah-1", action: "Submitted", actor: "Tahmid Afsar", date: "2026-12-05 11:30" },
      {
        id: "ah-2",
        action: "Approved",
        actor: "Kamrul Islam (Head of Procurement)",
        date: "2026-12-06 09:00",
        comments: "Verified against PO-2026-0041 and approved for LC opening.",
      },
    ],
    createdAt: "2026-12-05T10:15:00Z",
    updatedAt: "2026-12-06T09:00:00Z",
  },
  {
    id: "pi-1002",
    piNumber: "PI-2026-0002",
    piDate: "2026-12-06",
    lcSource: "Import Foreign",
    supplierId: "sup-1",
    supplierName: "Zhejiang Yarn Spinning Machinery Co.",
    supplierCountry: "China",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    currency: "USD",
    exchangeRate: 122.5,
    paymentTerms: "L/C at Sight",
    incoterms: "CIF (Cost, Insurance & Freight)",
    portOfLoading: "Shanghai Port, China",
    portOfDischarge: "Chattogram Sea Port, Bangladesh",
    countryOfOrigin: "China",
    countryOfShipment: "China",
    expectedShipmentDate: "2027-01-04",
    expectedDeliveryDate: "2027-01-24",
    sourceType: "Purchase Order",
    sourceRefs: [{ id: "imp-po-2", docNo: "PO-2026-0042", date: "2026-12-04" }],
    deliveryWarehouseId: "wh-1",
    deliveryWarehouseName: "PKCL Central Raw Material Warehouse",
    warehouseAddress: "Plot 44, BSCIC Industrial Area, Gorai, Tangail-1941",
    deliveryInstructions: "Pack knitting needles in moisture-barrier boxes inside main container.",
    items: [
      {
        id: "pi-itm-2a",
        sl: 1,
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-YRN-40-1",
        itemName: "100% Combed Compact Cotton Yarn Ne 40/1",
        specification: "Compact Spun, Low Hairiness, BCI Certified",
        brand: "Zhejiang Gold",
        origin: "China",
        uom: "KG",
        marketUnit: "BAG",
        conversion: 50,
        orderQty: 80,
        baseQty: 4000,
        unitPrice: 3.95,
        discount: 100,
        itemTotal: 15700,
        sourceDocId: "imp-po-2",
        sourceDocNo: "PO-2026-0042",
      },
      {
        id: "pi-itm-2b",
        sl: 2,
        itemCategory: "Knitting Spares",
        itemCode: "MCH-NDL-24G",
        itemName: "Groz-Beckert Knitting Needles 24G",
        specification: "High-speed circular knitting cylinder needles",
        brand: "Groz-Beckert",
        origin: "Germany",
        uom: "PCS",
        marketUnit: "BOX",
        conversion: 1000,
        orderQty: 15,
        baseQty: 15000,
        unitPrice: 0.22,
        discount: 0,
        itemTotal: 3300,
        sourceDocId: "imp-po-2",
        sourceDocNo: "PO-2026-0042",
      },
    ],
    totalItemAmount: 19100,
    totalDiscount: 100,
    freightCharges: 720,
    insurance: 150,
    otherCharges: 80,
    vatTaxAmount: 0,
    totalPiValue: 19950,
    equivalentBdtAmount: 2443875,
    attachments: [],
    termsAndConditions: "1. BCI Certificate & Test Report required.",
    remarks: "Second approved PI for Zhejiang Yarn Spinning Machinery Co. (eligible for multi-PI LC).",
    status: "Approved",
    submittedBy: "Tahmid Afsar",
    submissionDate: "2026-12-06",
    reviewerComments: "Approved for consolidated Sight LC.",
    approvalHistory: [
      { id: "ah-3", action: "Submitted", actor: "Tahmid Afsar", date: "2026-12-06 10:00" },
      {
        id: "ah-4",
        action: "Approved",
        actor: "Kamrul Islam (Head of Procurement)",
        date: "2026-12-07 14:20",
        comments: "Approved for consolidated Sight LC.",
      },
    ],
    createdAt: "2026-12-06T09:30:00Z",
    updatedAt: "2026-12-07T14:20:00Z",
  },
  {
    id: "pi-1003",
    piNumber: "PI-2026-0003",
    piDate: "2026-12-10",
    lcSource: "Import Foreign",
    supplierId: "sup-2",
    supplierName: "Apex Textile Chemical & Dyestuffs Ltd",
    supplierCountry: "Germany",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    currency: "EUR",
    exchangeRate: 133.2,
    paymentTerms: "L/C 60 Days Usance",
    incoterms: "FOB (Free On Board)",
    portOfLoading: "Hamburg Port, Germany",
    portOfDischarge: "Chattogram Sea Port, Bangladesh",
    countryOfOrigin: "Germany",
    countryOfShipment: "Germany",
    expectedShipmentDate: "2027-01-05",
    expectedDeliveryDate: "2027-01-28",
    sourceType: "Purchase Requisition",
    sourceRefs: [{ id: "imp-pr-1", docNo: "PR-2026-0118", date: "2026-12-07" }],
    deliveryWarehouseId: "wh-2",
    deliveryWarehouseName: "PKCL Central Chemical Warehouse",
    warehouseAddress: "Chemical Zone B, Gorai Textile Complex, Tangail",
    deliveryInstructions: "MSDS & ZDHC Level 3 certificates mandatory with shipment.",
    items: [
      {
        id: "pi-itm-3a",
        sl: 1,
        itemCategory: "Reactive Dyestuffs",
        itemCode: "CHM-DYE-101",
        itemName: "Novacron Deep Black W-NN Reactive Dye",
        specification: "High build-up reactive black powder, wash-fastness grade 4-5",
        brand: "Dystar",
        origin: "Germany",
        uom: "KG",
        marketUnit: "DRUM",
        conversion: 25,
        orderQty: 80,
        baseQty: 2000,
        unitPrice: 7.2,
        discount: 150,
        itemTotal: 14250,
        sourceDocId: "imp-pr-1",
        sourceDocNo: "PR-2026-0118",
      },
      {
        id: "pi-itm-3b",
        sl: 2,
        itemCategory: "Reactive Dyestuffs",
        itemCode: "CHM-AUX-204",
        itemName: "Ultravon PRE Wetting & Scouring Agent",
        specification: "Concentrated low-foaming biodegradable non-ionic surfactant",
        brand: "Archroma",
        origin: "Switzerland",
        uom: "KG",
        marketUnit: "DRUM",
        conversion: 50,
        orderQty: 30,
        baseQty: 1500,
        unitPrice: 3.8,
        discount: 0,
        itemTotal: 5700,
        sourceDocId: "imp-pr-1",
        sourceDocNo: "PR-2026-0118",
      },
    ],
    totalItemAmount: 20100,
    totalDiscount: 150,
    freightCharges: 620,
    insurance: 140,
    otherCharges: 90,
    vatTaxAmount: 0,
    totalPiValue: 20800,
    equivalentBdtAmount: 2770560,
    attachments: [],
    termsAndConditions: "1. Original BL and Certificate of Analysis required.",
    remarks: "Approved for Usance LC.",
    status: "Approved",
    submittedBy: "Nazmul Huda",
    submissionDate: "2026-12-10",
    reviewerComments: "Approved per dye-house quota.",
    approvalHistory: [
      { id: "ah-5", action: "Submitted", actor: "Nazmul Huda", date: "2026-12-10 09:00" },
      {
        id: "ah-6",
        action: "Approved",
        actor: "Rafiqul Islam (Director)",
        date: "2026-12-11 14:15",
        comments: "Approved per dye-house quota.",
      },
    ],
    createdAt: "2026-12-10T08:40:00Z",
    updatedAt: "2026-12-11T14:15:00Z",
  },
  {
    id: "pi-1004",
    piNumber: "PI-2026-0004",
    piDate: "2026-12-12",
    lcSource: "EPZ",
    supplierId: "sup-2",
    supplierName: "Apex Textile Chemical & Dyestuffs Ltd",
    supplierCountry: "Germany",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    currency: "EUR",
    exchangeRate: 133.2,
    paymentTerms: "L/C 60 Days Usance",
    incoterms: "FCA (Free Carrier)",
    portOfLoading: "Dhaka EPZ / DEPZ Gate, Bangladesh",
    portOfDischarge: "PKCL Factory Bonded Warehouse",
    countryOfOrigin: "Germany",
    countryOfShipment: "Bangladesh",
    expectedShipmentDate: "2027-01-08",
    expectedDeliveryDate: "2027-01-12",
    sourceType: "Purchase Order",
    sourceRefs: [{ id: "imp-po-3", docNo: "PO-2026-0048", date: "2026-12-08" }],
    deliveryWarehouseId: "wh-2",
    deliveryWarehouseName: "PKCL Central Chemical Warehouse",
    warehouseAddress: "Chemical Zone B, Gorai Textile Complex, Tangail",
    deliveryInstructions: "EPZ Bonded transfer documents required.",
    items: [
      {
        id: "pi-itm-4",
        sl: 1,
        itemCategory: "Reactive Dyestuffs",
        itemCode: "CHM-DYE-305",
        itemName: "Levafix Amber CA Gran Reactive Dye",
        specification: "Trichromatic reactive dye for exhaust dyeing, ZDHC Level 3",
        brand: "Dystar",
        origin: "Germany",
        uom: "KG",
        marketUnit: "DRUM",
        conversion: 25,
        orderQty: 40,
        baseQty: 1000,
        unitPrice: 9.8,
        discount: 120,
        itemTotal: 9680,
        sourceDocId: "imp-po-3",
        sourceDocNo: "PO-2026-0048",
      },
    ],
    totalItemAmount: 9800,
    totalDiscount: 120,
    freightCharges: 180,
    insurance: 65,
    otherCharges: 35,
    vatTaxAmount: 0,
    totalPiValue: 9960,
    equivalentBdtAmount: 1326672,
    attachments: [],
    termsAndConditions: "EPZ bonded warehouse clearance applicable.",
    remarks: "Second Approved PI for Apex Textile Chemical & Dyestuffs Ltd (EPZ).",
    status: "Approved",
    submittedBy: "Nazmul Huda",
    submissionDate: "2026-12-12",
    reviewerComments: "Approved for EPZ LC.",
    approvalHistory: [
      { id: "ah-7", action: "Submitted", actor: "Nazmul Huda", date: "2026-12-12 11:10" },
      {
        id: "ah-8",
        action: "Approved",
        actor: "Kamrul Islam",
        date: "2026-12-13 10:05",
        comments: "Approved for EPZ LC.",
      },
    ],
    createdAt: "2026-12-12T10:30:00Z",
    updatedAt: "2026-12-13T10:05:00Z",
  },
  {
    id: "pi-1005",
    piNumber: "PI-2026-0005",
    piDate: "2026-12-15",
    lcSource: "Import Foreign",
    supplierId: "sup-3",
    supplierName: "Shima Seiki Spare Parts International",
    supplierCountry: "Japan",
    company: "Pakiza Spinning Mills Ltd",
    area: "Savar, Dhaka",
    currency: "USD",
    exchangeRate: 122.5,
    paymentTerms: "L/C at Sight",
    incoterms: "CIF (Cost, Insurance & Freight)",
    portOfLoading: "Singapore Port, Singapore",
    portOfDischarge: "Hazrat Shahjalal Int'l Airport, Dhaka",
    countryOfOrigin: "Japan",
    countryOfShipment: "Singapore",
    expectedShipmentDate: "2027-01-10",
    expectedDeliveryDate: "2027-01-16",
    sourceType: "Purchase Order",
    sourceRefs: [{ id: "imp-po-4", docNo: "PO-2026-0055", date: "2026-12-12" }],
    deliveryWarehouseId: "wh-3",
    deliveryWarehouseName: "PSML Engineering & Spares Store",
    warehouseAddress: "Plot 12, Ashulia Industrial Belt, Savar, Dhaka",
    deliveryInstructions: "Air freight urgent consignment; fragile electronic boards.",
    items: [
      {
        id: "pi-itm-5",
        sl: 1,
        itemCategory: "Knitting Spares",
        itemCode: "MCH-SPR-088",
        itemName: "Servo Drive Controller Board v4.2",
        specification: "OEM Original Replacement Part for Knitting Machine",
        brand: "Shima Seiki",
        origin: "Japan",
        uom: "PCS",
        marketUnit: "BOX",
        conversion: 1,
        orderQty: 12,
        baseQty: 12,
        unitPrice: 480,
        discount: 0,
        itemTotal: 5760,
        sourceDocId: "imp-po-4",
        sourceDocNo: "PO-2026-0055",
      },
    ],
    totalItemAmount: 5760,
    totalDiscount: 0,
    freightCharges: 280,
    insurance: 60,
    otherCharges: 40,
    vatTaxAmount: 0,
    totalPiValue: 6140,
    equivalentBdtAmount: 752150,
    attachments: [],
    termsAndConditions: "12 months OEM warranty applicable.",
    remarks: "Pending final commercial review in PI Approval.",
    status: "Pending",
    submittedBy: "Tahmid Afsar",
    submissionDate: "2026-12-15",
    approvalHistory: [
      { id: "ah-9", action: "Submitted", actor: "Tahmid Afsar", date: "2026-12-15 11:10" },
    ],
    createdAt: "2026-12-15T11:10:00Z",
    updatedAt: "2026-12-15T11:10:00Z",
  },
  {
    id: "pi-1006",
    piNumber: "PI-2026-0006",
    piDate: "2026-12-18",
    lcSource: "Import Local",
    supplierId: "sup-4",
    supplierName: "Indorama Synthetics Export Corp.",
    supplierCountry: "India",
    company: "Pakiza Fabrics Ltd",
    area: "Narsingdi",
    currency: "USD",
    exchangeRate: 122.5,
    paymentTerms: "L/C 90 Days Usance",
    incoterms: "CFR (Cost & Freight)",
    portOfLoading: "Nhava Sheva (JNPT), India",
    portOfDischarge: "Benapole Land Port, Bangladesh",
    countryOfOrigin: "India",
    countryOfShipment: "India",
    expectedShipmentDate: "2027-01-12",
    expectedDeliveryDate: "2027-01-22",
    sourceType: "Purchase Requisition",
    sourceRefs: [{ id: "imp-pr-3", docNo: "PR-2026-0132", date: "2026-12-18" }],
    deliveryWarehouseId: "wh-4",
    deliveryWarehouseName: "PFL Yarn & Fiber Store",
    warehouseAddress: "Madhabdi Textile Zone, Narsingdi",
    deliveryInstructions: "Standard covered truck delivery via Benapole.",
    items: [
      {
        id: "pi-itm-6a",
        sl: 1,
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-PLY-150",
        itemName: "Polyester DTY 150D/48F Semi-Dull",
        specification: "AA Grade, Intermingled NIM",
        brand: "Indorama",
        origin: "India",
        uom: "KG",
        marketUnit: "CARTON",
        conversion: 30,
        orderQty: 100,
        baseQty: 3000,
        unitPrice: 1.65,
        discount: 0,
        itemTotal: 4950,
        sourceDocId: "imp-pr-3",
        sourceDocNo: "PR-2026-0132",
      },
      {
        id: "pi-itm-6b",
        sl: 2,
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-SPX-40D",
        itemName: "Elastane Spandex Yarn 40D",
        specification: "High recovery stretch filament for knit & denim",
        brand: "Creora",
        origin: "South Korea",
        uom: "KG",
        marketUnit: "CARTON",
        conversion: 24,
        orderQty: 50,
        baseQty: 1200,
        unitPrice: 4.85,
        discount: 120,
        itemTotal: 5700,
        sourceDocId: "imp-pr-3",
        sourceDocNo: "PR-2026-0132",
      },
    ],
    totalItemAmount: 10770,
    totalDiscount: 120,
    freightCharges: 320,
    insurance: 0,
    otherCharges: 50,
    vatTaxAmount: 150,
    totalPiValue: 11170,
    equivalentBdtAmount: 1368325,
    attachments: [],
    termsAndConditions: "Import Local L/C terms applicable.",
    remarks: "Awaiting commercial approval.",
    status: "Pending",
    submittedBy: "Shahriar Kabir",
    submissionDate: "2026-12-19",
    approvalHistory: [
      { id: "ah-10", action: "Submitted", actor: "Shahriar Kabir", date: "2026-12-19 14:00" },
    ],
    createdAt: "2026-12-19T14:00:00Z",
    updatedAt: "2026-12-19T14:00:00Z",
  },
  {
    id: "pi-1007",
    piNumber: "PI-2026-0007",
    piDate: "2026-12-20",
    lcSource: "Import Foreign",
    supplierId: "sup-1",
    supplierName: "Zhejiang Yarn Spinning Machinery Co.",
    supplierCountry: "China",
    company: "Pakiza Software Limited",
    area: "Dhanmondi, Dhaka",
    currency: "CNY",
    exchangeRate: 17.1,
    paymentTerms: "TT Advance 100%",
    incoterms: "EXW (Ex Works)",
    portOfLoading: "Shanghai Port, China",
    portOfDischarge: "Hazrat Shahjalal Int'l Airport, Dhaka",
    countryOfOrigin: "China",
    countryOfShipment: "China",
    expectedShipmentDate: "2027-01-15",
    expectedDeliveryDate: "2027-01-25",
    sourceType: "Purchase Requisition",
    sourceRefs: [{ id: "imp-pr-2", docNo: "PR-2026-0124", date: "2026-12-11" }],
    deliveryWarehouseId: "wh-1",
    deliveryWarehouseName: "PSL Corporate IT Store",
    warehouseAddress: "House#37, Road#2, Dhanmondi, Dhaka-1205",
    deliveryInstructions: "Verify serial numbers on arrival.",
    items: [
      {
        id: "pi-itm-7",
        sl: 1,
        itemCategory: "Laptops & Notebooks",
        itemCode: "IT-LPT-019",
        itemName: "Enterprise Developer Workstation Laptop 16\"",
        specification: "Core i7 14th Gen, 32GB DDR5, 1TB NVMe SSD",
        brand: "Lenovo ThinkPad",
        origin: "China",
        uom: "PCS",
        marketUnit: "BOX",
        conversion: 1,
        orderQty: 20,
        baseQty: 20,
        unitPrice: 9200,
        discount: 4000,
        itemTotal: 180000,
        sourceDocId: "imp-pr-2",
        sourceDocNo: "PR-2026-0124",
      },
    ],
    totalItemAmount: 184000,
    totalDiscount: 4000,
    freightCharges: 3500,
    insurance: 800,
    otherCharges: 500,
    vatTaxAmount: 0,
    totalPiValue: 184800,
    equivalentBdtAmount: 3160080,
    attachments: [],
    termsAndConditions: "100% TT not preferred; switch to L/C at Sight.",
    remarks: "Returned for payment term & freight revision.",
    status: "Returned",
    submittedBy: "Tahmid Afsar",
    submissionDate: "2026-12-20",
    reviewerComments: "Please revise Incoterms to CIF Dhaka Airport and change Payment Terms to L/C at Sight before resubmitting.",
    approvalHistory: [
      { id: "ah-11", action: "Submitted", actor: "Tahmid Afsar", date: "2026-12-20 10:00" },
      {
        id: "ah-12",
        action: "Returned",
        actor: "Kamrul Islam (Head of Procurement)",
        date: "2026-12-21 16:45",
        comments: "Please revise Incoterms to CIF Dhaka Airport and change Payment Terms to L/C at Sight before resubmitting.",
      },
    ],
    createdAt: "2026-12-20T10:00:00Z",
    updatedAt: "2026-12-21T16:45:00Z",
  },
  {
    id: "pi-1008",
    piNumber: "PI-2026-0008",
    piDate: "2026-12-21",
    lcSource: "EPZ",
    supplierId: "sup-3",
    supplierName: "Shima Seiki Spare Parts International",
    supplierCountry: "Japan",
    company: "Pakiza Spinning Mills Ltd",
    area: "Savar, Dhaka",
    currency: "USD",
    exchangeRate: 122.5,
    paymentTerms: "L/C at Sight",
    incoterms: "FOB (Free On Board)",
    portOfLoading: "Dhaka EPZ / DEPZ Gate, Bangladesh",
    portOfDischarge: "Chattogram Sea Port, Bangladesh",
    countryOfOrigin: "Japan",
    countryOfShipment: "Bangladesh",
    expectedShipmentDate: "2027-01-18",
    expectedDeliveryDate: "2027-01-22",
    sourceType: "Purchase Order",
    sourceRefs: [{ id: "imp-po-4", docNo: "PO-2026-0055", date: "2026-12-12" }],
    deliveryWarehouseId: "wh-3",
    deliveryWarehouseName: "PSML Engineering & Spares Store",
    warehouseAddress: "Plot 12, Ashulia Industrial Belt, Savar, Dhaka",
    deliveryInstructions: "Duplicate quote cancelled.",
    items: [
      {
        id: "pi-itm-8",
        sl: 1,
        itemCategory: "Knitting Spares",
        itemCode: "MCH-SPR-088",
        itemName: "Servo Drive Controller Board v4.2",
        specification: "OEM Original Replacement Part for Knitting Machine",
        brand: "Shima Seiki",
        origin: "Japan",
        uom: "PCS",
        marketUnit: "BOX",
        conversion: 1,
        orderQty: 4,
        baseQty: 4,
        unitPrice: 510,
        discount: 0,
        itemTotal: 2040,
        sourceDocId: "imp-po-4",
        sourceDocNo: "PO-2026-0055",
      },
    ],
    totalItemAmount: 2040,
    totalDiscount: 0,
    freightCharges: 120,
    insurance: 30,
    otherCharges: 0,
    vatTaxAmount: 0,
    totalPiValue: 2190,
    equivalentBdtAmount: 268275,
    attachments: [],
    termsAndConditions: "Standard.",
    remarks: "Rejected due to higher quoted unit price.",
    status: "Rejected",
    submittedBy: "Nazmul Huda",
    submissionDate: "2026-12-21",
    reviewerComments: "Unit price ($510) exceeds approved PO rate ($480). Rejected.",
    approvalHistory: [
      { id: "ah-13", action: "Submitted", actor: "Nazmul Huda", date: "2026-12-21 11:00" },
      {
        id: "ah-14",
        action: "Rejected",
        actor: "Rafiqul Islam (Director)",
        date: "2026-12-22 10:15",
        comments: "Unit price ($510) exceeds approved PO rate ($480). Rejected.",
      },
    ],
    createdAt: "2026-12-21T11:00:00Z",
    updatedAt: "2026-12-22T10:15:00Z",
  },
];

export const DEFAULT_IMPORT_LCS: ImportLC[] = [
  {
    id: "lc-1001",
    lcNumber: "LC-2026-0001",
    lcDate: "2026-12-08",
    lcSource: "Import Foreign",
    lcType: "Sight",
    lcCategory: "Back-to-Back L/C",
    lcOpeningBank: "Standard Chartered Bank",
    bankBranch: "Gulshan Corporate Branch, Dhaka",
    beneficiarySupplierId: "sup-1",
    beneficiarySupplierName: "Zhejiang Yarn Spinning Machinery Co.",
    applicantCompany: "Pakiza Knit Composite Ltd",
    applicantAddress: "Khan ABC Tradeplex, House#37, Road#2, Dhanmondi, Dhaka-1205",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    deliveryWarehouseId: "wh-1",
    deliveryWarehouseName: "PKCL Central Raw Material Warehouse",
    warehouseAddress: "Plot 44, BSCIC Industrial Area, Gorai, Tangail-1941",
    currency: "USD",
    lcValue: 21650,
    exchangeRate: 122.5,
    piRefs: [
      {
        id: "pi-1001",
        piNumber: "PI-2026-0001",
        piDate: "2026-12-05",
        totalPiValue: 21650,
      },
    ],
    primaryPiNumber: "PI-2026-0001",
    issuingBank: "Standard Chartered Bank, Dhaka",
    advisingBank: "Bank of China, Zhejiang Branch",
    negotiatingBank: "Any Bank in China",
    beneficiaryBank: "Industrial and Commercial Bank of China (ICBC)",
    portOfLoading: "Ningbo Port, China",
    portOfDischarge: "Chattogram Sea Port, Bangladesh",
    countryOfOrigin: "China",
    countryOfShipment: "China",
    incoterms: "CIF (Cost, Insurance & Freight)",
    paymentTerms: "L/C at Sight",
    shipmentDate: "2026-12-28",
    latestShipmentDate: "2027-01-10",
    expiryDate: "2027-01-31",
    expiryPlace: "Beneficiary Country (China)",
    partialShipment: "Not Allowed",
    transshipment: "Allowed",
    items: [
      {
        id: "lc-itm-1",
        sl: 1,
        itemCategory: "Cotton Yarn",
        itemCode: "ITM-YRN-30-1",
        itemName: "100% Combed Cotton Yarn Ne 30/1",
        specification: "Ring Spun, CSP 2400+, A-Grade Knitting",
        brand: "Zhejiang Gold",
        origin: "China",
        uom: "KG",
        marketUnit: "BAG",
        conversion: 50,
        orderQty: 120,
        baseQty: 6000,
        unitPrice: 3.45,
        discount: 200,
        itemTotal: 20500,
        sourceDocId: "pi-1001",
        sourceDocNo: "PI-2026-0001",
      },
    ],
    piTotalValue: 21650,
    freightCharges: 850,
    insurance: 180,
    bankCharges: 215,
    otherCharges: 120,
    totalLcValue: 21865,
    equivalentBdtValue: 2678462.5,
    piDocumentName: "PI-2026-0001_Signed.pdf",
    proformaInvoiceCopyName: "PI-2026-0001_Bank_Copy.pdf",
    insuranceDocumentName: "CoverNote_Marine_2026_884.pdf",
    attachments: [
      {
        id: "att-lc-1",
        title: "SWIFT MT700 Copy",
        fileName: "LC-2026-0001_MT700.pdf",
        fileSize: "412 KB",
        uploadedBy: "Tahmid Afsar",
        uploadTime: "2026-12-08 15:40",
      },
    ],
    termsAndConditions:
      "1. Full set of clean on-board Bills of Lading made out to the order of Standard Chartered Bank.\n2. Commercial Invoice in 6 copies.",
    remarks: "LC opened and transmitted via SWIFT MT700.",
    status: "Approved",
    createdAt: "2026-12-08T14:20:00Z",
    updatedAt: "2026-12-09T10:00:00Z",
  },
  {
    id: "lc-1002",
    lcNumber: "LC-2026-0002",
    lcDate: "2026-12-14",
    lcSource: "Import Foreign",
    lcType: "Usance",
    lcCategory: "Deferred / Usance L/C",
    lcOpeningBank: "HSBC Bangladesh",
    bankBranch: "Motijheel Main Branch, Dhaka",
    beneficiarySupplierId: "sup-2",
    beneficiarySupplierName: "Apex Textile Chemical & Dyestuffs Ltd",
    applicantCompany: "Pakiza Knit Composite Ltd",
    applicantAddress: "Khan ABC Tradeplex, House#37, Road#2, Dhanmondi, Dhaka-1205",
    company: "Pakiza Knit Composite Ltd",
    area: "Gorai, Tangail",
    deliveryWarehouseId: "wh-2",
    deliveryWarehouseName: "PKCL Central Chemical Warehouse",
    warehouseAddress: "Chemical Zone B, Gorai Textile Complex, Tangail",
    currency: "EUR",
    lcValue: 20800,
    exchangeRate: 133.2,
    piRefs: [
      {
        id: "pi-1003",
        piNumber: "PI-2026-0003",
        piDate: "2026-12-10",
        totalPiValue: 20800,
      },
    ],
    primaryPiNumber: "PI-2026-0003",
    issuingBank: "HSBC Bangladesh, Dhaka",
    advisingBank: "Deutsche Bank AG, Hamburg",
    negotiatingBank: "Deutsche Bank AG, Hamburg",
    beneficiaryBank: "Commerzbank AG, Frankfurt",
    portOfLoading: "Hamburg Port, Germany",
    portOfDischarge: "Chattogram Sea Port, Bangladesh",
    countryOfOrigin: "Germany",
    countryOfShipment: "Germany",
    incoterms: "FOB (Free On Board)",
    paymentTerms: "L/C 60 Days Usance",
    shipmentDate: "2027-01-05",
    latestShipmentDate: "2027-01-18",
    expiryDate: "2027-02-10",
    expiryPlace: "Germany",
    partialShipment: "Allowed",
    transshipment: "Allowed",
    items: [
      {
        id: "lc-itm-2",
        sl: 1,
        itemCategory: "Reactive Dyestuffs",
        itemCode: "CHM-DYE-101",
        itemName: "Novacron Deep Black W-NN Reactive Dye",
        specification: "High build-up reactive black powder, wash-fastness grade 4-5",
        brand: "Dystar",
        origin: "Germany",
        uom: "KG",
        marketUnit: "DRUM",
        conversion: 25,
        orderQty: 80,
        baseQty: 2000,
        unitPrice: 7.2,
        discount: 150,
        itemTotal: 14250,
        sourceDocId: "pi-1003",
        sourceDocNo: "PI-2026-0003",
      },
      {
        id: "lc-itm-3",
        sl: 2,
        itemCategory: "Reactive Dyestuffs",
        itemCode: "CHM-AUX-204",
        itemName: "Ultravon PRE Wetting & Scouring Agent",
        specification: "Concentrated low-foaming biodegradable non-ionic surfactant",
        brand: "Archroma",
        origin: "Switzerland",
        uom: "KG",
        marketUnit: "DRUM",
        conversion: 50,
        orderQty: 30,
        baseQty: 1500,
        unitPrice: 3.8,
        discount: 0,
        itemTotal: 5700,
        sourceDocId: "pi-1003",
        sourceDocNo: "PI-2026-0003",
      },
    ],
    piTotalValue: 20800,
    freightCharges: 620,
    insurance: 140,
    bankCharges: 195,
    otherCharges: 90,
    totalLcValue: 20995,
    equivalentBdtValue: 2796534,
    piDocumentName: "PI-2026-0003.pdf",
    proformaInvoiceCopyName: "PI-2026-0003_Endorsed.pdf",
    insuranceDocumentName: "Sadharan_Bima_Marine_2026_112.pdf",
    attachments: [],
    termsAndConditions: "Usance 60 days from BL date.",
    remarks: "Pending bank margin confirmation.",
    status: "Pending",
    createdAt: "2026-12-14T12:15:00Z",
    updatedAt: "2026-12-14T12:15:00Z",
  },
];

export const PROFORMA_INVOICES_STORAGE_KEY = "cripton_proc_proforma_invoices_v2";
export const IMPORT_LCS_STORAGE_KEY = "cripton_proc_import_lcs_v2";

export function getStoredProformaInvoices(): ProformaInvoice[] {
  if (typeof window === "undefined") return DEFAULT_PROFORMA_INVOICES;
  try {
    const raw = window.localStorage.getItem(PROFORMA_INVOICES_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        PROFORMA_INVOICES_STORAGE_KEY,
        JSON.stringify(DEFAULT_PROFORMA_INVOICES)
      );
      return DEFAULT_PROFORMA_INVOICES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_PROFORMA_INVOICES;
  } catch {
    return DEFAULT_PROFORMA_INVOICES;
  }
}

export function setStoredProformaInvoices(list: ProformaInvoice[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFORMA_INVOICES_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

export function generateNextPiNumber(existing?: ProformaInvoice[]): string {
  const list = existing ?? getStoredProformaInvoices();
  let maxSeq = 0;
  list.forEach((pi) => {
    const match = pi.piNumber.match(/PI-\d{4}-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  });
  const next = String(maxSeq + 1).padStart(4, "0");
  return `PI-2026-${next}`;
}

export function getStoredImportLCs(): ImportLC[] {
  if (typeof window === "undefined") return DEFAULT_IMPORT_LCS;
  try {
    const raw = window.localStorage.getItem(IMPORT_LCS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(IMPORT_LCS_STORAGE_KEY, JSON.stringify(DEFAULT_IMPORT_LCS));
      return DEFAULT_IMPORT_LCS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_IMPORT_LCS;
  } catch {
    return DEFAULT_IMPORT_LCS;
  }
}

export function setStoredImportLCs(list: ImportLC[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(IMPORT_LCS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

export function generateNextLcNumber(existing?: ImportLC[]): string {
  const list = existing ?? getStoredImportLCs();
  let maxSeq = 0;
  list.forEach((lc) => {
    const match = lc.lcNumber.match(/LC-\d{4}-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  });
  const next = String(maxSeq + 1).padStart(4, "0");
  return `LC-2026-${next}`;
}
