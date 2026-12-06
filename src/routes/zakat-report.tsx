import React, { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  HeartHandshake,
  Printer,
  ChevronRight,
  ChevronDown,
  PieChart,
  Users,
  Filter,
  Calendar,
  Building2,
  MapPin,
  RotateCcw,
  Layers,
} from "lucide-react";
import { INITIAL_ZAKAT_DATA, ZakatRecord } from "@/routes/zakat-list";

export const Route = createFileRoute("/zakat-report")({
  component: ZakatReportPage,
});

const MONTH_OPTIONS = [
  { value: "01", label: "January", short: "Jan" },
  { value: "02", label: "February", short: "Feb" },
  { value: "03", label: "March", short: "Mar" },
  { value: "04", label: "April", short: "Apr" },
  { value: "05", label: "May", short: "May" },
  { value: "06", label: "June", short: "Jun" },
  { value: "07", label: "July", short: "Jul" },
  { value: "08", label: "August", short: "Aug" },
  { value: "09", label: "September", short: "Sep" },
  { value: "10", label: "October", short: "Oct" },
  { value: "11", label: "November", short: "Nov" },
  { value: "12", label: "December", short: "Dec" },
];

const COMPANIES_FALLBACK = [
  "Pakiza Knit Composite Ltd",
  "Pakiza Software Limited",
  "Pakiza Spinning & Weaving",
  "Pakiza Dyeing & Printing",
];

const EXECUTIVE_DEMO_RECORDS: Array<ZakatRecord & { company?: string; area?: string }> = [
  {
    id: "ZK-DEMO-201",
    budgetYear: 2026,
    assignedDate: "2026-06-12",
    distributionDeadline: "2026-06-30",
    amount: 25000,
    disbursementChannel: "Via Employee Agent",
    disbursementMode: "Cash Grant",
    purposeCategory: "Medical Treatment",
    beneficiaryName: "Md. Rafiqul Islam",
    beneficiaryPhone: "01711-223344",
    beneficiaryAddress: "Gazipur Zone",
    company: "Pakiza Knit Composite Ltd",
    area: "Gazipur Zone",
    asnafCategory: "Al-Masakin",
    justificationDetails: "Heart surgery post-op medication support",
    agencyStatus: "Verified",
  },
  {
    id: "ZK-DEMO-202",
    budgetYear: 2026,
    assignedDate: "2026-06-14",
    distributionDeadline: "2026-06-30",
    amount: 18000,
    disbursementChannel: "Direct Employee",
    disbursementMode: "Cash Grant",
    purposeCategory: "Medical Treatment",
    beneficiaryName: "Amena Begum",
    beneficiaryPhone: "01819-445566",
    beneficiaryAddress: "Gazipur Zone",
    company: "Pakiza Knit Composite Ltd",
    area: "Gazipur Zone",
    asnafCategory: "Al-Fuqara",
    justificationDetails: "Maternity and pediatric care assistance",
    agencyStatus: "Distributed",
  },
  {
    id: "ZK-DEMO-203",
    budgetYear: 2026,
    assignedDate: "2026-06-18",
    distributionDeadline: "2026-06-30",
    amount: 32000,
    disbursementChannel: "Via Employee Agent",
    disbursementMode: "Asset Purchased",
    purposeCategory: "Vehicle",
    beneficiaryName: "Kamal Hossain",
    beneficiaryPhone: "01912-778899",
    beneficiaryAddress: "Ashulia / Savar",
    company: "Pakiza Knit Composite Ltd",
    area: "Ashulia / Savar",
    asnafCategory: "Al-Masakin",
    justificationDetails: "Battery auto-van for family livelihood",
    agencyStatus: "Verified",
  },
  {
    id: "ZK-DEMO-204",
    budgetYear: 2026,
    assignedDate: "2026-06-21",
    distributionDeadline: "2026-06-30",
    amount: 15000,
    disbursementChannel: "Direct Employee",
    disbursementMode: "Cash Grant",
    purposeCategory: "Business Setup",
    beneficiaryName: "Salma Khatun",
    beneficiaryPhone: "01615-334455",
    beneficiaryAddress: "Ashulia / Savar",
    company: "Pakiza Knit Composite Ltd",
    area: "Ashulia / Savar",
    asnafCategory: "Al-Fuqara",
    justificationDetails: "Tailoring workshop starter grant",
    agencyStatus: "Verified",
  },
  {
    id: "ZK-DEMO-205",
    budgetYear: 2026,
    assignedDate: "2026-06-22",
    distributionDeadline: "2026-06-30",
    amount: 40000,
    disbursementChannel: "Via Employee Agent",
    disbursementMode: "Cash Grant",
    purposeCategory: "Mosque/Madrasa",
    beneficiaryName: "Hafez Nurul Amin",
    beneficiaryPhone: "01713-990011",
    beneficiaryAddress: "Dhanmondi, Dhaka",
    company: "Pakiza Software Limited",
    area: "Dhanmondi, Dhaka",
    asnafCategory: "Fi Sabilillah",
    justificationDetails: "Madrasa orphan students food & books fund",
    agencyStatus: "Verified",
  },
  {
    id: "ZK-DEMO-206",
    budgetYear: 2026,
    assignedDate: "2026-06-25",
    distributionDeadline: "2026-06-30",
    amount: 22000,
    disbursementChannel: "Direct Employee",
    disbursementMode: "Cash Grant",
    purposeCategory: "Medical Treatment",
    beneficiaryName: "Tariqul Islam",
    beneficiaryPhone: "01814-667788",
    beneficiaryAddress: "Mirpur, Dhaka",
    company: "Pakiza Software Limited",
    area: "Mirpur, Dhaka",
    asnafCategory: "Al-Gharimin",
    justificationDetails: "Dialysis treatment support",
    agencyStatus: "Acknowledged",
  },
  {
    id: "ZK-DEMO-207",
    budgetYear: 2026,
    assignedDate: "2026-07-08",
    distributionDeadline: "2026-07-25",
    amount: 28000,
    disbursementChannel: "Via Employee Agent",
    disbursementMode: "Asset Purchased",
    purposeCategory: "Farm Animal",
    beneficiaryName: "Mizanur Rahman",
    beneficiaryPhone: "01718-112233",
    beneficiaryAddress: "Bhaluka, Mymensingh",
    company: "Pakiza Spinning & Weaving",
    area: "Bhaluka, Mymensingh",
    asnafCategory: "Al-Fuqara",
    justificationDetails: "Dairy cow livelihood assistance",
    agencyStatus: "Verified",
  },
  {
    id: "ZK-DEMO-208",
    budgetYear: 2026,
    assignedDate: "2026-07-12",
    distributionDeadline: "2026-07-28",
    amount: 16500,
    disbursementChannel: "Direct Employee",
    disbursementMode: "Cash Grant",
    purposeCategory: "Others",
    beneficiaryName: "Hasina Akter",
    beneficiaryPhone: "01911-556677",
    beneficiaryAddress: "Sreepur, Gazipur",
    company: "Pakiza Spinning & Weaving",
    area: "Sreepur, Gazipur",
    asnafCategory: "Al-Masakin",
    justificationDetails: "House repair after monsoon storm",
    agencyStatus: "Distributed",
  },
  {
    id: "ZK-DEMO-209",
    budgetYear: 2026,
    assignedDate: "2026-08-10",
    distributionDeadline: "2026-08-25",
    amount: 35000,
    disbursementChannel: "Via Employee Agent",
    disbursementMode: "Cash Grant",
    purposeCategory: "Business Setup",
    beneficiaryName: "Jahangir Alam",
    beneficiaryPhone: "01715-889900",
    beneficiaryAddress: "Narayanganj Zone",
    company: "Pakiza Dyeing & Printing",
    area: "Narayanganj Zone",
    asnafCategory: "Al-Masakin",
    justificationDetails: "Grocery shop inventory setup",
    agencyStatus: "Verified",
  },
  {
    id: "ZK-DEMO-210",
    budgetYear: 2026,
    assignedDate: "2026-08-14",
    distributionDeadline: "2026-08-30",
    amount: 19500,
    disbursementChannel: "Direct Employee",
    disbursementMode: "Cash Grant",
    purposeCategory: "Medical Treatment",
    beneficiaryName: "Farida Yasmin",
    beneficiaryPhone: "01817-223311",
    beneficiaryAddress: "Chattogram EPZ",
    company: "Pakiza Dyeing & Printing",
    area: "Chattogram EPZ",
    asnafCategory: "Al-Fuqara",
    justificationDetails: "Cataract surgery & post-op care",
    agencyStatus: "Verified",
  },
  {
    id: "ZK-DEMO-211",
    budgetYear: 2026,
    assignedDate: "2026-12-03",
    distributionDeadline: "2026-12-20",
    amount: 45000,
    disbursementChannel: "Via Employee Agent",
    disbursementMode: "Cash Grant",
    purposeCategory: "Mosque/Madrasa",
    beneficiaryName: "Maulana Abdul Quddus",
    beneficiaryPhone: "01719-332211",
    beneficiaryAddress: "Gazipur Zone",
    company: "Pakiza Knit Composite Ltd",
    area: "Gazipur Zone",
    asnafCategory: "Fi Sabilillah",
    justificationDetails: "Winter blankets & madrasa student stipend",
    agencyStatus: "Assigned",
  },
  {
    id: "ZK-DEMO-212",
    budgetYear: 2026,
    assignedDate: "2026-12-04",
    distributionDeadline: "2026-12-22",
    amount: 24000,
    disbursementChannel: "Direct Employee",
    disbursementMode: "Cash Grant",
    purposeCategory: "Medical Treatment",
    beneficiaryName: "Shafiqul Islam",
    beneficiaryPhone: "01612-998877",
    beneficiaryAddress: "Ashulia / Savar",
    company: "Pakiza Knit Composite Ltd",
    area: "Ashulia / Savar",
    asnafCategory: "Al-Masakin",
    justificationDetails: "Orthopedic treatment support",
    agencyStatus: "Assigned",
  },
];

function getRecordCompany(r: ZakatRecord): string {
  const anyRec = r as any;
  if (anyRec.company && typeof anyRec.company === "string") return anyRec.company;
  if (anyRec.companyName && typeof anyRec.companyName === "string") return anyRec.companyName;

  const dept = (r.employeeDept || "").toLowerCase();
  if (dept.includes("software") || dept.includes("it") || dept.includes("business innovation")) {
    return "Pakiza Software Limited";
  }
  if (dept.includes("spinning") || dept.includes("yarn")) {
    return "Pakiza Spinning & Weaving";
  }
  if (dept.includes("dyeing") || dept.includes("printing")) {
    return "Pakiza Dyeing & Printing";
  }
  // Deterministic fallback across Pakiza companies based on record id
  const numMatch = r.id.match(/\d+$/);
  const idx = numMatch ? parseInt(numMatch[0], 10) % COMPANIES_FALLBACK.length : 0;
  return COMPANIES_FALLBACK[idx];
}

function getRecordArea(r: ZakatRecord): string {
  const anyRec = r as any;
  if (anyRec.area && typeof anyRec.area === "string") return anyRec.area;
  if (r.beneficiaryAddress && r.beneficiaryAddress.trim()) return r.beneficiaryAddress.trim();
  if (r.assetDetails?.vendorOrMarket && r.assetDetails.vendorOrMarket.trim()) {
    return r.assetDetails.vendorOrMarket.trim();
  }
  if (r.employeeDept && r.employeeDept.trim()) return r.employeeDept.trim();
  return "Dhaka Head Office";
}

interface AreaGroup {
  areaName: string;
  totalBeneficiaries: number;
  totalAmount: number;
  beneficiaries: ZakatRecord[];
}

interface CompanyGroup {
  companyName: string;
  totalBeneficiaries: number;
  totalAmount: number;
  areas: AreaGroup[];
}

interface MonthNode {
  monthCode: string; // "01" .. "12"
  monthLabel: string; // e.g. "June 2026"
  totalBeneficiaries: number;
  totalAmount: number;
  companies: CompanyGroup[];
}

function ZakatReportPage() {
  const [records, setRecords] = useState<ZakatRecord[]>([]);

  // Filter State
  const [filterYear, setFilterYear] = useState<string>("2026");
  const [fromMonth, setFromMonth] = useState<string>("01");
  const [toMonth, setToMonth] = useState<string>("12");
  const [filterChannel, setFilterChannel] = useState<string>("ALL");
  const [filterMode, setFilterMode] = useState<string>("ALL");

  // Tree expansion state
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({});
  const [expandedCompanies, setExpandedCompanies] = useState<Record<string, boolean>>({});
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({});

  // Load Zakat records from localStorage or baseline + demo multi-area data
  useEffect(() => {
    let baseList: ZakatRecord[] = INITIAL_ZAKAT_DATA || [];
    const rawRecs =
      localStorage.getItem("cripton_zakat_records") ||
      localStorage.getItem("zakat_distribution_records");
    if (rawRecs) {
      try {
        const parsed = JSON.parse(rawRecs);
        if (Array.isArray(parsed) && parsed.length > 0) {
          baseList = parsed;
        }
      } catch {
        // fallback to INITIAL_ZAKAT_DATA
      }
    }
    const existingIds = new Set(baseList.map((r) => r.id));
    const merged = [
      ...baseList,
      ...EXECUTIVE_DEMO_RECORDS.filter((d) => !existingIds.has(d.id)),
    ];
    setRecords(merged);
  }, []);

  // Selected month codes in range [fromMonth .. toMonth]
  const selectedMonthCodes = useMemo(() => {
    const start = Math.min(parseInt(fromMonth, 10) || 1, parseInt(toMonth, 10) || 12);
    const end = Math.max(parseInt(fromMonth, 10) || 1, parseInt(toMonth, 10) || 12);
    return MONTH_OPTIONS.filter((m) => {
      const num = parseInt(m.value, 10);
      return num >= start && num <= end;
    }).map((m) => m.value);
  }, [fromMonth, toMonth]);

  // Filter records by Year, From-To Month, Channel, Mode
  const filteredRecords = useMemo(() => {
    const allowedMonths = new Set(selectedMonthCodes);
    return records.filter((r) => {
      if (filterYear !== "ALL") {
        const matchesYear =
          r.budgetYear?.toString() === filterYear ||
          (r.assignedDate && r.assignedDate.startsWith(filterYear));
        if (!matchesYear) return false;
      }

      const monthPart = r.assignedDate?.slice(5, 7) || "";
      if (!allowedMonths.has(monthPart)) return false;

      if (filterChannel !== "ALL" && r.disbursementChannel !== filterChannel) return false;
      if (filterMode !== "ALL" && r.disbursementMode !== filterMode) return false;

      return true;
    });
  }, [records, filterYear, selectedMonthCodes, filterChannel, filterMode]);

  // Build Month -> Company -> Area -> Beneficiaries Tree
  const monthTree = useMemo<MonthNode[]>(() => {
    return selectedMonthCodes.map((monthCode) => {
      const meta = MONTH_OPTIONS.find((m) => m.value === monthCode)!;
      const monthRecs = filteredRecords.filter(
        (r) => (r.assignedDate?.slice(5, 7) || "") === monthCode
      );

      // Group by Company
      const companyMap = new Map<string, ZakatRecord[]>();
      monthRecs.forEach((r) => {
        const comp = getRecordCompany(r);
        if (!companyMap.has(comp)) companyMap.set(comp, []);
        companyMap.get(comp)!.push(r);
      });

      const companies: CompanyGroup[] = Array.from(companyMap.entries())
        .map(([companyName, compRecs]) => {
          // Group by Area
          const areaMap = new Map<string, ZakatRecord[]>();
          compRecs.forEach((r) => {
            const area = getRecordArea(r);
            if (!areaMap.has(area)) areaMap.set(area, []);
            areaMap.get(area)!.push(r);
          });

          const areas: AreaGroup[] = Array.from(areaMap.entries())
            .map(([areaName, areaRecs]) => ({
              areaName,
              totalBeneficiaries: areaRecs.length,
              totalAmount: areaRecs.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
              beneficiaries: areaRecs,
            }))
            .sort((a, b) => b.totalAmount - a.totalAmount);

          return {
            companyName,
            totalBeneficiaries: compRecs.length,
            totalAmount: compRecs.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
            areas,
          };
        })
        .sort((a, b) => b.totalAmount - a.totalAmount);

      return {
        monthCode,
        monthLabel:
          filterYear === "ALL" ? meta.label : `${meta.label} ${filterYear}`,
        totalBeneficiaries: monthRecs.length,
        totalAmount: monthRecs.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
        companies,
      };
    });
  }, [selectedMonthCodes, filteredRecords, filterYear]);

  const summaryStats = useMemo(() => {
    return {
      totalMonths: monthTree.length,
      totalBeneficiaries: filteredRecords.length,
      totalAmount: filteredRecords.reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
    };
  }, [monthTree, filteredRecords]);

  const toggleMonth = (monthCode: string) => {
    setExpandedMonths((prev) => ({ ...prev, [monthCode]: !prev[monthCode] }));
  };

  const toggleCompany = (monthCode: string, companyName: string) => {
    const key = `${monthCode}::${companyName}`;
    setExpandedCompanies((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleArea = (monthCode: string, companyName: string, areaName: string) => {
    const key = `${monthCode}::${companyName}::${areaName}`;
    setExpandedAreas((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExpandAll = () => {
    const nextMonths: Record<string, boolean> = {};
    monthTree.forEach((m) => {
      if (m.companies.length > 0) nextMonths[m.monthCode] = true;
    });
    setExpandedMonths(nextMonths);
  };

  const handleCollapseAll = () => {
    setExpandedMonths({});
    setExpandedCompanies({});
    setExpandedAreas({});
  };

  const handleResetFilters = () => {
    setFilterYear("2026");
    setFromMonth("01");
    setToMonth("12");
    setFilterChannel("ALL");
    setFilterMode("ALL");
    setExpandedMonths({});
    setExpandedCompanies({});
    setExpandedAreas({});
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Topbar />

        <main className="p-4 sm:p-5 lg:p-6 w-full space-y-5">
          {/* Top Breadcrumb & Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5 font-medium">
                <Link to="/" className="hover:text-primary transition">
                  Home
                </Link>
                <span>/</span>
                <span>Welfare &amp; Support</span>
                <span>/</span>
                <Link to="/zakat-and-financial-aid" className="hover:text-primary transition">
                  Zakat &amp; Financial Aid
                </Link>
                <span>/</span>
                <span className="text-foreground font-semibold">Zakat Report</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2.5">
                <div className="p-2 bg-blue-600/10 text-blue-600 rounded-xl border border-blue-600/20">
                  <PieChart className="size-5" />
                </div>
                <span>Zakat Report</span>
              </h1>
              <p className="text-xs text-muted-foreground mt-1">
                Month-wise hierarchical breakdown: Month &rarr; Company &rarr; Area &amp; Beneficiaries.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap print:hidden">
              <Link
                to="/zakat-and-financial-aid"
                className="h-8.5 px-3.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-medium flex items-center gap-1.5 transition shadow-2xs"
              >
                <HeartHandshake className="size-4 text-emerald-600" />
                <span>Zakat Cases List</span>
              </Link>

              <button
                type="button"
                onClick={() => window.print()}
                className="h-8.5 px-3.5 bg-primary hover:opacity-95 text-primary-foreground text-xs font-medium rounded-lg transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Printer className="size-3.5" />
                <span>Print Report</span>
              </button>
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-card rounded-xl border border-border p-4 shadow-2xs space-y-3 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground uppercase tracking-wide">
                <Filter className="size-3.5 text-primary" />
                <span>Report Filters</span>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-muted-foreground hover:text-foreground hover:underline flex items-center gap-1 cursor-pointer transition"
              >
                <RotateCcw className="size-3" />
                <span>Reset All</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Year */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase block">
                  Year
                </label>
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-border bg-background text-xs font-semibold text-foreground outline-none focus:border-primary cursor-pointer"
                >
                  <option value="ALL">All Years</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>

              {/* From Month */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase block">
                  From Month
                </label>
                <select
                  value={fromMonth}
                  onChange={(e) => {
                    const nextFrom = e.target.value;
                    setFromMonth(nextFrom);
                    if (parseInt(nextFrom, 10) > parseInt(toMonth, 10)) {
                      setToMonth(nextFrom);
                    }
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-border bg-background text-xs font-semibold text-foreground outline-none focus:border-primary cursor-pointer"
                >
                  {MONTH_OPTIONS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.value} - {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* To Month */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase block">
                  To Month
                </label>
                <select
                  value={toMonth}
                  onChange={(e) => {
                    const nextTo = e.target.value;
                    setToMonth(nextTo);
                    if (parseInt(nextTo, 10) < parseInt(fromMonth, 10)) {
                      setFromMonth(nextTo);
                    }
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-border bg-background text-xs font-semibold text-foreground outline-none focus:border-primary cursor-pointer"
                >
                  {MONTH_OPTIONS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.value} - {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Channel */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase block">
                  Channel
                </label>
                <select
                  value={filterChannel}
                  onChange={(e) => setFilterChannel(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-border bg-background text-xs font-semibold text-foreground outline-none focus:border-primary cursor-pointer"
                >
                  <option value="ALL">All Channels</option>
                  <option value="Direct Employee">Direct Employee</option>
                  <option value="Via Employee Agent">Via Staff Agent</option>
                </select>
              </div>

              {/* Aid Mode */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase block">
                  Aid Mode
                </label>
                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-border bg-background text-xs font-semibold text-foreground outline-none focus:border-primary cursor-pointer"
                >
                  <option value="ALL">All Modes</option>
                  <option value="Cash Grant">Direct Cash Grant</option>
                  <option value="Asset Purchased">In-Kind Asset Purchased</option>
                </select>
              </div>
            </div>

            {/* Summary Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-border/50 text-xs">
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground font-medium">
                <span className="flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-primary" />
                  Selected Months: <strong className="text-foreground">{summaryStats.totalMonths}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="size-3.5 text-emerald-600" />
                  Total Beneficiaries:{" "}
                  <strong className="text-foreground">{summaryStats.totalBeneficiaries}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 bg-muted/50 px-3 py-1 rounded-lg border border-border/70">
                <span className="text-[11px] uppercase font-bold text-muted-foreground">
                  Total Amount:
                </span>
                <span className="font-mono text-sm font-black text-foreground">
                  ৳ {summaryStats.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Month Tree View Section */}
          <div className="bg-card rounded-xl border border-border shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border bg-muted/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Month-Wise Disbursement Tree
                </h2>
                <span className="text-[11px] text-muted-foreground">
                  (Click a month to view companies, then click a company to view areas &amp; beneficiaries)
                </span>
              </div>
              <div className="flex items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={handleExpandAll}
                  className="h-7.5 px-2.5 rounded-lg border border-border bg-background hover:bg-muted text-[11px] font-semibold cursor-pointer transition"
                >
                  Expand Months
                </button>
                <button
                  type="button"
                  onClick={handleCollapseAll}
                  className="h-7.5 px-2.5 rounded-lg border border-border bg-background hover:bg-muted text-[11px] font-semibold cursor-pointer transition"
                >
                  Collapse All
                </button>
              </div>
            </div>

            <div className="divide-y divide-border/70">
              {monthTree.map((monthNode) => {
                const isMonthOpen = Boolean(expandedMonths[monthNode.monthCode]);
                return (
                  <div key={monthNode.monthCode} className="bg-card">
                    {/* Level 1: Month Tree Row */}
                    <button
                      type="button"
                      onClick={() => toggleMonth(monthNode.monthCode)}
                      className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-muted/30 transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="size-6 rounded-lg border border-border bg-background flex items-center justify-center text-muted-foreground">
                          {isMonthOpen ? (
                            <ChevronDown className="size-3.5" />
                          ) : (
                            <ChevronRight className="size-3.5" />
                          )}
                        </span>
                        <Calendar className="size-4 text-primary shrink-0" />
                        <span className="text-sm font-bold text-foreground">
                          {monthNode.monthLabel}
                        </span>
                        <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {monthNode.companies.length}{" "}
                          {monthNode.companies.length === 1 ? "Company" : "Companies"}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-muted-foreground font-medium">
                          Beneficiaries:{" "}
                          <strong className="text-foreground font-bold">
                            {monthNode.totalBeneficiaries}
                          </strong>
                        </span>
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                          ৳ {monthNode.totalAmount.toLocaleString()}
                        </span>
                      </div>
                    </button>

                    {/* Level 2: Company Table inside expanded Month */}
                    {isMonthOpen && (
                      <div className="px-5 pb-4 pt-1 pl-11 bg-muted/10 border-t border-border/50">
                        {monthNode.companies.length === 0 ? (
                          <div className="py-5 text-center text-xs text-muted-foreground border border-dashed border-border rounded-xl bg-background">
                            No Zakat disbursements recorded for {monthNode.monthLabel}.
                          </div>
                        ) : (
                          <div className="rounded-xl border border-border overflow-hidden bg-background">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="bg-muted/40 border-b border-border text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                                  <th className="py-2.5 px-4 w-[70px] text-center">SL</th>
                                  <th className="py-2.5 px-4">Company / Area / Beneficiary</th>
                                  <th className="py-2.5 px-4 text-center w-[160px]">
                                    Total Beneficiary
                                  </th>
                                  <th className="py-2.5 px-4 text-right w-[180px]">
                                    Total Amount (৳)
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border/60">
                                {monthNode.companies.map((comp, cIdx) => {
                                  const compKey = `${monthNode.monthCode}::${comp.companyName}`;
                                  const isCompOpen = Boolean(expandedCompanies[compKey]);
                                  return (
                                    <React.Fragment key={compKey}>
                                      {/* Company Row */}
                                      <tr
                                        onClick={() =>
                                          toggleCompany(monthNode.monthCode, comp.companyName)
                                        }
                                        className="hover:bg-primary/5 transition-colors cursor-pointer"
                                      >
                                        <td className="py-3 px-4 text-center font-mono text-muted-foreground font-semibold">
                                          {cIdx + 1}
                                        </td>
                                        <td className="py-3 px-4">
                                          <div className="flex items-center gap-2 font-bold text-foreground">
                                            <span className="size-5 rounded-md border border-border bg-card flex items-center justify-center text-muted-foreground">
                                              {isCompOpen ? (
                                                <ChevronDown className="size-3" />
                                              ) : (
                                                <ChevronRight className="size-3" />
                                              )}
                                            </span>
                                            <Building2 className="size-4 text-blue-600 shrink-0" />
                                            <span>{comp.companyName}</span>
                                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600">
                                              {comp.areas.length}{" "}
                                              {comp.areas.length === 1 ? "Area" : "Areas"}
                                            </span>
                                          </div>
                                        </td>
                                        <td className="py-3 px-4 text-center font-bold text-foreground">
                                          {comp.totalBeneficiaries}
                                        </td>
                                        <td className="py-3 px-4 text-right font-mono font-bold text-foreground">
                                          ৳ {comp.totalAmount.toLocaleString()}
                                        </td>
                                      </tr>

                                      {/* Area Rows inside the same Company Table */}
                                      {isCompOpen &&
                                        comp.areas.map((area, aIdx) => {
                                          const areaKey = `${monthNode.monthCode}::${comp.companyName}::${area.areaName}`;
                                          const isAreaOpen = Boolean(expandedAreas[areaKey]);
                                          return (
                                            <React.Fragment key={areaKey}>
                                              <tr
                                                onClick={() =>
                                                  toggleArea(
                                                    monthNode.monthCode,
                                                    comp.companyName,
                                                    area.areaName
                                                  )
                                                }
                                                className="bg-muted/20 hover:bg-emerald-500/5 transition-colors cursor-pointer"
                                              >
                                                <td className="py-2.5 px-4 text-center font-mono text-muted-foreground text-[11px]">
                                                  {cIdx + 1}.{aIdx + 1}
                                                </td>
                                                <td className="py-2.5 px-4 pl-10">
                                                  <div className="flex items-center gap-2 font-semibold text-foreground">
                                                    <span className="size-5 rounded-md border border-border bg-background flex items-center justify-center text-muted-foreground">
                                                      {isAreaOpen ? (
                                                        <ChevronDown className="size-3" />
                                                      ) : (
                                                        <ChevronRight className="size-3" />
                                                      )}
                                                    </span>
                                                    <MapPin className="size-3.5 text-emerald-600 shrink-0" />
                                                    <span>{area.areaName}</span>
                                                  </div>
                                                </td>
                                                <td className="py-2.5 px-4 text-center font-semibold text-foreground">
                                                  {area.totalBeneficiaries}
                                                </td>
                                                <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                                                  ৳ {area.totalAmount.toLocaleString()}
                                                </td>
                                              </tr>

                                              {/* Beneficiary Rows inside the same Table */}
                                              {isAreaOpen &&
                                                area.beneficiaries.map((b, bIdx) => (
                                                  <tr
                                                    key={b.id}
                                                    className="bg-muted/10 hover:bg-muted/25 transition-colors"
                                                  >
                                                    <td className="py-2 px-4 text-center font-mono text-muted-foreground/80 text-[11px]">
                                                      {bIdx + 1}
                                                    </td>
                                                    <td className="py-2 px-4 pl-18">
                                                      <div className="font-medium text-foreground">
                                                        {b.beneficiaryName ||
                                                          b.employeeName ||
                                                          b.institutionName}
                                                      </div>
                                                      {b.beneficiaryPhone && (
                                                        <div className="text-[10.5px] text-muted-foreground font-mono">
                                                          {b.beneficiaryPhone}
                                                        </div>
                                                      )}
                                                    </td>
                                                    <td className="py-2 px-4 text-center text-muted-foreground/50">
                                                      —
                                                    </td>
                                                    <td className="py-2 px-4 text-right font-mono font-semibold text-foreground">
                                                      ৳ {b.amount.toLocaleString()}
                                                    </td>
                                                  </tr>
                                                ))}
                                            </React.Fragment>
                                          );
                                        })}
                                    </React.Fragment>
                                  );
                                })}
                              </tbody>
                              <tfoot>
                                <tr className="bg-muted/50 border-t-2 border-border font-bold text-xs">
                                  <td colSpan={2} className="py-3 px-4 text-right uppercase tracking-wider text-foreground">
                                    Sub Total ({monthNode.companies.length}{" "}
                                    {monthNode.companies.length === 1 ? "Company" : "Companies"})
                                  </td>
                                  <td className="py-3 px-4 text-center text-foreground">
                                    {monthNode.totalBeneficiaries}
                                  </td>
                                  <td className="py-3 px-4 text-right font-mono text-emerald-700 dark:text-emerald-400">
                                    ৳ {monthNode.totalAmount.toLocaleString()}
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Grand Sub Total across all months/companies */}
            <div className="px-5 py-3.5 bg-muted/40 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
              <span className="uppercase tracking-wider text-foreground">
                Sub Total (All Companies &amp; Selected Months)
              </span>
              <div className="flex items-center gap-6">
                <span className="text-muted-foreground font-semibold">
                  Total Beneficiary:{" "}
                  <strong className="text-foreground font-bold">
                    {summaryStats.totalBeneficiaries}
                  </strong>
                </span>
                <span className="font-mono text-sm font-black text-emerald-700 dark:text-emerald-400">
                  ৳ {summaryStats.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
