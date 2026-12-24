import { DocumentStorageAttachment } from "@/components/shared/DocumentStorageAttachmentControl";

export type ImportDocStatus = "Draft" | "Pending" | "Approved" | "Rejected";
export type PISourceType = "Purchase Requisition" | "Purchase Order";
export type LCType = "Sight" | "Usance";
export type AllowedStatus = "Allowed" | "Not Allowed";

export interface PISourceReference {
  id: string;
  docNo: string;
  date: string;
}

export interface ProformaInvoiceItem {
  id: string;
  sl: number;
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
];

export const PORT_OF_DISCHARGE_OPTIONS = [
  "Chattogram Sea Port, Bangladesh",
  "Mongla Sea Port, Bangladesh",
  "Hazrat Shahjalal Int'l Airport, Dhaka",
  "Benapole Land Port, Bangladesh",
  "Kamalapur ICD, Dhaka",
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

export const DEFAULT_PROFORMA_INVOICES: ProformaInvoice[] = [
  {
    id: "pi-1001",
    piNumber: "PI-2026-0001",
    piDate: "2026-12-05",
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
    sourceRefs: [{ id: "po-1", docNo: "PO-2026-0041", date: "2026-12-01" }],
    deliveryWarehouseId: "wh-1",
    deliveryWarehouseName: "PKCL Central Raw Material Warehouse",
    warehouseAddress: "Plot 44, BSCIC Industrial Area, Gorai, Tangail-1941",
    deliveryInstructions: "Deliver in weatherproof containerised pallets; notify store QA 48h prior.",
    items: [
      {
        id: "pi-itm-1",
        sl: 1,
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
        sourceDocId: "po-1",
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
    createdAt: "2026-12-05T10:15:00Z",
    updatedAt: "2026-12-06T09:00:00Z",
  },
  {
    id: "pi-1002",
    piNumber: "PI-2026-0002",
    piDate: "2026-12-10",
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
    sourceRefs: [{ id: "pr-2", docNo: "PR-2026-0118", date: "2026-12-07" }],
    deliveryWarehouseId: "wh-2",
    deliveryWarehouseName: "PKCL Central Chemical Warehouse",
    warehouseAddress: "Chemical Zone B, Gorai Textile Complex, Tangail",
    deliveryInstructions: "MSDS & ZDHC Level 3 certificates mandatory with shipment.",
    items: [
      {
        id: "pi-itm-2",
        sl: 1,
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
        sourceDocId: "pr-2",
        sourceDocNo: "PR-2026-0118",
      },
      {
        id: "pi-itm-3",
        sl: 2,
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
        sourceDocId: "pr-2",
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
    createdAt: "2026-12-10T08:40:00Z",
    updatedAt: "2026-12-11T14:15:00Z",
  },
  {
    id: "pi-1003",
    piNumber: "PI-2026-0003",
    piDate: "2026-12-15",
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
    sourceRefs: [{ id: "po-3", docNo: "PO-2026-0055", date: "2026-12-12" }],
    deliveryWarehouseId: "wh-3",
    deliveryWarehouseName: "PSML Engineering & Spares Store",
    warehouseAddress: "Plot 12, Ashulia Industrial Belt, Savar, Dhaka",
    deliveryInstructions: "Air freight urgent consignment; fragile electronic boards.",
    items: [
      {
        id: "pi-itm-4",
        sl: 1,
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
        sourceDocId: "po-3",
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
    remarks: "Pending final commercial review.",
    status: "Pending",
    createdAt: "2026-12-15T11:10:00Z",
    updatedAt: "2026-12-15T11:10:00Z",
  },
  {
    id: "pi-1004",
    piNumber: "PI-2026-0004",
    piDate: "2026-12-19",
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
    sourceRefs: [{ id: "pr-4", docNo: "PR-2026-0132", date: "2026-12-18" }],
    deliveryWarehouseId: "wh-4",
    deliveryWarehouseName: "PFL Yarn & Fiber Store",
    warehouseAddress: "Madhabdi Textile Zone, Narsingdi",
    deliveryInstructions: "Standard covered truck delivery via Benapole.",
    items: [
      {
        id: "pi-itm-5",
        sl: 1,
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
        sourceDocId: "pr-4",
        sourceDocNo: "PR-2026-0132",
      },
    ],
    totalItemAmount: 4950,
    totalDiscount: 0,
    freightCharges: 320,
    insurance: 0,
    otherCharges: 50,
    vatTaxAmount: 0,
    totalPiValue: 5320,
    equivalentBdtAmount: 651700,
    attachments: [],
    termsAndConditions: "Draft terms under negotiation.",
    remarks: "Draft PI awaiting freight confirmation.",
    status: "Draft",
    createdAt: "2026-12-19T14:00:00Z",
    updatedAt: "2026-12-19T14:00:00Z",
  },
];

export const DEFAULT_IMPORT_LCS: ImportLC[] = [
  {
    id: "lc-1001",
    lcNumber: "LC-2026-0001",
    lcDate: "2026-12-08",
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
        id: "pi-1002",
        piNumber: "PI-2026-0002",
        piDate: "2026-12-10",
        totalPiValue: 20800,
      },
    ],
    primaryPiNumber: "PI-2026-0002",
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
        sourceDocId: "pi-1002",
        sourceDocNo: "PI-2026-0002",
      },
      {
        id: "lc-itm-3",
        sl: 2,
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
        sourceDocId: "pi-1002",
        sourceDocNo: "PI-2026-0002",
      },
    ],
    piTotalValue: 20800,
    freightCharges: 620,
    insurance: 140,
    bankCharges: 195,
    otherCharges: 90,
    totalLcValue: 20995,
    equivalentBdtValue: 2796534,
    piDocumentName: "PI-2026-0002.pdf",
    proformaInvoiceCopyName: "PI-2026-0002_Endorsed.pdf",
    insuranceDocumentName: "Sadharan_Bima_Marine_2026_112.pdf",
    attachments: [],
    termsAndConditions: "Usance 60 days from BL date.",
    remarks: "Pending bank margin confirmation.",
    status: "Pending",
    createdAt: "2026-12-14T12:15:00Z",
    updatedAt: "2026-12-14T12:15:00Z",
  },
];

export const PROFORMA_INVOICES_STORAGE_KEY = "cripton_proc_proforma_invoices_v1";
export const IMPORT_LCS_STORAGE_KEY = "cripton_proc_import_lcs_v1";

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
