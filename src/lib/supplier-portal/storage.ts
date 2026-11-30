/**
 * Supplier Quotation Portal - Local Storage Persistence & CS Synchronization Layer
 * Storage namespace: "cripton_sqp_*"
 * Synchronizes with Procurement Comparative Statement: "proc_comparative_statements_v2"
 */

import { SupplierInvitationRecord, TwoFormQuotationData } from "./types";
import { SEED_INVITATIONS } from "./mock-data";
import {
  getStoredComparativeStatements,
  setStoredComparativeStatements,
  ComparativeStatement,
} from "@/lib/procurement-requisition-data";

export const STORAGE_KEY_INVITATIONS = "cripton_sqp_invitations_v2";
export const STORAGE_KEY_ACTIVE_TOKEN = "cripton_sqp_active_token_v2";

let memoryInvitations: SupplierInvitationRecord[] | null = null;

/**
 * Retrieves all invitations from browser Local Storage.
 * Auto-seeds with initial demonstration records if empty.
 */
export function getStoredInvitations(): SupplierInvitationRecord[] {
  if (typeof window === "undefined") {
    return memoryInvitations || JSON.parse(JSON.stringify(SEED_INVITATIONS));
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY_INVITATIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("[Supplier Portal Storage] Failed to read invitations:", err);
  }

  // First-time initialization: Seed sample data
  const initial = JSON.parse(JSON.stringify(SEED_INVITATIONS));
  saveStoredInvitations(initial);
  return initial;
}

/**
 * Saves all invitations to browser Local Storage.
 */
export function saveStoredInvitations(invitations: SupplierInvitationRecord[]): boolean {
  memoryInvitations = invitations;
  if (typeof window === "undefined") return true;

  try {
    const serialized = JSON.stringify(invitations);
    localStorage.setItem(STORAGE_KEY_INVITATIONS, serialized);
    return true;
  } catch (err: unknown) {
    console.error("[Supplier Portal Storage] Local Storage save failed:", err);
    return false;
  }
}

/**
 * Fetches an invitation by its token.
 * Automatically marks "Invitation Sent" as "Link Opened" upon first access.
 */
export function getInvitationByToken(token: string): SupplierInvitationRecord | null {
  if (!token) return null;
  const clean = token.trim().toLowerCase();
  const all = getStoredInvitations();
  const record = all.find((inv) => inv.invitationToken.toLowerCase() === clean);

  if (!record) return null;

  // Auto-transition from "Invitation Sent" to "Link Opened" on first open
  if (record.invitationStatus === "Invitation Sent") {
    record.invitationStatus = "Link Opened";
    record.firstOpenedDate = new Date().toISOString();
    record.lastUpdatedDate = new Date().toISOString();
    if (record.quotationData) {
      record.quotationData.status = "Link Opened";
    }
    saveInvitation(record);
  }

  return record;
}

/**
 * Saves a single updated invitation record.
 */
export function saveInvitation(record: SupplierInvitationRecord): boolean {
  record.lastUpdatedDate = new Date().toISOString();
  const all = getStoredInvitations();
  const idx = all.findIndex(
    (inv) => inv.invitationToken.toLowerCase() === record.invitationToken.toLowerCase()
  );

  if (idx !== -1) {
    all[idx] = record;
  } else {
    all.push(record);
  }

  return saveStoredInvitations(all);
}

/**
 * Saves quotation draft state
 */
export function saveQuotationDraft(
  token: string,
  quotationData: TwoFormQuotationData
): boolean {
  const inv = getInvitationByToken(token);
  if (!inv) return false;

  quotationData.status = "Draft";
  quotationData.lastSavedAt = new Date().toISOString();
  inv.quotationData = quotationData;
  inv.invitationStatus = "Draft";

  return saveInvitation(inv);
}

/**
 * Submits quotation, marks status as Submitted, and syncs directly to CS Entry.
 */
export function submitQuotation(
  token: string,
  quotationData: TwoFormQuotationData
): { success: boolean; record: SupplierInvitationRecord | null; syncedToCS: boolean } {
  const inv = getInvitationByToken(token);
  if (!inv) return { success: false, record: null, syncedToCS: false };

  const now = new Date().toISOString();
  quotationData.status = "Submitted";
  quotationData.submittedAt = now;
  quotationData.declarationAccepted = true;
  quotationData.lastSavedAt = now;

  inv.quotationData = quotationData;
  inv.invitationStatus = "Submitted";
  inv.lastUpdatedDate = now;

  saveInvitation(inv);

  // Synchronize directly with Procurement Comparative Statement
  const csSynced = syncQuotationToComparativeStatement(quotationData.csNumber, quotationData);

  return { success: true, record: inv, syncedToCS: csSynced };
}

/**
 * Automatically transfers the quotation information to the corresponding CS Entry.
 * 1. Populates quotation reference, date, lead time, and payment terms.
 * 2. Populates item-wise quoted rates and calculated totals in the correct supplier column.
 * 3. Populates supplier-wise Gross Quoted Amount, Discount, VAT, Tax/AIT, Other Charges, and Net Payable Total.
 * 4. Strictly preserves procurement fields: Supplier Ranking, Recommended Supplier, Justification, Final Selection.
 */
export function syncQuotationToComparativeStatement(
  csNumber: string,
  quotation: TwoFormQuotationData
): boolean {
  if (typeof window === "undefined" || !csNumber) return false;

  try {
    const csList = getStoredComparativeStatements();
    const cleanCsNo = csNumber.trim().toUpperCase();

    let targetCS = csList.find((cs) => cs.csNumber.toUpperCase() === cleanCsNo);

    // If target CS doesn't exist yet in proc_comparative_statements_v2, create a base CS record so data is never dropped
    if (!targetCS) {
      targetCS = {
        id: `cs-${Date.now()}`,
        csNumber: quotation.csNumber,
        csDate: quotation.csDate || new Date().toISOString().split("T")[0],
        department: quotation.department || "Procurement & Commercial",
        procurementType: "Goods",
        status: "Draft",
        preparedBy: "Procurement Officer",
        suppliers: [],
        items: [],
        attachments: [],
      };
      csList.push(targetCS);
    }

    const supplierId = quotation.supplierId || `sup-${Date.now()}`;
    const supplierName = quotation.supplierName;
    const supplierCode = quotation.supplierCode || "SUP-001";

    // 1. Update or append Supplier record in targetCS.suppliers
    if (!Array.isArray(targetCS.suppliers)) {
      targetCS.suppliers = [];
    }

    const existingSupIdx = targetCS.suppliers.findIndex(
      (s: any) =>
        (s.supplierId && s.supplierId === supplierId) ||
        (s.supplierName && s.supplierName.trim().toLowerCase() === supplierName.trim().toLowerCase())
    );

    const supRecord: any = {
      supplierId,
      supplierCode,
      supplierName,
      quotationRef: quotation.quotationRef,
      quotationNo: quotation.quotationRef,
      quotationDate: quotation.quotationDate,
      quotationValidity: "30 Days",
      contactPerson: quotation.contactPerson || "Authorized Representative",
      contactNumber: quotation.mobile || "+880 1700-000000",
      deliveryLeadDays: quotation.leadTimeDays,
      leadTime: quotation.leadTimeDays,
      paymentTerms: quotation.paymentTerms,
      grossAmount: quotation.financialSummary.grossQuotedAmount,
      discountAmount: quotation.financialSummary.discountAmount,
      netQuotedAmount: quotation.financialSummary.netAfterDiscount,
      vatPercentage: quotation.financialSummary.vatPercent,
      vatAmount: quotation.financialSummary.vatAmount,
      taxPercentage: quotation.financialSummary.taxPercent,
      taxAmount: quotation.financialSummary.taxAmount,
      otherCharges: quotation.financialSummary.otherCharges,
      finalPayableAmount: quotation.financialSummary.netPayableTotal,
      // Preserve existing ranking or default
      rank: existingSupIdx !== -1 ? targetCS.suppliers[existingSupIdx].rank || existingSupIdx + 1 : targetCS.suppliers.length + 1,
      technicalCompliance: "Compliant" as const,
      commercialCompliance: "Compliant" as const,
      remarks: "Quotation received & synchronized via Supplier Portal",
    };

    if (existingSupIdx !== -1) {
      targetCS.suppliers[existingSupIdx] = {
        ...targetCS.suppliers[existingSupIdx],
        ...supRecord,
      };
    } else {
      targetCS.suppliers.push(supRecord);
    }

    // 2. Update item-wise quoted rates in targetCS.items
    if (!Array.isArray(targetCS.items) || targetCS.items.length === 0) {
      // Initialize items from quotation if CS had none
      targetCS.items = quotation.items.map((it, idx) => ({
        id: `item-${idx + 1}`,
        prItemId: it.itemId || `pri-${idx + 1}`,
        itemCode: it.itemCode,
        itemName: it.itemName,
        specification: it.specification,
        brand: it.brand,
        origin: it.origin,
        uom: it.uom,
        quantity: it.requiredQuantity,
        estimatedUnitPrice: it.prUnitRate,
        estimatedTotalPrice: it.requiredQuantity * it.prUnitRate,
        quotes: {
          [supplierId]: {
            unitPrice: it.quotedUnitRate,
            totalPrice: it.quotedTotal,
            deliveryDays: quotation.leadTimeDays,
            compliance: "Compliant" as const,
            remarks: "Quoted via Supplier Portal",
          },
        },
      }));
    } else {
      // Map existing CS items and set quotation rates for this supplier
      targetCS.items = targetCS.items.map((csItem: any, idx: number) => {
        // Find matching item in quotation
        const matched =
          quotation.items.find(
            (qIt) =>
              (qIt.itemId && qIt.itemId === csItem.prItemId) ||
              (qIt.itemId && qIt.itemId === csItem.id) ||
              (qIt.itemCode && qIt.itemCode === csItem.itemCode) ||
              (qIt.itemName && qIt.itemName.toLowerCase() === (csItem.itemName || "").toLowerCase())
          ) || quotation.items[idx];

        const existingQuotes = csItem.quotes || {};

        if (matched) {
          return {
            ...csItem,
            quotes: {
              ...existingQuotes,
              [supplierId]: {
                unitPrice: matched.quotedUnitRate,
                totalPrice: matched.quotedTotal,
                deliveryDays: quotation.leadTimeDays,
                compliance: "Compliant" as const,
                remarks: "Quoted via Supplier Portal",
              },
            },
          };
        }
        return csItem;
      });
    }

    // 3. Update targetCS.itemComparison if present
    if (Array.isArray(targetCS.itemComparison) && targetCS.itemComparison.length > 0) {
      targetCS.itemComparison = targetCS.itemComparison.map((row: any, idx: number) => {
        const matched = quotation.items[idx];
        if (matched) {
          return {
            ...row,
            supplierQuotes: {
              ...(row.supplierQuotes || {}),
              [supplierId]: {
                supplierId,
                unitPrice: matched.quotedUnitRate,
                totalPrice: matched.quotedTotal,
                quotedRemarks: "Submitted via Supplier Portal",
              },
            },
          };
        }
        return row;
      });
    }

    // 4. Update targetCS.supplierSummaries if present
    if (Array.isArray(targetCS.supplierSummaries)) {
      const summaryIdx = targetCS.supplierSummaries.findIndex((s: any) => s.supplierId === supplierId);
      const summaryRow = {
        supplierId,
        supplierName,
        quotedAmount: quotation.financialSummary.grossQuotedAmount,
        discount: quotation.financialSummary.discountAmount,
        vat: quotation.financialSummary.vatAmount,
        tax: quotation.financialSummary.taxAmount,
        otherCharges: quotation.financialSummary.otherCharges,
        netAmount: quotation.financialSummary.netPayableTotal,
      };
      if (summaryIdx !== -1) {
        targetCS.supplierSummaries[summaryIdx] = summaryRow;
      } else {
        targetCS.supplierSummaries.push(summaryRow);
      }
    }

    // Persist changes to CS Storage
    setStoredComparativeStatements(csList);
    return true;
  } catch (err) {
    console.error("[Supplier Portal] Error syncing quotation to CS:", err);
    return false;
  }
}

/**
 * Resets Supplier Portal data back to fresh seed demonstration records.
 */
export function resetSupplierPortalData(): SupplierInvitationRecord[] {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(STORAGE_KEY_INVITATIONS);
      localStorage.removeItem(STORAGE_KEY_ACTIVE_TOKEN);
    } catch (e) {
      console.error(e);
    }
  }
  const fresh = JSON.parse(JSON.stringify(SEED_INVITATIONS));
  saveStoredInvitations(fresh);
  return fresh;
}
