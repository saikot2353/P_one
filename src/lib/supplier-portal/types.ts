/**
 * Supplier Quotation Portal - TypeScript Type Definitions
 * Rebuilt Two-Form Architecture for CriptonHRIS
 * Form 1: Supplier Quotation Entry Form
 * Form 2: Quotation Preview Form
 */

export type QuotationStatus =
  | "Invitation Sent"
  | "Link Opened"
  | "Draft"
  | "Submitted"
  | "Revision Requested"
  | "Revision Approved"
  | "Revision Rejected"
  | "Revised"
  | "Under Review"
  | "Closed";

export type AttachmentCategory =
  | "Official Quotation (PDF)"
  | "Technical Specification"
  | "Product Catalogue"
  | "Company Profile"
  | "Warranty Certificate"
  | "Other Supporting Documents";

export interface PortalAttachment {
  id: string;
  category: AttachmentCategory;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileSizeFormatted: string;
  uploadedAt: string;
  dataUrl?: string;
}

export interface CSItem {
  sl: number;
  itemId: string;
  itemCode: string;
  itemName: string;
  specification: string;
  brand?: string;
  origin?: string;
  uom: string;
  requiredQuantity: number;
  prUnitRate: number; // Target / Estimated rate from PR
  category?: string;
}

export interface CSSupportingDoc {
  id: string;
  name: string;
  size: string;
  type: string;
  url?: string;
}

export interface CSInfo {
  csNumber: string;
  csDate: string;
  csSubject: string;
  department: string;
  deliveryLocation: string;
  currency: string;
  submissionDeadline: string; // ISO Datetime
  generalRequirements?: string;
  invitationReference?: string;
  supportingDocuments?: CSSupportingDoc[];
}

export interface SupplierMasterInfo {
  supplierCode: string;
  supplierName: string;
}

export interface SupplierContactInfo {
  contactPerson: string;
  designation?: string;
  email: string;
  mobile: string;
  officeAddress: string;
  country?: string;
}

/**
 * Item row in Form 1 & Form 2
 */
export interface QuotationItemDetail {
  sl: number;
  itemId: string;
  itemCode: string;
  itemName: string; // Item Description
  specification: string;
  brand: string;
  origin: string;
  uom: string;
  requiredQuantity: number;
  prUnitRate: number; // PR estimated unit rate
  quotedUnitRate: number; // Supplier input
  discountAmount?: number; // Supplier input per item
  vatPercent?: number; // Supplier input per item (%)
  taxPercent?: number; // Supplier input per item (%)
  otherCharges?: number; // Supplier input per item
  quotedTotal: number; // Calculated item total
  remarks?: string;
}

/**
 * Financial Summary in Form 1 & Form 2
 */
export interface QuotationFinancialSummary {
  grossQuotedAmount: number; // sum of item quotedTotal
  discountAmount: number; // Supplier input
  netAfterDiscount: number; // grossQuotedAmount - discountAmount
  vatPercent: number; // Supplier input (%)
  vatAmount: number; // netAfterDiscount * vatPercent / 100
  taxPercent: number; // Supplier input (%)
  taxAmount: number; // netAfterDiscount * taxPercent / 100
  otherCharges: number; // Supplier input
  netPayableTotal: number; // grossQuotedAmount - discountAmount + vatAmount + taxAmount + otherCharges
}

/**
 * Two-Form Quotation State
 */
export interface TwoFormQuotationData {
  invitationToken: string;
  csNumber: string;
  csDate: string;
  csSubject: string;
  department: string;
  deliveryLocation: string;
  currency: string;
  submissionDeadline: string;

  // Supplier info
  supplierId: string;
  supplierCode: string;
  supplierName: string; // system-provided, read-only
  contactPerson: string;
  email: string;
  mobile: string;
  officeAddress: string;

  // Section A: Quotation Information
  quotationRef: string; // Supplier input
  quotationDate: string; // Supplier input (YYYY-MM-DD)
  quotationValidUntil?: string; // Supplier input (YYYY-MM-DD)
  leadTimeDays: number; // Supplier input (Days)
  paymentTerms: string; // Supplier input
  remarks?: string; // Supplier input

  // Section B: Item-wise Quotation Details
  items: QuotationItemDetail[];

  // Section C: Financial Summary & Taxes
  financialSummary: QuotationFinancialSummary;

  // Section D: Supporting Attachments
  attachments: PortalAttachment[];

  // Status & metadata
  status: QuotationStatus;
  submittedAt?: string;
  declarationAccepted: boolean;
  version: number;
  lastSavedAt?: string;
}

export interface SupplierInvitationRecord {
  invitationToken: string;
  invitationStatus: QuotationStatus;
  invitationSentDate: string;
  firstOpenedDate?: string;
  lastUpdatedDate: string;
  csInfo: CSInfo;
  items: CSItem[];
  supplierMaster: SupplierMasterInfo;
  supplierContact: SupplierContactInfo;
  quotationData: TwoFormQuotationData;
  revisionHistory?: any[];
}
