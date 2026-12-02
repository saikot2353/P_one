import { useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  PackageCheck,
  Clock,
  CheckCircle2,
  Plus,
  Search,
  FileText,
  Wrench,
  Package,
  Warehouse,
  Calendar,
  Eye,
  Edit,
  User,
  X,
  XCircle,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import {
  getStoredMaterialRequisitions,
  getStoredMaterialIssues,
  MaterialRequisition,
  MaterialIssue,
} from "@/lib/inventory-requisition-issue-data";
import {
  getStoredServiceRequisitions,
  PurchaseRequisition,
} from "@/lib/procurement-requisition-data";

export const Route = createFileRoute("/ssp-my-requests-dashboard")({
  head: () => ({
    meta: [
      { title: "My Requests Dashboard — HRIS SSP" },
      {
        name: "description",
        content: "Employee Self-Service Portal dashboard for Material & Service Requisitions and Issued Materials.",
      },
    ],
  }),
  component: SSPMyRequestsDashboardPage,
});

export interface LoggedInEmployee {
  name: string;
  employeeId: string;
  department: string;
  designation: string;
  company: string;
}

export function getLoggedInEmployee(): LoggedInEmployee {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("cripton_current_user");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.name) {
          return {
            name: parsed.name,
            employeeId: parsed.employeeId || "EMP-00142",
            department: parsed.department || "Information Technology",
            designation: parsed.designation || "Asst. Manager",
            company: parsed.company || "Pakiza Knit Composite Ltd",
          };
        }
      }
    } catch {
      // fallback to default employee profile
    }
  }
  return {
    name: "Tahmid Afsar Shapno",
    employeeId: "EMP-00142",
    department: "Information Technology",
    designation: "Asst. Manager",
    company: "Pakiza Knit Composite Ltd",
  };
}

function matchesEmployee(recordName?: string, recordEmpId?: string, emp?: LoggedInEmployee): boolean {
  if (!emp) return true;
  if (recordEmpId && emp.employeeId && recordEmpId.toLowerCase() === emp.employeeId.toLowerCase()) {
    return true;
  }
  if (!recordName) return false;
  const a = recordName.toLowerCase().trim();
  const b = emp.name.toLowerCase().trim();
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const tokensA = a.split(/\s+/).slice(0, 2).join(" ");
  const tokensB = b.split(/\s+/).slice(0, 2).join(" ");
  return Boolean(tokensA && tokensB && tokensA === tokensB);
}

interface UnifiedRequestRow {
  id: string;
  requestNo: string;
  type: "Material Requisition" | "Service Requisition";
  date: string;
  requiredDate: string;
  department: string;
  totalItems: number;
  totalQty: number;
  priority: string;
  purpose: string;
  status: string;
  rawMR?: MaterialRequisition;
  rawSR?: PurchaseRequisition;
}

interface FlattenedIssuedRow {
  key: string;
  issueNumber: string;
  mrNumber: string;
  issueDate: string;
  itemCode: string;
  itemName: string;
  specification: string;
  uom: string;
  quantity: number;
  rawIssue: MaterialIssue;
}

interface WorkflowStageItem {
  level: number;
  stageName: string;
  approverName: string;
  designation: string;
  status: string;
  dateTime?: string;
  remarks?: string;
}

function SSPMyRequestsDashboardPage() {
  const employee = useMemo(() => getLoggedInEmployee(), []);

  const materialRequisitions = useMemo(() => getStoredMaterialRequisitions(), []);
  const serviceRequisitions = useMemo(() => getStoredServiceRequisitions(), []);
  const materialIssues = useMemo(() => getStoredMaterialIssues(), []);

  // Filters for Request History
  const [reqSearch, setReqSearch] = useState("");
  const [reqTypeFilter, setReqTypeFilter] = useState<"All" | "Material Requisition" | "Service Requisition">("All");
  const [reqStatusFilter, setReqStatusFilter] = useState("All");

  // Filters for Issued Materials
  const [issueSearch, setIssueSearch] = useState("");

  // View Modals
  const [selectedRequest, setSelectedRequest] = useState<UnifiedRequestRow | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<MaterialIssue | null>(null);

  // Employee's Material + Service Requisitions
  const myRequests: UnifiedRequestRow[] = useMemo(() => {
    const mrs: UnifiedRequestRow[] = materialRequisitions
      .filter((mr) => matchesEmployee(mr.requestedBy, undefined, employee))
      .map((mr) => ({
        id: mr.id,
        requestNo: mr.mrNumber,
        type: "Material Requisition",
        date: mr.requisitionDate,
        requiredDate: mr.requiredDate,
        department: mr.department,
        totalItems: mr.totalItems || mr.items?.length || 0,
        totalQty: mr.requestedQuantity || 0,
        priority: mr.priority || "Normal",
        purpose: mr.purpose || mr.remarks || "Material requirement",
        status: mr.status,
        rawMR: mr,
      }));

    const srs: UnifiedRequestRow[] = serviceRequisitions
      .filter((sr) => matchesEmployee(sr.requestedBy || sr.requesterName, undefined, employee))
      .map((sr) => ({
        id: sr.id,
        requestNo: sr.prNumber,
        type: "Service Requisition",
        date: sr.prDate,
        requiredDate: sr.requiredDate || sr.requiredByDate || "—",
        department: sr.department,
        totalItems: sr.items?.length || 0,
        totalQty: sr.totalItemQuantity || 0,
        priority: sr.priority || "Normal",
        purpose: sr.purpose || sr.justification || "Service requirement",
        status: sr.status,
        rawSR: sr,
      }));

    return [...mrs, ...srs].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [materialRequisitions, serviceRequisitions, employee]);

  // Employee's Issued Materials (flattened by item)
  const myIssuedItems: FlattenedIssuedRow[] = useMemo(() => {
    const rows: FlattenedIssuedRow[] = [];

    materialIssues
      .filter((iss) => matchesEmployee(iss.issuedTo, iss.employeeId, employee))
      .forEach((iss) => {
        (iss.items || []).forEach((it, idx) => {
          rows.push({
            key: `${iss.id}-${it.id || idx}`,
            issueNumber: iss.issueNumber,
            mrNumber: iss.mrNumber,
            issueDate: iss.issueDate,
            itemCode: it.itemCode,
            itemName: it.itemName,
            specification: it.specification || "—",
            uom: it.uom,
            quantity: it.issueQty || 0,
            rawIssue: iss,
          });
        });
      });

    return rows.sort((a, b) => (b.issueDate || "").localeCompare(a.issueDate || ""));
  }, [materialIssues, employee]);

  // KPI Metrics
  const kpis = useMemo(() => {
    const totalItemsReceived = myIssuedItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const pendingStatuses = new Set([
      "Draft",
      "Submitted",
      "Pending",
      "Pending Approval",
      "Partially Issued",
      "Returned for Correction",
    ]);
    const completedStatuses = new Set(["Approved", "Fully Issued", "Completed"]);

    const pendingRequests = myRequests.filter((r) => pendingStatuses.has(r.status)).length;
    const completedRequests = myRequests.filter((r) => completedStatuses.has(r.status)).length;
    const serviceRequests = myRequests.filter((r) => r.type === "Service Requisition").length;

    return {
      totalItemsReceived,
      pendingRequests,
      completedRequests,
      serviceRequests,
    };
  }, [myIssuedItems, myRequests]);

  // Filtered Request History
  const filteredRequests = useMemo(() => {
    return myRequests.filter((req) => {
      if (reqTypeFilter !== "All" && req.type !== reqTypeFilter) return false;
      if (reqStatusFilter !== "All" && req.status !== reqStatusFilter) return false;
      if (reqSearch.trim()) {
        const q = reqSearch.toLowerCase();
        const match =
          req.requestNo.toLowerCase().includes(q) ||
          req.purpose.toLowerCase().includes(q) ||
          req.department.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [myRequests, reqTypeFilter, reqStatusFilter, reqSearch]);

  // Filtered Issued Materials
  const filteredIssuedItems = useMemo(() => {
    return myIssuedItems.filter((it) => {
      if (issueSearch.trim()) {
        const q = issueSearch.toLowerCase();
        const match =
          it.itemName.toLowerCase().includes(q) ||
          it.itemCode.toLowerCase().includes(q) ||
          it.issueNumber.toLowerCase().includes(q) ||
          it.mrNumber.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [myIssuedItems, issueSearch]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
      case "Fully Issued":
        return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20";
      case "Submitted":
      case "Pending Approval":
      case "Pending":
        return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20";
      case "Partially Issued":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20";
      case "Rejected":
      case "Cancelled":
        return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20";
      default:
        return "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
    }
  };

  // Build normalized approval workflow stages for selectedRequest modal
  const approvalWorkflowStages: WorkflowStageItem[] = useMemo(() => {
    if (!selectedRequest) return [];

    if (selectedRequest.rawMR) {
      const mr = selectedRequest.rawMR;
      const history = mr.approvalHistory || [];
      const stages: WorkflowStageItem[] = history.map((h) => ({
        level: h.level,
        stageName:
          h.level === 1
            ? "Requester Submission"
            : h.level === 2
              ? "Department Head Approval"
              : "Store / Inventory Verification",
        approverName: h.approver,
        designation: h.designation,
        status: h.action,
        dateTime: h.dateTime,
        remarks: h.remarks,
      }));

      // Ensure pending next stage is visible if request is not yet finalized
      if (mr.status === "Submitted" || mr.status === "Returned for Correction") {
        const hasPending = stages.some((s) => s.status === "Pending");
        if (!hasPending) {
          stages.push({
            level: stages.length + 1,
            stageName: "Department Head Approval",
            approverName: "Engr. Zahirul Islam",
            designation: "Head of Department",
            status: "Pending",
            remarks: "Awaiting departmental review and authorization.",
          });
        }
      }

      if (stages.length === 0) {
        stages.push({
          level: 1,
          stageName: "Requester Submission",
          approverName: mr.requestedBy,
          designation: mr.requesterDesignation || "Employee",
          status: mr.status === "Draft" ? "Draft" : "Submitted",
          dateTime: mr.createdDate,
          remarks: mr.status === "Draft" ? "Saved as draft." : "Submitted for approval.",
        });
      }
      return stages;
    }

    if (selectedRequest.rawSR) {
      const sr = selectedRequest.rawSR;
      const history = sr.approvalHistory || [];
      const stages: WorkflowStageItem[] = history.map((h, idx) => ({
        level: h.level || idx + 1,
        stageName: h.stageName,
        approverName: h.approverName || "Approver",
        designation: h.designation || h.approverRole || "Approver",
        status: h.action || h.status || "Pending",
        dateTime: h.dateTime || h.actionDate,
        remarks: h.remarks,
      }));

      if (sr.status === "Pending Approval" || sr.status === "Submitted") {
        const hasPending = stages.some((s) => s.status === "Pending");
        if (!hasPending) {
          stages.push({
            level: stages.length + 1,
            stageName: stages.length <= 1 ? "Department Head Approval" : "Procurement Audit Review",
            approverName: stages.length <= 1 ? "Engr. Zahirul Islam" : "Kamrul Islam",
            designation: stages.length <= 1 ? "Head of Department" : "Procurement Manager",
            status: "Pending",
            remarks: "Pending approval action.",
          });
        }
      }

      if (stages.length === 0) {
        stages.push({
          level: 1,
          stageName: "Requester Submission",
          approverName: sr.requestedBy || sr.requesterName || employee.name,
          designation: sr.designation || sr.requesterDesignation || employee.designation,
          status: sr.status === "Draft" ? "Draft" : "Submitted",
          dateTime: sr.createdDate,
          remarks: sr.status === "Draft" ? "Saved as draft." : "Submitted for approval.",
        });
      }
      return stages;
    }

    return [];
  }, [selectedRequest, employee]);

  return (
    <div className="flex h-screen bg-background font-sans antialiased text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="w-full max-w-[1550px] mx-auto space-y-6">
            {/* Header + Quick Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card p-5 sm:p-6 rounded-2xl border border-border/80 shadow-2xs">
              <div className="flex items-center gap-4">
                <div className="size-12 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                  <PackageCheck className="size-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-foreground">
                    My Requests Dashboard
                  </h1>
                  <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground font-semibold mt-0.5">
                    <User className="size-3.5 text-primary" />
                    <span>
                      {employee.name} ({employee.employeeId})
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/ssp-material-requisition"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all active:scale-95"
                >
                  <Plus className="size-4" strokeWidth={2.5} />
                  <span>Create Material Requisition</span>
                </Link>
                <Link
                  to="/ssp-service-requisition"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95"
                >
                  <Plus className="size-4" strokeWidth={2.5} />
                  <span>Create Service Requisition</span>
                </Link>
              </div>
            </div>

            {/* KPI Cards (Soft Pastel Gradient Design) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {/* Total Items Received — Light Mint Green Gradient */}
              <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-emerald-50 via-teal-50/80 to-emerald-100/80 border border-emerald-200/80 shadow-xs flex items-center justify-between">
                <div className="relative z-10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Total Items Received
                  </p>
                  <div className="flex items-baseline gap-2 mt-1.5">
                    <span className="text-3xl font-black tracking-tight text-emerald-950">
                      {kpis.totalItemsReceived.toLocaleString()}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      units
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800/75 mt-1">
                    Materials issued to you from stores
                  </p>
                </div>
                <div className="relative z-10 size-12 rounded-2xl bg-emerald-500/15 border border-emerald-300/60 flex items-center justify-center text-emerald-700 shrink-0">
                  <PackageCheck className="size-6" />
                </div>
                <div className="absolute -right-6 -bottom-6 size-28 rounded-full bg-emerald-200/35 pointer-events-none" />
              </div>

              {/* Pending Requests — Light Peach / Soft Orange Gradient */}
              <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-orange-50 via-amber-50/80 to-orange-100/80 border border-orange-200/80 shadow-xs flex items-center justify-between">
                <div className="relative z-10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-orange-700">
                    Pending Requests
                  </p>
                  <div className="flex items-baseline gap-2 mt-1.5">
                    <span className="text-3xl font-black tracking-tight text-orange-950">
                      {kpis.pendingRequests}
                    </span>
                    <span className="text-xs font-semibold text-orange-700">
                      in progress
                    </span>
                  </div>
                  <p className="text-[11px] text-orange-800/75 mt-1">
                    Awaiting approval or store issuance
                  </p>
                </div>
                <div className="relative z-10 size-12 rounded-2xl bg-orange-500/15 border border-orange-300/60 flex items-center justify-center text-orange-700 shrink-0">
                  <Clock className="size-6" />
                </div>
                <div className="absolute -right-6 -bottom-6 size-28 rounded-full bg-orange-200/35 pointer-events-none" />
              </div>

              {/* Completed Requests — Light Lavender / Soft Blue Gradient */}
              <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-blue-50 via-indigo-50/80 to-blue-100/80 border border-indigo-200/80 shadow-xs flex items-center justify-between">
                <div className="relative z-10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                    Completed Requests
                  </p>
                  <div className="flex items-baseline gap-2 mt-1.5">
                    <span className="text-3xl font-black tracking-tight text-indigo-950">
                      {kpis.completedRequests}
                    </span>
                    <span className="text-xs font-semibold text-indigo-700">
                      approved / issued
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-800/75 mt-1">
                    Approved or fully fulfilled requests
                  </p>
                </div>
                <div className="relative z-10 size-12 rounded-2xl bg-indigo-500/15 border border-indigo-300/60 flex items-center justify-center text-indigo-700 shrink-0">
                  <CheckCircle2 className="size-6" />
                </div>
                <div className="absolute -right-6 -bottom-6 size-28 rounded-full bg-indigo-200/35 pointer-events-none" />
              </div>

              {/* Service Requests — Light Pink / Soft Purple Gradient */}
              <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-pink-50 via-purple-50/80 to-fuchsia-100/75 border border-purple-200/80 shadow-xs flex items-center justify-between">
                <div className="relative z-10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                    Service Requests
                  </p>
                  <div className="flex items-baseline gap-2 mt-1.5">
                    <span className="text-3xl font-black tracking-tight text-purple-950">
                      {kpis.serviceRequests}
                    </span>
                    <span className="text-xs font-semibold text-purple-700">
                      submitted
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-800/75 mt-1">
                    Total service requisitions raised
                  </p>
                </div>
                <div className="relative z-10 size-12 rounded-2xl bg-purple-500/15 border border-purple-300/60 flex items-center justify-center text-purple-700 shrink-0">
                  <Wrench className="size-6" />
                </div>
                <div className="absolute -right-6 -bottom-6 size-28 rounded-full bg-purple-200/35 pointer-events-none" />
              </div>
            </div>

            {/* My Request History */}
            <div className="bg-card rounded-2xl border border-border/80 shadow-2xs overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-border/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <FileText className="size-4.5" />
                  </div>
                  <h2 className="text-sm font-black text-foreground">
                    My Request History ({filteredRequests.length})
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                    <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={reqSearch}
                      onChange={(e) => setReqSearch(e.target.value)}
                      placeholder="Search request no, purpose..."
                      className="w-full h-9 pl-8.5 pr-3 rounded-xl border border-border bg-background text-xs outline-none focus:border-primary"
                    />
                  </div>

                  <select
                    value={reqTypeFilter}
                    onChange={(e) => setReqTypeFilter(e.target.value as any)}
                    className="h-9 px-3 rounded-xl border border-border bg-background text-xs font-semibold outline-none focus:border-primary"
                  >
                    <option value="All">All Types</option>
                    <option value="Material Requisition">Material Requisition</option>
                    <option value="Service Requisition">Service Requisition</option>
                  </select>

                  <select
                    value={reqStatusFilter}
                    onChange={(e) => setReqStatusFilter(e.target.value)}
                    className="h-9 px-3 rounded-xl border border-border bg-background text-xs font-semibold outline-none focus:border-primary"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Draft">Draft</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Pending Approval">Pending Approval</option>
                    <option value="Approved">Approved</option>
                    <option value="Partially Issued">Partially Issued</option>
                    <option value="Fully Issued">Fully Issued</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border/70 text-[10.5px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                      <th className="py-3 px-4">Request No</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4 text-center">Items / Qty</th>
                      <th className="py-3 px-4">Purpose</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-muted-foreground text-xs">
                          No requests found matching your filters.
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map((req) => {
                        const isMR = req.type === "Material Requisition";
                        const targetRoute = isMR
                          ? "/ssp-material-requisition"
                          : "/ssp-service-requisition";
                        return (
                          <tr key={`${req.type}-${req.id}`} className="hover:bg-muted/30 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-foreground whitespace-nowrap">
                              {req.requestNo}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold border ${
                                  isMR
                                    ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
                                    : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                                }`}
                              >
                                {isMR ? <Package className="size-3" /> : <Wrench className="size-3" />}
                                {req.type}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-muted-foreground whitespace-nowrap">
                              {req.date}
                            </td>
                            <td className="py-3 px-4 font-medium text-foreground whitespace-nowrap">
                              {req.department}
                            </td>
                            <td className="py-3 px-4 text-center font-mono font-bold whitespace-nowrap">
                              {req.totalItems} / {req.totalQty}
                            </td>
                            <td className="py-3 px-4 max-w-[280px] truncate text-muted-foreground" title={req.purpose}>
                              {req.purpose}
                            </td>
                            <td className="py-3 px-4 text-center whitespace-nowrap">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${getStatusBadge(
                                  req.status,
                                )}`}
                              >
                                {req.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedRequest(req)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-muted hover:bg-muted/80 text-foreground font-bold text-[11px] transition cursor-pointer"
                                  title="View Request Details"
                                >
                                  <Eye className="size-3" />
                                  <span>View</span>
                                </button>
                                {req.status === "Draft" && (
                                  <Link
                                    to={targetRoute}
                                    search={{ action: "edit", id: req.id }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-bold text-[11px] transition"
                                    title="Edit Draft"
                                  >
                                    <Edit className="size-3" />
                                    <span>Edit</span>
                                  </Link>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* My Issued Materials */}
            <div className="bg-card rounded-2xl border border-border/80 shadow-2xs overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-border/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Package className="size-4.5" />
                  </div>
                  <h2 className="text-sm font-black text-foreground">
                    My Issued Materials ({filteredIssuedItems.length})
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[240px] flex-1 sm:flex-initial">
                    <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={issueSearch}
                      onChange={(e) => setIssueSearch(e.target.value)}
                      placeholder="Search item name, issue no..."
                      className="w-full h-9 pl-8.5 pr-3 rounded-xl border border-border bg-background text-xs outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border/70 text-[10.5px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">
                      <th className="py-3 px-4">Item Name</th>
                      <th className="py-3 px-4">Issue No / MR No</th>
                      <th className="py-3 px-4">Issue Date</th>
                      <th className="py-3 px-4 text-right">Quantity</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredIssuedItems.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-muted-foreground text-xs">
                          No issued materials recorded yet.
                        </td>
                      </tr>
                    ) : (
                      filteredIssuedItems.map((it) => (
                        <tr key={it.key} className="hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-bold text-foreground">{it.itemName}</div>
                            <div className="text-[10.5px] text-muted-foreground font-mono">
                              {it.itemCode} {it.specification && it.specification !== "—" ? `• ${it.specification}` : ""}
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              {it.issueNumber}
                            </div>
                            <div className="text-[10px] font-mono text-muted-foreground">
                              {it.mrNumber}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-muted-foreground whitespace-nowrap">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="size-3" />
                              {it.issueDate}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-foreground whitespace-nowrap">
                            {it.quantity.toLocaleString()} {it.uom}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedIssue(it.rawIssue)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-muted hover:bg-muted/80 text-foreground font-bold text-[11px] transition cursor-pointer"
                              title="View Material Issue Details"
                            >
                              <Eye className="size-3" />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* REQUEST DETAILS MODAL (Material or Service Requisition + Approval Workflow) */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-card border border-border w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                  {selectedRequest.type === "Material Requisition" ? (
                    <Package className="size-4.5 text-blue-300" />
                  ) : (
                    <Wrench className="size-4.5 text-amber-300" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black tracking-tight">
                      {selectedRequest.requestNo}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/15 text-white">
                      {selectedRequest.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Submitted on {selectedRequest.date} • {selectedRequest.department}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Header Information Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 bg-muted/30 p-4 rounded-xl border border-border/70 text-xs">
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Company</div>
                  <div className="font-bold text-foreground mt-0.5">
                    {selectedRequest.rawMR?.organization || selectedRequest.rawSR?.company || employee.company}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Department</div>
                  <div className="font-bold text-foreground mt-0.5">{selectedRequest.department}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Requested By</div>
                  <div className="font-bold text-foreground mt-0.5">
                    {selectedRequest.rawMR?.requestedBy || selectedRequest.rawSR?.requestedBy || employee.name}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Status</div>
                  <div className="mt-0.5">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                        selectedRequest.status,
                      )}`}
                    >
                      {selectedRequest.status}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Requisition Date</div>
                  <div className="font-mono font-semibold text-foreground mt-0.5">{selectedRequest.date}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Required Date</div>
                  <div className="font-mono font-semibold text-foreground mt-0.5">{selectedRequest.requiredDate}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Priority</div>
                  <div className="font-bold text-foreground mt-0.5">{selectedRequest.priority}</div>
                </div>
                {selectedRequest.rawMR?.warehouseStore && (
                  <div>
                    <div className="text-[10px] font-bold uppercase text-muted-foreground">Store / Warehouse</div>
                    <div className="font-bold text-foreground mt-0.5">{selectedRequest.rawMR.warehouseStore}</div>
                  </div>
                )}
                <div className="col-span-2 sm:col-span-4 pt-2 border-t border-border/60">
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Purpose / Justification</div>
                  <div className="text-foreground mt-0.5">{selectedRequest.purpose}</div>
                </div>
              </div>

              {/* Requisition Items Table */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2.5">
                  Requested Items
                </h4>
                <div className="border border-border/80 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border/70 text-[10px] font-bold uppercase text-muted-foreground">
                        <th className="py-2.5 px-3 w-10 text-center">SL</th>
                        <th className="py-2.5 px-3">Item Description</th>
                        <th className="py-2.5 px-3">Specification</th>
                        <th className="py-2.5 px-3">UOM</th>
                        <th className="py-2.5 px-3 text-right">Requested Qty</th>
                        <th className="py-2.5 px-3">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {(selectedRequest.rawMR?.items || selectedRequest.rawSR?.items || []).map((it: any, idx: number) => (
                        <tr key={it.id || idx} className="hover:bg-muted/20">
                          <td className="py-2.5 px-3 text-center font-mono text-muted-foreground">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-foreground">{it.itemName}</div>
                            <div className="text-[10px] font-mono text-muted-foreground">{it.itemCode}</div>
                          </td>
                          <td className="py-2.5 px-3 text-muted-foreground">{it.specification || "—"}</td>
                          <td className="py-2.5 px-3 font-mono font-bold">{it.uom}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                            {(it.requestedQuantity ?? it.quantity ?? 0).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-muted-foreground">{it.remarks || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Approval Workflow Section */}
              <div className="bg-muted/25 rounded-xl border border-border/80 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-primary" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-foreground">
                      Approval Workflow
                    </h4>
                  </div>
                  {(() => {
                    const pendingStage = approvalWorkflowStages.find((s) => s.status === "Pending");
                    return pendingStage ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                        <Clock className="size-3" />
                        Current Pending Stage: {pendingStage.stageName}
                      </span>
                    ) : null;
                  })()}
                </div>

                <div className="space-y-2.5">
                  {approvalWorkflowStages.map((stage, idx) => {
                    const isPending = stage.status === "Pending";
                    const isApproved = stage.status === "Approved" || stage.status === "Submitted";
                    const isRejected = stage.status === "Rejected" || stage.status === "Returned for Correction";
                    return (
                      <div
                        key={`${stage.level}-${idx}`}
                        className={`p-3 rounded-xl border transition-colors ${
                          isPending
                            ? "bg-amber-500/5 border-amber-500/30"
                            : isRejected
                              ? "bg-rose-500/5 border-rose-500/30"
                              : "bg-card border-border/70"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`size-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${
                                isApproved
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                  : isPending
                                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                                    : isRejected
                                      ? "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                                      : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {isApproved ? (
                                <CheckCircle2 className="size-3.5" />
                              ) : isRejected ? (
                                <XCircle className="size-3.5" />
                              ) : (
                                stage.level
                              )}
                            </span>
                            <div>
                              <div className="text-xs font-bold text-foreground">
                                {stage.stageName} — {stage.approverName}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {stage.designation}
                                {stage.dateTime ? ` • ${stage.dateTime}` : ""}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border self-start sm:self-auto ${getStatusBadge(
                              stage.status,
                            )}`}
                          >
                            {stage.status}
                          </span>
                        </div>

                        {stage.remarks && (
                          <div className="mt-2 pl-8.5 flex items-start gap-1.5 text-[11px] text-muted-foreground">
                            <MessageSquare className="size-3 mt-0.5 shrink-0 text-primary/70" />
                            <span>{stage.remarks}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-muted/30 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-bold text-foreground transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MATERIAL ISSUE DETAILS MODAL */}
      {selectedIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-card border border-border w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-emerald-900 to-teal-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                  <PackageCheck className="size-4.5 text-emerald-200" />
                </div>
                <div>
                  <h3 className="text-sm font-black tracking-tight">
                    Material Issue: {selectedIssue.issueNumber}
                  </h3>
                  <p className="text-[11px] text-emerald-100">
                    Against {selectedIssue.mrNumber} • Issued on {selectedIssue.issueDate}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIssue(null)}
                className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 bg-muted/30 p-4 rounded-xl border border-border/70 text-xs">
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Issue No</div>
                  <div className="font-mono font-bold text-foreground mt-0.5">{selectedIssue.issueNumber}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">MR Number</div>
                  <div className="font-mono font-bold text-foreground mt-0.5">{selectedIssue.mrNumber}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Issue Date</div>
                  <div className="font-mono font-semibold text-foreground mt-0.5">{selectedIssue.issueDate}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Status</div>
                  <div className="mt-0.5">
                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20">
                      {selectedIssue.status}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Issued To</div>
                  <div className="font-bold text-foreground mt-0.5">{selectedIssue.issuedTo}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Department</div>
                  <div className="font-bold text-foreground mt-0.5">{selectedIssue.department}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Store / Warehouse</div>
                  <div className="font-bold text-foreground mt-0.5 inline-flex items-center gap-1">
                    <Warehouse className="size-3 text-muted-foreground" />
                    {selectedIssue.warehouseStore}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-muted-foreground">Issued By</div>
                  <div className="font-bold text-foreground mt-0.5">{selectedIssue.issuedBy || "Store Officer"}</div>
                </div>
                {selectedIssue.remarks && (
                  <div className="col-span-2 sm:col-span-4 pt-2 border-t border-border/60">
                    <div className="text-[10px] font-bold uppercase text-muted-foreground">Remarks</div>
                    <div className="text-foreground mt-0.5">{selectedIssue.remarks}</div>
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2.5">
                  Issued Items
                </h4>
                <div className="border border-border/80 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border/70 text-[10px] font-bold uppercase text-muted-foreground">
                        <th className="py-2.5 px-3 w-10 text-center">SL</th>
                        <th className="py-2.5 px-3">Item Description</th>
                        <th className="py-2.5 px-3">Specification</th>
                        <th className="py-2.5 px-3">UOM</th>
                        <th className="py-2.5 px-3 text-right">Issued Qty</th>
                        <th className="py-2.5 px-3">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {(selectedIssue.items || []).map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-muted/20">
                          <td className="py-2.5 px-3 text-center font-mono text-muted-foreground">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-foreground">{item.itemName}</div>
                            <div className="text-[10px] font-mono text-muted-foreground">{item.itemCode}</div>
                          </td>
                          <td className="py-2.5 px-3 text-muted-foreground">{item.specification || "—"}</td>
                          <td className="py-2.5 px-3 font-mono font-bold">{item.uom}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {(item.issueQty || 0).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-muted-foreground">{item.remarks || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-muted/30 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedIssue(null)}
                className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted text-xs font-bold text-foreground transition cursor-pointer"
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
