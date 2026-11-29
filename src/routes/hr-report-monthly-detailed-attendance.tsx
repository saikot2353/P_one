import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  ChevronRight,
  Search,
  RotateCcw,
  FileSpreadsheet,
  Printer,
  CalendarDays,
  Building2,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  FileDown,
} from "lucide-react";
import * as XLSX from "xlsx";
import clientLogo from "@/components/dashboard/client_logo.png";

export const Route = createFileRoute("/hr-report-monthly-detailed-attendance")({
  head: () => ({
    meta: [
      { title: "Monthly Detailed Attendance Report — CRIPTON HRIS" },
      {
        name: "description",
        content:
          "Day-by-day 30/31-day monthly detailed attendance matrix with In/Out punch times, leave/holiday badges, sticky columns, and Excel export.",
      },
    ],
  }),
  component: MonthlyDetailedAttendanceReportPage,
});

type DayCellType =
  | "PRESENT"
  | "LATE"
  | "WEEKEND"
  | "H"
  | "GH"
  | "F"
  | "HOLIDAY"
  | "CL"
  | "SL"
  | "EL"
  | "PL"
  | "LEAVE"
  | "A"
  | "EMPTY";

interface DayCell {
  day: number;
  type: DayCellType;
  inTime?: string;
  outTime?: string;
  label?: string;
}

interface EmployeeDetailedRow {
  empId: string;
  name: string;
  department: string;
  designation: string;
  days: Record<number, DayCell>;
  totalAttendance: number;
}

const DEPARTMENTS = [
  "ALL",
  "IT Department",
  "Sewing Floor",
  "Cutting Unit",
  "Quality Control",
  "HR, Admin & Compliance",
];

const MONTHS = [
  { value: "2026-11", label: "November 2026", daysCount: 30 },
  { value: "2026-10", label: "October 2026", daysCount: 31 },
  { value: "2026-12", label: "December 2026", daysCount: 31 },
];

const LEGEND_ITEMS: Array<{ code: DayCellType; label: string; badgeCls: string }> = [
  { code: "H", label: "H (Weekend)", badgeCls: "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700" },
  { code: "GH", label: "GH (Gov. Holiday)", badgeCls: "bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800" },
  { code: "F", label: "F (Festival)", badgeCls: "bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800" },
  { code: "HOLIDAY", label: "HOL (Holiday)", badgeCls: "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800" },
  { code: "CL", label: "CL (Casual Leave)", badgeCls: "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800" },
  { code: "SL", label: "SL (Sick Leave)", badgeCls: "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800" },
  { code: "EL", label: "EL (Earn Leave)", badgeCls: "bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800" },
  { code: "PL", label: "PL / LEAVE", badgeCls: "bg-green-50 text-green-700 border border-green-200 dark:bg-green-950/50 dark:text-green-300 dark:border-green-800" },
  { code: "A", label: "A (Absent)", badgeCls: "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800" },
  { code: "LATE", label: "L (Late In)", badgeCls: "bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800" },
];

const SEED_EMPLOYEES: Array<{ empId: string; name: string; department: string; designation: string; pattern: number }> = [
  { empId: "IT001", name: "John Smith", department: "IT Department", designation: "Sr. Software Engineer", pattern: 1 },
  { empId: "IT002", name: "Emily Chen", department: "IT Department", designation: "UI/UX Lead", pattern: 2 },
  { empId: "IT003", name: "Hoory Smith", department: "IT Department", designation: "QA Analyst", pattern: 3 },
  { empId: "IT004", name: "Max Thanson", department: "IT Department", designation: "Backend Developer", pattern: 4 },
  { empId: "IT005", name: "Mark Andrew", department: "IT Department", designation: "DevOps Engineer", pattern: 5 },
  { empId: "IT006", name: "Kardy Smith", department: "IT Department", designation: "System Admin", pattern: 6 },
  { empId: "IT007", name: "Svan Funmet", department: "IT Department", designation: "Support Engineer", pattern: 7 },
  { empId: "IT008", name: "Kairy Miath", department: "IT Department", designation: "Database Admin", pattern: 8 },
  { empId: "IT010", name: "Tahmid Afsar", department: "IT Department", designation: "Asst. Manager", pattern: 9 },
  { empId: "IT011", name: "Hanif Uddin", department: "IT Department", designation: "Sr. Executive", pattern: 10 },
  { empId: "IT012", name: "Parvej Mahmud", department: "IT Department", designation: "Executive", pattern: 11 },
  { empId: "IT014", name: "Md. Anik Islam", department: "IT Department", designation: "Deputy Manager", pattern: 12 },
  { empId: "SW101", name: "Javed Mia", department: "Sewing Floor", designation: "Line Chief", pattern: 4 },
  { empId: "SW102", name: "Rahima Khatun", department: "Sewing Floor", designation: "Sr. Operator", pattern: 9 },
  { empId: "CT201", name: "Shamim Hossain", department: "Cutting Unit", designation: "Cutting Master", pattern: 11 },
  { empId: "QC301", name: "Kaikobad Howlader", department: "Quality Control", designation: "QC Inspector", pattern: 2 },
  { empId: "HR401", name: "Easin Mia", department: "HR, Admin & Compliance", designation: "HR Executive", pattern: 1 },
];

function buildMonthMatrix(monthValue: string, daysCount: number): EmployeeDetailedRow[] {
  const monthSeed = parseInt(monthValue.split("-")[1] || "11", 10);

  return SEED_EMPLOYEES.map((emp, empIdx) => {
    const days: Record<number, DayCell> = {};
    let totalAttendance = 0;

    for (let d = 1; d <= daysCount; d++) {
      // Weekend days -> show clean "H" instead of "WEEKEND"
      const isWeekend = d === 1 || d === 2 || d === 10 || d === 11 || d === 17 || d === 18 || d === 24 || d === 25;
      if (isWeekend) {
        days[d] = {
          day: d,
          type: empIdx >= 3 && empIdx <= 6 && d === 10 ? "LEAVE" : "H",
          label: empIdx >= 3 && empIdx <= 6 && d === 10 ? "LV" : "H",
        };
        continue;
      }

      if (d === 20) {
        days[d] = { day: d, type: "HOLIDAY", label: "HOL" };
        continue;
      }

      if (d === 3 && emp.pattern === 1) {
        days[d] = { day: d, type: "H", label: "H" };
        continue;
      }
      if (d === 4 && emp.pattern === 1) {
        days[d] = { day: d, type: "GH", label: "GH" };
        continue;
      }
      if (d === 3 && emp.pattern === 2) {
        days[d] = { day: d, type: "GH", label: "GH" };
        continue;
      }
      if ((d === 4 || d === 5) && emp.pattern === 2) {
        days[d] = { day: d, type: "F", label: "F" };
        continue;
      }
      if ((d === 3 || d === 4) && emp.pattern === 3) {
        days[d] = { day: d, type: "CL", label: "CL" };
        continue;
      }
      if (d === 9 && emp.pattern === 3) {
        days[d] = { day: d, type: "SL", label: "SL" };
        continue;
      }
      if (d === 22 && emp.pattern === 3) {
        days[d] = { day: d, type: "EL", label: "EL" };
        continue;
      }
      if (d === 22 && emp.pattern === 1) {
        days[d] = { day: d, type: "H", label: "H" };
        continue;
      }
      if (d === 13 || (d === 14 && emp.pattern >= 3 && emp.pattern <= 11)) {
        days[d] = { day: d, type: "PL", label: "PL" };
        continue;
      }
      if (d === 27 && (emp.pattern === 2 || emp.pattern === 3 || emp.pattern === 7)) {
        days[d] = { day: d, type: "A", label: "A" };
        continue;
      }

      // Present / Late punch
      const minOffset = (empIdx * 3 + d * 7 + monthSeed) % 28;
      const isLate = minOffset > 20;
      const inMin = isLate ? 16 + (minOffset % 14) : minOffset % 15;
      const inHour = isLate ? "09" : (empIdx + d) % 4 === 0 ? "08" : "09";
      const inStr = `${inHour}:${inHour === "08" ? String(50 + (inMin % 9)).padStart(2, "0") : String(inMin).padStart(2, "0")}`;
      const outMin = String((empIdx * 5 + d * 3) % 55).padStart(2, "0");
      const outHour = (empIdx + d) % 3 === 0 ? "17" : "18";
      const outStr = `${outHour}:${outMin}`;

      days[d] = {
        day: d,
        type: isLate ? "LATE" : "PRESENT",
        inTime: inStr,
        outTime: outStr,
      };
      totalAttendance += 1;
    }

    return {
      empId: emp.empId,
      name: emp.name,
      department: emp.department,
      designation: emp.designation,
      days,
      totalAttendance,
    };
  });
}

function MonthlyDetailedAttendanceReportPage() {
  const [selectedDepartment, setSelectedDepartment] = useState("IT Department");
  const [selectedMonth, setSelectedMonth] = useState("2026-11");
  const [searchQuery, setSearchQuery] = useState("");
  const [quickFilter, setQuickFilter] = useState<"ALL" | "HAS_LATE" | "HAS_ABSENT" | "PERFECT">("ALL");
  const [highlightedCode, setHighlightedCode] = useState<DayCellType | null>(null);
  const [inspectEmployee, setInspectEmployee] = useState<EmployeeDetailedRow | null>(null);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  const monthMeta = MONTHS.find((m) => m.value === selectedMonth) || MONTHS[0];
  const dayNumbers = useMemo(
    () => Array.from({ length: monthMeta.daysCount }, (_, i) => i + 1),
    [monthMeta.daysCount]
  );

  const matrixRows = useMemo(
    () => buildMonthMatrix(selectedMonth, monthMeta.daysCount),
    [selectedMonth, monthMeta.daysCount]
  );

  const filteredRows = useMemo(() => {
    return matrixRows.filter((row) => {
      if (selectedDepartment !== "ALL" && row.department !== selectedDepartment) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !row.empId.toLowerCase().includes(q) &&
          !row.name.toLowerCase().includes(q) &&
          !row.designation.toLowerCase().includes(q)
        ) {
          return false;
        }
      }

      const dayValues = Object.values(row.days);
      if (quickFilter === "HAS_LATE" && !dayValues.some((d) => d.type === "LATE")) return false;
      if (quickFilter === "HAS_ABSENT" && !dayValues.some((d) => d.type === "A")) return false;
      if (
        quickFilter === "PERFECT" &&
        dayValues.some((d) => d.type === "A" || d.type === "LATE")
      ) {
        return false;
      }

      return true;
    });
  }, [matrixRows, selectedDepartment, searchQuery, quickFilter]);

  const handleExportExcel = () => {
    const sheetRows = filteredRows.map((row) => {
      const obj: Record<string, string | number> = {
        "Employee ID": row.empId,
        "Employee Name": row.name,
        Department: row.department,
        Designation: row.designation,
      };
      dayNumbers.forEach((d) => {
        const cell = row.days[d];
        const key = String(d).padStart(2, "0");
        if (!cell) {
          obj[key] = "";
        } else if (cell.type === "PRESENT" || cell.type === "LATE") {
          obj[key] = `${cell.inTime}-${cell.outTime}${cell.type === "LATE" ? " (L)" : ""}`;
        } else {
          obj[key] = cell.label || cell.type;
        }
      });
      obj["Total Attendance"] = `${row.totalAttendance} Days`;
      return obj;
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(sheetRows);
    XLSX.utils.book_append_sheet(wb, ws, "Detailed Attendance");
    XLSX.writeFile(wb, `Monthly_Detailed_Attendance_${selectedMonth}.xlsx`);
  };

  const handlePrintPdf = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const deptTitle = selectedDepartment === "ALL" ? "All Departments" : selectedDepartment;
    const generatedAt = new Date().toLocaleString();

    const pdfBadgeStyles: Record<string, string> = {
      WEEKEND: "background:#f1f5f9;color:#475569;",
      H: "background:#f1f5f9;color:#475569;",
      GH: "background:#e0f2fe;color:#0369a1;",
      F: "background:#f3e8ff;color:#6d28d9;",
      HOLIDAY: "background:#dbeafe;color:#1d4ed8;",
      CL: "background:#d1fae5;color:#047857;",
      SL: "background:#fef3c7;color:#b45309;",
      EL: "background:#ccfbf1;color:#0f766e;",
      PL: "background:#dcfce7;color:#15803d;",
      LEAVE: "background:#dcfce7;color:#15803d;",
      A: "background:#ffe4e6;color:#be123c;",
    };

    const headerDayCells = dayNumbers
      .map((d) => `<th class="day-col">${String(d).padStart(2, "0")}</th>`)
      .join("");

    const bodyRows = filteredRows
      .map((row) => {
        const cells = dayNumbers
          .map((d) => {
            const cell = row.days[d];
            if (!cell || cell.type === "EMPTY") return `<td class="day-cell"></td>`;
            if (cell.type === "PRESENT" || cell.type === "LATE") {
              const lateCls = cell.type === "LATE" ? " late-cell" : "";
              return `<td class="day-cell${lateCls}"><div class="in-t">${cell.inTime || ""}</div><div class="out-t">${cell.outTime || ""}</div></td>`;
            }
            const style = pdfBadgeStyles[cell.type] || "background:#f1f5f9;color:#334155;";
            return `<td class="day-cell"><span class="pill" style="${style}">${cell.label || cell.type}</span></td>`;
          })
          .join("");

        return `
          <tr>
            <td class="id-col">${row.empId}</td>
            <td class="name-col"><div class="emp-n">${row.name}</div><div class="emp-d">${row.designation}</div></td>
            ${cells}
            <td class="total-col">${row.totalAttendance} d</td>
          </tr>
        `;
      })
      .join("");

    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Monthly Detailed Attendance Report — ${monthMeta.label}</title>
  <style>
    @page { size: A4 landscape; margin: 7mm; }
    * { box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      margin: 0;
      padding: 0;
      color: #0f172a;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1.5px solid #cbd5e1;
      padding-bottom: 6px;
      margin-bottom: 6px;
    }
    .logo { height: 34px; object-fit: contain; }
    .title-box { text-align: center; flex: 1; }
    .company { font-size: 13px; font-weight: 800; margin: 0; color: #0f172a; }
    .report-name { font-size: 10.5px; font-weight: 700; margin: 2px 0 1px 0; color: #1e293b; text-decoration: underline; }
    .meta { font-size: 8.5px; color: #475569; margin: 0; }
    .right-meta { text-align: right; font-size: 7.5px; color: #64748b; min-width: 110px; }
    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
    th, td {
      border: 0.6px solid #cbd5e1;
      padding: 2px 1px;
      vertical-align: middle;
      overflow: hidden;
    }
    th {
      background: #f8fafc;
      font-size: 7px;
      font-weight: 800;
      text-align: center;
      color: #334155;
      padding: 3px 1px;
    }
    .id-col { width: 4.8%; font-family: monospace; font-size: 7px; font-weight: 700; text-align: left; padding-left: 3px; color: #1d4ed8; }
    .name-col { width: 9.2%; text-align: left; padding-left: 3px; }
    .emp-n { font-size: 7px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .emp-d { font-size: 5.8px; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .day-col { width: ${(79.2 / dayNumbers.length).toFixed(2)}%; }
    .day-cell { text-align: center; line-height: 1.05; }
    .late-cell { background: #fff7ed; }
    .in-t { font-family: monospace; font-size: 6px; font-weight: 700; color: #0f172a; }
    .out-t { font-family: monospace; font-size: 5.5px; color: #64748b; }
    .pill {
      display: inline-block;
      padding: 1.5px 3px;
      border-radius: 3px;
      font-size: 6.2px;
      font-weight: 800;
    }
    .total-col {
      width: 6.8%;
      text-align: center;
      font-size: 7px;
      font-weight: 800;
      background: #f0f9ff;
      color: #0369a1;
    }
    .legend {
      margin-top: 6px;
      font-size: 7px;
      color: #334155;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .signatures {
      margin-top: 18px;
      display: flex;
      justify-content: space-between;
      padding: 0 24px;
      font-size: 8px;
      font-weight: 700;
      color: #334155;
    }
    .sig-box { border-top: 1px solid #64748b; padding-top: 3px; min-width: 120px; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <img src="${clientLogo}" class="logo" alt="Logo" />
    <div class="title-box">
      <p class="company">Pakiza Knit Composite Ltd.</p>
      <p class="report-name">Monthly Detailed Attendance Report — ${monthMeta.label}</p>
      <p class="meta">Department: <strong>${deptTitle}</strong> &nbsp;|&nbsp; Total Employees: <strong>${filteredRows.length}</strong></p>
    </div>
    <div class="right-meta">
      <div>Printed: ${generatedAt}</div>
      <div>Format: A4 Landscape</div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th class="id-col">ID</th>
        <th class="name-col">Employee Name</th>
        ${headerDayCells}
        <th class="total-col">Total</th>
      </tr>
    </thead>
    <tbody>
      ${bodyRows}
    </tbody>
  </table>
  <div class="legend">
    <strong>Legend:</strong>
    <span class="pill" style="background:#f1f5f9;color:#475569;">H = Weekend</span>
    <span class="pill" style="background:#e0f2fe;color:#0369a1;">GH = Gov. Holiday</span>
    <span class="pill" style="background:#f3e8ff;color:#6d28d9;">F = Festival</span>
    <span class="pill" style="background:#dbeafe;color:#1d4ed8;">HOL = Holiday</span>
    <span class="pill" style="background:#d1fae5;color:#047857;">CL = Casual Leave</span>
    <span class="pill" style="background:#fef3c7;color:#b45309;">SL = Sick Leave</span>
    <span class="pill" style="background:#ccfbf1;color:#0f766e;">EL = Earn Leave</span>
    <span class="pill" style="background:#dcfce7;color:#15803d;">PL/LV = Leave</span>
    <span class="pill" style="background:#ffe4e6;color:#be123c;">A = Absent</span>
    <span class="pill" style="background:#fff7ed;color:#c2410c;">Orange = Late In</span>
  </div>
  <div class="signatures">
    <div class="sig-box">Prepared By</div>
    <div class="sig-box">Checked By (HR)</div>
    <div class="sig-box">Approved By</div>
  </div>
</body>
</html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  const renderCell = (cell?: DayCell) => {
    if (!cell || cell.type === "EMPTY") return null;
    const isDimmed = highlightedCode !== null && cell.type !== highlightedCode;
    const dimCls = isDimmed ? "opacity-20" : "opacity-100";

    if (cell.type === "PRESENT" || cell.type === "LATE") {
      return (
        <div
          className={`px-1 py-0.5 rounded-lg text-[9.5px] leading-tight font-mono text-center transition-all ${dimCls} ${
            cell.type === "LATE"
              ? "bg-orange-50/90 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 border border-orange-200/80 dark:border-orange-800/50 font-semibold"
              : "text-foreground/90 hover:bg-muted/40"
          }`}
          title={cell.type === "LATE" ? `Late Entry (${cell.inTime} - ${cell.outTime})` : `In: ${cell.inTime}, Out: ${cell.outTime}`}
        >
          <div>{cell.inTime}</div>
          <div className="text-[8.5px] text-muted-foreground">{cell.outTime}</div>
        </div>
      );
    }

    const badgeMap: Record<string, string> = {
      WEEKEND: "bg-slate-100 text-slate-600 border border-slate-200/80 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700",
      H: "bg-slate-100 text-slate-600 border border-slate-200/80 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700",
      GH: "bg-sky-50 text-sky-700 border border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60",
      F: "bg-violet-50 text-violet-700 border border-violet-200/80 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60",
      HOLIDAY: "bg-blue-50 text-blue-700 border border-blue-200/80 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60",
      CL: "bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
      SL: "bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
      EL: "bg-teal-50 text-teal-700 border border-teal-200/80 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60",
      PL: "bg-green-50 text-green-700 border border-green-200/80 dark:bg-green-950/50 dark:text-green-300 dark:border-green-800/60",
      LEAVE: "bg-green-50 text-green-700 border border-green-200/80 dark:bg-green-950/50 dark:text-green-300 dark:border-green-800/60",
      A: "bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
    };

    const cls = badgeMap[cell.type] || "bg-muted text-foreground";
    return (
      <span
        className={`inline-flex items-center justify-center min-w-[28px] h-6 px-1.5 rounded-lg text-[9.5px] font-bold tracking-tight whitespace-nowrap transition-opacity ${cls} ${dimCls}`}
      >
        {cell.label || cell.type}
      </span>
    );
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />

        <main className="flex-1 p-4 md:p-5 w-full space-y-4">
          {/* Header & Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-card p-4 rounded-2xl border border-border/70 shadow-2xs">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium mb-1">
                <Link to="/" className="hover:text-primary">Home</Link>
                <ChevronRight className="size-3" />
                <Link to="/hr-reports" className="hover:text-primary">HR Reports</Link>
                <ChevronRight className="size-3" />
                <span className="text-primary font-bold">Monthly Detailed Attendance Report</span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-foreground tracking-tight flex items-center gap-2">
                <CalendarDays className="size-5 text-primary" />
                Department-wise Monthly Detailed Attendance Report — {monthMeta.label}
              </h1>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleExportExcel}
                className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <FileSpreadsheet className="size-3.5" />
                Export Excel
              </button>
              <button
                type="button"
                onClick={() => setIsPdfPreviewOpen(true)}
                className="h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <FileDown className="size-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="h-9 px-3.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="size-3.5" />
                Print
              </button>
            </div>
          </div>

          {/* User-Friendly Filters Bar */}
          <div className="p-3.5 rounded-2xl bg-card border border-border/70 shadow-2xs flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                <Building2 className="size-3.5 text-primary" /> Department:
              </span>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="h-9 px-3 rounded-xl border border-border bg-background text-xs font-semibold outline-none focus:border-primary"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d === "ALL" ? "All Departments" : d}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                <Calendar className="size-3.5 text-primary" /> Month:
              </span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="h-9 px-3 rounded-xl border border-border bg-background text-xs font-semibold outline-none focus:border-primary"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Employee ID or Name..."
                className="w-full h-9 pl-8 pr-3 rounded-xl border border-border bg-background text-xs outline-none focus:border-primary"
              />
            </div>

            <select
              value={quickFilter}
              onChange={(e) => setQuickFilter(e.target.value as any)}
              className="h-9 px-3 rounded-xl border border-border bg-background text-xs font-semibold outline-none focus:border-primary"
            >
              <option value="ALL">All Employees ({matrixRows.length})</option>
              <option value="HAS_LATE">Has Late Entry</option>
              <option value="HAS_ABSENT">Has Absent</option>
              <option value="PERFECT">Zero Absent &amp; Zero Late</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSelectedDepartment("IT Department");
                setSelectedMonth("2026-11");
                setSearchQuery("");
                setQuickFilter("ALL");
                setHighlightedCode(null);
              }}
              className="h-9 px-3 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold flex items-center gap-1 cursor-pointer"
              title="Reset Filters"
            >
              <RotateCcw className="size-3.5" /> Reset
            </button>
          </div>

          {/* Interactive 30/31-Day Matrix Table */}
          <div className="rounded-2xl bg-card border border-border/70 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border/70 bg-muted/40 text-[10.5px] font-bold text-foreground">
                    <th className="py-3 px-3 text-left sticky left-0 z-20 bg-card border-r border-border/50 min-w-[85px]">
                      Employee ID
                    </th>
                    <th className="py-3 px-3 text-left sticky left-[85px] z-20 bg-card border-r border-border/60 min-w-[145px]">
                      Employee Name
                    </th>
                    {dayNumbers.map((d) => (
                      <th key={d} className="py-3 px-1.5 text-center min-w-[46px] font-mono">
                        {String(d).padStart(2, "0")}
                      </th>
                    ))}
                    <th className="py-3 px-3 text-center sticky right-0 z-20 bg-sky-50 dark:bg-sky-950/60 border-l border-sky-200 dark:border-sky-800 min-w-[110px]">
                      Total Attendance
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={dayNumbers.length + 3} className="py-12 text-center text-muted-foreground">
                        No employees match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => (
                      <tr
                        key={row.empId}
                        onClick={() => setInspectEmployee(row)}
                        className="hover:bg-muted/30 transition-colors cursor-pointer group"
                        title="Click row to view full monthly attendance details"
                      >
                        <td className="py-2 px-3 font-mono font-bold text-primary sticky left-0 z-10 bg-card group-hover:bg-muted/30 border-r border-border/50 whitespace-nowrap">
                          {row.empId}
                        </td>
                        <td className="py-2 px-3 font-semibold text-foreground sticky left-[85px] z-10 bg-card group-hover:bg-muted/30 border-r border-border/60 whitespace-nowrap">
                          <div>{row.name}</div>
                          <div className="text-[9.5px] text-muted-foreground font-normal">{row.designation}</div>
                        </td>
                        {dayNumbers.map((d) => (
                          <td key={d} className="py-1.5 px-1 text-center align-middle">
                            {renderCell(row.days[d])}
                          </td>
                        ))}
                        <td className="py-2 px-3 text-center font-extrabold text-foreground sticky right-0 z-10 bg-sky-50/90 dark:bg-sky-950/50 border-l border-sky-200 dark:border-sky-800 whitespace-nowrap">
                          {row.totalAttendance} Days
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Interactive Clickable Legend Bar */}
            <div className="px-4 py-3 border-t border-border/70 bg-muted/20 flex flex-wrap items-center gap-2 text-[10.5px]">
              <span className="font-black text-foreground mr-1">Legend (Click to Highlight):</span>
              {LEGEND_ITEMS.map((item) => {
                const active = highlightedCode === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setHighlightedCode(active ? null : item.code)}
                    className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer ${item.badgeCls} ${
                      active ? "ring-2 ring-offset-1 ring-primary scale-105" : "opacity-90 hover:opacity-100"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              {highlightedCode && (
                <button
                  type="button"
                  onClick={() => setHighlightedCode(null)}
                  className="px-2 py-1 rounded-lg border border-border bg-background text-xs font-bold cursor-pointer"
                >
                  Clear Highlight
                </button>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Employee Monthly Detail Modal (on Row Click) */}
      {inspectEmployee && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectEmployee(null)}
        >
          <div
            className="bg-card border border-border rounded-2xl shadow-2xl max-w-4xl w-[95vw] max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between bg-muted/20">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                    {inspectEmployee.empId}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {inspectEmployee.department} • {inspectEmployee.designation}
                  </span>
                </div>
                <h2 className="text-base font-black text-foreground mt-1">
                  {inspectEmployee.name} — {monthMeta.label} Attendance Log
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspectEmployee(null)}
                className="size-8 rounded-lg hover:bg-muted flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* Quick Stats for this Employee */}
              {(() => {
                const vals = Object.values(inspectEmployee.days);
                const presentCnt = vals.filter((v) => v.type === "PRESENT").length;
                const lateCnt = vals.filter((v) => v.type === "LATE").length;
                const absentCnt = vals.filter((v) => v.type === "A").length;
                const leaveCnt = vals.filter((v) => ["CL", "SL", "EL", "PL", "LEAVE"].includes(v.type)).length;
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <span className="text-[10px] font-bold text-emerald-600 uppercase flex items-center gap-1">
                        <CheckCircle2 className="size-3" /> On-Time Present
                      </span>
                      <div className="text-xl font-black font-mono mt-1">{presentCnt} Days</div>
                    </div>
                    <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">
                      <span className="text-[10px] font-bold text-orange-600 uppercase flex items-center gap-1">
                        <Clock className="size-3" /> Late Entry
                      </span>
                      <div className="text-xl font-black font-mono mt-1">{lateCnt} Days</div>
                    </div>
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                      <span className="text-[10px] font-bold text-rose-600 uppercase flex items-center gap-1">
                        <XCircle className="size-3" /> Absent
                      </span>
                      <div className="text-xl font-black font-mono mt-1">{absentCnt} Days</div>
                    </div>
                    <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                      <span className="text-[10px] font-bold text-blue-600 uppercase">Leave Taken</span>
                      <div className="text-xl font-black font-mono mt-1">{leaveCnt} Days</div>
                    </div>
                  </div>
                );
              })()}

              {/* Day-by-Day Punch Table */}
              <div className="rounded-xl border border-border/70 overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border/60 bg-muted/30 text-[10px] font-bold uppercase text-muted-foreground">
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">In Time</th>
                      <th className="py-2 px-3">Out Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {dayNumbers.map((d) => {
                      const cell = inspectEmployee.days[d];
                      return (
                        <tr key={d} className="hover:bg-muted/20">
                          <td className="py-1.5 px-3 font-mono font-semibold">
                            {String(d).padStart(2, "0")}/{selectedMonth.split("-")[1]}/{selectedMonth.split("-")[0]}
                          </td>
                          <td className="py-1.5 px-3 font-bold">{cell?.label || cell?.type || "—"}</td>
                          <td className="py-1.5 px-3 font-mono">{cell?.inTime || "—"}</td>
                          <td className="py-1.5 px-3 font-mono">{cell?.outTime || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* A4 Landscape PDF Preview & Download Modal */}
      {isPdfPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsPdfPreviewOpen(false)}
        >
          <div
            className="bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-2xl max-w-[96vw] w-[1240px] max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  A4 Landscape PDF Preview — Monthly Detailed Attendance ({monthMeta.label})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Aligned for A4 Landscape printing &amp; Save as PDF ({filteredRows.length} employees)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="h-8 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="size-3.5" />
                  Download / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setIsPdfPreviewOpen(false)}
                  className="size-8 rounded-lg hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Simulated A4 Landscape Sheet */}
            <div className="flex-1 overflow-auto p-5 bg-slate-100">
              <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200 min-w-[1100px]">
                <div className="flex items-center justify-between border-b border-slate-300 pb-3 mb-3">
                  <img src={clientLogo} alt="Logo" className="h-10 object-contain" />
                  <div className="text-center flex-1">
                    <h3 className="text-sm font-extrabold text-slate-900">Pakiza Knit Composite Ltd.</h3>
                    <p className="text-xs font-bold underline text-slate-800">
                      Monthly Detailed Attendance Report — {monthMeta.label}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Department: <strong>{selectedDepartment === "ALL" ? "All Departments" : selectedDepartment}</strong> •{" "}
                      Total Employees: <strong>{filteredRows.length}</strong>
                    </p>
                  </div>
                  <div className="text-right text-[10px] text-slate-500 min-w-[110px]">
                    <div>Format: A4 Landscape</div>
                    <div>{dayNumbers.length} Days Matrix</div>
                  </div>
                </div>

                <table className="w-full border-collapse table-fixed text-[8px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700">
                      <th className="border border-slate-300 py-1 px-1 text-left w-[4.8%]">ID</th>
                      <th className="border border-slate-300 py-1 px-1 text-left w-[9.2%]">Employee Name</th>
                      {dayNumbers.map((d) => (
                        <th key={d} className="border border-slate-300 py-1 px-0.5 text-center font-mono">
                          {String(d).padStart(2, "0")}
                        </th>
                      ))}
                      <th className="border border-slate-300 py-1 px-1 text-center bg-sky-50 text-sky-800 w-[6.8%]">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => (
                      <tr key={row.empId}>
                        <td className="border border-slate-300 py-1 px-1 font-mono font-bold text-blue-700 truncate">
                          {row.empId}
                        </td>
                        <td className="border border-slate-300 py-1 px-1 truncate">
                          <div className="font-bold text-slate-900 truncate">{row.name}</div>
                          <div className="text-[6.5px] text-slate-500 truncate">{row.designation}</div>
                        </td>
                        {dayNumbers.map((d) => {
                          const cell = row.days[d];
                          if (!cell || cell.type === "EMPTY") {
                            return <td key={d} className="border border-slate-300 p-0.5 text-center" />;
                          }
                          if (cell.type === "PRESENT" || cell.type === "LATE") {
                            return (
                              <td
                                key={d}
                                className={`border border-slate-300 p-0.5 text-center font-mono leading-tight ${
                                  cell.type === "LATE" ? "bg-orange-50 text-orange-800" : ""
                                }`}
                              >
                                <div className="text-[7px] font-bold">{cell.inTime}</div>
                                <div className="text-[6px] text-slate-500">{cell.outTime}</div>
                              </td>
                            );
                          }
                          return (
                            <td key={d} className="border border-slate-300 p-0.5 text-center font-bold text-[7px]">
                              {cell.label || cell.type}
                            </td>
                          );
                        })}
                        <td className="border border-slate-300 py-1 px-1 text-center font-extrabold bg-sky-50 text-sky-800">
                          {row.totalAttendance} d
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-6 flex justify-between px-8 text-[10px] font-bold text-slate-700">
                  <div className="border-t border-slate-400 pt-1 min-w-[120px] text-center">Prepared By</div>
                  <div className="border-t border-slate-400 pt-1 min-w-[120px] text-center">Checked By (HR)</div>
                  <div className="border-t border-slate-400 pt-1 min-w-[120px] text-center">Approved By</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
