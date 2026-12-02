// src/lib/ssp-requisition-store.ts
// Shared LocalStorage synchronization and approval workflow helpers for
// HRIS -> SSP -> Product Budget Request (Monthly Budget Requisition),
// ICT Requisition (Material Request), and Store Requisition (Material Request).

import { getStoredData, setStoredData } from "./procurement-master-data";
import {
  MonthlyBudgetRequisition,
  getStoredMonthlyBudgetRequisitions,
  setStoredMonthlyBudgetRequisitions,
} from "./procurement-requisition-data";
import {
  MaterialRequisition,
  getStoredMaterialRequisitions,
  setStoredMaterialRequisitions,
} from "./inventory-requisition-issue-data";

export const SSP_SUBMITTED_MBR_IDS_KEY = "ssp_submitted_mbr_ids_v1";
export const SSP_SUBMITTED_MR_INDEX_KEY = "ssp_submitted_mr_index_v1";

export type SSPRequisitionSourceType =
  | "Product Budget Request"
  | "ICT Requisition"
  | "Store Requisition";

export function registerSSPMBRId(id: string): void {
  const existing = getStoredData<string[]>(SSP_SUBMITTED_MBR_IDS_KEY, []);
  if (!existing.includes(id)) {
    setStoredData(SSP_SUBMITTED_MBR_IDS_KEY, [id, ...existing]);
  }
}

export function getRegisteredSSPMBRIds(): string[] {
  return getStoredData<string[]>(SSP_SUBMITTED_MBR_IDS_KEY, []);
}

export function registerSSPMRId(
  id: string,
  sourceType: "ICT Requisition" | "Store Requisition",
): void {
  const existing = getStoredData<Record<string, "ICT Requisition" | "Store Requisition">>(
    SSP_SUBMITTED_MR_INDEX_KEY,
    {},
  );
  if (existing[id] !== sourceType) {
    setStoredData(SSP_SUBMITTED_MR_INDEX_KEY, { ...existing, [id]: sourceType });
  }
}

export function getRegisteredSSPMRIndex(): Record<string, "ICT Requisition" | "Store Requisition"> {
  return getStoredData<Record<string, "ICT Requisition" | "Store Requisition">>(
    SSP_SUBMITTED_MR_INDEX_KEY,
    {},
  );
}

export interface SSPMyRequisitionUnifiedItem {
  id: string;
  reqNum: string;
  date: string;
  status: "Approved" | "Pending" | "Rejected";
  sourceType: SSPRequisitionSourceType;
  doc: string;
  note: string;
  reviewerComments?: string;
  reviewedBy?: string;
  reviewedDate?: string;
  rawMBR?: MonthlyBudgetRequisition;
  rawMR?: MaterialRequisition;
}

function mapStatusToMyReq(status?: string): "Approved" | "Pending" | "Rejected" {
  if (status === "Approved" || status === "Fully Issued") return "Approved";
  if (status === "Rejected" || status === "Cancelled") return "Rejected";
  return "Pending";
}

export function getSSPMyRequisitionItems(): SSPMyRequisitionUnifiedItem[] {
  const mbrIds = new Set(getRegisteredSSPMBRIds());
  const mrIndex = getRegisteredSSPMRIndex();

  const allMBRs = getStoredMonthlyBudgetRequisitions();
  const sspMBRs = allMBRs.filter((m) => mbrIds.has(m.id) && m.status !== "Draft");

  const allMRs = getStoredMaterialRequisitions();
  const sspMRs = allMRs.filter((m) => Boolean(mrIndex[m.id]) && m.status !== "Draft");

  const mbrRows: SSPMyRequisitionUnifiedItem[] = sspMBRs.map((m) => ({
    id: m.id,
    reqNum: m.requisitionNumber || m.requisitionId || m.id,
    date: m.requisitionDate,
    status: mapStatusToMyReq(m.status),
    sourceType: "Product Budget Request",
    doc: `Product Budget Request — ${m.budgetMonth || "Monthly Budget"}`,
    note: `${m.department} • ${m.items?.length || 0} item(s)`,
    reviewerComments: (m as any).approvalComments || m.remarks,
    reviewedBy: (m as any).reviewedBy,
    reviewedDate: (m as any).reviewedDate || m.approvedDate,
    rawMBR: m,
  }));

  const mrRows: SSPMyRequisitionUnifiedItem[] = sspMRs.map((m) => {
    const srcType = mrIndex[m.id] || "Store Requisition";
    return {
      id: m.id,
      reqNum: m.mrNumber,
      date: m.requisitionDate,
      status: mapStatusToMyReq(m.status),
      sourceType: srcType,
      doc: `${srcType} — ${m.department}`,
      note: m.purpose || `${m.totalItems} item(s), Qty: ${m.requestedQuantity}`,
      reviewerComments: m.rejectionReason || m.approvalHistory?.slice(-1)[0]?.remarks,
      reviewedBy: m.approvalHistory?.slice(-1)[0]?.approver,
      reviewedDate: m.approvedDate,
      rawMR: m,
    };
  });

  return [...mbrRows, ...mrRows].sort((a, b) =>
    (b.date || "").localeCompare(a.date || ""),
  );
}

export function reviewSSPRequisition(params: {
  sourceType: SSPRequisitionSourceType;
  id: string;
  decision: "Approved" | "Rejected";
  comments: string;
  reviewerName?: string;
}) {
  const { sourceType, id, decision, comments, reviewerName = "Tahmid Afsar" } = params;
  const today = new Date().toISOString().slice(0, 10);
  const timestamp = new Date().toLocaleString();

  if (sourceType === "Product Budget Request") {
    const list = getStoredMonthlyBudgetRequisitions();
    const updated = list.map((m) => {
      if (m.id !== id) return m;
      return {
        ...m,
        status: decision as MonthlyBudgetRequisition["status"],
        approvedDate: decision === "Approved" ? today : m.approvedDate,
        approvalComments: comments,
        reviewedBy: reviewerName,
        reviewedDate: today,
        auditHistory: [
          ...(m.auditHistory || []),
          {
            action: decision === "Approved" ? "Approved in My Requisition" : "Rejected in My Requisition",
            date: new Date().toISOString().replace("T", " ").substring(0, 19),
            user: reviewerName,
          },
        ],
      };
    });
    setStoredMonthlyBudgetRequisitions(updated);
    return;
  }

  const list = getStoredMaterialRequisitions();
  const updated = list.map((mr) => {
    if (mr.id !== id) return mr;
    return {
      ...mr,
      status: decision as MaterialRequisition["status"],
      approvedDate: decision === "Approved" ? today : mr.approvedDate,
      rejectionReason:
        decision === "Rejected"
          ? comments || "Rejected in My Requisition review."
          : mr.rejectionReason,
      items: (mr.items || []).map((it) => ({
        ...it,
        approvedQuantity: decision === "Approved" ? it.requestedQuantity : 0,
      })),
      approvalHistory: [
        ...(mr.approvalHistory || []),
        {
          level: (mr.approvalHistory?.length || 0) + 1,
          approver: reviewerName,
          designation: "Reviewer / Approver",
          action: decision,
          dateTime: timestamp,
          remarks:
            comments ||
            (decision === "Approved"
              ? "Approved from My Requisition."
              : "Rejected from My Requisition."),
        },
      ],
    };
  });
  setStoredMaterialRequisitions(updated);
}
