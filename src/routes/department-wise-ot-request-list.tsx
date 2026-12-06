import { useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Timer,
  ChevronRight,
  Plus,
  Search,
  Eye,
  Printer,
  Download,
  SlidersHorizontal,
  X,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/department-wise-ot-request-list")({
  head: () => ({
    meta: [
      { title: "Department wise OT Request List — CRIPTON HRIS" },
      {
        name: "description",
        content:
          "View, filter, and inspect submitted department and section-wise overtime budget requests.",
      },
    ],
  }),
  component: DepartmentWiseOtRequestListPage,
});

export interface OtRequestDetailRow {
  id: string;
  department: string;
  section: string;
  existingMan: number;
  prevProposedOtBudget: number;
  achieveOtAmount: number;
  proposedOtBudget: number;
  prevProductionTarget?: string;
  prevAchieveProduction?: string;
  currProductionTarget?: string;
}

export interface DepartmentOtRequestRecord {
  id: string;
  year: string;
  month: string;
  departments: string[];
  totalSections: number;
  totalExistingMan: number;
  totalProposedBudget: number;
  submittedBy: string;
  submittedDate: string;
  status: "Pending" | "Approved" | "Rejected";
  items: OtRequestDetailRow[];
}

export const STORAGE_KEY_DEPT_OT_REQUESTS = "cripton_dept_wise_ot_requests_v1";

const INITIAL_REQUESTS: DepartmentOtRequestRecord[] = [
  {
    id: "OTR-2026-003",
    year: "2026",
    month: "November",
    departments: ["RMG", "Printing"],
    totalSections: 5,
    totalExistingMan: 3098,
    totalProposedBudget: 46179546,
    submittedBy: "Tahmid Afsar Shapno",
    submittedDate: "2026-11-11",
    status: "Pending",
    items: [
      {
        id: "rmg-1",
        department: "RMG",
        section: "Accessories Store (MCD)",
        existingMan: 36,
        prevProposedOtBudget: 350000,
        achieveOtAmount: 199180,
        proposedOtBudget: 398111,
      },
      {
        id: "rmg-3",
        department: "RMG",
        section: "Cutting",
        existingMan: 311,
        prevProposedOtBudget: 2500000,
        achieveOtAmount: 1717207,
        proposedOtBudget: 2857418,
      },
      {
        id: "rmg-4",
        department: "RMG",
        section: "Sewing",
        existingMan: 2536,
        prevProposedOtBudget: 26000000,
        achieveOtAmount: 11852733,
        proposedOtBudget: 29523932,
      },
      {
        id: "rmg-7",
        department: "RMG",
        section: "Finishing",
        existingMan: 738,
        prevProposedOtBudget: 10500000,
        achieveOtAmount: 6538638,
        proposedOtBudget: 12030060,
      },
      {
        id: "prt-1",
        department: "Printing",
        section: "Printing",
        existingMan: 220,
        prevProposedOtBudget: 1800000,
        achieveOtAmount: 1359734,
        proposedOtBudget: 1998240,
      },
    ],
  },
  {
    id: "OTR-2026-002",
    year: "2026",
    month: "October",
    departments: ["Embroidery"],
    totalSections: 3,
    totalExistingMan: 84,
    totalProposedBudget: 623921,
    submittedBy: "Md. Anik Islam",
    submittedDate: "2026-10-10",
    status: "Approved",
    items: [
      {
        id: "emb-1",
        department: "Embroidery",
        section: "Embroidery",
        existingMan: 74,
        prevProposedOtBudget: 500000,
        achieveOtAmount: 419899,
        proposedOtBudget: 542451,
      },
      {
        id: "emb-2",
        department: "Embroidery",
        section: "Embroidery Quality",
        existingMan: 3,
        prevProposedOtBudget: 22000,
        achieveOtAmount: 20060,
        proposedOtBudget: 24880,
      },
      {
        id: "emb-3",
        department: "Embroidery",
        section: "Supporting Section (2%)",
        existingMan: 7.22,
        prevProposedOtBudget: 52000,
        achieveOtAmount: 42955,
        proposedOtBudget: 56590,
      },
    ],
  },
  {
    id: "OTR-2026-001",
    year: "2026",
    month: "October",
    departments: ["Printing"],
    totalSections: 2,
    totalExistingMan: 227,
    totalProposedBudget: 2067986,
    submittedBy: "Dipon Saha",
    submittedDate: "2026-10-08",
    status: "Approved",
    items: [
      {
        id: "prt-1",
        department: "Printing",
        section: "Printing",
        existingMan: 220,
        prevProposedOtBudget: 1800000,
        achieveOtAmount: 1359734,
        proposedOtBudget: 1998240,
      },
      {
        id: "prt-2",
        department: "Printing",
        section: "Printing Quality",
        existingMan: 7,
        prevProposedOtBudget: 62000,
        achieveOtAmount: 49197,
        proposedOtBudget: 69746,
      },
    ],
  },
];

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

function loadSavedRequests(): DepartmentOtRequestRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DEPT_OT_REQUESTS);
    if (!raw) return INITIAL_REQUESTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return [...parsed, ...INITIAL_REQUESTS];
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_REQUESTS;
}

function DepartmentWiseOtRequestListPage() {
  const [requests] = useState<DepartmentOtRequestRecord[]>(loadSavedRequests);
  const [selectedYear, setSelectedYear] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingRequest, setViewingRequest] =
    useState<DepartmentOtRequestRecord | null>(null);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (selectedYear !== "All" && req.year !== selectedYear) return false;
      if (selectedMonth !== "All" && req.month !== selectedMonth) return false;
      if (
        selectedDepartment !== "All" &&
        !req.departments.includes(selectedDepartment)
      ) {
        return false;
      }
      if (selectedStatus !== "All" && req.status !== selectedStatus) return false;
      if (!q) return true;
      const handlePrintBreakdownPDF = (req: DepartmentOtRequestRecord) => {
    const win = window.open("", "_blank", "width=1200,height=800");
    if (!win) return;
    const rowsHtml = req.items
      .map(
        (item, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${item.department}</td>
        <td>${item.section}</td>
        <td style="text-align:center;">${item.existingMan}</td>
        <td style="text-align:right;">${item.prevProposedOtBudget.toLocaleString()}</td>
        <td style="text-align:right;">${item.achieveOtAmount.toLocaleString()}</td>
        <td style="text-align:right;font-weight:bold;">${item.proposedOtBudget.toLocaleString()}</td>
        <td style="text-align:center;">${item.prevProductionTarget || ""}</td>
        <td style="text-align:center;">${item.prevAchieveProduction || ""}</td>
        <td style="text-align:center;">${item.currProductionTarget || ""}</td>
        <td></td>
        <td></td>
      </tr>`
      )
      .join("");

    win.document.write(`
      <html>
        <head>
          <title>OT Request ${req.id}</title>
          <style>
            @page { size: landscape; margin: 12mm; }
            body { font-family: Arial, sans-serif; color: #0f172a; font-size: 11px; }
            h2 { margin: 0 0 4px 0; font-size: 16px; }
            p { margin: 0 0 12px 0; color: #475569; font-size: 11px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #94a3b8; padding: 6px 8px; }
            th { background: #f1f5f9; font-weight: bold; text-align: center; font-size: 10px; }
          </style>
        </head>
        <body>
          <h2>Department wise OT Request — ${req.id}</h2>
          <p>${req.month} ${req.year} • Submitted by ${req.submittedBy} (${req.submittedDate}) • Total Proposed Budget: ${req.totalProposedBudget.toLocaleString()} TK</p>
          <table>
            <thead>
              <tr>
                <th>SL</th>
                <th>Department</th>
                <th>Section</th>
                <th>Existing Man (Worker)</th>
                <th>Proposed OT Budget (Prev) (TK)</th>
                <th>Achieve OT Amount (Prev) (TK)</th>
                <th>Proposed OT Budget (TK)</th>
                <th>Production Target (Prev)</th>
                <th>Achieve Production (Prev)</th>
                <th>Production Target</th>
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
        req.id.toLowerCase().includes(q) ||
        req.departments.join(" ").toLowerCase().includes(q) ||
        req.submittedBy.toLowerCase().includes(q) ||
        req.month.toLowerCase().includes(q)
      );
    });
  }, [
    requests,
    selectedYear,
    selectedMonth,
    selectedDepartment,
    selectedStatus,
    searchQuery,
  ]);

  const handleResetFilters = () => {
    setSelectedYear("All");
    setSelectedMonth("All");
    setSelectedDepartment("All");
    setSelectedStatus("All");
    setSearchQuery("");
  };

  const handleExportCSV = () => {
    const headers = [
      "SL",
      "Request No",
      "Year",
      "Month",
      "Departments",
      "Total Sections",
      "Total Existing Man",
      "Total Proposed Budget (TK)",
      "Submitted By",
      "Submitted Date",
      "Status",
    ];

    const rows = filteredRequests.map((r, i) => [
      i + 1,
      r.id,
      r.year,
      r.month,
      `"${r.departments.join(", ")}"`,
      r.totalSections,
      r.totalExistingMan,
      r.totalProposedBudget,
      `"${r.submittedBy}"`,
      r.submittedDate,
      r.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Department_Wise_OT_Request_List.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("OT Request list exported to CSV.");
  };

  const handlePrintBreakdownPDF = (req: DepartmentOtRequestRecord) => {
    const win = window.open("", "_blank", "width=1200,height=800");
    if (!win) return;
    const rowsHtml = req.items
      .map(
        (item, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${item.department}</td>
        <td>${item.section}</td>
        <td style="text-align:center;">${item.existingMan}</td>
        <td style="text-align:right;">${item.prevProposedOtBudget.toLocaleString()}</td>
        <td style="text-align:right;">${item.achieveOtAmount.toLocaleString()}</td>
        <td style="text-align:right;font-weight:bold;">${item.proposedOtBudget.toLocaleString()}</td>
        <td style="text-align:center;">${item.prevProductionTarget || ""}</td>
        <td style="text-align:center;">${item.prevAchieveProduction || ""}</td>
        <td style="text-align:center;">${item.currProductionTarget || ""}</td>
        <td></td>
        <td></td>
      </tr>`
      )
      .join("");

    win.document.write(`
      <html>
        <head>
          <title>OT Request ${req.id}</title>
          <style>
            @page { size: landscape; margin: 12mm; }
            body { font-family: Arial, sans-serif; color: #0f172a; font-size: 11px; }
            h2 { margin: 0 0 4px 0; font-size: 16px; }
            p { margin: 0 0 12px 0; color: #475569; font-size: 11px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #94a3b8; padding: 6px 8px; }
            th { background: #f1f5f9; font-weight: bold; text-align: center; font-size: 10px; }
          </style>
        </head>
        <body>
          <h2>Department wise OT Request — ${req.id}</h2>
          <p>${req.month} ${req.year} • Submitted by ${req.submittedBy} (${req.submittedDate}) • Total Proposed Budget: ${req.totalProposedBudget.toLocaleString()} TK</p>
          <table>
            <thead>
              <tr>
                <th>SL</th>
                <th>Department</th>
                <th>Section</th>
                <th>Existing Man (Worker)</th>
                <th>Proposed OT Budget (Prev) (TK)</th>
                <th>Achieve OT Amount (Prev) (TK)</th>
                <th>Proposed OT Budget (TK)</th>
                <th>Production Target (Prev)</th>
                <th>Achieve Production (Prev)</th>
                <th>Production Target</th>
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
                <span className="text-blue-600 dark:text-blue-400 font-bold">
                  Department wise OT Request List
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
                <span className="p-2 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 rounded-xl">
                  <Timer className="size-5" />
                </span>
                Department wise OT Request List
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                View, filter, and inspect submitted department &amp; section-wise overtime budget requests.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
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
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
              >
                <Printer className="size-3.5 text-slate-500" />
                <span>Print</span>
              </button>
              <Link
                to="/department-wise-ot-request"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-sm"
              >
                <Plus className="size-4" />
                <span>Add New Request</span>
              </Link>
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                <SlidersHorizontal className="size-4 text-blue-600 dark:text-blue-400" />
                <span>Filter Criteria</span>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Year
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full h-9.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="All">All Years</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Month
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full h-9.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="All">All Months</option>
                  {MONTHS_LIST.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Department
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full h-9.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="All">All Departments</option>
                  <option value="RMG">RMG</option>
                  <option value="Printing">Printing</option>
                  <option value="Embroidery">Embroidery</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full h-9.5 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Search
                </label>
                <div className="relative">
                  <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Request No, Dept, Name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-9.5 pl-8.5 pr-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* List Table Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/30">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Submitted OT Requests ({filteredRequests.length})
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs text-left">
                <thead>
                  <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 font-bold border-b border-slate-300 dark:border-slate-700 text-[11px] uppercase tracking-wider">
                    <th className="px-3 py-3 text-center w-12">SL</th>
                    <th className="px-3 py-3 text-center w-20">Action</th>
                    <th className="px-3 py-3">Request No</th>
                    <th className="px-3 py-3 text-center">Year</th>
                    <th className="px-3 py-3">Month</th>
                    <th className="px-3 py-3">Departments</th>
                    <th className="px-3 py-3 text-center">Total Sections</th>
                    <th className="px-3 py-3 text-center">Existing Man</th>
                    <th className="px-3 py-3 text-right">Proposed OT Budget (TK)</th>
                    <th className="px-3 py-3">Submitted By</th>
                    <th className="px-3 py-3 text-center">Date</th>
                    <th className="px-3 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td
                        colSpan={12}
                        className="py-14 text-center text-slate-500 dark:text-slate-400"
                      >
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          No OT requests found
                        </p>
                        <p className="text-[11px] mt-0.5">
                          Adjust filters or click &quot;Add New Request&quot; to submit one.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredRequests.map((req, idx) => (
                      <tr
                        key={req.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-3 py-2.5 text-center font-mono text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => setViewingRequest(req)}
                            title="View Request Breakdown"
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40 transition-colors cursor-pointer inline-flex items-center justify-center"
                          >
                            <Eye className="size-4" />
                          </button>
                        </td>
                        <td className="px-3 py-2.5 font-mono font-bold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          {req.id}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono font-semibold">
                          {req.year}
                        </td>
                        <td className="px-3 py-2.5 font-semibold">{req.month}</td>
                        <td className="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">
                          {req.departments.join(", ")}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono font-semibold">
                          {req.totalSections}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono">
                          {req.totalExistingMan.toLocaleString()}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                          {req.totalProposedBudget.toLocaleString()}
                        </td>
                        <td className="px-3 py-2.5 font-medium whitespace-nowrap">
                          {req.submittedBy}
                        </td>
                        <td className="px-3 py-2.5 text-center font-mono text-slate-500 whitespace-nowrap">
                          {req.submittedDate}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              req.status === "Approved"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : req.status === "Pending"
                                ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                                : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400"
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* View Request Breakdown Modal */}
      <Dialog
        open={!!viewingRequest}
        onOpenChange={(open) => !open && setViewingRequest(null)}
      >
        {viewingRequest && (
          <DialogContent className="max-w-4xl p-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl overflow-hidden gap-0 max-h-[90vh] flex flex-col [&>button]:hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/30">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">
                    OT Request Breakdown — {viewingRequest.id}
                  </h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800">
                    {viewingRequest.month} {viewingRequest.year}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Submitted by {viewingRequest.submittedBy} on{" "}
                  {viewingRequest.submittedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingRequest(null)}
                className="size-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full border-collapse text-xs text-left">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase">
                      <th className="px-3 py-2.5 text-center">SL</th>
                      <th className="px-3 py-2.5">Department</th>
                      <th className="px-3 py-2.5">Section</th>
                      <th className="px-3 py-2.5 text-center">Existing Man</th>
                      <th className="px-3 py-2.5 text-right">Prev Proposed (TK)</th>
                      <th className="px-3 py-2.5 text-right">Prev Achieve (TK)</th>
                      <th className="px-3 py-2.5 text-right">Proposed Budget (TK)</th>
                      <th className="px-3 py-2.5 text-center">Prod. Target (Prev)</th>
                      <th className="px-3 py-2.5 text-center">Achieve Prod. (Prev)</th>
                      <th className="px-3 py-2.5 text-center">Prod. Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {viewingRequest.items.map((item, idx) => (
                      <tr key={`${item.id}-${idx}`}>
                        <td className="px-3 py-2 text-center font-mono text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2 font-bold">{item.department}</td>
                        <td className="px-3 py-2 font-medium">{item.section}</td>
                        <td className="px-3 py-2 text-center font-mono">
                          {item.existingMan}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {item.prevProposedOtBudget.toLocaleString()}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {item.achieveOtAmount.toLocaleString()}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-bold text-blue-700 dark:text-blue-400">
                          {item.proposedOtBudget.toLocaleString()}
                        </td>
                        <td className="px-3 py-2 text-center font-mono">
                          {item.prevProductionTarget || "—"}
                        </td>
                        <td className="px-3 py-2 text-center font-mono">
                          {item.prevAchieveProduction || "—"}
                        </td>
                        <td className="px-3 py-2 text-center font-mono font-semibold">
                          {item.currProductionTarget || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/30 gap-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                Total Proposed Budget: {viewingRequest.totalProposedBudget.toLocaleString()} TK
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintBreakdownPDF(viewingRequest)}
                  className="h-8.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Printer className="size-3.5" />
                  <span>Print PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingRequest(null)}
                  className="h-8.5 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
