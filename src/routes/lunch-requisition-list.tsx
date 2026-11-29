import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  UtensilsCrossed,
  ChevronRight,
  Search,
  RotateCcw,
  Eye,
  X,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  FileText,
  Users,
  Calendar,
  Building2,
  Plus,
} from "lucide-react";
import {
  type LunchRequisitionBatch,
  getLunchRequisitionBatches,
} from "@/lib/lunchRequisitionStore";

export const Route = createFileRoute("/lunch-requisition-list")({
  head: () => ({
    meta: [
      { title: "Lunch Requisition List — CRIPTON HRIS" },
      {
        name: "description",
        content:
          "View and filter all submitted lunch requisition batches with detailed employee breakdown.",
      },
    ],
  }),
  component: LunchRequisitionListPage,
});

function parseDDMMYYYYToISO(dateStr: string): string {
  const parts = (dateStr || "").split("/");
  if (parts.length !== 3) return "";
  return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
}

function getEmployeeLunchAmount(emp: { employeeType?: string; designation?: string }, idx: number): number {
  const desig = (emp.designation || "").toLowerCase();
  const type = (emp.employeeType || "").toLowerCase();
  if (desig.includes("manager") || desig.includes("lead")) return 150;
  if (type.includes("executive") || desig.includes("officer")) return 120;
  return idx % 2 === 0 ? 100 : 80;
}

function getBatchTotalAmount(batch: LunchRequisitionBatch): number {
  if (batch.items && batch.items.length > 0) {
    return batch.items.reduce((sum, emp, i) => sum + getEmployeeLunchAmount(emp, i), 0);
  }
  return batch.employeeCount * 100;
}

export function LunchRequisitionListPage() {
  const [batches, setBatches] = useState<LunchRequisitionBatch[]>(() =>
    getLunchRequisitionBatches()
  );

  useEffect(() => {
    const sync = () => setBatches(getLunchRequisitionBatches());
    sync();
    window.addEventListener("lunch_requisitions_changed", sync);
    return () => window.removeEventListener("lunch_requisitions_changed", sync);
  }, []);

  // Filters matching screenshot
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Detail modal
  const [selectedBatch, setSelectedBatch] = useState<LunchRequisitionBatch | null>(null);

  const departments = useMemo(() => {
    const set = new Set<string>();
    batches.forEach((b) => {
      if (b.department) set.add(b.department);
    });
    return Array.from(set).sort();
  }, [batches]);

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      if (departmentFilter !== "ALL" && b.department !== departmentFilter) return false;
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;

      const iso = parseDDMMYYYYToISO(b.requisitionDate);
      if (startDate && iso && iso < startDate) return false;
      if (endDate && iso && iso > endDate) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [
          b.id,
          b.department,
          b.submittedBy,
          b.requisitionDate,
          b.status,
          b.remarks,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [batches, departmentFilter, statusFilter, startDate, endDate, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredBatches.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedBatches = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredBatches.slice(start, start + pageSize);
  }, [filteredBatches, safePage]);

  const resetFilters = () => {
    setSearchQuery("");
    setStartDate("");
    setEndDate("");
    setDepartmentFilter("ALL");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  const getStatusBadge = (status: LunchRequisitionBatch["status"]) => {
    if (status === "Approved") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
          Approved
        </span>
      );
    }
    if (status === "Rejected") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/25">
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25">
        Pending
      </span>
    );
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />

        <main className="flex-1 p-4 md:p-6 w-full space-y-4">
          {/* Breadcrumb & Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium mb-1">
                <span>Manage Overtime</span>
                <ChevronRight className="size-3.5" />
                <span className="text-primary font-bold">Lunch Requisition List</span>
              </div>
              <h1 className="text-xl font-black text-foreground tracking-tight flex items-center gap-2">
                <span className="size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
                  <UtensilsCrossed className="size-4" />
                </span>
                Lunch Requisition List
              </h1>
            </div>

            <Link
              to="/lunch-requisition"
              className="h-9 px-4 rounded-xl bg-primary text-primary-foreground hover:opacity-90 text-xs font-bold flex items-center gap-1.5 shadow-xs self-start sm:self-auto"
            >
              <Plus className="size-3.5" />
              New Lunch Requisition
            </Link>
          </div>

          {/* Filter Bar */}
          <div className="p-3 rounded-2xl bg-card border border-border/70 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search..."
                className="w-full h-9 pl-8 pr-3 rounded-xl border border-border bg-background text-xs outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  title="Start Date"
                  aria-label="Start Date"
                  className="h-9 px-2.5 rounded-xl border border-border bg-background text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="relative">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  title="End Date"
                  aria-label="End Date"
                  className="h-9 px-2.5 rounded-xl border border-border bg-background text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              <select
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 px-3 rounded-xl border border-border bg-background text-xs font-medium outline-none focus:border-primary min-w-[140px]"
              >
                <option value="ALL">Department</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 px-3 rounded-xl border border-border bg-background text-xs font-medium outline-none focus:border-primary min-w-[120px]"
              >
                <option value="ALL">All Status</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
              </select>

              <button
                type="button"
                onClick={resetFilters}
                title="Reset Filters"
                className="size-9 rounded-xl border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer transition-colors"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-2xl bg-card border border-border/70 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border/70 bg-muted/30 text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 px-4 w-14">SL</th>
                    <th className="py-3 px-4">Start Date</th>
                    <th className="py-3 px-4">End Date</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4 text-center">Total Employee</th>
                    <th className="py-3 px-4 text-center">Total Amount</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {pagedBatches.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-muted-foreground">
                        <FileText className="size-8 mx-auto mb-2 opacity-30" />
                        <p className="font-bold text-foreground">No lunch requisition records found</p>
                        <p className="text-[11px] mt-0.5">Try adjusting your filters above.</p>
                      </td>
                    </tr>
                  ) : (
                    pagedBatches.map((batch, idx) => {
                      const sl = (safePage - 1) * pageSize + idx + 1;
                      const startDt = batch.requisitionDate;
                      const endDt = batch.items?.[batch.items.length - 1]?.outDate || batch.requisitionDate;
                      const totalAmt = getBatchTotalAmount(batch);

                      return (
                        <tr
                          key={batch.id}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono text-muted-foreground">{sl}</td>
                          <td className="py-3 px-4 font-medium text-foreground whitespace-nowrap">
                            {startDt}
                          </td>
                          <td className="py-3 px-4 font-medium text-foreground whitespace-nowrap">
                            {endDt}
                          </td>
                          <td className="py-3 px-4 font-semibold text-foreground">
                            {batch.department}
                          </td>
                          <td className="py-3 px-4 text-center font-bold font-mono text-foreground">
                            {batch.employeeCount}
                          </td>
                          <td className="py-3 px-4 text-center font-bold font-mono text-foreground">
                            ৳{totalAmt.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            {getStatusBadge(batch.status)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => setSelectedBatch(batch)}
                              title="View Detailed Requisition"
                              className="size-8 mx-auto rounded-lg border border-border/70 bg-background hover:bg-primary/10 hover:text-primary hover:border-primary/30 text-muted-foreground flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Eye className="size-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 py-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-lg hover:bg-muted disabled:opacity-40 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="size-3.5" /> Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`size-7 rounded-lg font-bold text-xs flex items-center justify-center cursor-pointer ${
                      page === safePage
                        ? "bg-muted text-foreground border border-border"
                        : "hover:bg-muted/60 text-muted-foreground"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded-lg hover:bg-muted disabled:opacity-40 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next <ChevronRightIcon className="size-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-medium">
                <FileText className="size-3.5" />
                <span>{filteredBatches.length} records</span>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Detailed View Modal */}
      {selectedBatch && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedBatch(null)}
        >
          <div
            className="bg-card border border-border rounded-2xl shadow-2xl max-w-6xl w-[95vw] max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-border/70 flex items-center justify-between gap-3 bg-muted/20">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                    {selectedBatch.id}
                  </span>
                  {getStatusBadge(selectedBatch.status)}
                </div>
                <h2 className="text-base font-black text-foreground mt-1 truncate">
                  Lunch Requisition Details — {selectedBatch.department}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="size-8 rounded-lg hover:bg-muted text-muted-foreground flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Batch Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-border/60 bg-muted/20">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                    <Calendar className="size-3" /> Requisition Date
                  </span>
                  <div className="font-bold text-foreground mt-1">{selectedBatch.requisitionDate}</div>
                </div>
                <div className="p-3 rounded-xl border border-border/60 bg-muted/20">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                    <Building2 className="size-3" /> Department
                  </span>
                  <div className="font-bold text-foreground mt-1 truncate">{selectedBatch.department}</div>
                </div>
                <div className="p-3 rounded-xl border border-border/60 bg-muted/20">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                    <Users className="size-3" /> Total Employees &amp; Amount
                  </span>
                  <div className="font-bold font-mono text-foreground mt-1">
                    {selectedBatch.employeeCount} (৳{getBatchTotalAmount(selectedBatch).toLocaleString()})
                  </div>
                </div>
                <div className="p-3 rounded-xl border border-border/60 bg-muted/20">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    Submitted By
                  </span>
                  <div className="font-bold text-foreground mt-1 truncate">{selectedBatch.submittedBy}</div>
                </div>
              </div>

              {selectedBatch.remarks && (
                <div className="p-3 rounded-xl border border-border/60 bg-background text-xs">
                  <span className="font-bold text-muted-foreground">Remarks: </span>
                  <span className="text-foreground">{selectedBatch.remarks}</span>
                </div>
              )}

              {/* Employee Breakdown Table */}
              <div className="rounded-xl border border-border/70 overflow-hidden">
                <div className="px-3.5 py-2.5 bg-muted/30 border-b border-border/60 text-xs font-bold text-foreground">
                  Employee List ({selectedBatch.items.length})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-border/60 bg-muted/20 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        <th className="py-2.5 px-3">SL</th>
                        <th className="py-2.5 px-3">Emp ID</th>
                        <th className="py-2.5 px-3">Name</th>
                        <th className="py-2.5 px-3">Designation</th>
                        <th className="py-2.5 px-3">In Time</th>
                        <th className="py-2.5 px-3">Out Time</th>
                        <th className="py-2.5 px-3 text-right">Amount</th>
                        <th className="py-2.5 px-3 text-center">Attendance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {selectedBatch.items.map((emp, i) => {
                        const empAmount = getEmployeeLunchAmount(emp, i);
                        return (
                          <tr key={emp.id} className="hover:bg-muted/20">
                            <td className="py-2.5 px-3 font-mono text-muted-foreground">{emp.sl || i + 1}</td>
                            <td className="py-2.5 px-3 font-mono font-semibold">{emp.empId}</td>
                            <td className="py-2.5 px-3 font-bold text-foreground">{emp.name}</td>
                            <td className="py-2.5 px-3 text-muted-foreground">{emp.designation}</td>
                            <td className="py-2.5 px-3 font-mono">{emp.inTime || "—"}</td>
                            <td className="py-2.5 px-3 font-mono">{emp.outTime || "—"}</td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                              ৳{empAmount.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600">
                                {emp.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-border/70 flex justify-end bg-muted/10">
              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="h-8 px-4 rounded-lg border border-border bg-background hover:bg-muted text-xs font-bold cursor-pointer"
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
