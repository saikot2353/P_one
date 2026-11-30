/**
 * Supplier Quotation Portal - Mock Data & Calculation Engine
 * Rebuilt Two-Form Architecture for CriptonHRIS
 */

import {
  SupplierInvitationRecord,
  QuotationItemDetail,
  QuotationFinancialSummary,
  TwoFormQuotationData,
  PortalAttachment,
} from "./types";

/**
 * Calculates complete live financial summary across all items and overall pricing adjustments
 * Net Payable Total = Gross Quoted Amount − Discount Amount + VAT + Tax / AIT + Other Charges
 */
export function calculateFinancials(
  items: QuotationItemDetail[],
  discountAmount: number,
  vatPercent: number,
  taxPercent: number,
  otherCharges: number
): QuotationFinancialSummary {
  const grossQuotedAmount = (items || []).reduce(
    (sum, it) => sum + (Number(it.quotedTotal) || 0),
    0
  );
  const safeDiscount = Math.max(0, Number(discountAmount) || 0);
  const netAfterDiscount = Math.max(0, grossQuotedAmount - safeDiscount);
  const safeVatPct = Math.max(0, Number(vatPercent) || 0);
  const safeTaxPct = Math.max(0, Number(taxPercent) || 0);
  const vatAmount = (netAfterDiscount * safeVatPct) / 100;
  const taxAmount = (netAfterDiscount * safeTaxPct) / 100;
  const safeOther = Math.max(0, Number(otherCharges) || 0);
  const netPayableTotal = netAfterDiscount + vatAmount + taxAmount + safeOther;

  return {
    grossQuotedAmount,
    discountAmount: safeDiscount,
    netAfterDiscount,
    vatPercent: safeVatPct,
    vatAmount,
    taxPercent: safeTaxPct,
    taxAmount,
    otherCharges: safeOther,
    netPayableTotal,
  };
}

/**
 * Recalculates item quoted total:
 * Quoted Total = Required Quantity * Quoted Unit Rate
 */
export function calculateItemTotal(
  requiredQuantity: number,
  quotedUnitRate: number
): number {
  const qty = Math.max(0, Number(requiredQuantity) || 0);
  const rate = Math.max(0, Number(quotedUnitRate) || 0);
  return qty * rate;
}

const DEFAULT_SAMPLE_ATTACHMENTS: PortalAttachment[] = [
  {
    id: "att-1",
    category: "Official Quotation (PDF)",
    fileName: "Official_Commercial_Quotation_2026.pdf",
    fileType: "application/pdf",
    fileSize: 450 * 1024,
    fileSizeFormatted: "450 KB",
    uploadedAt: "2026-11-28 10:30 AM",
  },
  {
    id: "att-2",
    category: "Technical Specification",
    fileName: "Product_Datasheets_and_Compliance_Certificate.pdf",
    fileType: "application/pdf",
    fileSize: 1200 * 1024,
    fileSizeFormatted: "1.2 MB",
    uploadedAt: "2026-11-28 10:32 AM",
  },
];

// Helper to construct quotation data
function createQuotationData(
  invitationToken: string,
  csNumber: string,
  csDate: string,
  csSubject: string,
  department: string,
  deliveryLocation: string,
  submissionDeadline: string,
  supplierId: string,
  supplierCode: string,
  supplierName: string,
  contactPerson: string,
  email: string,
  mobile: string,
  officeAddress: string,
  quotationRef: string,
  quotationDate: string,
  leadTimeDays: number,
  paymentTerms: string,
  items: Array<{
    sl: number;
    itemId: string;
    itemCode: string;
    itemName: string;
    specification: string;
    brand: string;
    origin: string;
    uom: string;
    requiredQuantity: number;
    prUnitRate: number;
    quotedUnitRate: number;
  }>,
  discountAmount: number,
  vatPercent: number,
  taxPercent: number,
  otherCharges: number,
  attachments: PortalAttachment[] = DEFAULT_SAMPLE_ATTACHMENTS,
  status: "Draft" | "Submitted" = "Draft"
): TwoFormQuotationData {
  const processedItems: QuotationItemDetail[] = items.map((it) => ({
    ...it,
    quotedTotal: calculateItemTotal(it.requiredQuantity, it.quotedUnitRate),
  }));

  const fin = calculateFinancials(
    processedItems,
    discountAmount,
    vatPercent,
    taxPercent,
    otherCharges
  );

  return {
    invitationToken,
    csNumber,
    csDate,
    csSubject,
    department,
    deliveryLocation,
    currency: "BDT",
    submissionDeadline,
    supplierId,
    supplierCode,
    supplierName,
    contactPerson,
    email,
    mobile,
    officeAddress,
    quotationRef,
    quotationDate,
    leadTimeDays,
    paymentTerms,
    items: processedItems,
    financialSummary: fin,
    attachments,
    status,
    submittedAt: status === "Submitted" ? "2026-11-28T14:20:00.000Z" : undefined,
    declarationAccepted: status === "Submitted",
    version: 1,
    lastSavedAt: new Date().toISOString(),
  };
}

export const SEED_INVITATIONS: SupplierInvitationRecord[] = [
  // 1. Global Tech Solutions Ltd. (CS-2026-000001 - Matches primary Procurement CS)
  {
    invitationToken: "inv_global_tech_2026",
    invitationStatus: "Draft",
    invitationSentDate: "2026-09-20T10:00:00Z",
    firstOpenedDate: "2026-09-20T11:30:00Z",
    lastUpdatedDate: "2026-11-28T09:15:00Z",
    csInfo: {
      csNumber: "CS-2026-000001",
      csDate: "2026-09-21",
      csSubject:
        "Comparative Evaluation for procurement of 10x Business Laptops and 3x Network Printers against PR-2026-000001.",
      department: "Information Technology",
      deliveryLocation: "Pakiza Knit Composite Ltd, Central IT Store, Gorai, Mirzapur, Tangail",
      currency: "BDT",
      submissionDeadline: "2026-12-15T18:00:00",
      generalRequirements:
        "Authorized Tier-1 OEM partner warranty certificates with 3 years hardware replacement warranty required.",
      invitationReference: "RFQ-IT-2026-049",
      supportingDocuments: [
        {
          id: "cs-doc-it-1",
          name: "CS-2026-000001-IT-Equipment-Specs.pdf",
          size: "450 KB",
          type: "application/pdf",
        },
      ],
    },
    items: [
      {
        sl: 1,
        itemId: "pri-1",
        itemCode: "IT-LAP-001",
        itemName: "Dell Latitude 5540 Core i7 16GB/512GB",
        specification:
          "Intel Core i7-1365U, 16GB DDR5, 512GB NVMe SSD, 15.6 FHD IPS, Backlit KB, 3Y Warranty",
        brand: "Dell Technologies",
        origin: "Malaysia / Ireland",
        uom: "Pcs",
        requiredQuantity: 10,
        prUnitRate: 85000,
      },
      {
        sl: 2,
        itemId: "pri-2",
        itemCode: "IT-PRN-002",
        itemName: "HP LaserJet Enterprise MFP M528dn",
        specification:
          "Duplex network multifunction monochrome laser printer (Print, Scan, Copy), 45 ppm, Gigabit LAN, 2x550 sheet tray",
        brand: "HP Inc.",
        origin: "Singapore / Japan",
        uom: "Units",
        requiredQuantity: 3,
        prUnitRate: 48000,
      },
    ],
    supplierMaster: {
      supplierCode: "SUP-001",
      supplierName: "Global Tech Solutions Ltd.",
    },
    supplierContact: {
      contactPerson: "Tanvir Rahman",
      designation: "Enterprise Key Account Manager",
      email: "tanvir.rahman@globaltech.com.bd",
      mobile: "+880 1711-998877",
      officeAddress: "Navana Tower (Level 8), 45 Gulshan Avenue, Circle-1, Dhaka-1212",
      country: "Bangladesh",
    },
    quotationData: createQuotationData(
      "inv_global_tech_2026",
      "CS-2026-000001",
      "2026-09-21",
      "Comparative Evaluation for procurement of 10x Business Laptops and 3x Network Printers against PR-2026-000001.",
      "Information Technology",
      "Pakiza Knit Composite Ltd, Central IT Store, Gorai, Mirzapur, Tangail",
      "2026-12-15T18:00:00",
      "sup-global-01",
      "SUP-001",
      "Global Tech Solutions Ltd.",
      "Tanvir Rahman",
      "tanvir.rahman@globaltech.com.bd",
      "+880 1711-998877",
      "Navana Tower (Level 8), 45 Gulshan Avenue, Circle-1, Dhaka-1212",
      "GTS/QT/2026/889",
      "2026-11-28",
      14,
      "30 Days Net Credit",
      [
        {
          sl: 1,
          itemId: "pri-1",
          itemCode: "IT-LAP-001",
          itemName: "Dell Latitude 5540 Core i7 16GB/512GB",
          specification:
            "Intel Core i7-1365U, 16GB DDR5, 512GB NVMe SSD, 15.6 FHD IPS, Backlit KB, 3Y Warranty",
          brand: "Dell Technologies",
          origin: "Malaysia / Ireland",
          uom: "Pcs",
          requiredQuantity: 10,
          prUnitRate: 85000,
          quotedUnitRate: 82500,
        },
        {
          sl: 2,
          itemId: "pri-2",
          itemCode: "IT-PRN-002",
          itemName: "HP LaserJet Enterprise MFP M528dn",
          specification:
            "Duplex network multifunction monochrome laser printer (Print, Scan, Copy), 45 ppm, Gigabit LAN, 2x550 sheet tray",
          brand: "HP Inc.",
          origin: "Singapore / Japan",
          uom: "Units",
          requiredQuantity: 3,
          prUnitRate: 48000,
          quotedUnitRate: 46000,
        },
      ],
      13000,
      5.0,
      2.0,
      5000,
      DEFAULT_SAMPLE_ATTACHMENTS,
      "Draft"
    ),
  },

  // 2. Bengal Information Systems (CS-2026-000001 - Competing supplier)
  {
    invitationToken: "inv_bengal_systems_2026",
    invitationStatus: "Draft",
    invitationSentDate: "2026-09-20T10:00:00Z",
    firstOpenedDate: "2026-09-20T14:10:00Z",
    lastUpdatedDate: "2026-11-27T16:00:00Z",
    csInfo: {
      csNumber: "CS-2026-000001",
      csDate: "2026-09-21",
      csSubject:
        "Comparative Evaluation for procurement of 10x Business Laptops and 3x Network Printers against PR-2026-000001.",
      department: "Information Technology",
      deliveryLocation: "Pakiza Knit Composite Ltd, Central IT Store, Gorai, Mirzapur, Tangail",
      currency: "BDT",
      submissionDeadline: "2026-12-15T18:00:00",
      generalRequirements: "Full manufacturer authorization and 3 years warranty on laptops.",
      invitationReference: "RFQ-IT-2026-049",
    },
    items: [
      {
        sl: 1,
        itemId: "pri-1",
        itemCode: "IT-LAP-001",
        itemName: "Dell Latitude 5540 Core i7 16GB/512GB",
        specification:
          "Intel Core i7-1365U, 16GB DDR5, 512GB NVMe SSD, 15.6 FHD IPS, Backlit KB, 3Y Warranty",
        brand: "Dell Technologies",
        origin: "Malaysia / Ireland",
        uom: "Pcs",
        requiredQuantity: 10,
        prUnitRate: 85000,
      },
      {
        sl: 2,
        itemId: "pri-2",
        itemCode: "IT-PRN-002",
        itemName: "HP LaserJet Enterprise MFP M528dn",
        specification:
          "Duplex network multifunction monochrome laser printer (Print, Scan, Copy), 45 ppm, Gigabit LAN, 2x550 sheet tray",
        brand: "HP Inc.",
        origin: "Singapore / Japan",
        uom: "Units",
        requiredQuantity: 3,
        prUnitRate: 48000,
      },
    ],
    supplierMaster: {
      supplierCode: "SUP-002",
      supplierName: "Bengal Information Systems",
    },
    supplierContact: {
      contactPerson: "Arif Chowdhury",
      designation: "General Manager - Corporate Sales",
      email: "arif.c@bengalsys.com",
      mobile: "+880 1812-334455",
      officeAddress: "IDB Bhaban (4th Floor), E/8-A Rokeya Sarani, Agargaon, Dhaka-1207",
      country: "Bangladesh",
    },
    quotationData: createQuotationData(
      "inv_bengal_systems_2026",
      "CS-2026-000001",
      "2026-09-21",
      "Comparative Evaluation for procurement of 10x Business Laptops and 3x Network Printers against PR-2026-000001.",
      "Information Technology",
      "Pakiza Knit Composite Ltd, Central IT Store, Gorai, Mirzapur, Tangail",
      "2026-12-15T18:00:00",
      "sup-bengal-02",
      "SUP-002",
      "Bengal Information Systems",
      "Arif Chowdhury",
      "arif.c@bengalsys.com",
      "+880 1812-334455",
      "IDB Bhaban (4th Floor), E/8-A Rokeya Sarani, Agargaon, Dhaka-1207",
      "BIS-Q-26-442",
      "2026-11-28",
      10,
      "30 Days Net Credit",
      [
        {
          sl: 1,
          itemId: "pri-1",
          itemCode: "IT-LAP-001",
          itemName: "Dell Latitude 5540 Core i7 16GB/512GB",
          specification:
            "Intel Core i7-1365U, 16GB DDR5, 512GB NVMe SSD, 15.6 FHD IPS, Backlit KB, 3Y Warranty",
          brand: "Dell Technologies",
          origin: "Malaysia / Ireland",
          uom: "Pcs",
          requiredQuantity: 10,
          prUnitRate: 85000,
          quotedUnitRate: 84000,
        },
        {
          sl: 2,
          itemId: "pri-2",
          itemCode: "IT-PRN-002",
          itemName: "HP LaserJet Enterprise MFP M528dn",
          specification:
            "Duplex network multifunction monochrome laser printer (Print, Scan, Copy), 45 ppm, Gigabit LAN, 2x550 sheet tray",
          brand: "HP Inc.",
          origin: "Singapore / Japan",
          uom: "Units",
          requiredQuantity: 3,
          prUnitRate: 48000,
          quotedUnitRate: 47500,
        },
      ],
      10000,
      5.0,
      2.0,
      4000,
      DEFAULT_SAMPLE_ATTACHMENTS,
      "Draft"
    ),
  },

  // 3. Apex Textile Chemicals Ltd (CS-2026-000891 - Textile Dyes & Chemicals)
  {
    invitationToken: "inv_apex_textiles_2026",
    invitationStatus: "Draft",
    invitationSentDate: "2026-11-08T09:30:00Z",
    firstOpenedDate: "2026-11-08T11:15:00Z",
    lastUpdatedDate: "2026-11-28T10:00:00Z",
    csInfo: {
      csNumber: "CS-2026-000891",
      csDate: "2026-11-06",
      csSubject:
        "Procurement of Industrial Reactive Dyes, Eco-friendly Leveling Agents & Cationic Softeners for Dyeing Unit 3",
      department: "Textile Processing & Wet Finishing",
      deliveryLocation: "Pakiza Knit Composite Ltd, Central Chemical Warehouse, Gorai, Tangail",
      currency: "BDT",
      submissionDeadline: "2026-12-20T18:00:00",
      generalRequirements:
        "All supplied chemicals must be OEKO-TEX Standard 100 (Class 1) and ZDHC Level 3 certified. COA and TDS required.",
      invitationReference: "RFQ-CRIPTON-2026-CHM-041",
    },
    items: [
      {
        sl: 1,
        itemId: "item-chm-01",
        itemCode: "CHM-DYE-101",
        itemName: "Novacron Deep Black W-NN Reactive Dye",
        specification:
          "High build-up reactive black powder, wash-fastness grade 4-5, suitable for exhaust dyeing at 60°C",
        brand: "Novacron Huntsman",
        origin: "Switzerland",
        uom: "KG",
        requiredQuantity: 2500,
        prUnitRate: 820,
      },
      {
        sl: 2,
        itemId: "item-chm-02",
        itemCode: "CHM-AUX-204",
        itemName: "Ultravon PRE Wetting & Scouring Agent",
        specification:
          "Concentrated low-foaming biodegradable non-ionic surfactant, APEO/NPEO-free, pH 6.0-7.5",
        brand: "Huntsman Textile",
        origin: "Germany",
        uom: "KG",
        requiredQuantity: 1800,
        prUnitRate: 450,
      },
      {
        sl: 3,
        itemId: "item-chm-03",
        itemCode: "CHM-SFT-309",
        itemName: "Megasoft JET-50 Hydrophilic Silicone Softener",
        specification:
          "Micro-emulsion silicone, excellent drapability and soft touch, non-yellowing on optical white fabric",
        brand: "Rudolf Duraner",
        origin: "Turkey",
        uom: "KG",
        requiredQuantity: 1200,
        prUnitRate: 680,
      },
      {
        sl: 4,
        itemId: "item-chm-04",
        itemCode: "CHM-FIX-415",
        itemName: "Albafix WFF Formaldehyde-Free Dye Fixing Agent",
        specification:
          "Polyquaternary amine based, improves wet fastness without shade change, ZDHC Level 3 registered",
        brand: "Huntsman",
        origin: "Germany",
        uom: "KG",
        requiredQuantity: 800,
        prUnitRate: 520,
      },
    ],
    supplierMaster: {
      supplierCode: "SUP-TEX-0042",
      supplierName: "Apex Textile Chemicals Ltd",
    },
    supplierContact: {
      contactPerson: "Engr. Mahmudul Hasan",
      designation: "Director - Key Accounts & Industrial Sales",
      email: "m.hasan@apextexchem.com",
      mobile: "+880 1713-882299",
      officeAddress: "Plot 18, Road 11, Block-D, Banani Commercial Area, Dhaka-1213",
      country: "Bangladesh",
    },
    quotationData: createQuotationData(
      "inv_apex_textiles_2026",
      "CS-2026-000891",
      "2026-11-06",
      "Procurement of Industrial Reactive Dyes, Eco-friendly Leveling Agents & Cationic Softeners for Dyeing Unit 3",
      "Textile Processing & Wet Finishing",
      "Pakiza Knit Composite Ltd, Central Chemical Warehouse, Gorai, Tangail",
      "2026-12-20T18:00:00",
      "sup-apex-01",
      "SUP-TEX-0042",
      "Apex Textile Chemicals Ltd",
      "Engr. Mahmudul Hasan",
      "m.hasan@apextexchem.com",
      "+880 1713-882299",
      "Plot 18, Road 11, Block-D, Banani Commercial Area, Dhaka-1213",
      "QT-APEX-2026-0891",
      "2026-11-28",
      7,
      "30 Days Credit from Delivery & QA Clearance",
      [
        {
          sl: 1,
          itemId: "item-chm-01",
          itemCode: "CHM-DYE-101",
          itemName: "Novacron Deep Black W-NN Reactive Dye",
          specification:
            "High build-up reactive black powder, wash-fastness grade 4-5, suitable for exhaust dyeing at 60°C",
          brand: "Novacron Huntsman",
          origin: "Switzerland",
          uom: "KG",
          requiredQuantity: 2500,
          prUnitRate: 820,
          quotedUnitRate: 850,
        },
        {
          sl: 2,
          itemId: "item-chm-02",
          itemCode: "CHM-AUX-204",
          itemName: "Ultravon PRE Wetting & Scouring Agent",
          specification:
            "Concentrated low-foaming biodegradable non-ionic surfactant, APEO/NPEO-free, pH 6.0-7.5",
          brand: "Huntsman Textile",
          origin: "Germany",
          uom: "KG",
          requiredQuantity: 1800,
          prUnitRate: 450,
          quotedUnitRate: 430,
        },
        {
          sl: 3,
          itemId: "item-chm-03",
          itemCode: "CHM-SFT-309",
          itemName: "Megasoft JET-50 Hydrophilic Silicone Softener",
          specification:
            "Micro-emulsion silicone, excellent drapability and soft touch, non-yellowing on optical white fabric",
          brand: "Rudolf Duraner",
          origin: "Turkey",
          uom: "KG",
          requiredQuantity: 1200,
          prUnitRate: 680,
          quotedUnitRate: 660,
        },
        {
          sl: 4,
          itemId: "item-chm-04",
          itemCode: "CHM-FIX-415",
          itemName: "Albafix WFF Formaldehyde-Free Dye Fixing Agent",
          specification:
            "Polyquaternary amine based, improves wet fastness without shade change, ZDHC Level 3 registered",
          brand: "Huntsman",
          origin: "Germany",
          uom: "KG",
          requiredQuantity: 800,
          prUnitRate: 520,
          quotedUnitRate: 510,
        },
      ],
      45000,
      5.0,
      2.0,
      15000,
      DEFAULT_SAMPLE_ATTACHMENTS,
      "Draft"
    ),
  },

  // 4. Dyes & Chem Global Inc. (CS-2026-000891)
  {
    invitationToken: "inv_dyes_chem_global",
    invitationStatus: "Draft",
    invitationSentDate: "2026-11-08T09:30:00Z",
    firstOpenedDate: "2026-11-09T14:45:00Z",
    lastUpdatedDate: "2026-11-28T08:30:00Z",
    csInfo: {
      csNumber: "CS-2026-000891",
      csDate: "2026-11-06",
      csSubject:
        "Procurement of Industrial Reactive Dyes, Eco-friendly Leveling Agents & Cationic Softeners for Dyeing Unit 3",
      department: "Textile Processing & Wet Finishing",
      deliveryLocation: "Pakiza Knit Composite Ltd, Central Chemical Warehouse, Gorai, Tangail",
      currency: "BDT",
      submissionDeadline: "2026-12-20T18:00:00",
      generalRequirements: "ZDHC Level 3 and OEKO-TEX Standard 100 compliance certificates required.",
      invitationReference: "RFQ-CRIPTON-2026-CHM-041",
    },
    items: [
      {
        sl: 1,
        itemId: "item-chm-01",
        itemCode: "CHM-DYE-101",
        itemName: "Novacron Deep Black W-NN Reactive Dye",
        specification:
          "High build-up reactive black powder, wash-fastness grade 4-5, suitable for exhaust dyeing at 60°C",
        brand: "Dystar Levafix",
        origin: "Germany",
        uom: "KG",
        requiredQuantity: 2500,
        prUnitRate: 820,
      },
      {
        sl: 2,
        itemId: "item-chm-02",
        itemCode: "CHM-AUX-204",
        itemName: "Ultravon PRE Wetting & Scouring Agent",
        specification:
          "Concentrated low-foaming biodegradable non-ionic surfactant, APEO/NPEO-free, pH 6.0-7.5",
        brand: "Archroma",
        origin: "Switzerland",
        uom: "KG",
        requiredQuantity: 1800,
        prUnitRate: 450,
      },
      {
        sl: 3,
        itemId: "item-chm-03",
        itemCode: "CHM-SFT-309",
        itemName: "Megasoft JET-50 Hydrophilic Silicone Softener",
        specification:
          "Micro-emulsion silicone, excellent drapability and soft touch, non-yellowing on optical white fabric",
        brand: "CHT Group",
        origin: "Germany",
        uom: "KG",
        requiredQuantity: 1200,
        prUnitRate: 680,
      },
      {
        sl: 4,
        itemId: "item-chm-04",
        itemCode: "CHM-FIX-415",
        itemName: "Albafix WFF Formaldehyde-Free Dye Fixing Agent",
        specification:
          "Polyquaternary amine based, improves wet fastness without shade change, ZDHC Level 3 registered",
        brand: "Archroma",
        origin: "Switzerland",
        uom: "KG",
        requiredQuantity: 800,
        prUnitRate: 520,
      },
    ],
    supplierMaster: {
      supplierCode: "SUP-TEX-0089",
      supplierName: "Dyes & Chem Global Inc.",
    },
    supplierContact: {
      contactPerson: "Shahriar Kabir",
      designation: "Country Sales Manager",
      email: "skabir@dyeschemglobal.com",
      mobile: "+880 1914-556677",
      officeAddress: "House 24, Road 4, Sector 3, Uttara, Dhaka-1230",
      country: "Bangladesh",
    },
    quotationData: createQuotationData(
      "inv_dyes_chem_global",
      "CS-2026-000891",
      "2026-11-06",
      "Procurement of Industrial Reactive Dyes, Eco-friendly Leveling Agents & Cationic Softeners for Dyeing Unit 3",
      "Textile Processing & Wet Finishing",
      "Pakiza Knit Composite Ltd, Central Chemical Warehouse, Gorai, Tangail",
      "2026-12-20T18:00:00",
      "sup-dyes-02",
      "SUP-TEX-0089",
      "Dyes & Chem Global Inc.",
      "Shahriar Kabir",
      "skabir@dyeschemglobal.com",
      "+880 1914-556677",
      "House 24, Road 4, Sector 3, Uttara, Dhaka-1230",
      "DCG-QT-2026-441",
      "2026-11-28",
      12,
      "45 Days Credit",
      [
        {
          sl: 1,
          itemId: "item-chm-01",
          itemCode: "CHM-DYE-101",
          itemName: "Novacron Deep Black W-NN Reactive Dye",
          specification:
            "High build-up reactive black powder, wash-fastness grade 4-5, suitable for exhaust dyeing at 60°C",
          brand: "Dystar Levafix",
          origin: "Germany",
          uom: "KG",
          requiredQuantity: 2500,
          prUnitRate: 820,
          quotedUnitRate: 840,
        },
        {
          sl: 2,
          itemId: "item-chm-02",
          itemCode: "CHM-AUX-204",
          itemName: "Ultravon PRE Wetting & Scouring Agent",
          specification:
            "Concentrated low-foaming biodegradable non-ionic surfactant, APEO/NPEO-free, pH 6.0-7.5",
          brand: "Archroma",
          origin: "Switzerland",
          uom: "KG",
          requiredQuantity: 1800,
          prUnitRate: 450,
          quotedUnitRate: 440,
        },
        {
          sl: 3,
          itemId: "item-chm-03",
          itemCode: "CHM-SFT-309",
          itemName: "Megasoft JET-50 Hydrophilic Silicone Softener",
          specification:
            "Micro-emulsion silicone, excellent drapability and soft touch, non-yellowing on optical white fabric",
          brand: "CHT Group",
          origin: "Germany",
          uom: "KG",
          requiredQuantity: 1200,
          prUnitRate: 680,
          quotedUnitRate: 670,
        },
        {
          sl: 4,
          itemId: "item-chm-04",
          itemCode: "CHM-FIX-415",
          itemName: "Albafix WFF Formaldehyde-Free Dye Fixing Agent",
          specification:
            "Polyquaternary amine based, improves wet fastness without shade change, ZDHC Level 3 registered",
          brand: "Archroma",
          origin: "Switzerland",
          uom: "KG",
          requiredQuantity: 800,
          prUnitRate: 520,
          quotedUnitRate: 515,
        },
      ],
      38000,
      5.0,
      2.0,
      12000,
      DEFAULT_SAMPLE_ATTACHMENTS,
      "Draft"
    ),
  },
];
