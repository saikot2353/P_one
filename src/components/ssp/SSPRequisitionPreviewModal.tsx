import { useMemo, useState } from "react";
import {
  X,
  UserCircle,
  ClipboardList,
  FileCheck2,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { employeesData } from "@/routes/personnel-list";
import { MonthlyBudgetRequisition } from "@/lib/procurement-requisition-data";
import { MaterialRequisition } from "@/lib/inventory-requisition-issue-data";

export type SSPPreviewRequisitionType =
  | "Monthly Budget Requisition"
  | "ICT Requisition"
  | "Store Requisition";

export interface SSPRequisitionPreviewModalProps {
  open: boolean;
  onClose: () => void;
  requisitionType: SSPPreviewRequisitionType;
  mbr?: MonthlyBudgetRequisition | null;
  mr?: MaterialRequisition | null;
  canReview?: boolean;
  onReviewDecision?: (decision: "Approved" | "Rejected", comments: string) => void;
}

interface DynamicStage {
  stageLabel: string;
  approverName: string;
  designation: string;
  department: string;
  status: "APPROVED" | "PENDING" | "REJECTED" | "RETURNED" | "SUBMITTED" | "DRAFT";
  time: string;
  date: string;
  remarks?: string;
}

function normalizeStatusBadge(status?: string): "APPROVED" | "PENDING" | "REJECTED" | "RETURNED" | "DRAFT" {
  const s = (status || "").toLowerCase();
  if (s === "approved" || s === "fully issued") return "APPROVED";
  if (s === "rejected" || s === "cancelled") return "REJECTED";
  if (s.includes("returned")) return "RETURNED";
  if (s === "draft") return "DRAFT";
  return "PENDING";
}

function getStatusPillClasses(badge: string) {
  switch (badge) {
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "REJECTED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "RETURNED":
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "SUBMITTED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "DRAFT":
      return "bg-slate-100 text-slate-600 border-slate-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

function formatDateTimeSplit(raw?: string): { date: string; time: string } {
  if (!raw) return { date: "—", time: "—" };
  const trimmed = raw.trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    const datePart = parts[0];
    const timePart = parts.slice(1).join(" ");
    return { date: datePart, time: timePart };
  }
  return { date: trimmed, time: "—" };
}

function findEmployeeRecord(name?: string, department?: string) {
  if (name) {
    const q = name.toLowerCase().trim();
    const exact = employeesData.find((e) => e.name.toLowerCase().trim() === q);
    if (exact) return exact;
    const partial = employeesData.find(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        q.includes(e.name.toLowerCase()) ||
        e.name.toLowerCase().split(/\s+/).slice(0, 2).join(" ") ===
          q.split(/\s+/).slice(0, 2).join(" "),
    );
    if (partial) return partial;
  }
  if (department) {
    const d = department.toLowerCase().trim();
    const byDept = employeesData.find(
      (e) => e.dept?.toLowerCase().includes(d) || d.includes((e.dept || "").toLowerCase()),
    );
    if (byDept) return byDept;
  }
  return null;
}

export function SSPRequisitionPreviewModal({
  open,
  onClose,
  requisitionType,
  mbr,
  mr,
  canReview = false,
  onReviewDecision,
}: SSPRequisitionPreviewModalProps) {
  const [reviewComments, setReviewComments] = useState("");

  const activeRecord = mbr || mr;

  const isMBR = Boolean(mbr);
  const requestNo = mbr
    ? mbr.requisitionNumber || mbr.requisitionId || mbr.id
    : mr?.mrNumber || "—";
  const rawStatus = mbr ? mbr.status : mr?.status;
  const headerBadge = normalizeStatusBadge(rawStatus);
  const applicationDate = mbr ? mbr.requisitionDate : mr?.requisitionDate || "—";
  const submittedTimestamp = mbr
    ? mbr.auditHistory?.find((a) => a.action.toLowerCase().includes("submit"))?.date ||
      mbr.auditHistory?.[0]?.date
    : mr?.approvalHistory?.find((a) => a.action === "Submitted")?.dateTime || mr?.submittedDate;
  const { time: submittedTime } = formatDateTimeSplit(submittedTimestamp);

  const requesterName = mbr
    ? mbr.requestedBy || mbr.createdBy || mbr.auditHistory?.[0]?.user
    : mr?.requestedBy;
  const department = mbr ? mbr.department : mr?.department;
  const organization = mbr ? mbr.organization : mr?.organization;

  const empRecord = useMemo(
    () => findEmployeeRecord(requesterName, department),
    [requesterName, department],
  );

  const employeeDetails = useMemo(() => {
    const displayName = empRecord?.name || requesterName || "—";
    const initials = displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("");

    return {
      name: displayName,
      initials: initials || "EM",
      avatar: (empRecord as any)?.avatar || (empRecord as any)?.photo || "",
      employeeId: empRecord?.id || "—",
      designation: empRecord?.designation || empRecord?.title || mr?.requesterDesignation || "—",
      department: empRecord?.dept || department || "—",
      section: empRecord?.sect || "—",
      joinDate: empRecord?.joinDate || "—",
      location:
        [empRecord?.building, empRecord?.area, empRecord?.city].filter(Boolean).join(", ") || "—",
      businessUnit: empRecord?.unit || empRecord?.company || organization || "—",
      contact: empRecord?.officeMob || empRecord?.phone || empRecord?.mobile || "—",
      responsible: (empRecord as any)?.reportingManager || "Department Head",
      category: empRecord?.type || requisitionType,
      documents: mbr
        ? `${mbr.items?.length || 0} Budget Line(s)`
        : mr?.attachments?.length
          ? `${mr.attachments.length} File(s)`
          : "—",
      address:
        [empRecord?.address, empRecord?.city, empRecord?.country].filter(Boolean).join(", ") || "—",
    };
  }, [empRecord, requesterName, department, organization, mr, mbr, requisitionType]);

  const purposeText = mbr
    ? mbr.remarks || `Monthly Budget Plan for ${mbr.budgetMonth || "Current Period"}`
    : mr?.purpose || mr?.remarks || "—";

  // Dynamic Approval Workflow & Signatures
  const workflowStages: DynamicStage[] = useMemo(() => {
    if (mbr) {
      const stages: DynamicStage[] = [];
      const audit = mbr.auditHistory || [];

      const submitAudit = audit.find((a) => a.action.toLowerCase().includes("submit"));
      if (submitAudit) {
        const dt = formatDateTimeSplit(submitAudit.date);
        stages.push({
          stageLabel: "SUBMITTED BY REQUESTER",
          approverName: submitAudit.user || employeeDetails.name,
          designation: employeeDetails.designation,
          department: employeeDetails.department,
          status: "SUBMITTED",
          time: dt.time,
          date: dt.date,
          remarks: submitAudit.action,
        });
      } else {
        stages.push({
          stageLabel: "REQUESTER SUBMISSION",
          approverName: employeeDetails.name,
          designation: employeeDetails.designation,
          department: employeeDetails.department,
          status: mbr.status === "Draft" ? "DRAFT" : "SUBMITTED",
          time: "—",
          date: mbr.requisitionDate || "—",
        });
      }

      const approvalAudit = audit.find(
        (a) =>
          a.action.toLowerCase().includes("approved") ||
          a.action.toLowerCase().includes("rejected"),
      );

      if (mbr.status === "Approved" || mbr.status === "Rejected") {
        const dt = formatDateTimeSplit(approvalAudit?.date || mbr.approvedDate || (mbr as any).reviewedDate);
        stages.push({
          stageLabel: mbr.status === "Approved" ? "APPROVED BY APPROVER" : "REJECTED BY APPROVER",
          approverName: (mbr as any).reviewedBy || approvalAudit?.user || "Department Head",
          designation: "Approving Authority",
          department: mbr.department,
          status: mbr.status === "Approved" ? "APPROVED" : "REJECTED",
          time: dt.time,
          date: dt.date,
          remarks: (mbr as any).approvalComments || approvalAudit?.action,
        });
      } else if (mbr.status !== "Draft") {
        stages.push({
          stageLabel: "PENDING APPROVAL (LEVEL 1)",
          approverName: "Department Head / Budget Controller",
          designation: "Approval Authority",
          department: mbr.department,
          status: "PENDING",
          time: "Pending",
          date: "—",
          remarks: "Awaiting review and approval decision.",
        });
      }

      return stages;
    }

    if (mr) {
      const history = mr.approvalHistory || [];
      const stages: DynamicStage[] = history.map((h) => {
        const dt = formatDateTimeSplit(h.dateTime);
        const mappedStatus =
          h.action === "Approved"
            ? "APPROVED"
            : h.action === "Rejected"
              ? "REJECTED"
              : h.action === "Returned for Correction"
                ? "RETURNED"
                : h.action === "Submitted"
                  ? "SUBMITTED"
                  : "DRAFT";
        return {
          stageLabel:
            h.level === 1
              ? "REQUESTER SUBMISSION"
              : h.action === "Approved"
                ? `APPROVED (LEVEL ${h.level})`
                : h.action === "Rejected"
                  ? `REJECTED (LEVEL ${h.level})`
                  : h.action === "Returned for Correction"
                    ? `RETURNED (LEVEL ${h.level})`
                    : `STAGE ${h.level}`,
          approverName: h.approver,
          designation: h.designation,
          department: mr.department,
          status: mappedStatus,
          time: dt.time,
          date: dt.date,
          remarks: h.remarks,
        };
      });

      if (mr.status === "Submitted" || mr.status === "Returned for Correction") {
        stages.push({
          stageLabel: `PENDING APPROVAL (LEVEL ${stages.length + 1})`,
          approverName: "Department Head / Store Authority",
          designation: "Approving Authority",
          department: mr.department,
          status: "PENDING",
          time: "Pending",
          date: "—",
          remarks: "Awaiting reviewer action.",
        });
      }

      if (stages.length === 0) {
        stages.push({
          stageLabel: "REQUESTER SUBMISSION",
          approverName: employeeDetails.name,
          designation: employeeDetails.designation,
          department: mr.department,
          status: mr.status === "Draft" ? "DRAFT" : "SUBMITTED",
          time: "—",
          date: mr.requisitionDate || "—",
        });
      }

      return stages;
    }

    return [];
  }, [mbr, mr, employeeDetails]);

  // Dynamic Comments & Approval Notes
  const commentNotes = useMemo(() => {
    const notes: Array<{
      stage: string;
      author: string;
      status: string;
      dateTime: string;
      comment: string;
    }> = [];

    if (mbr) {
      if ((mbr as any).approvalComments) {
        notes.push({
          stage: mbr.status === "Rejected" ? "Rejection Review" : "Approval Review",
          author: (mbr as any).reviewedBy || "Reviewer",
          status: mbr.status,
          dateTime: (mbr as any).reviewedDate || mbr.approvedDate || "—",
          comment: (mbr as any).approvalComments,
        });
      }
      if (mbr.remarks) {
        notes.push({
          stage: "Requester Note",
          author: employeeDetails.name,
          status: "Submitted",
          dateTime: mbr.requisitionDate || "—",
          comment: mbr.remarks,
        });
      }
    }

    if (mr) {
      (mr.approvalHistory || []).forEach((h) => {
        if (h.remarks && h.remarks.trim()) {
          notes.push({
            stage: h.level === 1 ? "Requester Submission" : `Level ${h.level} Review`,
            author: `${h.approver} (${h.designation})`,
            status: h.action,
            dateTime: h.dateTime || "—",
            comment: h.remarks,
          });
        }
      });
      if (mr.rejectionReason && !notes.some((n) => n.comment === mr.rejectionReason)) {
        notes.push({
          stage: "Rejection Reason",
          author: "Reviewer",
          status: "Rejected",
          dateTime: mr.approvedDate || "—",
          comment: mr.rejectionReason,
        });
      }
      if (mr.returnReason && !notes.some((n) => n.comment === mr.returnReason)) {
        notes.push({
          stage: "Returned for Revision",
          author: "Reviewer",
          status: "Returned",
          dateTime: "—",
          comment: mr.returnReason,
        });
      }
    }

    return notes;
  }, [mbr, mr, employeeDetails.name]);

  if (!open || !activeRecord) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#f8fafc] border border-slate-200 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        {/* TOP HEADER */}
        <div className="bg-white px-6 py-4 border-b border-slate-200/80 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="size-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs shrink-0">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                {requisitionType}
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-mono font-bold text-slate-500">
                  {requestNo}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${getStatusPillClasses(
                    headerBadge,
                  )}`}
                >
                  {headerBadge}
                </span>
                {isMBR && mbr?.budgetMonth && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    Month: {mbr.budgetMonth}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Application Date
              </div>
              <div className="text-xs font-black text-slate-800 font-mono">
                {applicationDate}
              </div>
              <div className="text-[10.5px] text-slate-400 flex items-center justify-end gap-1 mt-0.5">
                <Clock className="size-3" />
                <span>Submitted {submittedTime !== "—" ? submittedTime : applicationDate}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="size-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
              title="Close"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* SECTION 1: EMPLOYEE DETAILS */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center gap-2 mb-4">
              <UserCircle className="size-4 text-blue-600" />
              <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                Employee Details
              </h3>
            </div>

            <div className="flex flex-col md:flex-row gap-5 items-start">
              {/* Avatar / Photo */}
              <div className="size-20 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                {employeeDetails.avatar ? (
                  <img
                    src={employeeDetails.avatar}
                    alt={employeeDetails.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-black text-slate-600">
                    {employeeDetails.initials}
                  </span>
                )}
              </div>

              {/* 2-Column HRIS Grid */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2 text-xs w-full">
                <div className="space-y-2">
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Employee Name:</span>
                    <span className="font-bold text-slate-900">{employeeDetails.name}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Designation:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.designation}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Section:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.section}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Location:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.location}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Contact:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.contact}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Category:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.category}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Address:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.address}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Employee ID:</span>
                    <span className="font-mono font-bold text-slate-900">{employeeDetails.employeeId}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Department:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.department}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Date of Joining:</span>
                    <span className="font-mono font-semibold text-slate-700">{employeeDetails.joinDate}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Business Unit:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.businessUnit}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Responsible:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.responsible}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-28 text-slate-400 font-medium shrink-0">Documents:</span>
                    <span className="font-semibold text-slate-700">{employeeDetails.documents}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: PURPOSE */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center gap-2 mb-2.5">
              <ClipboardList className="size-4 text-blue-600" />
              <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                Purpose
              </h3>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{purposeText}</p>
          </div>

          {/* SECTION 3: REQUEST DETAILS TABLE */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            {isMBR && mbr ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4 w-12 text-center">SL</th>
                      <th className="py-3 px-4">Item Code</th>
                      <th className="py-3 px-4">Item Description</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-center">UOM</th>
                      <th className="py-3 px-4 text-right">Est. Quantity</th>
                      <th className="py-3 px-4">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(mbr.items || []).length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-slate-400">
                          No budget items recorded.
                        </td>
                      </tr>
                    ) : (
                      mbr.items.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 text-center font-mono text-slate-400">{idx + 1}</td>
                          <td className="py-3 px-4 font-mono font-bold text-blue-600">{item.itemCode || "—"}</td>
                          <td className="py-3 px-4 font-bold text-slate-800">{item.itemName}</td>
                          <td className="py-3 px-4 text-slate-600">{item.category || "—"}</td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-700">{item.uom}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                            {(item.estimatedQuantity || 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-slate-500">{item.remarks || "—"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : mr ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4 w-12 text-center">SL</th>
                      <th className="py-3 px-4">Item Code</th>
                      <th className="py-3 px-4">Item Description</th>
                      <th className="py-3 px-4">Specification</th>
                      <th className="py-3 px-4">Brand / Origin</th>
                      <th className="py-3 px-4 text-center">UOM</th>
                      <th className="py-3 px-4 text-right">Req Qty</th>
                      <th className="py-3 px-4 text-right">App Qty</th>
                      <th className="py-3 px-4">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(mr.items || []).length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-6 text-center text-slate-400">
                          No requisition items recorded.
                        </td>
                      </tr>
                    ) : (
                      mr.items.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 text-center font-mono text-slate-400">{idx + 1}</td>
                          <td className="py-3 px-4 font-mono font-bold text-blue-600">{item.itemCode}</td>
                          <td className="py-3 px-4 font-bold text-slate-800">{item.itemName}</td>
                          <td className="py-3 px-4 text-slate-500">{item.specification || "—"}</td>
                          <td className="py-3 px-4 text-slate-600">
                            {[item.brand, item.origin].filter(Boolean).join(" / ") || "—"}
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-700">{item.uom}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                            {item.requestedQuantity.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                            {(item.approvedQuantity ?? item.requestedQuantity).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-slate-500">{item.remarks || "—"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>

          {/* SECTION 4: APPROVAL WORKFLOW & SIGNATURES */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center gap-2 mb-3.5">
              <FileCheck2 className="size-4 text-blue-600" />
              <h3 className="text-xs font-black text-slate-800">
                Approval Workflow &amp; Signatures
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {workflowStages.map((st, idx) => {
                const isApproved = st.status === "APPROVED";
                const isPending = st.status === "PENDING";
                const isRejected = st.status === "REJECTED";
                return (
                  <div
                    key={`${st.stageLabel}-${idx}`}
                    className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${
                      isApproved
                        ? "border-emerald-200 bg-emerald-50/35"
                        : isPending
                          ? "border-amber-200 bg-amber-50/35"
                          : isRejected
                            ? "border-rose-200 bg-rose-50/35"
                            : "border-slate-200 bg-slate-50/50"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                          {st.stageLabel}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase border shrink-0 ${getStatusPillClasses(
                            st.status,
                          )}`}
                        >
                          {isApproved && <CheckCircle2 className="size-2.5" />}
                          {isRejected && <XCircle className="size-2.5" />}
                          {isPending && <Clock className="size-2.5" />}
                          {st.status}
                        </span>
                      </div>
                      <div className="text-xs font-black text-slate-900 pt-0.5">
                        {st.approverName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {st.designation}
                      </div>
                      <div className="text-[10.5px] text-slate-400">
                        {st.department}
                      </div>
                    </div>

                    <div
                      className={`pt-2 border-t flex items-center justify-between text-[10.5px] font-mono font-bold ${
                        isApproved
                          ? "border-emerald-200/70 text-emerald-700"
                          : isPending
                            ? "border-amber-200/70 text-amber-700"
                            : isRejected
                              ? "border-rose-200/70 text-rose-700"
                              : "border-slate-200 text-slate-500"
                      }`}
                    >
                      <span>{st.time}</span>
                      <span>{st.date}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 5: COMMENTS & APPROVAL NOTES */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="size-4 text-blue-600" />
              <h3 className="text-xs font-black text-slate-800">
                Comments &amp; Approval Notes
              </h3>
            </div>

            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Comment History &amp; Notes
            </div>

            {commentNotes.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-400">
                No comments or approval notes yet.
              </div>
            ) : (
              <div className="space-y-2">
                {commentNotes.map((note, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 flex flex-col gap-1 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{note.stage}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-600 font-medium">{note.author}</span>
                      </div>
                      <span className="text-[10.5px] font-mono text-slate-400">{note.dateTime}</span>
                    </div>
                    <p className="text-slate-700">{note.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Inline Review Action Bar (for Pending requests in My Requisition) */}
            {canReview && headerBadge === "PENDING" && onReviewDecision && (
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Add Review / Approval Comments
                  </label>
                  <textarea
                    rows={2}
                    value={reviewComments}
                    onChange={(e) => setReviewComments(e.target.value)}
                    placeholder="Enter approval or rejection notes..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white text-xs outline-none focus:border-blue-500 resize-none"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onReviewDecision("Rejected", reviewComments.trim());
                      setReviewComments("");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition cursor-pointer"
                  >
                    <ThumbsDown className="size-3.5" />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onReviewDecision("Approved", reviewComments.trim());
                      setReviewComments("");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer"
                  >
                    <ThumbsUp className="size-3.5" />
                    <span>Approve</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
