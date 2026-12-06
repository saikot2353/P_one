import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  ChevronRight,
  Printer,
  FileSpreadsheet,
  FileText,
  Download,
  Filter,
  RotateCcw,
  Search,
  Send,
  Trash2,
  Eye,
  X,
  History,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export type AdvanceSalaryPageMode = "process" | "submit" | "check";

export interface AdvanceSalaryRecord {
  id: string;
  empId: string;
  empIdOff: string;
  empName: string;
  department: string;
  section: string;
  designation: string;
  joiningDate: string;
  employeeType: "Permanent" | "Contractual" | "Probation";
  salaryType: "Gross" | "Basic";
  basic: number;
  gross: number;
  percent: number;
  payment: number;
  bank: number;
  cash: number;
  feedback: string;
  reviewComments: string;
  status: "Draft" | "Submitted" | "Pending" | "Reviewed" | "Approved";
}

const SEED_EMPLOYEES: AdvanceSalaryRecord[] = [
  {
    id: "adv-1",
    empId: "2019013884",
    empIdOff: "2019013884",
    empName: "Javed Mia",
    department: "HR, Admin and Compliance",
    section: "Admin",
    designation: "Helper (Cook)",
    joiningDate: "12/01/2019",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 12720,
    gross: 21200,
    percent: 60,
    payment: 12720,
    bank: 12720,
    cash: 0,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-2",
    empId: "2021022804",
    empIdOff: "",
    empName: "Kaikobad Howlader",
    department: "HR, Admin and Compliance",
    section: "Admin",
    designation: "Security Guard",
    joiningDate: "12/01/2021",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 8833,
    gross: 15700,
    percent: 60,
    payment: 9420,
    bank: 9420,
    cash: 0,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-3",
    empId: "2021023079",
    empIdOff: "",
    empName: "Md. Monjur Alam",
    department: "HR, Admin and Compliance",
    section: "Admin",
    designation: "Driver",
    joiningDate: "01/02/2023",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 12966,
    gross: 21900,
    percent: 60,
    payment: 13140,
    bank: 13140,
    cash: 0,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-4",
    empId: "2021028542",
    empIdOff: "",
    empName: "Zakir Hossain",
    department: "Business Automation (HR)",
    section: "Implementation & Support (HR)",
    designation: "Executive",
    joiningDate: "09/10/2021",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 18900,
    gross: 31500,
    percent: 60,
    payment: 18900,
    bank: 17004,
    cash: 1896,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-5",
    empId: "2022035599",
    empIdOff: "",
    empName: "Dipon Saha",
    department: "Business Automation (HR)",
    section: "Core Development (HR)",
    designation: "Manager",
    joiningDate: "07/05/2022",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 40200,
    gross: 67000,
    percent: 60,
    payment: 40200,
    bank: 21327,
    cash: 18873,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-6",
    empId: "2022040132",
    empIdOff: "",
    empName: "Md. Sakil",
    department: "HR, Admin and Compliance",
    section: "Admin",
    designation: "Asst. Cook",
    joiningDate: "29/10/2022",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 8340,
    gross: 13900,
    percent: 60,
    payment: 8340,
    bank: 8340,
    cash: 0,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-7",
    empId: "2023043021",
    empIdOff: "",
    empName: "Easin Mia",
    department: "HR, Admin and Compliance",
    section: "Admin",
    designation: "Receptionist",
    joiningDate: "01/02/2023",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 11400,
    gross: 19000,
    percent: 60,
    payment: 11400,
    bank: 11400,
    cash: 0,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-8",
    empId: "2023043909",
    empIdOff: "",
    empName: "Md. Ashanur Kabir",
    department: "Business Development",
    section: "Digital Marketing",
    designation: "Manager",
    joiningDate: "01/08/2023",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 48000,
    gross: 80000,
    percent: 60,
    payment: 48000,
    bank: 24079,
    cash: 23921,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-9",
    empId: "2023043910",
    empIdOff: "",
    empName: "Tahmid Afsar",
    department: "Business Innovation",
    section: "Project Resource & Strategy",
    designation: "Deputy Manager",
    joiningDate: "01/08/2023",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 40200,
    gross: 67000,
    percent: 60,
    payment: 40200,
    bank: 31200,
    cash: 9000,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-10",
    empId: "2023043974",
    empIdOff: "",
    empName: "Md. Anwar Hossain",
    department: "Core Development",
    section: "Merchandising-Purchase-MCD",
    designation: "Asst. Manager",
    joiningDate: "09/08/2023",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 49200,
    gross: 82000,
    percent: 60,
    payment: 49200,
    bank: 22277,
    cash: 26923,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-11",
    empId: "2023044012",
    empIdOff: "",
    empName: "Tanver Rahman Shaon",
    department: "Business Development",
    section: "Core Sales",
    designation: "Deputy Manager",
    joiningDate: "01/01/2025",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 30000,
    gross: 50000,
    percent: 60,
    payment: 30000,
    bank: 27600,
    cash: 2400,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-12",
    empId: "2023044078",
    empIdOff: "",
    empName: "Md. Anik Islam",
    department: "Business Innovation",
    section: "WEB-Team",
    designation: "Deputy Manager",
    joiningDate: "16/08/2023",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 53400,
    gross: 89000,
    percent: 60,
    payment: 53400,
    bank: 24079,
    cash: 29321,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-13",
    empId: "2023045146",
    empIdOff: "",
    empName: "Asif Hossain",
    department: "HR, Admin and Compliance",
    section: "Admin",
    designation: "Driver",
    joiningDate: "04/10/2023",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 12500,
    gross: 21200,
    percent: 60,
    payment: 12720,
    bank: 10500,
    cash: 2220,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-14",
    empId: "2023046001",
    empIdOff: "",
    empName: "Sohanur Rahman Sohan",
    department: "HR, Admin and Compliance",
    section: "Admin",
    designation: "Executive",
    joiningDate: "01/11/2023",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 16200,
    gross: 27000,
    percent: 60,
    payment: 16200,
    bank: 16200,
    cash: 0,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
  {
    id: "adv-15",
    empId: "2024046961",
    empIdOff: "",
    empName: "Sumaya Siddika",
    department: "Core Development",
    section: "Textile Team",
    designation: "Deputy Manager",
    joiningDate: "03/01/2024",
    employeeType: "Permanent",
    salaryType: "Gross",
    basic: 39600,
    gross: 66000,
    percent: 60,
    payment: 39600,
    bank: 20639,
    cash: 18961,
    feedback: "",
    reviewComments: "",
    status: "Draft",
  },
];

const YEARS = ["2026", "2025", "2024"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const EMPLOYEE_TYPES = ["ALL", "Permanent", "Contractual", "Probation"];

interface JobCardRow {
  sl: number;
  atnDate: string;
  outDate: string;
  inTime: string;
  outTime: string;
  overTime: string;
  status: "Present" | "Holiday";
}

function buildAttendanceDetails(monthLabel: string, yearStr: string): JobCardRow[] {
  const mIdx = Math.max(0, MONTHS.indexOf(monthLabel));
  const mm = String(mIdx + 1).padStart(2, "0");
  const rows: JobCardRow[] = [];
  for (let day = 1; day <= 31; day++) {
    const dd = String(day).padStart(2, "0");
    const dateStr = `${dd}/${mm}/${yearStr}`;
    const isHoliday = day === 6 || day === 13 || (day >= 18 && day <= 28);
    const inMin = String((32 + (day * 7) % 27)).padStart(2, "0");
    const inSec = String((10 + (day * 13) % 49)).padStart(2, "0");
    const outMin = String((day * 9) % 59).padStart(2, "0");
    const outSec = String((5 + (day * 11) % 54)).padStart(2, "0");
    rows.push({
      sl: day + 1,
      atnDate: dateStr,
      outDate: isHoliday ? "" : dateStr,
      inTime: isHoliday ? "" : `${day % 4 === 0 ? "09" : "08"}:${inMin}:${inSec}`,
      outTime: isHoliday ? "" : day === 17 ? "" : `${day === 9 ? "18" : "16"}:${outMin}:${outSec}`,
      overTime: "0.00",
      status: isHoliday ? "Holiday" : "Present",
    });
  }
  return rows;
}

export function AdvanceSalaryPage({
  mode,
  title,
}: {
  mode: AdvanceSalaryPageMode;
  title?: string;
}) {
  // Filter states
  const [salaryBased, setSalaryBased] = useState<"Gross" | "Basic">("Gross");
  const [salaryPercent, setSalaryPercent] = useState<string>("60");
  const [year, setYear] = useState<string>("2026");
  const [month, setMonth] = useState<string>(mode === "process" ? "Dec" : "Mar");
  const [employeeType, setEmployeeType] = useState<string>("ALL");
  const [department, setDepartment] = useState<string>("All Departments");
  const [section, setSection] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("Pending");
  const [empIdQuery, setEmpIdQuery] = useState<string>("");
  const [idMode, setIdMode] = useState<"System" | "Office">("System");
  const [tableSearch, setTableSearch] = useState<string>("");

  // Data state
  const [records, setRecords] = useState<AdvanceSalaryRecord[]>(() => {
    if (mode === "process") return SEED_EMPLOYEES;
    if (mode === "submit") {
      return SEED_EMPLOYEES.slice(0, 6).map((e) => ({
        ...e,
        status: "Submitted",
        feedback: "",
      }));
    }
    return SEED_EMPLOYEES.slice(0, 13).map((e) => ({
      ...e,
      status: "Submitted",
      feedback: "",
    }));
  });
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [jobCardEmployee, setJobCardEmployee] = useState<AdvanceSalaryRecord | null>(null);
  const [feedbackHistoryEmployee, setFeedbackHistoryEmployee] =
    useState<AdvanceSalaryRecord | null>(null);

  const handleFeedbackChange = (id: string, value: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, feedback: value } : r))
    );
  };

  const departments = useMemo(() => {
    const set = new Set(SEED_EMPLOYEES.map((e) => e.department));
    return ["All Departments", ...Array.from(set)];
  }, []);

  const sections = useMemo(() => {
    const filtered =
      department === "All Departments"
        ? SEED_EMPLOYEES
        : SEED_EMPLOYEES.filter((e) => e.department === department);
    return ["ALL", ...Array.from(new Set(filtered.map((e) => e.section)))];
  }, [department]);

  const handleSearch = () => {
    const pct = Math.max(0, Math.min(100, Number(salaryPercent) || 60));
    if (mode === "process") {
      const recalculated = SEED_EMPLOYEES.map((emp) => {
        const baseVal = salaryBased === "Basic" ? emp.basic : emp.gross;
        const pay = Math.round((baseVal * pct) / 100);
        const bankRatio = emp.payment > 0 ? emp.bank / emp.payment : 1;
        const bank = Math.round(pay * bankRatio);
        const cash = Math.max(0, pay - bank);
        return {
          ...emp,
          salaryType: salaryBased,
          percent: pct,
          payment: pay,
          bank,
          cash,
        };
      });
      setRecords(recalculated);
      toast.success(`Loaded ${recalculated.length} records for ${month} ${year}`);
    } else if (mode === "submit") {
      setRecords(
        SEED_EMPLOYEES.slice(0, 6).map((e) => ({
          ...e,
          status: "Submitted",
          feedback: "Ready for Submit",
        }))
      );
      toast.success(`Loaded submitted records for ${month} ${year}`);
    } else {
      if (statusFilter === "Pending") {
        setRecords([]);
        toast.info("No pending records found for selected filters");
      } else {
        setRecords(
          SEED_EMPLOYEES.slice(0, 5).map((e) => ({
            ...e,
            status: statusFilter as AdvanceSalaryRecord["status"],
            feedback: "Checked",
          }))
        );
      }
    }
    setSelectedIds({});
  };

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (employeeType !== "ALL" && r.employeeType !== employeeType) return false;
      if (department !== "All Departments" && r.department !== department) return false;
      if (section !== "ALL" && r.section !== section) return false;

      if (empIdQuery.trim()) {
        const q = empIdQuery.trim().toLowerCase();
        const target = idMode === "Office" ? r.empIdOff : r.empId;
        if (!target.toLowerCase().includes(q)) return false;
      }

      if (tableSearch.trim()) {
        const q = tableSearch.trim().toLowerCase();
        const hay = `${r.empId} ${r.empIdOff} ${r.empName} ${r.department} ${r.section} ${r.designation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [records, employeeType, department, section, empIdQuery, idMode, tableSearch]);

  const allChecked =
    filteredRecords.length > 0 && filteredRecords.every((r) => selectedIds[r.id]);

  const toggleAll = () => {
    if (allChecked) {
      setSelectedIds({});
    } else {
      const next: Record<string, boolean> = {};
      filteredRecords.forEach((r) => {
        next[r.id] = true;
      });
      setSelectedIds(next);
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedCount = Object.values(selectedIds).filter(Boolean).length;

  const handleSubmitAction = () => {
    if (selectedCount === 0) {
      toast.error("Please select at least one employee row");
      return;
    }
    toast.success(`Submitted ${selectedCount} advance salary record(s)`);
  };

  const handleDeleteAction = () => {
    if (selectedCount === 0) {
      toast.error("Please select at least one row to delete");
      return;
    }
    setRecords((prev) => prev.filter((r) => !selectedIds[r.id]));
    setSelectedIds({});
    toast.success(`Deleted ${selectedCount} selected row(s)`);
  };

  const handleReviewAction = () => {
    if (selectedCount === 0) {
      toast.error("Please select at least one row to review");
      return;
    }
    toast.info(`Marked ${selectedCount} record(s) for review`);
  };

  const handleExportAction = (label: string) => {
    toast.success(`Exported ${filteredRecords.length} record(s) as ${label}`);
  };

  const handleResetFilters = () => {
    setSalaryBased("Gross");
    setSalaryPercent("60");
    setYear("2026");
    setMonth(mode === "process" ? "Dec" : "Mar");
    setEmployeeType("ALL");
    setDepartment("All Departments");
    setSection("ALL");
    setStatusFilter("Pending");
    setEmpIdQuery("");
    setIdMode("System");
    setTableSearch("");
    setSelectedIds({});
  };

  const pageTitle =
    title ||
    (mode === "process"
      ? "Advance Salary Process"
      : mode === "submit"
        ? "Advance Salary Submit"
        : "Advance Salary Check");

  const filterHeading = `Filter ${pageTitle}`;

  const inputClass =
    "w-full h-9 px-3 rounded-lg border border-border bg-background text-xs font-medium text-foreground outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15";
  const labelClass =
    "block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5";

  return (
    <div className="h-screen flex bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <Topbar />

        <div className="flex-1 overflow-auto p-4 sm:p-5 space-y-4 bg-[#f4f6fa] dark:bg-slate-950">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="size-3" />
            <span>Payroll</span>
            <ChevronRight className="size-3" />
            <span>Advance Salary</span>
            <ChevronRight className="size-3" />
            <span className="text-foreground font-semibold">{pageTitle}</span>
          </div>

          {/* Filter Section Card */}
          <div className="bg-card border border-border/80 rounded-2xl shadow-2xs p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground">
              <Filter className="size-3.5 text-amber-500" />
              <span>{filterHeading}</span>
            </div>

            {mode === "process" ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                  <div>
                    <label className={labelClass}>Salary Based</label>
                    <select
                      value={salaryBased}
                      onChange={(e) => setSalaryBased(e.target.value as "Gross" | "Basic")}
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="Gross">Gross</option>
                      <option value="Basic">Basic</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Salary(%)</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={salaryPercent}
                      onChange={(e) => setSalaryPercent(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Year</label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Month</label>
                    <select
                      value={month}
                      onChange={(e) => setMonth(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {MONTHS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Employee Type</label>
                    <select
                      value={employeeType}
                      onChange={(e) => setEmployeeType(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {EMPLOYEE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
                  <div>
                    <label className={labelClass}>Department</label>
                    <select
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        setSection("ALL");
                      }}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Section</label>
                    <select
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {sections.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>EmpId</label>
                    <input
                      type="text"
                      placeholder="Employee ID"
                      value={empIdQuery}
                      onChange={(e) => setEmpIdQuery(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="h-9 flex items-center gap-4 px-1">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground cursor-pointer">
                      <input
                        type="radio"
                        name="idModeProcess"
                        checked={idMode === "System"}
                        onChange={() => setIdMode("System")}
                        className="accent-blue-600"
                      />
                      <span>System</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground cursor-pointer">
                      <input
                        type="radio"
                        name="idModeProcess"
                        checked={idMode === "Office"}
                        onChange={() => setIdMode("Office")}
                        className="accent-blue-600"
                      />
                      <span>Office</span>
                    </label>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                  <div>
                    <label className={labelClass}>Year</label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Month</label>
                    <select
                      value={month}
                      onChange={(e) => setMonth(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {MONTHS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Employee Type</label>
                    <select
                      value={employeeType}
                      onChange={(e) => setEmployeeType(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {EMPLOYEE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Department</label>
                    <select
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        setSection("ALL");
                      }}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Section</label>
                    <select
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {sections.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
                  {mode === "check" && (
                    <div>
                      <label className={labelClass}>Status</label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className={`${inputClass} cursor-pointer`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Submitted">Submitted</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Approved">Approved</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>EmpId</label>
                    <input
                      type="text"
                      placeholder="Employee ID"
                      value={empIdQuery}
                      onChange={(e) => setEmpIdQuery(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="h-9 flex items-center gap-4 px-1">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground cursor-pointer">
                      <input
                        type="radio"
                        name={`idMode-${mode}`}
                        checked={idMode === "System"}
                        onChange={() => setIdMode("System")}
                        className="accent-blue-600"
                      />
                      <span>System</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground cursor-pointer">
                      <input
                        type="radio"
                        name={`idMode-${mode}`}
                        checked={idMode === "Office"}
                        onChange={() => setIdMode("Office")}
                        className="accent-blue-600"
                      />
                      <span>Office</span>
                    </label>
                  </div>
                </div>
              </>
            )}

            {/* Filter Bottom Action Row */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset Filters"
                className="size-9 rounded-lg border border-border bg-background hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={handleSearch}
                className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Search className="size-3.5" />
                <span>SEARCH</span>
              </button>
              {mode === "process" && (
                <button
                  type="button"
                  onClick={() => {
                    handleSearch();
                    toast.success(`Processed advance salary for ${month} ${year}`);
                  }}
                  className="h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <CheckCircle2 className="size-3.5" />
                  <span>PROCESS</span>
                </button>
              )}
            </div>
          </div>

          {/* Table Section Card */}
          <div className="bg-card border border-border/80 rounded-2xl shadow-2xs overflow-hidden flex flex-col">
            {/* Top Toolbar */}
            {mode === "check" ? (
              <div className="px-5 py-3.5 border-b border-border/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReviewAction}
                    className="h-7.5 px-3.5 rounded-full bg-amber-400 hover:bg-amber-500 text-white text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
                  >
                    <RotateCcw className="size-3" />
                    <span>REVIEW ({selectedCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitAction}
                    className="h-7.5 px-3.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
                  >
                    <CheckCircle2 className="size-3" />
                    <span>SUBMIT ({selectedCount})</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative w-56">
                    <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Filter by name, ID.."
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      className="w-full h-8.5 pl-8 pr-3 rounded-xl border border-border bg-background text-xs outline-none focus:border-blue-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleExportAction("EXCEL")}
                    className="h-8.5 px-3 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <FileSpreadsheet className="size-3.5 text-emerald-600" />
                    <span>EXCEL</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-5 py-3.5 border-b border-border/60 flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-64">
                  <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search employee..."
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    className="w-full h-9 pl-8 pr-3 rounded-xl border border-border bg-background text-xs outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  {mode === "process" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleExportAction("EXCEL")}
                        className="h-8.5 px-3 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <FileSpreadsheet className="size-3.5 text-emerald-600" />
                        <span>EXCEL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="h-8.5 px-3 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <Printer className="size-3.5 text-blue-600" />
                        <span>PRINT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportAction("PDF")}
                        className="h-8.5 px-3 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <FileText className="size-3.5 text-rose-600" />
                        <span>PDF</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleExportAction("EXCEL")}
                      className="h-8.5 px-3.5 rounded-xl border border-border bg-background hover:bg-muted text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Download className="size-3.5 text-amber-600" />
                      <span>EXPORT</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Data Table */}
            <div className="overflow-x-auto">
              {mode === "process" && (
                <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
                  <thead className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-border text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-3">Emp ID</th>
                      <th className="py-3 px-3">Emp ID(Off)</th>
                      <th className="py-3 px-3">Emp Name</th>
                      <th className="py-3 px-3">Department</th>
                      <th className="py-3 px-3">Section</th>
                      <th className="py-3 px-3">Designation</th>
                      <th className="py-3 px-3">Joining Date</th>
                      <th className="py-3 px-3 text-right">Basic</th>
                      <th className="py-3 px-3 text-right">Grosss</th>
                      <th className="py-3 px-3 text-center">%</th>
                      <th className="py-3 px-3 text-right">Payment</th>
                      <th className="py-3 px-3 text-right">Bank</th>
                      <th className="py-3 px-3 text-right">Cash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {filteredRecords.map((r, idx) => (
                      <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-2.5 px-4 text-muted-foreground">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-mono">{r.empId}</td>
                        <td className="py-2.5 px-3 font-mono">{r.empIdOff}</td>
                        <td className="py-2.5 px-3 font-semibold">{r.empName}</td>
                        <td className="py-2.5 px-3">{r.department}</td>
                        <td className="py-2.5 px-3">{r.section}</td>
                        <td className="py-2.5 px-3">{r.designation}</td>
                        <td className="py-2.5 px-3 font-mono">{r.joiningDate}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{r.basic}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{r.gross}</td>
                        <td className="py-2.5 px-3 text-center font-mono">{r.percent}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">{r.payment}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{r.bank}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{r.cash}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {mode === "submit" && (
                <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
                  <thead className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-border text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4 text-center w-10">
                        <input
                          type="checkbox"
                          checked={allChecked}
                          onChange={toggleAll}
                          className="cursor-pointer rounded border-border"
                        />
                      </th>
                      <th className="py-3 px-3 text-center w-12">SL</th>
                      <th className="py-3 px-3 text-center">Action</th>
                      <th className="py-3 px-3">Feedback</th>
                      <th className="py-3 px-3">Emp Id</th>
                      <th className="py-3 px-3">Name</th>
                      <th className="py-3 px-3">Department</th>
                      <th className="py-3 px-3">Designation</th>
                      <th className="py-3 px-3 text-right">Total Pay</th>
                      <th className="py-3 px-3 text-right">Bank Pay</th>
                      <th className="py-3 px-3 text-right">Cash Pay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="py-12 text-center text-muted-foreground text-xs">
                          <div className="font-semibold text-foreground/80">No Data Available</div>
                          <div className="text-[11px] mt-0.5">
                            Select Year, Month, Department, Section and click SEARCH.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((r, idx) => (
                        <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                          <td className="py-2.5 px-4 text-center">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedIds[r.id])}
                              onChange={() => toggleRow(r.id)}
                              className="cursor-pointer rounded border-border"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center text-muted-foreground font-mono">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => setJobCardEmployee(r)}
                              title="View Employee Job Card"
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer inline-flex items-center justify-center"
                            >
                              <Eye className="size-4" />
                            </button>
                          </td>
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                placeholder="Enter feedback comment..."
                                value={r.feedback}
                                onChange={(e) => handleFeedbackChange(r.id, e.target.value)}
                                className="w-40 h-7.5 px-2.5 rounded-lg border border-border bg-background text-xs outline-none focus:border-blue-500"
                              />
                              <button
                                type="button"
                                onClick={() => setFeedbackHistoryEmployee(r)}
                                title="View Feedback History"
                                className="p-1 rounded-md text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer shrink-0"
                              >
                                <History className="size-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-mono">{r.empId}</td>
                          <td className="py-2.5 px-3 font-semibold">{r.empName}</td>
                          <td className="py-2.5 px-3">{r.department}</td>
                          <td className="py-2.5 px-3">{r.designation}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold">
                            {r.payment.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-emerald-600 font-semibold">
                            {r.bank.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-amber-600 font-semibold">
                            {r.cash.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {mode === "check" && (
                <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
                  <thead className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-border text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4 text-center w-10">
                        <input
                          type="checkbox"
                          checked={allChecked}
                          onChange={toggleAll}
                          className="cursor-pointer rounded border-border"
                        />
                      </th>
                      <th className="py-3 px-3 text-center w-12">SL</th>
                      <th className="py-3 px-3 text-center">Action</th>
                      <th className="py-3 px-3">Feedback</th>
                      <th className="py-3 px-3">Emp Id</th>
                      <th className="py-3 px-3">Name</th>
                      <th className="py-3 px-3">Department</th>
                      <th className="py-3 px-3">Designation</th>
                      <th className="py-3 px-3 text-right">Total Pay</th>
                      <th className="py-3 px-3 text-right">Bank Pay</th>
                      <th className="py-3 px-3 text-right">Cash Pay</th>
                      <th className="py-3 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td colSpan={12} className="py-12 text-center text-muted-foreground text-xs">
                          <div className="font-semibold text-foreground/80">No Data Available</div>
                          <div className="text-[11px] mt-0.5">
                            Select Year, Month, Status and click SEARCH.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((r, idx) => (
                        <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                          <td className="py-2.5 px-4 text-center">
                            <input
                              type="checkbox"
                              checked={Boolean(selectedIds[r.id])}
                              onChange={() => toggleRow(r.id)}
                              className="cursor-pointer rounded border-border"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center text-muted-foreground font-mono">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => setJobCardEmployee(r)}
                              title="View Employee Job Card"
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer inline-flex items-center justify-center"
                            >
                              <Eye className="size-4" />
                            </button>
                          </td>
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                placeholder="Add comments..."
                                value={r.feedback}
                                onChange={(e) => handleFeedbackChange(r.id, e.target.value)}
                                className="w-36 h-7.5 px-2.5 rounded-lg border border-border bg-background text-xs outline-none focus:border-blue-500"
                              />
                              <button
                                type="button"
                                onClick={() => setFeedbackHistoryEmployee(r)}
                                title="View Feedback History"
                                className="p-1 rounded-md text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer shrink-0"
                              >
                                <History className="size-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-mono">{r.empId}</td>
                          <td className="py-2.5 px-3 font-semibold">{r.empName}</td>
                          <td className="py-2.5 px-3">{r.department}</td>
                          <td className="py-2.5 px-3">{r.designation}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold">
                            {r.payment.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-emerald-600 font-semibold">
                            {r.bank.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-amber-600 font-semibold">
                            {r.cash.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {r.status === "Submitted" ? "Submit" : r.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {/* Bottom Footer */}
            <div className="px-5 py-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-3 bg-card">
              <div className="text-xs text-muted-foreground font-medium">
                Showing {filteredRecords.length === 0 ? 0 : 1} to {filteredRecords.length} of{" "}
                {filteredRecords.length} entries
              </div>

              {mode !== "process" && (
                <div className="flex items-center gap-2">
                  {mode === "check" ? (
                    <button
                      type="button"
                      onClick={handleReviewAction}
                      className="h-9 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold uppercase tracking-wider transition cursor-pointer"
                    >
                      REVIEW
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleDeleteAction}
                      className="h-9 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                      <span>DELETE</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSubmitAction}
                    className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                  >
                    <Send className="size-3.5" />
                    <span>SUBMIT</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Employee Job Card Modal (Attendance Details) */}
      {jobCardEmployee && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setJobCardEmployee(null)}
        >
          <div
            className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between bg-card shrink-0">
              <div>
                <h3 className="text-base font-semibold text-foreground">Attendance Details</h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {jobCardEmployee.empName} ({jobCardEmployee.empId}) &bull; {jobCardEmployee.department} &bull; {month} {year}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJobCardEmployee(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                title="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Attendance Table */}
            <div className="flex-1 overflow-auto p-4">
              <table className="w-full text-left border-collapse text-xs whitespace-nowrap">
                <thead className="bg-[#d7dee3] dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold border-y border-border sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">SL</th>
                    <th className="py-2.5 px-3">Atn Date</th>
                    <th className="py-2.5 px-3">Out Date</th>
                    <th className="py-2.5 px-3">In Time</th>
                    <th className="py-2.5 px-3">Out Time</th>
                    <th className="py-2.5 px-3">Over Time</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {buildAttendanceDetails(month, year).map((row) => (
                    <tr key={row.sl} className="hover:bg-muted/30 transition-colors">
                      <td className="py-2 px-3">{row.sl}</td>
                      <td className="py-2 px-3 font-mono">{row.atnDate}</td>
                      <td className="py-2 px-3 font-mono">{row.outDate}</td>
                      <td className="py-2 px-3 font-mono">{row.inTime}</td>
                      <td className="py-2 px-3 font-mono">{row.outTime}</td>
                      <td className="py-2 px-3 font-mono">{row.overTime}</td>
                      <td className="py-2 px-3">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-muted/30 text-muted-foreground font-semibold border-t border-border">
                  <tr>
                    <td className="py-2 px-3">SL</td>
                    <td className="py-2 px-3">Atn Date</td>
                    <td className="py-2 px-3">Out Date</td>
                    <td className="py-2 px-3">In Time</td>
                    <td className="py-2 px-3">Out Time</td>
                    <td className="py-2 px-3">Over Time</td>
                    <td className="py-2 px-3">Status</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Feedback History Modal */}
      {feedbackHistoryEmployee && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setFeedbackHistoryEmployee(null)}
        >
          <div
            className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between bg-card">
              <div className="flex items-center gap-2">
                <History className="size-4 text-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-foreground">Feedback History</h3>
                  <p className="text-[11px] text-muted-foreground">
                    {feedbackHistoryEmployee.empName} ({feedbackHistoryEmployee.empId}) &bull;{" "}
                    {feedbackHistoryEmployee.department}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackHistoryEmployee(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                title="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto text-xs">
              {feedbackHistoryEmployee.feedback.trim() && (
                <div className="p-3 rounded-lg border border-blue-200 bg-blue-50/60 dark:bg-blue-950/30 dark:border-blue-900">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 mb-1">
                    <span>Current Feedback Note</span>
                    <span>Draft</span>
                  </div>
                  <p className="text-foreground font-medium">
                    {feedbackHistoryEmployee.feedback}
                  </p>
                </div>
              )}

              {[
                {
                  stage: "HR Payroll Check",
                  by: "Md. Tariqul Islam (HR Payroll)",
                  date: `${month} ${year} • 10:45 AM`,
                  status: "Reviewed",
                  comment:
                    feedbackHistoryEmployee.reviewComments ||
                    "Verified attendance, gross/basic split, and bank vs. cash disbursement ratio.",
                },
                {
                  stage: "Department Submission",
                  by: "System Payroll Batch",
                  date: `${month} ${year} • 09:15 AM`,
                  status: "Submitted",
                  comment: `Advance salary (${feedbackHistoryEmployee.percent}% of ${feedbackHistoryEmployee.salaryType}) queued for verification.`,
                },
              ].map((entry, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg border border-border bg-muted/20 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-foreground">{entry.stage}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      {entry.status}
                    </span>
                  </div>
                  <p className="text-foreground/90">{entry.comment}</p>
                  <div className="text-[10.5px] text-muted-foreground pt-0.5">
                    By {entry.by} &bull; {entry.date}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 border-t border-border bg-muted/10 flex justify-end">
              <button
                type="button"
                onClick={() => setFeedbackHistoryEmployee(null)}
                className="h-8 px-4 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer transition"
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
