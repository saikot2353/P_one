import { useState, useMemo, useRef, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Timer,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Eye,
  Printer,
  Download,
  SlidersHorizontal,
  Send,
  Plus,
  CheckCircle2,
  RotateCcw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  STORAGE_KEY_DEPT_OT_REQUESTS,
  type DepartmentOtRequestRecord,
} from "./department-wise-ot-request-list";

export const Route = createFileRoute("/department-wise-ot-request")({
  head: () => ({
    meta: [
      { title: "Department wise OT Request — CRIPTON HRIS" },
      {
        name: "description",
        content:
          "Request department and section-wise overtime budgets.",
      },
    ],
  }),
  component: DepartmentWiseOtRequestPage,
});

interface SectionTemplate {
  id: string;
  department: string;
  section: string;
  existingMan: number;
  prevProposedOtBudget: number;
  achieveOtAmount: number;
  prevProductionTarget: string;
  prevAchieveProduction: string;
}

interface RequestRow extends SectionTemplate {
  proposedOtBudget: string;
  currProductionTarget: string;
}

const MASTER_SECTIONS: SectionTemplate[] = [
  // RMG
  { id: "rmg-1", department: "RMG", section: "Accessories Store (MCD)", existingMan: 36, prevProposedOtBudget: 350000, achieveOtAmount: 199180, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-2", department: "RMG", section: "Production Planning", existingMan: 20, prevProposedOtBudget: 220000, achieveOtAmount: 104263, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-3", department: "RMG", section: "Cutting", existingMan: 311, prevProposedOtBudget: 2500000, achieveOtAmount: 1717207, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-4", department: "RMG", section: "Sewing", existingMan: 2536, prevProposedOtBudget: 26000000, achieveOtAmount: 11852733, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-5", department: "RMG", section: "Maintenance RMG", existingMan: 5, prevProposedOtBudget: 55000, achieveOtAmount: 31147, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-6", department: "RMG", section: "Cutting Quality", existingMan: 66, prevProposedOtBudget: 580000, achieveOtAmount: 335898, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-7", department: "RMG", section: "Finishing", existingMan: 738, prevProposedOtBudget: 10500000, achieveOtAmount: 6538638, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-8", department: "RMG", section: "Finishing Quality", existingMan: 175, prevProposedOtBudget: 2500000, achieveOtAmount: 1592227, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-9", department: "RMG", section: "Sewing Quality", existingMan: 174, prevProposedOtBudget: 1700000, achieveOtAmount: 838002, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-10", department: "RMG", section: "Trims", existingMan: 8, prevProposedOtBudget: 45000, achieveOtAmount: 0, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-11", department: "RMG", section: "Sample", existingMan: 44, prevProposedOtBudget: 450000, achieveOtAmount: 241100, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-12", department: "RMG", section: "Store Quality", existingMan: 8, prevProposedOtBudget: 55000, achieveOtAmount: 43915, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },
  { id: "rmg-13", department: "RMG", section: "Supporting Section (58%)", existingMan: 209, prevProposedOtBudget: 1500000, achieveOtAmount: 1245709, prevProductionTarget: "4192900 Pcs", prevAchieveProduction: "3985000 Pcs" },

  // Printing
  { id: "prt-1", department: "Printing", section: "Printing", existingMan: 220, prevProposedOtBudget: 1800000, achieveOtAmount: 1359734, prevProductionTarget: "850000 Pcs", prevAchieveProduction: "810000 Pcs" },
  { id: "prt-2", department: "Printing", section: "Printing Quality", existingMan: 7, prevProposedOtBudget: 62000, achieveOtAmount: 49197, prevProductionTarget: "850000 Pcs", prevAchieveProduction: "810000 Pcs" },
  { id: "prt-3", department: "Printing", section: "Supporting Section (6%)", existingMan: 22, prevProposedOtBudget: 155000, achieveOtAmount: 128866, prevProductionTarget: "850000 Pcs", prevAchieveProduction: "810000 Pcs" },

  // Embroidery
  { id: "emb-1", department: "Embroidery", section: "Embroidery", existingMan: 74, prevProposedOtBudget: 500000, achieveOtAmount: 419899, prevProductionTarget: "320000 Pcs", prevAchieveProduction: "305000 Pcs" },
  { id: "emb-2", department: "Embroidery", section: "Embroidery Quality", existingMan: 3, prevProposedOtBudget: 22000, achieveOtAmount: 20060, prevProductionTarget: "320000 Pcs", prevAchieveProduction: "305000 Pcs" },
  { id: "emb-3", department: "Embroidery", section: "Supporting Section (2%)", existingMan: 7.22, prevProposedOtBudget: 52000, achieveOtAmount: 42955, prevProductionTarget: "320000 Pcs", prevAchieveProduction: "305000 Pcs" },
];

const DEPARTMENTS_LIST = ["RMG", "Printing", "Embroidery"];

const MONTHS_LIST = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function DepartmentWiseOtRequestPage() {
  // Filter / Selection States (Multi-Selectable Department & Section)
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("November");
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>(["RMG"]);
  const [selectedSections, setSelectedSections] = useState<string[]>(
    MASTER_SECTIONS.filter((s) => s.department === "RMG").map((s) => s.id)
  );
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const [sectionDropdownOpen, setSectionDropdownOpen] = useState(false);

  const deptDropdownRef = useRef<HTMLDivElement | null>(null);
  const sectionDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (deptDropdownRef.current && !deptDropdownRef.current.contains(e.target as Node)) {
        setDeptDropdownOpen(false);
      }
      if (sectionDropdownRef.current && !sectionDropdownRef.current.contains(e.target as Node)) {
        setSectionDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Table Rows (Initially Empty)
  const [requestRows, setRequestRows] = useState<RequestRow[]>([]);
  const [submittedNotice, setSubmittedNotice] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  const { prevMonthLabel, currMonthLabel } = useMemo(() => {
    const idx = MONTHS_LIST.indexOf(selectedMonth);
    const yr = parseInt(selectedYear, 10) || 2026;
    const prevIdx = idx === 0 ? 11 : idx - 1;
    const prevYr = idx === 0 ? yr - 1 : yr;
    return {
      prevMonthLabel: `${SHORT_MONTHS[prevIdx]}-${String(prevYr).slice(-2)}`,
      currMonthLabel: `${SHORT_MONTHS[idx]}-${String(yr).slice(-2)}`,
    };
  }, [selectedMonth, selectedYear]);

  const availableSections = useMemo(() => {
    return MASTER_SECTIONS.filter((s) =>
      selectedDepartments.includes(s.department)
    );
  }, [selectedDepartments]);

  const allDepartmentsSelected =
    selectedDepartments.length === DEPARTMENTS_LIST.length;
  const allSectionsSelected =
    availableSections.length > 0 &&
    selectedSections.length === availableSections.length;

  const toggleAllDepartments = () => {
    if (allDepartmentsSelected) {
      setSelectedDepartments([]);
      setSelectedSections([]);
    } else {
      setSelectedDepartments([...DEPARTMENTS_LIST]);
      setSelectedSections(MASTER_SECTIONS.map((s) => s.id));
    }
  };

  const toggleDepartment = (dept: string) => {
    setSelectedDepartments((prev) => {
      const exists = prev.includes(dept);
      const nextDepts = exists ? prev.filter((d) => d !== dept) : [...prev, dept];
      const validIds = MASTER_SECTIONS.filter((s) =>
        nextDepts.includes(s.department)
      ).map((s) => s.id);
      if (exists) {
        setSelectedSections((secPrev) =>
          secPrev.filter((id) => validIds.includes(id))
        );
      } else {
        const addedDeptSecIds = MASTER_SECTIONS.filter(
          (s) => s.department === dept
        ).map((s) => s.id);
        setSelectedSections((secPrev) =>
          Array.from(new Set([...secPrev, ...addedDeptSecIds]))
        );
      }
      return nextDepts;
    });
  };

  const toggleAllSections = () => {
    if (allSectionsSelected) {
      setSelectedSections([]);
    } else {
      setSelectedSections(availableSections.map((s) => s.id));
    }
  };

  const toggleSection = (secId: string) => {
    setSelectedSections((prev) =>
      prev.includes(secId) ? prev.filter((id) => id !== secId) : [...prev, secId]
    );
  };

  // Add selected Department(s) & Section(s) to the table
  const handleAddSections = () => {
    if (selectedDepartments.length === 0) {
      toast.warning("Please select at least one Department.");
      return;
    }
    if (selectedSections.length === 0) {
      toast.warning("Please select at least one Section.");
      return;
    }

    const matching = MASTER_SECTIONS.filter(
      (item) =>
        selectedDepartments.includes(item.department) &&
        selectedSections.includes(item.id)
    );

    if (matching.length === 0) {
      toast.warning("No matching sections found.");
      return;
    }

    let addedCount = 0;
    setRequestRows((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const newItems: RequestRow[] = matching
        .filter((m) => !existingIds.has(m.id))
        .map((m) => ({
          ...m,
          proposedOtBudget: "",
          currProductionTarget: "",
        }));
      addedCount = newItems.length;
      if (newItems.length === 0) return prev;
      return [...prev, ...newItems];
    });

    if (addedCount > 0) {
      toast.success(`Added ${addedCount} section(s) to Proposed OT Budget table.`);
    } else {
      toast.info("Selected section(s) are already in the table.");
    }
  };

  const handleRowFieldChange = (
    id: string,
    field: "proposedOtBudget" | "currProductionTarget",
    value: string
  ) => {
    setRequestRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmitRequest = () => {
    if (requestRows.length === 0) {
      toast.error("Please add at least one department/section first.");
      return;
    }

    const filledRows = requestRows.filter(
      (r) => r.proposedOtBudget.trim() !== "" && Number(r.proposedOtBudget) > 0
    );
    if (filledRows.length === 0) {
      toast.error("Please enter a Proposed OT Budget amount for at least one section.");
      return;
    }

    const totalBudget = filledRows.reduce(
      (sum, r) => sum + (Number(r.proposedOtBudget) || 0),
      0
    );
    const totalMan = filledRows.reduce((sum, r) => sum + r.existingMan, 0);
    const uniqueDepts = Array.from(new Set(filledRows.map((r) => r.department)));
    const newRecord: DepartmentOtRequestRecord = {
      id: `OTR-${selectedYear}-${Math.floor(100 + Math.random() * 900)}`,
      year: selectedYear,
      month: selectedMonth,
      departments: uniqueDepts,
      totalSections: filledRows.length,
      totalExistingMan: Math.round(totalMan),
      totalProposedBudget: totalBudget,
      submittedBy: "Tahmid Afsar Shapno",
      submittedDate: new Date().toISOString().split("T")[0],
      status: "Pending",
      items: filledRows.map((r) => ({
        id: r.id,
        department: r.department,
        section: r.section,
        existingMan: r.existingMan,
        prevProposedOtBudget: r.prevProposedOtBudget,
        achieveOtAmount: r.achieveOtAmount,
        proposedOtBudget: Number(r.proposedOtBudget) || 0,
        prevProductionTarget: r.prevProductionTarget,
        prevAchieveProduction: r.prevAchieveProduction,
        currProductionTarget: r.currProductionTarget,
      })),
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY_DEPT_OT_REQUESTS);
      const existing: DepartmentOtRequestRecord[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        STORAGE_KEY_DEPT_OT_REQUESTS,
        JSON.stringify([newRecord, ...existing])
      );
    } catch {
      // ignore storage errors
    }

    const msg = `OT Request (${newRecord.id}) submitted for ${selectedMonth} ${selectedYear} (${filledRows.length} section(s)) — Total Proposed OT Budget: ${totalBudget.toLocaleString()} TK.`;
    setSubmittedNotice(msg);
    toast.success("Department wise OT Request submitted successfully!");
  };

  const handleResetAll = () => {
    setSelectedYear("2026");
    setSelectedMonth("November");
    setSelectedDepartments(["RMG"]);
    setSelectedSections(
      MASTER_SECTIONS.filter((s) => s.department === "RMG").map((s) => s.id)
    );
    setRequestRows([]);
    setSubmittedNotice("");
    toast.info("Cleared OT request table.");
  };

  const handleExportCSV = () => {
    if (requestRows.length === 0) {
      toast.warning("No rows in the table to export.");
      return;
    }

    const headers = [
      "SL",
      "Department",
      "Section",
      "Existing Man (Worker)",
      `Proposed OT Budget ${prevMonthLabel} (TK)`,
      `Achieve OT Amount ${prevMonthLabel} (TK)`,
      `Proposed OT Budget ${currMonthLabel} (TK)`,
      `Production Target ${prevMonthLabel}`,
      `Achieve Production ${prevMonthLabel}`,
      `Production Target ${currMonthLabel}`,
    ];

    const rows = requestRows.map((r, i) => [
      i + 1,
      `"${r.department}"`,
      `"${r.section}"`,
      r.existingMan,
      r.prevProposedOtBudget,
      r.achieveOtAmount,
      r.proposedOtBudget || 0,
      `"${r.prevProductionTarget}"`,
      `"${r.prevAchieveProduction}"`,
      `"${r.currProductionTarget}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Department_Wise_OT_Request_${currMonthLabel}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported OT Request to CSV.");
  };

  const handlePrintPDF = () => {
    if (requestRows.length === 0) {
      toast.warning("Please add at least one section to print.");
      return;
    }

    const win = window.open("", "_blank", "width=1280,height=820");
    if (!win) return;

    const totalBudget = requestRows.reduce(
      (sum, r) => sum + (Number(r.proposedOtBudget) || 0),
      0
    );

    const rowsHtml = requestRows
      .map(
        (r, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td style="font-weight:bold;">${r.department}</td>
        <td>${r.section}</td>
        <td style="text-align:center;">${r.existingMan}</td>
        <td style="text-align:right;">${r.prevProposedOtBudget.toLocaleString()}</td>
        <td style="text-align:right;">${r.achieveOtAmount.toLocaleString()}</td>
        <td style="text-align:right;font-weight:bold;">${(Number(r.proposedOtBudget) || 0).toLocaleString()}</td>
        <td style="text-align:center;">${r.prevProductionTarget}</td>
        <td style="text-align:center;">${r.prevAchieveProduction}</td>
        <td style="text-align:center;font-weight:bold;">${r.currProductionTarget || ""}</td>
        <td></td>
        <td></td>
      </tr>`
      )
      .join("");

    win.document.write(`
      <html>
        <head>
          <title>Department wise OT Request — ${currMonthLabel}</title>
          <style>
            @page { size: landscape; margin: 10mm; }
            body { font-family: Arial, sans-serif; color: #0f172a; font-size: 11px; }
            h2 { margin: 0 0 4px 0; font-size: 15px; }
            p { margin: 0 0 12px 0; color: #475569; font-size: 11px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #94a3b8; padding: 6px 7px; }
            th { background: #f1f5f9; font-weight: bold; text-align: center; font-size: 10px; }
          </style>
        </head>
        <body>
          <h2>Department wise OT Request — ${selectedMonth} ${selectedYear}</h2>
          <p>Total Sections: ${requestRows.length} • Total Proposed OT Budget (${currMonthLabel}): ${totalBudget.toLocaleString()} TK</p>
          <table>
            <thead>
              <tr>
                <th>SL</th>
                <th>Department</th>
                <th>Section</th>
                <th>Existing Man (Worker)</th>
                <th>Proposed OT Budget ${prevMonthLabel} (TK)</th>
                <th>Achieve OT Amount ${prevMonthLabel} (TK)</th>
                <th>Proposed OT Budget ${currMonthLabel} (TK)</th>
                <th>Production Target ${prevMonthLabel}</th>
                <th>Achieve Production ${prevMonthLabel}</th>
                <th>Production Target ${currMonthLabel}</th>
                <th style="min-width:95px;">HOD Signature</th>
                <th style="min-width:95px;">DGM IE</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-foreground font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Topbar />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 w-full">
          {/* Breadcrumb & Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <Link to="/" className="hover:text-blue-600 transition-colors">
                  Dashboard
                </Link>
                <ChevronRight className="size-3.5" />
                <span className="text-slate-600 dark:text-slate-300">Manage Overtime</span>
                <ChevronRight className="size-3.5" />
                <Link
                  to="/department-wise-ot-request-list"
                  className="hover:text-blue-600 transition-colors"
                >
                  Department wise OT Request List
                </Link>
                <ChevronRight className="size-3.5" />
                <span className="text-blue-600 dark:text-blue-400 font-bold">
                  Submit Request
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
                <span className="p-2 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 rounded-xl">
                  <Timer className="size-5" />
                </span>
                Department wise OT Request Submit
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Select Department &amp; Section, add rows to the table, enter Proposed OT Budget amounts, and submit your request.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to="/department-wise-ot-request-list"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
              >
                <ArrowLeft className="size-3.5 text-slate-500" />
                <span>Back to List</span>
              </Link>
              <button
                type="button"
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
              >
                <Download className="size-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (requestRows.length === 0) {
                    toast.warning("Please add at least one section to preview.");
                    return;
                  }
                  setPreviewOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
              >
                <Eye className="size-3.5 text-slate-500" />
                <span>View</span>
              </button>
              <button
                type="button"
                onClick={handlePrintPDF}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
              >
                <Printer className="size-3.5 text-slate-500" />
                <span>Print PDF</span>
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors shadow-2xs cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                <span>Reset All</span>
              </button>
            </div>
          </div>

          {submittedNotice && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 flex items-center gap-3 shadow-xs">
              <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="flex-1 text-xs font-bold">{submittedNotice}</div>
            </div>
          )}

          {/* 1. SELECT DEPARTMENT & SECTION */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                <SlidersHorizontal className="size-4 text-blue-600 dark:text-blue-400" />
                <span>1. Select Department &amp; Section</span>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                Target Month: {currMonthLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
              {/* Year */}
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Year
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full h-9.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>

              {/* Month */}
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Month
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full h-9.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {MONTHS_LIST.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Department (Multi-Select) */}
              <div className="lg:col-span-3 relative" ref={deptDropdownRef}>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Department
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setDeptDropdownOpen((o) => !o);
                    setSectionDropdownOpen(false);
                  }}
                  className="w-full h-9.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 text-blue-700 dark:text-blue-400 font-bold flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <span className="truncate">
                    {selectedDepartments.length === 0
                      ? "Select Departments..."
                      : allDepartmentsSelected
                      ? `All Departments (${DEPARTMENTS_LIST.length})`
                      : selectedDepartments.join(", ")}
                  </span>
                  <ChevronDown className="size-3.5 text-slate-400 shrink-0" />
                </button>

                {deptDropdownOpen && (
                  <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1.5 max-h-60 overflow-y-auto">
                    <label className="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-blue-700 dark:text-blue-400">
                      <input
                        type="checkbox"
                        checked={allDepartmentsSelected}
                        onChange={toggleAllDepartments}
                        className="size-3.5 rounded accent-blue-600 cursor-pointer"
                      />
                      <span>All Departments</span>
                    </label>
                    {DEPARTMENTS_LIST.map((dept) => (
                      <label
                        key={dept}
                        className="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <input
                          type="checkbox"
                          checked={selectedDepartments.includes(dept)}
                          onChange={() => toggleDepartment(dept)}
                          className="size-3.5 rounded accent-blue-600 cursor-pointer"
                        />
                        <span>{dept}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Section (Multi-Select) */}
              <div className="lg:col-span-3 relative" ref={sectionDropdownRef}>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Section
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSectionDropdownOpen((o) => !o);
                    setDeptDropdownOpen(false);
                  }}
                  className="w-full h-9.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 font-semibold flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <span className="truncate">
                    {availableSections.length === 0
                      ? "Select Department First"
                      : selectedSections.length === 0
                      ? "Select Sections..."
                      : allSectionsSelected
                      ? `All Sections (${availableSections.length})`
                      : `${selectedSections.length} Section(s) Selected`}
                  </span>
                  <ChevronDown className="size-3.5 text-slate-400 shrink-0" />
                </button>

                {sectionDropdownOpen && (
                  <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1.5 max-h-64 overflow-y-auto">
                    {availableSections.length === 0 ? (
                      <div className="px-3 py-3 text-xs text-slate-400 text-center">
                        Please select a department first
                      </div>
                    ) : (
                      <>
                        <label className="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-blue-700 dark:text-blue-400">
                          <input
                            type="checkbox"
                            checked={allSectionsSelected}
                            onChange={toggleAllSections}
                            className="size-3.5 rounded accent-blue-600 cursor-pointer"
                          />
                          <span>All Sections</span>
                        </label>
                        {availableSections.map((sec) => (
                          <label
                            key={sec.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-200"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={selectedSections.includes(sec.id)}
                                onChange={() => toggleSection(sec.id)}
                                className="size-3.5 rounded accent-blue-600 cursor-pointer shrink-0"
                              />
                              <span className="truncate">{sec.section}</span>
                            </span>
                            {selectedDepartments.length > 1 && (
                              <span className="text-[10px] font-bold text-slate-400 shrink-0">
                                {sec.department}
                              </span>
                            )}
                          </label>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Add Button beside Section */}
              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={handleAddSections}
                  className="w-full h-9.5 px-4 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* 2. ENTER PROPOSED OT BUDGET */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 block">
                2. Enter Proposed OT Budget
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Add Proposed OT Budget (TK) for each section below, then click &quot;Submit Request&quot;.
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs text-left">
                <thead>
                  <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 font-bold border-b border-slate-300 dark:border-slate-700">
                    <th className="border-r border-slate-300 dark:border-slate-700 px-2.5 py-3 text-center w-12">
                      SL
                    </th>
                    <th className="border-r border-slate-300 dark:border-slate-700 px-3 py-3 text-center">
                      Department
                    </th>
                    <th className="border-r border-slate-300 dark:border-slate-700 px-3 py-3 text-center min-w-[180px]">
                      Section
                    </th>
                    <th className="border-r border-slate-300 dark:border-slate-700 px-3 py-3 text-center w-28">
                      Existing Man (Worker)
                    </th>
                    <th className="border-r border-slate-300 dark:border-slate-700 px-3 py-3 text-center min-w-[150px]">
                      Proposed OT Budget {prevMonthLabel} (TK)
                    </th>
                    <th className="border-r border-slate-300 dark:border-slate-700 px-3 py-3 text-center min-w-[150px]">
                      Achieve OT Amount {prevMonthLabel} (TK)
                    </th>
                    <th className="border-r border-slate-300 dark:border-slate-700 px-3 py-3 text-center min-w-[170px] bg-blue-50/70 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300">
                      Proposed OT Budget {currMonthLabel} (TK) *
                    </th>
                    <th className="border-r border-slate-300 dark:border-slate-700 px-3 py-3 text-center min-w-[140px]">
                      Production Target {prevMonthLabel}
                    </th>
                    <th className="border-r border-slate-300 dark:border-slate-700 px-3 py-3 text-center min-w-[140px]">
                      Achieve Production {prevMonthLabel}
                    </th>
                    <th className="px-3 py-3 text-center min-w-[170px] bg-blue-50/70 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300">
                      Production Target {currMonthLabel}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {requestRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="py-16 text-center text-slate-500 dark:text-slate-400"
                      >
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          No sections added yet
                        </p>
                        <p className="text-[11px] mt-0.5">
                          Select a Department &amp; Section above and click &quot;Add&quot; to enter Proposed OT Budget.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    requestRows.map((row, idx) => (
                      <tr
                        key={row.id}
                        className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="border-r border-slate-200 dark:border-slate-800 px-2.5 py-2 text-center font-mono text-slate-600 dark:text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="border-r border-slate-200 dark:border-slate-800 px-3 py-2 font-bold text-slate-800 dark:text-slate-200 text-center">
                          {row.department}
                        </td>
                        <td className="border-r border-slate-200 dark:border-slate-800 px-3 py-2 font-medium text-slate-800 dark:text-slate-200">
                          {row.section}
                        </td>
                        <td className="border-r border-slate-200 dark:border-slate-800 px-3 py-2 text-center font-mono text-slate-700 dark:text-slate-300">
                          {row.existingMan}
                        </td>
                        <td className="border-r border-slate-200 dark:border-slate-800 px-3 py-2 text-center font-mono text-slate-700 dark:text-slate-300">
                          {row.prevProposedOtBudget.toLocaleString()}
                        </td>
                        <td className="border-r border-slate-200 dark:border-slate-800 px-3 py-2 text-center font-mono text-slate-700 dark:text-slate-300">
                          {row.achieveOtAmount.toLocaleString()}
                        </td>
                        <td className="border-r border-slate-200 dark:border-slate-800 px-3 py-1.5 text-center bg-blue-50/20 dark:bg-blue-950/10">
                          <input
                            type="number"
                            min="0"
                            placeholder="Enter OT Budget..."
                            value={row.proposedOtBudget}
                            onChange={(e) =>
                              handleRowFieldChange(row.id, "proposedOtBudget", e.target.value)
                            }
                            className="w-36 text-center py-1.5 px-2.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-500 font-mono font-bold text-blue-700 dark:text-blue-400 outline-none placeholder:font-normal placeholder:text-slate-400"
                          />
                        </td>
                        <td className="border-r border-slate-200 dark:border-slate-800 px-3 py-2 text-center font-mono text-slate-700 dark:text-slate-300">
                          {row.prevProductionTarget}
                        </td>
                        <td className="border-r border-slate-200 dark:border-slate-800 px-3 py-2 text-center font-mono text-slate-700 dark:text-slate-300">
                          {row.prevAchieveProduction}
                        </td>
                        <td className="px-3 py-1.5 text-center bg-blue-50/20 dark:bg-blue-950/10">
                          <input
                            type="text"
                            placeholder="Enter Target..."
                            value={row.currProductionTarget}
                            onChange={(e) =>
                              handleRowFieldChange(row.id, "currProductionTarget", e.target.value)
                            }
                            className="w-36 text-center py-1.5 px-2.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-500 font-mono font-bold text-blue-700 dark:text-blue-400 outline-none placeholder:font-normal placeholder:text-slate-400"
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3 bg-slate-50/60 dark:bg-slate-950/30 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium text-slate-500">
                Showing {requestRows.length} section(s)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (requestRows.length === 0) {
                      toast.warning("Please add at least one section to preview.");
                      return;
                    }
                    setPreviewOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-all shadow-2xs cursor-pointer"
                >
                  <Eye className="size-3.5" />
                  <span>View &amp; Print</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmitRequest}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-sm cursor-pointer"
                >
                  <Send className="size-3.5" />
                  <span>Submit Request</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* View & Print Preview Modal (with HOD Signature & DGM IE empty columns) */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-6xl p-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl overflow-hidden gap-0 max-h-[90vh] flex flex-col [&>button]:hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/30">
            <div>
              <h2 className="text-sm font-black text-slate-900 dark:text-white">
                OT Request Preview — {selectedMonth} {selectedYear}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Includes empty HOD Signature &amp; DGM IE columns for PDF print.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="size-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full border-collapse text-[11px] text-left">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700 text-[10px]">
                    <th className="px-2.5 py-2.5 text-center border-r border-slate-200 dark:border-slate-700">SL</th>
                    <th className="px-2.5 py-2.5 border-r border-slate-200 dark:border-slate-700">Department</th>
                    <th className="px-2.5 py-2.5 border-r border-slate-200 dark:border-slate-700">Section</th>
                    <th className="px-2.5 py-2.5 text-center border-r border-slate-200 dark:border-slate-700">Existing Man (Worker)</th>
                    <th className="px-2.5 py-2.5 text-right border-r border-slate-200 dark:border-slate-700">Proposed OT Budget {prevMonthLabel} (TK)</th>
                    <th className="px-2.5 py-2.5 text-right border-r border-slate-200 dark:border-slate-700">Achieve OT Amount {prevMonthLabel} (TK)</th>
                    <th className="px-2.5 py-2.5 text-right border-r border-slate-200 dark:border-slate-700">Proposed OT Budget {currMonthLabel} (TK)</th>
                    <th className="px-2.5 py-2.5 text-center border-r border-slate-200 dark:border-slate-700">Production Target {prevMonthLabel}</th>
                    <th className="px-2.5 py-2.5 text-center border-r border-slate-200 dark:border-slate-700">Achieve Production {prevMonthLabel}</th>
                    <th className="px-2.5 py-2.5 text-center border-r border-slate-200 dark:border-slate-700">Production Target {currMonthLabel}</th>
                    <th className="px-2.5 py-2.5 text-center border-r border-slate-200 dark:border-slate-700 min-w-[95px]">HOD Signature</th>
                    <th className="px-2.5 py-2.5 text-center min-w-[95px]">DGM IE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {requestRows.map((row, idx) => (
                    <tr key={row.id}>
                      <td className="px-2.5 py-2 text-center font-mono text-slate-500 border-r border-slate-200 dark:border-slate-800">{idx + 1}</td>
                      <td className="px-2.5 py-2 font-bold border-r border-slate-200 dark:border-slate-800">{row.department}</td>
                      <td className="px-2.5 py-2 font-medium border-r border-slate-200 dark:border-slate-800">{row.section}</td>
                      <td className="px-2.5 py-2 text-center font-mono border-r border-slate-200 dark:border-slate-800">{row.existingMan}</td>
                      <td className="px-2.5 py-2 text-right font-mono border-r border-slate-200 dark:border-slate-800">{row.prevProposedOtBudget.toLocaleString()}</td>
                      <td className="px-2.5 py-2 text-right font-mono border-r border-slate-200 dark:border-slate-800">{row.achieveOtAmount.toLocaleString()}</td>
                      <td className="px-2.5 py-2 text-right font-mono font-bold text-blue-700 dark:text-blue-400 border-r border-slate-200 dark:border-slate-800">{(Number(row.proposedOtBudget) || 0).toLocaleString()}</td>
                      <td className="px-2.5 py-2 text-center font-mono border-r border-slate-200 dark:border-slate-800">{row.prevProductionTarget}</td>
                      <td className="px-2.5 py-2 text-center font-mono border-r border-slate-200 dark:border-slate-800">{row.prevAchieveProduction}</td>
                      <td className="px-2.5 py-2 text-center font-mono font-semibold border-r border-slate-200 dark:border-slate-800">{row.currProductionTarget || ""}</td>
                      <td className="px-2.5 py-2 border-r border-slate-200 dark:border-slate-800"></td>
                      <td className="px-2.5 py-2"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 bg-slate-50/60 dark:bg-slate-950/30">
            <button
              type="button"
              onClick={handlePrintPDF}
              className="h-8.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
            >
              <Printer className="size-3.5" />
              <span>Print PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="h-8.5 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Close
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
