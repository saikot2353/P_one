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
  ArrowUpRight,
  Calendar,
  X,
  Package,
  Boxes,
  Users,
  CheckCircle2,
  Building2,
  MapPin,
  Store,
  DollarSign,
  Tag,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  ReportMultiSelect,
  ReportActiveFilterBadges,
} from "@/components/reports/ReportMultiSelect";
import {
  getStoredMaterialIssues,
  DEFAULT_MATERIAL_ISSUES,
  MaterialIssue,
} from "@/lib/inventory-requisition-issue-data";
import { formatAmount, getActiveCurrencyConfig } from "@/lib/currency-format-utils";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/inv-report-issue-register")({
  head: () => ({
    meta: [
      { title: "Item Issue Register — Daily Employee Issuance | CRIPTON" },
      {
        name: "description",
        content:
          "Standardized Item Issue Register displaying daily employee-wise item issuance details, quantities, unit rates, total values, and multi-facility breakdown.",
      },
    ],
  }),
  component: ItemIssueRegisterPage,
});

export interface EmployeeItemIssueRow {
  id: string;
  issueDate: string;
  issueNo: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  company: string;
  area: string;
  store: string;
  itemCategory: string;
  itemCode: string;
  itemName: string;
  specification: string;
  brand: string;
  origin: string;
  uom: string;
  issueQuantity: number;
  unitRate: number;
  totalIssueValue: number;
  issuedBy: string;
}

// Master comprehensive baseline daily issuance dataset across departments and facilities
const BASELINE_EMPLOYEE_ISSUE_RECORDS: EmployeeItemIssueRow[] = [
  // Issue 1: Production Knitting
  {
    id: "eiss-001-1",
    issueDate: "2026-10-25",
    issueNo: "ISS-2026-0001",
    employeeId: "EMP-00142",
    employeeName: "Md. Anik Islam",
    department: "Production (Knitting)",
    designation: "Deputy Manager",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "PKCL Central Raw Material Warehouse",
    itemCategory: "Raw Materials",
    itemCode: "ITM-YRN-30-1",
    itemName: "100% Combed Cotton Yarn Ne 30/1",
    specification: "100% Combed Cotton, Ne 30/1 ring spun, Auto coned",
    brand: "Groz-Beckert",
    origin: "Bangladesh",
    uom: "KG",
    issueQuantity: 500,
    unitRate: 420,
    totalIssueValue: 210000,
    issuedBy: "Tahmid Afsar Shapno (Store Officer)",
  },
  {
    id: "eiss-001-2",
    issueDate: "2026-10-25",
    issueNo: "ISS-2026-0001",
    employeeId: "EMP-00142",
    employeeName: "Md. Anik Islam",
    department: "Production (Knitting)",
    designation: "Deputy Manager",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "PKCL Central Raw Material Warehouse",
    itemCategory: "Office Stationery",
    itemCode: "CAT-OFFICE-PAPER",
    itemName: "A4 Printing Paper 80 GSM",
    specification: "Standard 80 GSM white paper reams",
    brand: "Double A",
    origin: "Thailand",
    uom: "REAM",
    issueQuantity: 100,
    unitRate: 70,
    totalIssueValue: 7000,
    issuedBy: "Tahmid Afsar Shapno (Store Officer)",
  },

  // Issue 2: Maintenance & Engineering
  {
    id: "eiss-002-1",
    issueDate: "2026-10-24",
    issueNo: "ISS-2026-0002",
    employeeId: "EMP-00188",
    employeeName: "Engr. Rafiqul Islam",
    department: "Maintenance & Engineering",
    designation: "Senior Maintenance Engineer",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "PKCL Central Raw Material Warehouse",
    itemCategory: "Lubricants & Oils",
    itemCode: "LUB-001",
    itemName: "Lubricant Oil ISO VG 68",
    specification: "Synthetic ISO VG 68 Gear & Spindle Oil",
    brand: "Mobil",
    origin: "Singapore",
    uom: "LTR",
    issueQuantity: 60,
    unitRate: 350,
    totalIssueValue: 21000,
    issuedBy: "Arifur Rahman (Store Keeper)",
  },
  {
    id: "eiss-002-2",
    issueDate: "2026-10-24",
    issueNo: "ISS-2026-0002",
    employeeId: "EMP-00188",
    employeeName: "Engr. Rafiqul Islam",
    department: "Maintenance & Engineering",
    designation: "Senior Maintenance Engineer",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "PKCL Central Raw Material Warehouse",
    itemCategory: "Spare Parts",
    itemCode: "SP-BRG-6204",
    itemName: "Deep Groove Ball Bearing 6204-2RS",
    specification: "20x47x14mm Sealed Ball Bearing",
    brand: "SKF",
    origin: "Sweden",
    uom: "PCS",
    issueQuantity: 24,
    unitRate: 480,
    totalIssueValue: 11520,
    issuedBy: "Arifur Rahman (Store Keeper)",
  },

  // Issue 3: Dyeing & Finishing
  {
    id: "eiss-003-1",
    issueDate: "2026-10-22",
    issueNo: "ISS-2026-0003",
    employeeId: "EMP-00205",
    employeeName: "Kabir Hossain",
    department: "Dyeing & Finishing",
    designation: "Dyeing Master",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "Chemical Store",
    itemCategory: "Dyes & Chemicals",
    itemCode: "CHM-001",
    itemName: "Reactive Black B Dye",
    specification: "C.I. Reactive Black 5, 150% conc.",
    brand: "Novacron",
    origin: "Switzerland",
    uom: "KG",
    issueQuantity: 250,
    unitRate: 620,
    totalIssueValue: 155000,
    issuedBy: "Zahid Hasan (Asst. Store Officer)",
  },
  {
    id: "eiss-003-2",
    issueDate: "2026-10-22",
    issueNo: "ISS-2026-0003",
    employeeId: "EMP-00205",
    employeeName: "Kabir Hossain",
    department: "Dyeing & Finishing",
    designation: "Dyeing Master",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "Chemical Store",
    itemCategory: "Dyes & Chemicals",
    itemCode: "CHM-002",
    itemName: "Soda Ash Dense 99.2%",
    specification: "Sodium Carbonate Industrial Grade",
    brand: "Tata Chemicals",
    origin: "India",
    uom: "KG",
    issueQuantity: 1200,
    unitRate: 48,
    totalIssueValue: 57600,
    issuedBy: "Zahid Hasan (Asst. Store Officer)",
  },

  // Issue 4: Quality Assurance
  {
    id: "eiss-004-1",
    issueDate: "2026-10-20",
    issueNo: "ISS-2026-0004",
    employeeId: "EMP-00312",
    employeeName: "Farhana Akter",
    department: "Quality Assurance",
    designation: "QA Incharge",
    company: "Pakiza Apparels Ltd",
    area: "PAL - Gazipur",
    store: "Central Warehouse (Gazipur)",
    itemCategory: "Accessories",
    itemCode: "ACC-001",
    itemName: "Sewing Thread 40/2 5000m",
    specification: "Spun Polyester 40/2 High Tenacity",
    brand: "Astra",
    origin: "Bangladesh",
    uom: "CONE",
    issueQuantity: 150,
    unitRate: 95,
    totalIssueValue: 14250,
    issuedBy: "Shahadat Hossain (Store Manager)",
  },
  {
    id: "eiss-004-2",
    issueDate: "2026-10-20",
    issueNo: "ISS-2026-0004",
    employeeId: "EMP-00312",
    employeeName: "Farhana Akter",
    department: "Quality Assurance",
    designation: "QA Incharge",
    company: "Pakiza Apparels Ltd",
    area: "PAL - Gazipur",
    store: "Central Warehouse (Gazipur)",
    itemCategory: "Accessories",
    itemCode: "CAT-TAG-PIN",
    itemName: "Kimball Tag Pin 35mm",
    specification: "Standard Fine Fabric Tag Pins",
    brand: "Avery Dennison",
    origin: "USA",
    uom: "BOX",
    issueQuantity: 40,
    unitRate: 180,
    totalIssueValue: 7200,
    issuedBy: "Shahadat Hossain (Store Manager)",
  },

  // Issue 5: Cutting & Sewing
  {
    id: "eiss-005-1",
    issueDate: "2026-10-18",
    issueNo: "ISS-2026-0005",
    employeeId: "EMP-00420",
    employeeName: "Mizanur Rahman",
    department: "Cutting & Sewing",
    designation: "Floor Supervisor",
    company: "Pakiza Apparels Ltd",
    area: "PAL - Gazipur",
    store: "Central Warehouse (Gazipur)",
    itemCategory: "Spare Parts",
    itemCode: "BLD-CUT-01",
    itemName: 'Straight Knife Cutting Blade 8"',
    specification: "High Speed Alloy Steel Wave Edge",
    brand: "Eastman",
    origin: "USA",
    uom: "PCS",
    issueQuantity: 30,
    unitRate: 650,
    totalIssueValue: 19500,
    issuedBy: "Shahadat Hossain (Store Manager)",
  },
  {
    id: "eiss-005-2",
    issueDate: "2026-10-18",
    issueNo: "ISS-2026-0005",
    employeeId: "EMP-00420",
    employeeName: "Mizanur Rahman",
    department: "Cutting & Sewing",
    designation: "Floor Supervisor",
    company: "Pakiza Apparels Ltd",
    area: "PAL - Gazipur",
    store: "Central Warehouse (Gazipur)",
    itemCategory: "Consumables",
    itemCode: "CHLK-TLR-01",
    itemName: "Tailor Chalk White/Blue",
    specification: "Wax-based Garment Marking Chalk",
    brand: "Panda",
    origin: "Japan",
    uom: "BOX",
    issueQuantity: 25,
    unitRate: 120,
    totalIssueValue: 3000,
    issuedBy: "Shahadat Hossain (Store Manager)",
  },

  // Issue 6: Spinning Unit
  {
    id: "eiss-006-1",
    issueDate: "2026-10-15",
    issueNo: "ISS-2026-0006",
    employeeId: "EMP-00508",
    employeeName: "Nazmul Huda",
    department: "Spinning Unit 1",
    designation: "Shift Incharge",
    company: "Pakiza Spinning Mills Ltd",
    area: "PSML - Tongi",
    store: "Spare Parts Store (Dhamrai)",
    itemCategory: "Raw Materials",
    itemCode: "YRN-001",
    itemName: "Cotton Yarn 30/1 Combed",
    specification: "100% Cotton Ring Spun Ne 30/1",
    brand: "Meghna Gold",
    origin: "Bangladesh",
    uom: "KG",
    issueQuantity: 800,
    unitRate: 380,
    totalIssueValue: 304000,
    issuedBy: "Kazi Monirul Islam (Store Incharge)",
  },
  {
    id: "eiss-006-2",
    issueDate: "2026-10-15",
    issueNo: "ISS-2026-0006",
    employeeId: "EMP-00508",
    employeeName: "Nazmul Huda",
    department: "Spinning Unit 1",
    designation: "Shift Incharge",
    company: "Pakiza Spinning Mills Ltd",
    area: "PSML - Tongi",
    store: "Spare Parts Store (Dhamrai)",
    itemCategory: "Spare Parts",
    itemCode: "BELT-V-B64",
    itemName: "Industrial V-Belt B-64",
    specification: "Classical V-Belt Rubber Anti-Static",
    brand: "Bando",
    origin: "Japan",
    uom: "PCS",
    issueQuantity: 12,
    unitRate: 550,
    totalIssueValue: 6600,
    issuedBy: "Kazi Monirul Islam (Store Incharge)",
  },

  // Issue 7: Woven Garments Finishing
  {
    id: "eiss-007-1",
    issueDate: "2026-10-12",
    issueNo: "ISS-2026-0007",
    employeeId: "EMP-00615",
    employeeName: "Tanvir Ahmed",
    department: "Woven Garments Finishing",
    designation: "Production Officer",
    company: "Pakiza Woven Fashion Ltd",
    area: "PWFL - Narayanganj",
    store: "General Store (PWFL)",
    itemCategory: "Direct Material",
    itemCode: "FAB-001",
    itemName: "Cotton Twill 20x16 Fabric",
    specification: "100% Cotton 3/1 Twill Weave 240 GSM",
    brand: "Pakiza Woven",
    origin: "Bangladesh",
    uom: "YDS",
    issueQuantity: 400,
    unitRate: 195,
    totalIssueValue: 78000,
    issuedBy: "Mamunur Rashid (Senior Store Keeper)",
  },
  {
    id: "eiss-007-2",
    issueDate: "2026-10-12",
    issueNo: "ISS-2026-0007",
    employeeId: "EMP-00615",
    employeeName: "Tanvir Ahmed",
    department: "Woven Garments Finishing",
    designation: "Production Officer",
    company: "Pakiza Woven Fashion Ltd",
    area: "PWFL - Narayanganj",
    store: "General Store (PWFL)",
    itemCategory: "Packaging Materials",
    itemCode: "POLY-BAG-01",
    itemName: 'Self-Adhesive Poly Bag 12x15"',
    specification: "PP Clear Garment Packaging Bag 30 Micron",
    brand: "Olympic",
    origin: "Bangladesh",
    uom: "KG",
    issueQuantity: 80,
    unitRate: 240,
    totalIssueValue: 19200,
    issuedBy: "Mamunur Rashid (Senior Store Keeper)",
  },

  // Issue 8: HR & Admin
  {
    id: "eiss-008-1",
    issueDate: "2026-10-10",
    issueNo: "ISS-2026-0008",
    employeeId: "EMP-00722",
    employeeName: "Sohanur Rahman Sohan",
    department: "HR, Admin and Compliance",
    designation: "Executive",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "Central Warehouse (Savar)",
    itemCategory: "Office Furniture",
    itemCode: "ITM-001",
    itemName: "Manager Chair High Back",
    specification: "Ergonomic Mesh High Back with Gas Lift",
    brand: "Hatil",
    origin: "Bangladesh",
    uom: "PCS",
    issueQuantity: 4,
    unitRate: 4500,
    totalIssueValue: 18000,
    issuedBy: "Tahmid Afsar Shapno (Store Officer)",
  },
  {
    id: "eiss-008-2",
    issueDate: "2026-10-10",
    issueNo: "ISS-2026-0008",
    employeeId: "EMP-00722",
    employeeName: "Sohanur Rahman Sohan",
    department: "HR, Admin and Compliance",
    designation: "Executive",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "Central Warehouse (Savar)",
    itemCategory: "Office Stationery",
    itemCode: "CAT-OFFICE-PAPER",
    itemName: "A4 Printing Paper 80 GSM",
    specification: "Standard 80 GSM white paper reams",
    brand: "Double A",
    origin: "Thailand",
    uom: "REAM",
    issueQuantity: 50,
    unitRate: 70,
    totalIssueValue: 3500,
    issuedBy: "Tahmid Afsar Shapno (Store Officer)",
  },

  // Issue 9: Electrical Maintenance
  {
    id: "eiss-009-1",
    issueDate: "2026-10-08",
    issueNo: "ISS-2026-0009",
    employeeId: "EMP-00831",
    employeeName: "Delwar Hossain",
    department: "Electrical Maintenance",
    designation: "Senior Electrician",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "PKCL Central Raw Material Warehouse",
    itemCategory: "Electrical Supplies",
    itemCode: "CBL-4CX16",
    itemName: "Copper Armoured Cable 4C x 16 sq mm",
    specification: "600/1000V XLPE Insulated Armoured Cable",
    brand: "BRB Cable",
    origin: "Bangladesh",
    uom: "MTR",
    issueQuantity: 120,
    unitRate: 850,
    totalIssueValue: 102000,
    issuedBy: "Arifur Rahman (Store Keeper)",
  },
  {
    id: "eiss-009-2",
    issueDate: "2026-10-08",
    issueNo: "ISS-2026-0009",
    employeeId: "EMP-00831",
    employeeName: "Delwar Hossain",
    department: "Electrical Maintenance",
    designation: "Senior Electrician",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "PKCL Central Raw Material Warehouse",
    itemCategory: "Electrical Supplies",
    itemCode: "LED-TUBE-18W",
    itemName: "LED T8 Tube Light 18W 4ft",
    specification: "Daylight 6500K 1800 Lumens Glass Tube",
    brand: "Philips",
    origin: "Netherlands",
    uom: "PCS",
    issueQuantity: 50,
    unitRate: 220,
    totalIssueValue: 11000,
    issuedBy: "Arifur Rahman (Store Keeper)",
  },

  // Issue 10: Civil Works & Estate
  {
    id: "eiss-010-1",
    issueDate: "2026-10-05",
    issueNo: "ISS-2026-0010",
    employeeId: "EMP-00945",
    employeeName: "Kamrul Islam",
    department: "Civil Works & Estate",
    designation: "Civil Supervisor",
    company: "Pakiza Knit Composite Ltd",
    area: "PKCL - Savar",
    store: "PKCL Central Raw Material Warehouse",
    itemCategory: "Civil Materials",
    itemCode: "CMT-OPC-50",
    itemName: "Portland Composite Cement 50kg",
    specification: "BDS EN 197-1 CEM II/B-M 42.5N",
    brand: "Seven Rings",
    origin: "Bangladesh",
    uom: "BAG",
    issueQuantity: 100,
    unitRate: 520,
    totalIssueValue: 52000,
    issuedBy: "Zahid Hasan (Asst. Store Officer)",
  },
];

export function ItemIssueRegisterPage() {
  const currencyCfg = getActiveCurrencyConfig();

  // 12 Search & Filter Criteria states
  const [fromDate, setFromDate] = useState("2026-10-01");
  const [toDate, setToDate] = useState("2026-10-31");
  const [filterCompany, setFilterCompany] = useState<string[]>([]);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterStore, setFilterStore] = useState<string[]>([]);
  const [filterEmployee, setFilterEmployee] = useState<string[]>([]);
  const [filterDepartment, setFilterDepartment] = useState<string[]>([]);
  const [filterDesignation, setFilterDesignation] = useState<string[]>([]);
  const [filterItemCategory, setFilterItemCategory] = useState<string[]>([]);
  const [filterItem, setFilterItem] = useState<string[]>([]);
  const [filterIssueNo, setFilterIssueNo] = useState<string[]>([]);
  const [filterIssuedBy, setFilterIssuedBy] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedIssueVoucher, setSelectedIssueVoucher] = useState<{
    issueNo: string;
    issueDate: string;
    employeeName: string;
    employeeId: string;
    department: string;
    designation: string;
    company: string;
    area: string;
    store: string;
    issuedBy: string;
    items: EmployeeItemIssueRow[];
  } | null>(null);

  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportData, setPdfReportData] = useState<StandardReportData | null>(null);

  // Combine baseline records with any dynamic issues stored in localStorage
  const allIssueRecords = useMemo(() => {
    const records = [...BASELINE_EMPLOYEE_ISSUE_RECORDS];
    const storedIssues: MaterialIssue[] = getStoredMaterialIssues();

    storedIssues.forEach((iss) => {
      // Check if already in baseline by issueNumber
      const exists = records.some((r) => r.issueNo === iss.issueNumber);
      if (!exists && iss.items && iss.items.length > 0) {
        const empParts = (iss.issuedTo || "").match(/^(.*?)(?:\s*\((.*?)\))?$/);
        const empName = empParts ? empParts[1]?.trim() || iss.issuedTo : iss.issuedTo;
        const empDesignation = empParts && empParts[2] ? empParts[2]?.trim() : "Officer";

        const comp = iss.organization || "Pakiza Knit Composite Ltd";
        const area =
          comp.includes("Apparels")
            ? "PAL - Gazipur"
            : comp.includes("Spinning")
            ? "PSML - Tongi"
            : comp.includes("Woven")
            ? "PWFL - Narayanganj"
            : "PKCL - Savar";

        iss.items.forEach((item, idx) => {
          const qty = item.issueQty || 0;
          const rate = item.unitPrice || 150;
          records.push({
            id: `dyn-${iss.id || iss.issueNumber}-${idx}`,
            issueDate: iss.issueDate || "2026-10-15",
            issueNo: iss.issueNumber,
            employeeId: iss.employeeId || "EMP-00100",
            employeeName: empName,
            department: iss.department || "General Store",
            designation: empDesignation,
            company: comp,
            area,
            store: iss.warehouseStore || "Central Warehouse",
            itemCategory: "General Material",
            itemCode: item.itemCode,
            itemName: item.itemName,
            specification: item.specification || "Standard",
            brand: item.brand || "Standard",
            origin: item.origin || "Bangladesh",
            uom: item.uom || "PCS",
            issueQuantity: qty,
            unitRate: rate,
            totalIssueValue: item.totalPrice || qty * rate,
            issuedBy: "Tahmid Afsar Shapno (Store Officer)",
          });
        });
      }
    });

    // Sort descending by date, then issue number
    return records.sort((a, b) => {
      if (a.issueDate !== b.issueDate) return b.issueDate.localeCompare(a.issueDate);
      return b.issueNo.localeCompare(a.issueNo);
    });
  }, []);

  // Distinct filter options extracted dynamically
  const companies = useMemo(
    () => Array.from(new Set(allIssueRecords.map((r) => r.company))).sort(),
    [allIssueRecords]
  );
  const areas = useMemo(
    () => Array.from(new Set(allIssueRecords.map((r) => r.area))).sort(),
    [allIssueRecords]
  );
  const stores = useMemo(
    () => Array.from(new Set(allIssueRecords.map((r) => r.store))).sort(),
    [allIssueRecords]
  );
  const employees = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    allIssueRecords.forEach((r) => {
      if (!map.has(r.employeeId)) {
        map.set(r.employeeId, { id: r.employeeId, name: r.employeeName });
      }
    });
    return Array.from(map.values());
  }, [allIssueRecords]);
  const departments = useMemo(
    () => Array.from(new Set(allIssueRecords.map((r) => r.department))).sort(),
    [allIssueRecords]
  );
  const designations = useMemo(
    () => Array.from(new Set(allIssueRecords.map((r) => r.designation))).sort(),
    [allIssueRecords]
  );
  const itemCategories = useMemo(
    () => Array.from(new Set(allIssueRecords.map((r) => r.itemCategory))).sort(),
    [allIssueRecords]
  );
  const items = useMemo(() => {
    const map = new Map<string, { code: string; name: string }>();
    allIssueRecords.forEach((r) => {
      if (!map.has(r.itemCode)) {
        map.set(r.itemCode, { code: r.itemCode, name: r.itemName });
      }
    });
    return Array.from(map.values());
  }, [allIssueRecords]);
  const issueNumbers = useMemo(
    () => Array.from(new Set(allIssueRecords.map((r) => r.issueNo))).sort(),
    [allIssueRecords]
  );
  const issuers = useMemo(
    () => Array.from(new Set(allIssueRecords.map((r) => r.issuedBy))).sort(),
    [allIssueRecords]
  );

  const employeeOptions = useMemo(
    () => employees.map((emp) => ({ label: `${emp.name} (${emp.id})`, value: `${emp.name} (${emp.id})` })),
    [employees]
  );
  const itemOptions = useMemo(
    () => items.map((it) => ({ label: `${it.name} (${it.code})`, value: `${it.name} (${it.code})` })),
    [items]
  );

  // Filter application
  const filteredRows = useMemo(() => {
    return allIssueRecords.filter((row) => {
      if (fromDate && row.issueDate < fromDate) return false;
      if (toDate && row.issueDate > toDate) return false;
      if (filterCompany.length > 0 && !filterCompany.includes(row.company)) return false;
      if (filterArea.length > 0 && !filterArea.includes(row.area)) return false;
      if (filterStore.length > 0 && !filterStore.includes(row.store)) return false;

      if (filterEmployee.length > 0) {
        const matchesEmp = filterEmployee.some(
          (emp) =>
            emp === row.employeeId ||
            emp === row.employeeName ||
            emp === `${row.employeeName} (${row.employeeId})`
        );
        if (!matchesEmp) return false;
      }

      if (filterDepartment.length > 0 && !filterDepartment.includes(row.department)) return false;
      if (filterDesignation.length > 0 && !filterDesignation.includes(row.designation)) return false;
      if (filterItemCategory.length > 0 && !filterItemCategory.includes(row.itemCategory)) return false;

      if (filterItem.length > 0) {
        const matchesItem = filterItem.some(
          (it) =>
            it === row.itemCode ||
            it === row.itemName ||
            it === `${row.itemName} (${row.itemCode})`
        );
        if (!matchesItem) return false;
      }

      if (filterIssueNo.length > 0 && !filterIssueNo.includes(row.issueNo)) return false;
      if (filterIssuedBy.length > 0 && !filterIssuedBy.includes(row.issuedBy)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          row.issueNo.toLowerCase().includes(q) ||
          row.employeeId.toLowerCase().includes(q) ||
          row.employeeName.toLowerCase().includes(q) ||
          row.itemCode.toLowerCase().includes(q) ||
          row.itemName.toLowerCase().includes(q) ||
          row.specification.toLowerCase().includes(q) ||
          row.department.toLowerCase().includes(q) ||
          row.store.toLowerCase().includes(q) ||
          row.brand.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [
    allIssueRecords,
    fromDate,
    toDate,
    filterCompany,
    filterArea,
    filterStore,
    filterEmployee,
    filterDepartment,
    filterDesignation,
    filterItemCategory,
    filterItem,
    filterIssueNo,
    filterIssuedBy,
    searchQuery,
  ]);

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const uniqueEmployees = new Set(filteredRows.map((r) => r.employeeId)).size;
    const totalItems = filteredRows.length;
    const totalQuantity = filteredRows.reduce((acc, r) => acc + r.issueQuantity, 0);
    const totalValue = filteredRows.reduce((acc, r) => acc + r.totalIssueValue, 0);

    return {
      uniqueEmployees,
      totalItems,
      totalQuantity,
      totalValue,
    };
  }, [filteredRows]);

  const handleResetFilters = () => {
    setFromDate("2026-10-01");
    setToDate("2026-10-31");
    setFilterCompany([]);
    setFilterArea([]);
    setFilterStore([]);
    setFilterEmployee([]);
    setFilterDepartment([]);
    setFilterDesignation([]);
    setFilterItemCategory([]);
    setFilterItem([]);
    setFilterIssueNo([]);
    setFilterIssuedBy([]);
    setSearchQuery("");
    toast.info("Item Issue Register filters reset to default");
  };

  const handleOpenVoucherModal = (issueNo: string) => {
    const itemsUnderIssue = allIssueRecords.filter((r) => r.issueNo === issueNo);
    if (itemsUnderIssue.length > 0) {
      const first = itemsUnderIssue[0];
      setSelectedIssueVoucher({
        issueNo: first.issueNo,
        issueDate: first.issueDate,
        employeeName: first.employeeName,
        employeeId: first.employeeId,
        department: first.department,
        designation: first.designation,
        company: first.company,
        area: first.area,
        store: first.store,
        issuedBy: first.issuedBy,
        items: itemsUnderIssue,
      });
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "SL",
      "Issue Date",
      "Issue No.",
      "Employee ID",
      "Employee Name",
      "Department",
      "Designation",
      "Company",
      "Area",
      "Store",
      "Item Code",
      "Item Name",
      "Brand",
      "Origin",
      "UOM",
      "Issue Quantity",
      "Unit Rate",
      "Total Issue Value",
      "Issued By",
    ];

    const rows = filteredRows.map((r, idx) => [
      idx + 1,
      r.issueDate,
      r.issueNo,
      r.employeeId,
      r.employeeName,
      r.department,
      r.designation,
      r.company,
      r.area,
      r.store,
      r.itemCode,
      r.itemName,
      r.brand,
      r.origin,
      r.uom,
      r.issueQuantity,
      r.unitRate,
      formatAmount(r.totalIssueValue, "1,00,000.00", false),
      r.issuedBy,
    ]);

    exportToCSV(`Item_Issue_Register_${fromDate}_to_${toDate}.csv`, headers, rows);
    toast.success("CSV export downloaded successfully!");
  };

  const handleExportExcel = () => {
    const headers = [
      "SL",
      "Issue Date",
      "Issue No.",
      "Employee ID",
      "Employee Name",
      "Department",
      "Designation",
      "Company",
      "Area",
      "Store",
      "Item Code",
      "Item Name",
      "Brand",
      "Origin",
      "UOM",
      "Issue Quantity",
      "Unit Rate",
      "Total Issue Value",
      "Issued By",
    ];

    const rows = filteredRows.map((r, idx) => [
      idx + 1,
      r.issueDate,
      r.issueNo,
      r.employeeId,
      r.employeeName,
      r.department,
      r.designation,
      r.company,
      r.area,
      r.store,
      r.itemCode,
      r.itemName,
      r.brand,
      r.origin,
      r.uom,
      r.issueQuantity,
      r.unitRate,
      formatAmount(r.totalIssueValue, "1,00,000.00", false),
      r.issuedBy,
    ]);

    exportToExcel(
      `Item_Issue_Register_${fromDate}_to_${toDate}.xls`,
      `Item Issue Register (${fromDate} to ${toDate})`,
      headers,
      rows,
      [
        { label: "Total Employees", value: summaryMetrics.uniqueEmployees.toString() },
        { label: "Total Issued Items", value: summaryMetrics.totalItems.toString() },
        { label: "Total Issue Quantity", value: summaryMetrics.totalQuantity.toLocaleString() },
        {
          label: "Total Issue Value",
          value: formatAmount(summaryMetrics.totalValue, "1,00,000.00", false),
        },
      ]
    );
    toast.success("Excel report generated successfully!");
  };

  const handlePrintPDF = () => {
    const tableHeaders = [
      "SL",
      "Date",
      "Issue No",
      "Employee",
      "Department",
      "Store",
      "Item Code & Name",
      "UOM",
      "Qty",
      "Rate",
      "Total Value",
      "Issued By",
    ];

    const tableRows = filteredRows.map((r, idx) => [
      idx + 1,
      r.issueDate,
      r.issueNo,
      `${r.employeeName} (${r.employeeId})`,
      r.department,
      r.store,
      `${r.itemName} [${r.itemCode}]`,
      r.uom,
      r.issueQuantity,
      formatAmount(r.unitRate),
      formatAmount(r.totalIssueValue),
      r.issuedBy,
    ]);

    setPdfReportData({
      reportTitle: "ITEM ISSUE REGISTER (DAILY EMPLOYEE ISSUANCE)",
      documentNumber: `ISS-REP-${new Date().toISOString().slice(0, 10)}`,
      reportDate: new Date().toLocaleDateString("en-GB"),
      companyName: filterCompany !== "All" ? filterCompany : "Pakiza Group of Industries",
      department: "Central Inventory & Store Management",
      metadata: [
        { label: "Date Range", value: `${fromDate} to ${toDate}` },
        { label: "Total Employees Served", value: summaryMetrics.uniqueEmployees },
        { label: "Total Item Lines Issued", value: summaryMetrics.totalItems },
      ],
      tableHeaders,
      tableRows,
      financials: [
        { label: "Total Issued Quantity", value: summaryMetrics.totalQuantity.toLocaleString() },
        {
          label: "Grand Total Issue Value",
          value: `${currencyCfg.symbol} ${formatAmount(summaryMetrics.totalValue, currencyCfg.format, true)}`,
          isTotal: true,
          highlight: true,
        },
      ],
      signatures: [
        { role: "Store Issuer", name: "Dispatcher / Store Officer" },
        { role: "Inventory Controller", name: "Head of Inventory & Accounts" },
      ],
    });
    setIsPdfModalOpen(true);
  };

  return (
    <InventoryReportLayout
      onSearch={() => toast.info("Filters applied to item issue register.")}
      onReset={handleResetFilters}
      searchTerm={searchQuery}
      onSearchTermChange={setSearchQuery}
      searchPlaceholder="Search by Issue No, Employee ID/Name, Item Code/Name, Department, Store..."
      onExportExcel={handleExportExcel}
      onExportPdf={handlePrintPDF}
      filterFields={
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {/* 1. From Date */}
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1 select-none">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>

          {/* 2. To Date */}
          <div>
            <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center gap-1 select-none">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
            />
          </div>

          {/* 3. Company Multi-Select */}
          <ReportMultiSelect
            label="Company"
            icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
            options={companies}
            selectedValues={filterCompany}
            onSelectionChange={setFilterCompany}
            placeholder="All Companies"
          />

          {/* 4. Area Multi-Select */}
          <ReportMultiSelect
            label="Area"
            icon={<MapPin className="w-3.5 h-3.5 text-blue-600" />}
            options={areas}
            selectedValues={filterArea}
            onSelectionChange={setFilterArea}
            placeholder="All Areas"
          />

          {/* 5. Store Multi-Select */}
          <ReportMultiSelect
            label="Store"
            icon={<Store className="w-3.5 h-3.5 text-blue-600" />}
            options={stores}
            selectedValues={filterStore}
            onSelectionChange={setFilterStore}
            placeholder="All Stores"
          />

          {/* 6. Employee Multi-Select */}
          <ReportMultiSelect
            label="Employee"
            icon={<Users className="w-3.5 h-3.5 text-blue-600" />}
            options={employeeOptions}
            selectedValues={filterEmployee}
            onSelectionChange={setFilterEmployee}
            placeholder="All Employees"
            searchPlaceholder="Search employee name or ID..."
          />

          {/* 7. Department Multi-Select */}
          <ReportMultiSelect
            label="Department"
            icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
            options={departments}
            selectedValues={filterDepartment}
            onSelectionChange={setFilterDepartment}
            placeholder="All Departments"
          />

          {/* 8. Designation Multi-Select */}
          <ReportMultiSelect
            label="Designation"
            icon={<UserCheck className="w-3.5 h-3.5 text-blue-600" />}
            options={designations}
            selectedValues={filterDesignation}
            onSelectionChange={setFilterDesignation}
            placeholder="All Designations"
          />

          {/* 9. Item Category Multi-Select */}
          <ReportMultiSelect
            label="Item Category"
            icon={<Boxes className="w-3.5 h-3.5 text-blue-600" />}
            options={itemCategories}
            selectedValues={filterItemCategory}
            onSelectionChange={setFilterItemCategory}
            placeholder="All Categories"
          />

          {/* 10. Item Multi-Select */}
          <ReportMultiSelect
            label="Item"
            icon={<Package className="w-3.5 h-3.5 text-blue-600" />}
            options={itemOptions}
            selectedValues={filterItem}
            onSelectionChange={setFilterItem}
            placeholder="All Items"
            searchPlaceholder="Search item name or code..."
          />

          {/* 11. Issue No. Multi-Select */}
          <ReportMultiSelect
            label="Issue No."
            icon={<Tag className="w-3.5 h-3.5 text-blue-600" />}
            options={issueNumbers}
            selectedValues={filterIssueNo}
            onSelectionChange={setFilterIssueNo}
            placeholder="All Issue Vouchers"
          />

          {/* 12. Issued By Multi-Select */}
          <ReportMultiSelect
            label="Issued By"
            icon={<UserCheck className="w-3.5 h-3.5 text-blue-600" />}
            options={issuers}
            selectedValues={filterIssuedBy}
            onSelectionChange={setFilterIssuedBy}
            placeholder="All Store Issuers"
          />
        </div>
      }
      activeFilterBadges={
        <ReportActiveFilterBadges
          groups={[
            { label: "Company", values: filterCompany, onRemove: (val) => setFilterCompany((p) => p.filter((v) => v !== val)), color: "blue" },
            { label: "Area", values: filterArea, onRemove: (val) => setFilterArea((p) => p.filter((v) => v !== val)), color: "indigo" },
            { label: "Store", values: filterStore, onRemove: (val) => setFilterStore((p) => p.filter((v) => v !== val)), color: "purple" },
            { label: "Employee", values: filterEmployee, onRemove: (val) => setFilterEmployee((p) => p.filter((v) => v !== val)), color: "slate" },
            { label: "Department", values: filterDepartment, onRemove: (val) => setFilterDepartment((p) => p.filter((v) => v !== val)), color: "blue" },
            { label: "Designation", values: filterDesignation, onRemove: (val) => setFilterDesignation((p) => p.filter((v) => v !== val)), color: "slate" },
            { label: "Category", values: filterItemCategory, onRemove: (val) => setFilterItemCategory((p) => p.filter((v) => v !== val)), color: "amber" },
            { label: "Item", values: filterItem, onRemove: (val) => setFilterItem((p) => p.filter((v) => v !== val)), color: "emerald" },
            { label: "Issue No", values: filterIssueNo, onRemove: (val) => setFilterIssueNo((p) => p.filter((v) => v !== val)), color: "rose" },
            { label: "Issued By", values: filterIssuedBy, onRemove: (val) => setFilterIssuedBy((p) => p.filter((v) => v !== val)), color: "indigo" },
          ]}
          onClearAll={() => {
            setFilterCompany([]);
            setFilterArea([]);
            setFilterStore([]);
            setFilterEmployee([]);
            setFilterDepartment([]);
            setFilterDesignation([]);
            setFilterItemCategory([]);
            setFilterItem([]);
            setFilterIssueNo([]);
            setFilterIssuedBy([]);
          }}
        />
      }
      modals={
        <>
          {/* Issue Voucher Modal */}
          {selectedIssueVoucher && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
              <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-2xs">
                      <FileText className="size-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">
                        Material Issue Voucher — {selectedIssueVoucher.issueNo}
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Daily issuance details and line items issued to employee
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedIssueVoucher(null)}
                    className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  {/* Meta Information Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">Issue Date</span>
                      <p className="font-semibold text-slate-900 text-xs mt-0.5">{selectedIssueVoucher.issueDate}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">Employee</span>
                      <p className="font-bold text-slate-900 text-xs mt-0.5">{selectedIssueVoucher.employeeName}</p>
                      <p className="text-[11px] font-mono text-slate-500">{selectedIssueVoucher.employeeId}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">Department / Desig</span>
                      <p className="font-semibold text-slate-900 text-xs mt-0.5">{selectedIssueVoucher.department}</p>
                      <p className="text-[11px] text-slate-500">{selectedIssueVoucher.designation}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">Store / Issuer</span>
                      <p className="font-semibold text-slate-900 text-xs mt-0.5">{selectedIssueVoucher.store}</p>
                      <p className="text-[11px] text-slate-500">{selectedIssueVoucher.issuedBy}</p>
                    </div>
                  </div>

                  {/* Items Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider">
                        <tr>
                          <th className="py-2 px-3 text-center w-12">SL</th>
                          <th className="py-2 px-3">Item Code & Name</th>
                          <th className="py-2 px-3">Specification</th>
                          <th className="py-2 px-3">Brand</th>
                          <th className="py-2 px-3">Origin</th>
                          <th className="py-2 px-3">UOM</th>
                          <th className="py-2 px-3 text-right">Quantity</th>
                          <th className="py-2 px-3 text-right">Unit Rate</th>
                          <th className="py-2 px-3 text-right">Total Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedIssueVoucher.items.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-slate-50/70">
                            <td className="py-2 px-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                            <td className="py-2 px-3 font-semibold text-slate-900">
                              {item.itemName} <span className="font-mono text-slate-500 text-[11px]">[{item.itemCode}]</span>
                            </td>
                            <td className="py-2 px-3 text-slate-600">{item.specification}</td>
                            <td className="py-2 px-3 text-slate-700">{item.brand}</td>
                            <td className="py-2 px-3 text-slate-700">{item.origin}</td>
                            <td className="py-2 px-3 text-slate-600">{item.uom}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                              {item.issueQuantity.toLocaleString()}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-slate-600">
                              {formatAmount(item.unitRate)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-blue-700">
                              {currencyCfg.symbol} {formatAmount(item.totalIssueValue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 font-bold border-t border-slate-200">
                        <tr>
                          <td colSpan={6} className="py-2 px-3 text-right uppercase tracking-wider text-[11px] text-slate-500">
                            Total:
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-black text-slate-900">
                            {selectedIssueVoucher.items
                              .reduce((s, it) => s + it.issueQuantity, 0)
                              .toLocaleString()}
                          </td>
                          <td></td>
                          <td className="py-2 px-3 text-right font-mono font-black text-blue-700">
                            {currencyCfg.symbol}{" "}
                            {formatAmount(
                              selectedIssueVoucher.items.reduce((s, it) => s + it.totalIssueValue, 0),
                              currencyCfg.format,
                              true
                            )}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                <div className="flex justify-end px-5 py-3 border-t border-slate-200 bg-slate-50/60">
                  <button
                    type="button"
                    onClick={() => setSelectedIssueVoucher(null)}
                    className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-2xs cursor-pointer"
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
      <div className="flex flex-col">
        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[1900px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-[11px] uppercase tracking-wider select-none sticky top-0 z-10">
              <tr>
                <th className="py-2.5 px-3 w-12 text-center">SL</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Issue Date</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Issue No.</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Employee ID</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Employee Name</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Department</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Designation</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Company</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Area</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Store</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Item Code</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Item Name</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Brand</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Origin</th>
                <th className="py-2.5 px-3 text-center">UOM</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Issue Quantity</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Unit Rate</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Total Issue Value</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Issued By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={19} className="py-12 text-center text-muted-foreground">
                    <p className="font-semibold text-slate-500">No item issue records match the selected criteria.</p>
                    <p className="text-xs text-slate-400 mt-1">Try expanding the date range or resetting filters.</p>
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* 1. SL */}
                    <td className="py-2 px-3 text-center font-mono text-slate-400 font-medium">{idx + 1}</td>

                    {/* 2. Issue Date */}
                    <td className="py-2 px-3 text-slate-800 whitespace-nowrap font-medium">{row.issueDate}</td>

                    {/* 3. Issue No. */}
                    <td
                      onClick={() => handleOpenVoucherModal(row.issueNo)}
                      className="py-2 px-3 font-mono font-bold text-blue-600 whitespace-nowrap cursor-pointer hover:underline"
                      title="Click to view full Issue Voucher"
                    >
                      {row.issueNo}
                    </td>

                    {/* 4. Employee ID */}
                    <td className="py-2 px-3 font-mono font-semibold text-slate-700 whitespace-nowrap">
                      {row.employeeId}
                    </td>

                    {/* 5. Employee Name */}
                    <td className="py-2 px-3 font-bold text-slate-900 whitespace-nowrap">
                      {row.employeeName}
                    </td>

                    {/* 6. Department */}
                    <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{row.department}</td>

                    {/* 7. Designation */}
                    <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{row.designation}</td>

                    {/* 8. Company */}
                    <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.company}</td>

                    {/* 9. Area */}
                    <td className="py-2 px-3 text-slate-700 whitespace-nowrap font-medium">{row.area}</td>

                    {/* 10. Store */}
                    <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{row.store}</td>

                    {/* 11. Item Code */}
                    <td className="py-2 px-3 font-mono text-slate-700 font-medium whitespace-nowrap">
                      {row.itemCode}
                    </td>

                    {/* 12. Item Name */}
                    <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                      {row.itemName}
                    </td>

                    {/* 13. Brand */}
                    <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{row.brand || "-"}</td>

                    {/* 14. Origin */}
                    <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{row.origin || "-"}</td>

                    {/* 15. UOM */}
                    <td className="py-2 px-3 text-center text-slate-600 font-medium">{row.uom}</td>

                    {/* 16. Issue Quantity */}
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {row.issueQuantity.toLocaleString()}
                    </td>

                    {/* 17. Unit Rate */}
                    <td className="py-2 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                      {formatAmount(row.unitRate, "1,00,000.00", false)}
                    </td>

                    {/* 18. Total Issue Value (pure numeric format) */}
                    <td className="py-2 px-3 text-right font-mono font-black text-slate-900 whitespace-nowrap">
                      {formatAmount(row.totalIssueValue, "1,00,000.00", false)}
                    </td>

                    {/* 19. Issued By */}
                    <td className="py-2 px-3 text-slate-600 text-[11px] whitespace-nowrap" title={row.issuedBy}>
                      {row.issuedBy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="bg-slate-50 font-semibold border-t border-slate-200 sticky bottom-0 z-10">
              <tr>
                <td
                  colSpan={15}
                  className="py-2.5 px-3 text-right uppercase tracking-wider text-[11px] text-muted-foreground font-bold"
                >
                  Total ({summaryMetrics.uniqueEmployees} Employees • {summaryMetrics.totalItems} Items):
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900 whitespace-nowrap">
                  {summaryMetrics.totalQuantity.toLocaleString()}
                </td>
                <td></td>
                <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900 whitespace-nowrap">
                  {formatAmount(summaryMetrics.totalValue, "1,00,000.00", false)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </InventoryReportLayout>
  );
}
