/**
 * Department Wise General Cost Analysis Report Data
 * Baseline records transcribed directly from official enterprise audit reference
 */

export interface DepartmentGeneralCostRecord {
  id: string;
  sl: number;
  company?: string;
  store?: string;
  itemCategory?: string;
  itemGroup?: string;
  department: string;
  itemName: string;
  unit: string;
  generalQty: number;
  rate: number;
  totalCost: number;
  date: string;
  year: number;
  month: string;
  costCenter?: string;
  remarks?: string;
}

export const DEFAULT_GENERAL_COST_RECORDS: DepartmentGeneralCostRecord[] = [
  // Civil Department (from reference screenshot)
  {
    id: "dgc-12201",
    sl: 12201,
    department: "Civil",
    itemName: "Stone 1/2",
    unit: "CFT",
    generalQty: 1020.40,
    rate: 105.0,
    totalCost: 557090.0,
    date: "2026-02-14",
    year: 2026,
    month: "February",
    costCenter: "CC-CIV-01",
  },
  {
    id: "dgc-12202",
    sl: 12202,
    department: "Civil",
    itemName: "Sylhet Sand",
    unit: "CFT",
    generalQty: 1208.03,
    rate: 128.0,
    totalCost: 154627.84,
    date: "2026-02-18",
    year: 2026,
    month: "February",
    costCenter: "CC-CIV-01",
  },
  {
    id: "dgc-12203",
    sl: 12203,
    department: "Civil",
    itemName: "Thread Tape",
    unit: "PCS",
    generalQty: 100,
    rate: 14.0,
    totalCost: 1400.0,
    date: "2026-02-20",
    year: 2026,
    month: "February",
    costCenter: "CC-CIV-01",
  },
  {
    id: "dgc-12204",
    sl: 12204,
    department: "Civil",
    itemName: 'UPVC Elbow Plain 1.1/2"',
    unit: "PCS",
    generalQty: 11,
    rate: 25.0,
    totalCost: 275.0,
    date: "2026-02-22",
    year: 2026,
    month: "February",
    costCenter: "CC-CIV-01",
  },
  {
    id: "dgc-12205",
    sl: 12205,
    department: "Civil",
    itemName: "UPVC Plain Bend 40mm",
    unit: "PCS",
    generalQty: 12,
    rate: 30.0,
    totalCost: 360.0,
    date: "2026-02-22",
    year: 2026,
    month: "February",
    costCenter: "CC-CIV-01",
  },
  {
    id: "dgc-12206",
    sl: 12206,
    department: "Civil",
    itemName: "UPVC Plain Bend 50mm",
    unit: "PCS",
    generalQty: 1,
    rate: 30.0,
    totalCost: 30.0,
    date: "2026-02-23",
    year: 2026,
    month: "February",
    costCenter: "CC-CIV-01",
  },
  {
    id: "dgc-12207",
    sl: 12207,
    department: "Civil",
    itemName: "UPVC Plain Tee 50mm",
    unit: "PCS",
    generalQty: 23,
    rate: 40.0,
    totalCost: 920.0,
    date: "2026-02-24",
    year: 2026,
    month: "February",
    costCenter: "CC-CIV-01",
  },
  {
    id: "dgc-12208",
    sl: 12208,
    department: "Civil",
    itemName: "Water Paper 120",
    unit: "PCS",
    generalQty: 20,
    rate: 25.0,
    totalCost: 500.0,
    date: "2026-02-25",
    year: 2026,
    month: "February",
    costCenter: "CC-CIV-01",
  },

  // Commercial Department (from reference screenshot)
  {
    id: "dgc-12209",
    sl: 12209,
    department: "Commercial",
    itemName: "Offset Paper A4",
    unit: "RIM",
    generalQty: 6,
    rate: 393.0,
    totalCost: 2358.0,
    date: "2026-01-15",
    year: 2026,
    month: "January",
    costCenter: "CC-COM-01",
  },

  // Cutting Department (from reference screenshot)
  {
    id: "dgc-12210",
    sl: 12210,
    department: "Cutting",
    itemName: "Air Freshener",
    unit: "PCS",
    generalQty: 2,
    rate: 260.0,
    totalCost: 520.0,
    date: "2026-01-10",
    year: 2026,
    month: "January",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12211",
    sl: 12211,
    department: "Cutting",
    itemName: 'Auto Cutter Poly Width-100"',
    unit: "KG",
    generalQty: 1080,
    rate: 193.0,
    totalCost: 208440.0,
    date: "2026-01-14",
    year: 2026,
    month: "January",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12212",
    sl: 12212,
    department: "Cutting",
    itemName: "Ball Pen Black",
    unit: "PCS",
    generalQty: 26,
    rate: 4.02,
    totalCost: 104.52,
    date: "2026-01-18",
    year: 2026,
    month: "January",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12213",
    sl: 12213,
    department: "Cutting",
    itemName: "Calculator",
    unit: "PCS",
    generalQty: 1,
    rate: 440.0,
    totalCost: 440.0,
    date: "2026-01-20",
    year: 2026,
    month: "January",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12214",
    sl: 12214,
    department: "Cutting",
    itemName: "Cartridge 45A",
    unit: "PCS",
    generalQty: 8,
    rate: 3600.0,
    totalCost: 28800.0,
    date: "2026-01-22",
    year: 2026,
    month: "January",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12215",
    sl: 12215,
    department: "Cutting",
    itemName: "Cutter Knife-lager 90 (for Morgan)",
    unit: "PCS",
    generalQty: 30,
    rate: 3250.0,
    totalCost: 97500.0,
    date: "2026-02-02",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12216",
    sl: 12216,
    department: "Cutting",
    itemName: 'Cutter Machine Knife 10"',
    unit: "PCS",
    generalQty: 216,
    rate: 37.5,
    totalCost: 8100.0,
    date: "2026-02-05",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12217",
    sl: 12217,
    department: "Cutting",
    itemName: "Cutting Operation Sheet Book",
    unit: "PCS",
    generalQty: 50,
    rate: 70.72,
    totalCost: 3536.0,
    date: "2026-02-08",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12218",
    sl: 12218,
    department: "Cutting",
    itemName: "Daily Input Chart",
    unit: "Book",
    generalQty: 36,
    rate: 210.0,
    totalCost: 7560.0,
    date: "2026-02-10",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12219",
    sl: 12219,
    department: "Cutting",
    itemName: "Delivery Challan Book",
    unit: "PCS",
    generalQty: 11,
    rate: 210.0,
    totalCost: 2310.0,
    date: "2026-02-12",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12220",
    sl: 12220,
    department: "Cutting",
    itemName: "Facial Tissue",
    unit: "BOX",
    generalQty: 3,
    rate: 56.5,
    totalCost: 169.5,
    date: "2026-02-14",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12221",
    sl: 12221,
    department: "Cutting",
    itemName: "Gate Pass Book",
    unit: "PCS",
    generalQty: 2,
    rate: 155.0,
    totalCost: 310.0,
    date: "2026-02-15",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12222",
    sl: 12222,
    department: "Cutting",
    itemName: 'Gum Tape 2.1/2"',
    unit: "PCS",
    generalQty: 1800,
    rate: 27.0,
    totalCost: 48600.0,
    date: "2026-02-16",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12223",
    sl: 12223,
    department: "Cutting",
    itemName: 'HDPE Poly Bag 36"x50"',
    unit: "KG",
    generalQty: 670,
    rate: 207.0,
    totalCost: 138690.0,
    date: "2026-02-18",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12224",
    sl: 12224,
    department: "Cutting",
    itemName: "Ink for Numbering M/C (Blitz)",
    unit: "PCS",
    generalQty: 400,
    rate: 60.0,
    totalCost: 24000.0,
    date: "2026-02-20",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12225",
    sl: 12225,
    department: "Cutting",
    itemName: "Knife (YCG GT.V8.01.004.0024 YYC Auto Cutter)",
    unit: "PCS",
    generalQty: 10,
    rate: 0.0,
    totalCost: 0.0,
    date: "2026-02-21",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12226",
    sl: 12226,
    department: "Cutting",
    itemName: 'Lay Punch Paper 84"',
    unit: "KG",
    generalQty: 268,
    rate: 54.0,
    totalCost: 14472.0,
    date: "2026-02-22",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12227",
    sl: 12227,
    department: "Cutting",
    itemName: 'Marker Paper 72"',
    unit: "KG",
    generalQty: 1000,
    rate: 56.0,
    totalCost: 56000.0,
    date: "2026-02-23",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12228",
    sl: 12228,
    department: "Cutting",
    itemName: 'Marker Paper 84"',
    unit: "KG",
    generalQty: 4500,
    rate: 63.0,
    totalCost: 283500.0,
    date: "2026-02-24",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12229",
    sl: 12229,
    department: "Cutting",
    itemName: "Marker Pen Black",
    unit: "PCS",
    generalQty: 9,
    rate: 40.0,
    totalCost: 360.0,
    date: "2026-02-25",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12230",
    sl: 12230,
    department: "Cutting",
    itemName: "Numbering Sticker",
    unit: "PCS",
    generalQty: 22500,
    rate: 14.0,
    totalCost: 315000.0,
    date: "2026-02-26",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },
  {
    id: "dgc-12231",
    sl: 12231,
    department: "Cutting",
    itemName: "Offset Paper A4",
    unit: "RIM",
    generalQty: 163,
    rate: 393.0,
    totalCost: 64059.0,
    date: "2026-02-27",
    year: 2026,
    month: "February",
    costCenter: "CC-CUT-01",
  },

  // Sewing Department Records
  {
    id: "dgc-12232",
    sl: 12232,
    department: "Sewing",
    itemName: "Sewing Machine Needle DBx1 #14",
    unit: "PCS",
    generalQty: 1500,
    rate: 18.5,
    totalCost: 27750.0,
    date: "2026-02-12",
    year: 2026,
    month: "February",
    costCenter: "CC-SEW-01",
  },
  {
    id: "dgc-12233",
    sl: 12233,
    department: "Sewing",
    itemName: "Thread Trimmer Snip Blade",
    unit: "PCS",
    generalQty: 120,
    rate: 45.0,
    totalCost: 5400.0,
    date: "2026-02-15",
    year: 2026,
    month: "February",
    costCenter: "CC-SEW-01",
  },
  {
    id: "dgc-12234",
    sl: 12234,
    department: "Sewing",
    itemName: "Industrial Lubricant White Mineral Oil ISO 32",
    unit: "Ltr",
    generalQty: 200,
    rate: 280.0,
    totalCost: 56000.0,
    date: "2026-02-18",
    year: 2026,
    month: "February",
    costCenter: "CC-SEW-01",
  },
  {
    id: "dgc-12235",
    sl: 12235,
    department: "Sewing",
    itemName: "Rotary Hook for Lockstitch M/C (Koban)",
    unit: "PCS",
    generalQty: 15,
    rate: 1450.0,
    totalCost: 21750.0,
    date: "2026-02-21",
    year: 2026,
    month: "February",
    costCenter: "CC-SEW-01",
  },

  // Dyeing & Finishing Department Records
  {
    id: "dgc-12236",
    sl: 12236,
    department: "Dyeing",
    itemName: "Caustic Soda Flakes (Rayon Grade)",
    unit: "KG",
    generalQty: 1500,
    rate: 72.0,
    totalCost: 108000.0,
    date: "2026-02-10",
    year: 2026,
    month: "February",
    costCenter: "CC-DYE-01",
  },
  {
    id: "dgc-12237",
    sl: 12237,
    department: "Dyeing",
    itemName: "Glacial Acetic Acid 99.8%",
    unit: "KG",
    generalQty: 850,
    rate: 115.0,
    totalCost: 97750.0,
    date: "2026-02-14",
    year: 2026,
    month: "February",
    costCenter: "CC-DYE-01",
  },
  {
    id: "dgc-12238",
    sl: 12238,
    department: "Dyeing",
    itemName: "Silicone Anti-Foam Defoamer",
    unit: "KG",
    generalQty: 250,
    rate: 340.0,
    totalCost: 85000.0,
    date: "2026-02-19",
    year: 2026,
    month: "February",
    costCenter: "CC-DYE-01",
  },

  // Maintenance & Engineering
  {
    id: "dgc-12239",
    sl: 12239,
    department: "Maintenance",
    itemName: "V-Belt B-48 High Torque",
    unit: "PCS",
    generalQty: 45,
    rate: 320.0,
    totalCost: 14400.0,
    date: "2026-02-05",
    year: 2026,
    month: "February",
    costCenter: "CC-MNT-01",
  },
  {
    id: "dgc-12240",
    sl: 12240,
    department: "Maintenance",
    itemName: "Deep Groove Ball Bearing 6205-2RS",
    unit: "PCS",
    generalQty: 35,
    rate: 480.0,
    totalCost: 16800.0,
    date: "2026-02-16",
    year: 2026,
    month: "February",
    costCenter: "CC-MNT-01",
  },
  {
    id: "dgc-12241",
    sl: 12241,
    department: "Maintenance",
    itemName: "Heavy Duty Lithium Complex Grease MP3",
    unit: "KG",
    generalQty: 90,
    rate: 410.0,
    totalCost: 36900.0,
    date: "2026-02-22",
    year: 2026,
    month: "February",
    costCenter: "CC-MNT-01",
  },

  // Quality Assurance
  {
    id: "dgc-12242",
    sl: 12242,
    department: "Quality",
    itemName: "GSM Round Cutter Replacement Blades (Set of 4)",
    unit: "PCS",
    generalQty: 18,
    rate: 280.0,
    totalCost: 5040.0,
    date: "2026-02-08",
    year: 2026,
    month: "February",
    costCenter: "CC-QAD-01",
  },
  {
    id: "dgc-12243",
    sl: 12243,
    department: "Quality",
    itemName: "Fiberglass Measuring Tape 60 inch / 150 cm",
    unit: "PCS",
    generalQty: 60,
    rate: 65.0,
    totalCost: 3900.0,
    date: "2026-02-14",
    year: 2026,
    month: "February",
    costCenter: "CC-QAD-01",
  },
  {
    id: "dgc-12244",
    sl: 12244,
    department: "Quality",
    itemName: "Inspection QC Passed Arrow Stickers (Roll of 1000)",
    unit: "Roll",
    generalQty: 150,
    rate: 140.0,
    totalCost: 21000.0,
    date: "2026-02-23",
    year: 2026,
    month: "February",
    costCenter: "CC-QAD-01",
  },

  // Finishing & Packing
  {
    id: "dgc-12245",
    sl: 12245,
    department: "Finishing",
    itemName: "Kimble Tag Pin Standard 25mm (5000/Box)",
    unit: "BOX",
    generalQty: 40,
    rate: 220.0,
    totalCost: 8800.0,
    date: "2026-02-17",
    year: 2026,
    month: "February",
    costCenter: "CC-FIN-01",
  },
  {
    id: "dgc-12246",
    sl: 12246,
    department: "Finishing",
    itemName: "Silica Gel Desiccant Pouch 2g (1000 Pcs/Bag)",
    unit: "Bag",
    generalQty: 25,
    rate: 650.0,
    totalCost: 16250.0,
    date: "2026-02-24",
    year: 2026,
    month: "February",
    costCenter: "CC-FIN-01",
  },
];

export const GENERAL_COST_STORAGE_KEY = "cripton_general_cost_records_v1";

export const ALL_GENERAL_COST_COMPANIES: string[] = [
  "Pakiza Knit Composite Ltd.",
  "Pakiza Apparels Ltd.",
  "Pakiza Spinning Mills Ltd.",
];

export const ALL_GENERAL_COST_STORES: string[] = [
  "Central Main Store",
  "Dyeing Chemical Store",
  "Civil & Maintenance Store",
  "Accessories Store",
  "General Store",
];

export const ALL_GENERAL_COST_CATEGORIES: string[] = [
  "Civil & Construction",
  "General Stationery",
  "Packaging & Poly",
  "Chemical & Dyeing",
  "Electrical & Hardware",
];

export const ALL_GENERAL_COST_GROUPS: string[] = [
  "Building Materials",
  "Office Supplies",
  "Poly & Cartons",
  "Dyes & Auxiliaries",
  "Maintenance Spares",
];

function enrichGeneralCostRecord(
  r: DepartmentGeneralCostRecord
): DepartmentGeneralCostRecord {
  const d = r.department.toLowerCase();
  const it = r.itemName.toLowerCase();

  const company =
    r.company ||
    (d.includes("dyeing") || d.includes("knitting") || d.includes("yarn")
      ? "Pakiza Knit Composite Ltd."
      : d.includes("finishing") || d.includes("cutting") || d.includes("sewing") || d.includes("accessories")
        ? "Pakiza Apparels Ltd."
        : "Pakiza Spinning Mills Ltd.");

  const store =
    r.store ||
    (d.includes("civil")
      ? "Civil & Maintenance Store"
      : d.includes("dyeing") || d.includes("chemical")
        ? "Dyeing Chemical Store"
        : d.includes("finishing") || d.includes("accessories")
          ? "Accessories Store"
          : d.includes("general")
            ? "General Store"
            : "Central Main Store");

  const itemCategory =
    r.itemCategory ||
    (d.includes("civil") || it.includes("sand") || it.includes("stone") || it.includes("upvc")
      ? "Civil & Construction"
      : it.includes("poly") || it.includes("tape") || it.includes("silica") || it.includes("tag")
        ? "Packaging & Poly"
        : it.includes("acid") || it.includes("soda") || it.includes("dye") || it.includes("binder")
          ? "Chemical & Dyeing"
          : it.includes("wire") || it.includes("led") || it.includes("lubricant") || it.includes("knife")
            ? "Electrical & Hardware"
            : "General Stationery");

  const itemGroup =
    r.itemGroup ||
    (itemCategory === "Civil & Construction"
      ? "Building Materials"
      : itemCategory === "Packaging & Poly"
        ? "Poly & Cartons"
        : itemCategory === "Chemical & Dyeing"
          ? "Dyes & Auxiliaries"
          : itemCategory === "Electrical & Hardware"
            ? "Maintenance Spares"
            : "Office Supplies");

  return {
    ...r,
    company,
    store,
    itemCategory,
    itemGroup,
  };
}

export function getStoredGeneralCostRecords(): DepartmentGeneralCostRecord[] {
  if (typeof window === "undefined") {
    return DEFAULT_GENERAL_COST_RECORDS.map(enrichGeneralCostRecord);
  }
  try {
    const raw = localStorage.getItem(GENERAL_COST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(enrichGeneralCostRecord);
      }
    }
  } catch (e) {
    console.error("Failed to read general cost records from localStorage:", e);
  }
  return DEFAULT_GENERAL_COST_RECORDS.map(enrichGeneralCostRecord);
}
