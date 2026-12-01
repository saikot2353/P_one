// src/lib/supplier-onboarding-data.ts
// Comprehensive Supplier Onboarding Assessment, Checklist Scoring, Commercial Terms, and Lifecycle Persistence

export type ChecklistStatus = "Yes" | "Conditional" | "No" | "N/A";
export type CommercialStatus = "Allow" | "Partial" | "Not Allow";
export type OnboardingInvitationStatus = "Pending" | "Sent";
export type OnboardingSubmissionStatus = "Draft" | "Submitted";
export type OnboardingApprovalStatus = "Pending" | "Pending Review" | "Approved" | "Rejected" | "Revision Requested";

export interface VendorProfileOverview {
  supplierName: string;
  factoryLocation: string;
  primaryContactPerson: string;
  designation: string;
  contactNo: string;
  contactEmail: string;
  accessoryCategoryType: string;
  vendorCategory?: string;
  tradeLicenseNo: string;
  tradeLicenseAttachment?: OnboardingDocument;
  tin: string;
  tinAttachment?: OnboardingDocument;
  yearsInGarmentIndustry: string;
}

export interface AuditChecklistItem {
  id: string;
  category: "Legal & Compliance" | "Quality Assurance" | "Lab & Physical Tests" | "Operations & Supply";
  checkpoint: string;
  requirement: string;
  status: ChecklistStatus;
  points: number;
  supplierComments: string;
  correctiveActionPlan?: string;
  attachment?: OnboardingDocument;
  reviewerComments?: string;
}

export interface OperationalCommercialItem {
  id: string;
  metric: string;
  supplierOffer: string;
  targetBenchmark: string;
  status: CommercialStatus;
  points: number;
  supplierComments: string;
  auditorComments?: string;
  reviewerComments?: string;
}

export interface OnboardingDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadDate: string;
  fileUrl?: string;
}

export interface AuditSummary {
  totalCheckedPoints: number; // 90 - (N/A * 5)
  totalPassedPoints: number; // sum of checklist points + commercial points
  complianceScorePercent: number; // (passed / checked) * 100
  finalStatus: "APPROVED" | "REJECTED"; // >= 80% is APPROVED, else REJECTED
  auditorName: string;
  auditExecutionDate: string;
}

export interface SupplierOnboardingRecord {
  id: string;
  invitationToken: string;
  supplierId: string;
  vendorCode: string;
  companyName: string;
  vendorProfile: VendorProfileOverview;
  auditChecklist: AuditChecklistItem[];
  commercialTerms: OperationalCommercialItem[];
  supportingDocuments: OnboardingDocument[];
  auditSummary: AuditSummary;
  invitationStatus: OnboardingInvitationStatus;
  invitationDate: string;
  invitationExpiryDate: string;
  submissionStatus: OnboardingSubmissionStatus;
  submissionDate?: string;
  approvalStatus: OnboardingApprovalStatus;
  approvalDate?: string;
  approverName?: string;
  approverRemarks?: string;
  revisionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

// -----------------------------------------------------------------------------
// Scoring & Evaluation Engine (Based on Excel Formulas)
// -----------------------------------------------------------------------------
export function getChecklistPoints(status: ChecklistStatus): number {
  switch (status) {
    case "Yes":
      return 5;
    case "Conditional":
      return 3;
    case "No":
      return 0;
    case "N/A":
      return 0;
    default:
      return 0;
  }
}

export function getCommercialPoints(status: CommercialStatus): number {
  switch (status) {
    case "Allow":
      return 5;
    case "Partial":
      return 3;
    case "Not Allow":
      return 0;
    default:
      return 0;
  }
}

export function calculateAuditSummary(
  checklist: AuditChecklistItem[],
  commercials: OperationalCommercialItem[],
  auditorName: string = "Compliance Officer",
  auditDate?: string
): AuditSummary {
  // Dynamically calculate total checked points from active non-N/A checklist items and commercial items
  const applicableChecklist = checklist.filter((item) => item.status !== "N/A");
  const totalCheckedPoints = applicableChecklist.length * 5 + commercials.length * 5;

  const checklistPassed = checklist.reduce((sum, item) => sum + (item.points || 0), 0);
  const commercialPassed = commercials.reduce((sum, item) => sum + (item.points || 0), 0);
  const totalPassedPoints = checklistPassed + commercialPassed;

  const complianceScorePercent =
    totalCheckedPoints > 0 ? (totalPassedPoints / totalCheckedPoints) * 100 : 0;

  const finalStatus = complianceScorePercent >= 80 ? "APPROVED" : "REJECTED";

  return {
    totalCheckedPoints,
    totalPassedPoints,
    complianceScorePercent: Number(complianceScorePercent.toFixed(2)),
    finalStatus,
    auditorName: auditorName || "Compliance Audit Authority",
    auditExecutionDate: auditDate || new Date().toISOString().split("T")[0],
  };
}

// -----------------------------------------------------------------------------
// Standard Default Assessment Template (From Excel Reference)
// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// Supplier Compliance & Commercial Terms Master Data Types
// -----------------------------------------------------------------------------
export interface SupplierComplianceCheckpointMaster {
  id: string;
  code: string;
  category: "Legal & Compliance" | "Quality Assurance" | "Lab & Physical Tests" | "Operations & Supply" | string;
  checkpoint: string;
  requirement: string;
  points: number;
  status: "Active" | "Inactive";
  createdAt?: string;
  updatedAt?: string;
}

export interface CommercialTermMaster {
  id: string;
  code: string;
  metric: string;
  targetBenchmark: string;
  points: number;
  status: "Active" | "Inactive";
  createdAt?: string;
  updatedAt?: string;
}

export const COMPLIANCE_CHECKPOINTS_STORAGE_KEY = "proc_supplier_compliance_checkpoints_v2";
export const COMMERCIAL_TERMS_STORAGE_KEY = "proc_operational_commercial_terms_v2";

export const DEFAULT_COMPLIANCE_CHECKPOINTS: SupplierComplianceCheckpointMaster[] = [
  {
    id: "chk-m-1",
    code: "CHK-001",
    category: "Legal & Compliance",
    checkpoint: "Social compliance certification",
    requirement: "Valid BSCI, SEDEX (SMETA), or WRAP report available",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-2",
    code: "CHK-002",
    category: "Legal & Compliance",
    checkpoint: "Environmental clearance",
    requirement: "Valid Oeko-Tex Standard 100, GRS, FSC, or local factory license",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-3",
    code: "CHK-003",
    category: "Legal & Compliance",
    checkpoint: "Health & safety standards",
    requirement: "Visible fire extinguishers, clear emergency exits, PPE worn",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-4",
    code: "CHK-004",
    category: "Quality Assurance",
    checkpoint: "Incoming Quality Control (IQC)",
    requirement: "Documented inspection process for raw materials / chemicals",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-5",
    code: "CHK-005",
    category: "Quality Assurance",
    checkpoint: "Calibration logs",
    requirement: "Valid calibration stickers on weigh scales and lab gear",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-6",
    code: "CHK-006",
    category: "Quality Assurance",
    checkpoint: "Metal Detection Policy",
    requirement: "Calibrated metal detector utilized for metal buttons/zippers",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-7",
    code: "CHK-007",
    category: "Quality Assurance",
    checkpoint: "Shade Band Approval",
    requirement: "Standardized process to match master sample lots under D65, TL84",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-8",
    code: "CHK-008",
    category: "Lab & Physical Tests",
    checkpoint: "Color Fastness Testing",
    requirement: "In-house or certified external lab reports for washing/bleeding",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-9",
    code: "CHK-009",
    category: "Lab & Physical Tests",
    checkpoint: "Physical strength testing",
    requirement: "Pull-test machine for snaps/zippers or tensile test for threads",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-10",
    code: "CHK-010",
    category: "Operations & Supply",
    checkpoint: "Production capacity tracking",
    requirement: "Clear daily output logs matching garment factory lead times",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-11",
    code: "CHK-011",
    category: "Operations & Supply",
    checkpoint: "Subcontracting controls",
    requirement: "Signed declaration that zero unauthorized outsourcing occurs",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "chk-m-12",
    code: "CHK-012",
    category: "Operations & Supply",
    checkpoint: "Packing & barcoding",
    requirement: "Automated cartoon labeling matching major buyer standards",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
];

export const DEFAULT_COMMERCIAL_TERMS: CommercialTermMaster[] = [
  {
    id: "trm-m-1",
    code: "TRM-001",
    metric: "Minimum Order Quantity (MOQ)",
    targetBenchmark: "Low MOQ flexible for small garment runs preferred",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "trm-m-2",
    code: "TRM-002",
    metric: "Sample Development Lead Time",
    targetBenchmark: "Target: Under 3–5 working days",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "trm-m-3",
    code: "TRM-003",
    metric: "Bulk Production Lead Time",
    targetBenchmark: "Target: Under 10–14 working days",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "trm-m-4",
    code: "TRM-004",
    metric: "Daily Production Capacity",
    targetBenchmark: "Scalability evaluation for peak seasons",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "trm-m-5",
    code: "TRM-005",
    metric: "Standard Payment Terms",
    targetBenchmark: "Target: LC at 120 Days sight or RTGS",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
  {
    id: "trm-m-6",
    code: "TRM-006",
    metric: "NDA / Confidentiality Signed",
    targetBenchmark: "Must be finalized prior to tech-pack sharing",
    points: 5,
    status: "Active",
    createdAt: "2026-10-12",
  },
];

export function getStoredComplianceCheckpoints(): SupplierComplianceCheckpointMaster[] {
  if (typeof window === "undefined") return DEFAULT_COMPLIANCE_CHECKPOINTS;
  try {
    const raw = localStorage.getItem(COMPLIANCE_CHECKPOINTS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    localStorage.setItem(COMPLIANCE_CHECKPOINTS_STORAGE_KEY, JSON.stringify(DEFAULT_COMPLIANCE_CHECKPOINTS));
    return DEFAULT_COMPLIANCE_CHECKPOINTS;
  } catch (err) {
    console.error("Error reading compliance checkpoints from storage:", err);
    return DEFAULT_COMPLIANCE_CHECKPOINTS;
  }
}

export function setStoredComplianceCheckpoints(items: SupplierComplianceCheckpointMaster[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(COMPLIANCE_CHECKPOINTS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("compliance_checkpoints_updated"));
    try {
      window.dispatchEvent(new StorageEvent("storage", { key: COMPLIANCE_CHECKPOINTS_STORAGE_KEY }));
    } catch {}
  } catch (err) {
    console.error("Error saving compliance checkpoints to storage:", err);
  }
}

export function getStoredCommercialTerms(): CommercialTermMaster[] {
  if (typeof window === "undefined") return DEFAULT_COMMERCIAL_TERMS;
  try {
    const raw = localStorage.getItem(COMMERCIAL_TERMS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    localStorage.setItem(COMMERCIAL_TERMS_STORAGE_KEY, JSON.stringify(DEFAULT_COMMERCIAL_TERMS));
    return DEFAULT_COMMERCIAL_TERMS;
  } catch (err) {
    console.error("Error reading commercial terms from storage:", err);
    return DEFAULT_COMMERCIAL_TERMS;
  }
}

export function setStoredCommercialTerms(items: CommercialTermMaster[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(COMMERCIAL_TERMS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("commercial_terms_updated"));
    try {
      window.dispatchEvent(new StorageEvent("storage", { key: COMMERCIAL_TERMS_STORAGE_KEY }));
    } catch {}
  } catch (err) {
    console.error("Error saving commercial terms to storage:", err);
  }
}

export const DEFAULT_CHECKLIST_TEMPLATE = DEFAULT_COMPLIANCE_CHECKPOINTS.map((c) => ({
  category: c.category,
  checkpoint: c.checkpoint,
  requirement: c.requirement,
}));

export const DEFAULT_COMMERCIAL_TEMPLATE = DEFAULT_COMMERCIAL_TERMS.map((t) => ({
  metric: t.metric,
  targetBenchmark: t.targetBenchmark,
}));

export function createBlankChecklist(): AuditChecklistItem[] {
  const masters = getStoredComplianceCheckpoints().filter((c) => c.status === "Active");
  const source = masters.length > 0 ? masters : DEFAULT_COMPLIANCE_CHECKPOINTS;
  return source.map((tpl, idx) => ({
    id: `chk-${idx + 1}`,
    category: tpl.category as any,
    checkpoint: tpl.checkpoint,
    requirement: tpl.requirement,
    status: "Yes",
    points: tpl.points || 5,
    supplierComments: "",
    correctiveActionPlan: "",
  }));
}

export function createBlankCommercials(): OperationalCommercialItem[] {
  const masters = getStoredCommercialTerms().filter((t) => t.status === "Active");
  const source = masters.length > 0 ? masters : DEFAULT_COMMERCIAL_TERMS;
  return source.map((tpl, idx) => ({
    id: `com-${idx + 1}`,
    metric: tpl.metric,
    supplierOffer: "",
    targetBenchmark: tpl.targetBenchmark,
    status: "Allow",
    points: tpl.points || 5,
    supplierComments: "",
    auditorComments: "",
  }));
}

// -----------------------------------------------------------------------------
// SEED RECORD: Britannia Label BD. Ltd. (Exact Excel Data)
// -----------------------------------------------------------------------------
export const SEED_ONBOARDING_RECORDS: SupplierOnboardingRecord[] = [
  {
    id: "onb-britannia-01",
    invitationToken: "onb-tok-britannia-77291a",
    supplierId: "sup-britannia",
    vendorCode: "SUP-108",
    companyName: "Pakiza Knit Composite Ltd",
    vendorProfile: {
      supplierName: "Britannia Label BD. Ltd.",
      factoryLocation: "Jaigir, Dollah Bazar, Singair, Manikgonj, Bangladesh",
      primaryContactPerson: "Naimul Haque Khan",
      designation: "Senior Manager - HR and Compliance",
      contactNo: "+880 1730-014222",
      contactEmail: "hr.bd@britanniapackaging.com",
      accessoryCategoryType: "Printing and Packaging",
      tradeLicenseNo: "23356824319000095",
      tin: "564278196655/Cirele-156",
      yearsInGarmentIndustry: "17 Years",
    },
    auditChecklist: [
      {
        id: "chk-1",
        category: "Legal & Compliance",
        checkpoint: "Social compliance certification",
        requirement: "Valid BSCI, SEDEX (SMETA), or WRAP report available",
        status: "Yes",
        points: 5,
        supplierComments: "SEDEX (SMETA) 4-Pillar audit report certified valid till Dec 2027",
        correctiveActionPlan: "",
      },
      {
        id: "chk-2",
        category: "Legal & Compliance",
        checkpoint: "Environmental clearance",
        requirement: "Valid Oeko-Tex Standard 100, GRS, FSC, or local factory license",
        status: "Yes",
        points: 5,
        supplierComments: "Oeko-Tex Standard 100 Class I, GRS v4, FSC Certified paperboard",
        correctiveActionPlan: "",
      },
      {
        id: "chk-3",
        category: "Legal & Compliance",
        checkpoint: "Health & safety standards",
        requirement: "Visible fire extinguishers, clear emergency exits, PPE worn",
        status: "Yes",
        points: 5,
        supplierComments: "Automated smoke detection, certified fire safety drills conducted quarterly",
        correctiveActionPlan: "",
      },
      {
        id: "chk-4",
        category: "Quality Assurance",
        checkpoint: "Incoming Quality Control (IQC)",
        requirement: "Documented inspection process for raw materials / chemicals",
        status: "Yes",
        points: 5,
        supplierComments: "SOP-IQC-04 active with certified AQL 1.0 incoming raw roll inspection",
        correctiveActionPlan: "",
      },
      {
        id: "chk-5",
        category: "Quality Assurance",
        checkpoint: "Calibration logs",
        requirement: "Valid calibration stickers on weigh scales and lab gear",
        status: "Yes",
        points: 5,
        supplierComments: "Annual third-party ISO 17025 accredited calibration completed August 2026",
        correctiveActionPlan: "",
      },
      {
        id: "chk-6",
        category: "Quality Assurance",
        checkpoint: "Metal Detection Policy",
        requirement: "Calibrated metal detector utilized for metal buttons/zippers",
        status: "Yes",
        points: 5,
        supplierComments: "Lock & key 9-point metal detection protocol with hourly calibration log",
        correctiveActionPlan: "",
      },
      {
        id: "chk-7",
        category: "Quality Assurance",
        checkpoint: "Shade Band Approval",
        requirement: "Standardized process to match master sample lots under D65, TL84",
        status: "Yes",
        points: 5,
        supplierComments: "VeriVide CAC 60 light booth matching against Datacolor spectrophotometer delta-E < 0.8",
        correctiveActionPlan: "",
      },
      {
        id: "chk-8",
        category: "Lab & Physical Tests",
        checkpoint: "Color Fastness Testing",
        requirement: "In-house or certified external lab reports for washing/bleeding",
        status: "Yes",
        points: 5,
        supplierComments: "In-house wash fastness tester (ISO 105-C06) and rubbing fastness (Crockmeter)",
        correctiveActionPlan: "",
      },
      {
        id: "chk-9",
        category: "Lab & Physical Tests",
        checkpoint: "Physical strength testing",
        requirement: "Pull-test machine for snaps/zippers or tensile test for threads",
        status: "Yes",
        points: 5,
        supplierComments: "Instron tensile pull tester with calibrated digital load cell",
        correctiveActionPlan: "",
      },
      {
        id: "chk-10",
        category: "Operations & Supply",
        checkpoint: "Production capacity tracking",
        requirement: "Clear daily output logs matching garment factory lead times",
        status: "Yes",
        points: 5,
        supplierComments: "ERP automated capacity planning board with hourly barcode shift updates",
        correctiveActionPlan: "",
      },
      {
        id: "chk-11",
        category: "Operations & Supply",
        checkpoint: "Subcontracting controls",
        requirement: "Signed declaration that zero unauthorized outsourcing occurs",
        status: "Yes",
        points: 5,
        supplierComments: "Signed non-outsourcing legal undertaking on company letterhead attached",
        correctiveActionPlan: "",
      },
      {
        id: "chk-12",
        category: "Operations & Supply",
        checkpoint: "Packing & barcoding",
        requirement: "Automated cartoon labeling matching major buyer standards",
        status: "Yes",
        points: 5,
        supplierComments: "GS1-128 compliance barcode packing verification with tamper-evident seals",
        correctiveActionPlan: "",
      },
    ],
    commercialTerms: [
      {
        id: "com-1",
        metric: "Minimum Order Quantity (MOQ)",
        supplierOffer: "per size / SKUs 300 pcs",
        targetBenchmark: "Low MOQ flexible for small garment runs preferred",
        status: "Allow",
        points: 5,
        supplierComments: "Flexible low-run sampling MOQ accepted for standard tag sizes",
        auditorComments: "Meets high-mix low-volume buyer requirements",
      },
      {
        id: "com-2",
        metric: "Sample Development Lead Time",
        supplierOffer: "7 working days",
        targetBenchmark: "Target: Under 3–5 working days",
        status: "Partial",
        points: 3,
        supplierComments: "Standard prototype 5-7 working days, expedited 3 days available on surcharge",
        auditorComments: "Conditional acceptance with 3-day fast-track SLA for critical buyer approvals",
      },
      {
        id: "com-3",
        metric: "Bulk Production Lead Time",
        supplierOffer: "10- 14 working days",
        targetBenchmark: "Target: Under 10–14 working days",
        status: "Allow",
        points: 5,
        supplierComments: "Guaranteed 10-14 days dispatch ex-factory upon final artwork signoff",
        auditorComments: "Fully compliant with production cycle",
      },
      {
        id: "com-4",
        metric: "Daily Production Capacity",
        supplierOffer: "3 mil pcs of tags and labels",
        targetBenchmark: "Scalability evaluation for peak seasons",
        status: "Allow",
        points: 5,
        supplierComments: "Heidelberg 6-color offset line and flexo printing presses active 2 shifts",
        auditorComments: "Strong volume capacity for peak export seasons",
      },
      {
        id: "com-5",
        metric: "Standard Payment Terms",
        supplierOffer: "LC at 90 Days sight",
        targetBenchmark: "Target: LC at 120 Days sight or RTGS",
        status: "Partial",
        points: 3,
        supplierComments: "Offer LC at 90 days with option to extend to 120 days on annual volume rebate",
        auditorComments: "90 days sight approved by corporate treasury",
      },
      {
        id: "com-6",
        metric: "NDA / Confidentiality Signed",
        supplierOffer: "Signed and sealed bipartite corporate NDA submitted",
        targetBenchmark: "Must be finalized prior to tech-pack sharing",
        status: "Allow",
        points: 5,
        supplierComments: "Full mutual confidentiality agreement signed by Managing Director",
        auditorComments: "Legal vetting completed with zero exceptions",
      },
    ],
    supportingDocuments: [
      {
        id: "doc-1",
        name: "SEDEX_SMETA_Audit_Report_2026.pdf",
        type: "PDF Document",
        size: "2.4 MB",
        uploadDate: "2026-10-14",
      },
      {
        id: "doc-2",
        name: "OekoTex_Standard_100_Certificate.pdf",
        type: "PDF Document",
        size: "1.1 MB",
        uploadDate: "2026-10-14",
      },
      {
        id: "doc-3",
        name: "Trade_License_Registration_Copy.pdf",
        type: "PDF Document",
        size: "840 KB",
        uploadDate: "2026-10-14",
      },
      {
        id: "doc-4",
        name: "Bipartite_NDA_Executed.pdf",
        type: "PDF Document",
        size: "620 KB",
        uploadDate: "2026-10-14",
      },
    ],
    auditSummary: {
      totalCheckedPoints: 90,
      totalPassedPoints: 80, // 60 checklist + 20 commercial (5+3+5+5+3+5 - partial on sample/lead & payment)
      complianceScorePercent: 88.89,
      finalStatus: "APPROVED",
      auditorName: "A. K. M. Shamsuddin (Head of QA & Compliance)",
      auditExecutionDate: "2026-10-15",
    },
    invitationStatus: "Sent",
    invitationDate: "2026-10-12 14:30",
    invitationExpiryDate: "2026-11-12 23:59",
    submissionStatus: "Submitted",
    submissionDate: "2026-10-14 16:45",
    approvalStatus: "Approved",
    approvalDate: "2026-10-15 11:20",
    approverName: "Md. Rafiqul Islam (Chief Procurement Officer)",
    approverRemarks: "Excellent compliance track record and verified production capacity. Approved for vendor master integration.",
    createdAt: "2026-10-12 14:30",
    updatedAt: "2026-10-15 11:20",
  },
];

// -----------------------------------------------------------------------------
// WhatsApp Phone Number Normalizer
// -----------------------------------------------------------------------------
export function formatWhatsAppPhone(rawPhone?: string): string {
  if (!rawPhone) return "";
  const cleaned = rawPhone.trim();
  const digits = cleaned.replace(/\D/g, "");
  if (!digits) return "";

  // If already starts with Bangladesh country code 880 (e.g. 8801711234567)
  if (digits.startsWith("880") && digits.length >= 13) {
    return digits;
  }
  // If Bangladesh local mobile starting with 01 (11 digits, e.g. 01711234567)
  if (digits.startsWith("01") && digits.length === 11) {
    return `880${digits.substring(1)}`;
  }
  // If 10 digits starting with 1 (e.g. 1711234567)
  if (digits.startsWith("1") && digits.length === 10) {
    return `880${digits}`;
  }
  // If international call prefix 00 (e.g. 00880...)
  if (digits.startsWith("00")) {
    return digits.substring(2);
  }
  // General international number (already has country code, length >= 10, does not start with 0)
  if (digits.length >= 10 && !digits.startsWith("0")) {
    return digits;
  }
  // Return empty if local or unresolvable so WhatsApp opens contact picker without erroring
  return "";
}

export function isInvitationExpired(record: SupplierOnboardingRecord): boolean {
  if (!record.invitationExpiryDate) return false;
  try {
    const expiryTime = new Date(record.invitationExpiryDate.replace(" ", "T")).getTime();
    return !isNaN(expiryTime) && Date.now() > expiryTime;
  } catch {
    return false;
  }
}

// -----------------------------------------------------------------------------
// Local Storage Persistence Layer & Invitation Registry
// -----------------------------------------------------------------------------
export const ONBOARDING_STORAGE_KEY = "cripton_procurement_supplier_onboarding";
export const INVITATION_REGISTRY_KEY = "cripton_procurement_supplier_invitation_registry";

export interface SupplierInvitationRegistryEntry {
  token: string;
  url: string;
  supplierId: string;
  vendorCode: string;
  supplierName: string;
  invitationStatus: "Sent" | "Opened" | "In Progress" | "Submitted" | "Approved" | "Rejected";
  expiryDate: string;
  createdAt: string;
  updatedAt: string;
}

export function getStoredInvitationRegistry(): Record<string, SupplierInvitationRegistryEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(INVITATION_REGISTRY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

export function registerInvitationToken(entry: SupplierInvitationRegistryEntry): void {
  if (typeof window === "undefined" || !entry.token) return;
  try {
    const registry = getStoredInvitationRegistry();
    const cleanKey = entry.token.trim().toLowerCase();
    registry[cleanKey] = {
      ...entry,
      updatedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };
    localStorage.setItem(INVITATION_REGISTRY_KEY, JSON.stringify(registry));
    window.dispatchEvent(new Event("supplier_onboarding_updated"));
  } catch (e) {
    console.error("Error registering invitation token:", e);
  }
}

export function getInvitationByToken(token?: string): SupplierInvitationRegistryEntry | undefined {
  if (!token || typeof window === "undefined") return undefined;
  const cleanKey = decodeURIComponent(token).trim().toLowerCase().replace(/\/+$/, "");
  const registry = getStoredInvitationRegistry();
  return registry[cleanKey];
}

export function getStoredOnboardingRecords(): SupplierOnboardingRecord[] {
  if (typeof window === "undefined") return SEED_ONBOARDING_RECORDS;
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
    // Initialize storage if empty
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(SEED_ONBOARDING_RECORDS));
    return SEED_ONBOARDING_RECORDS;
  } catch (err) {
    console.error("Failed to read onboarding records from storage:", err);
    return SEED_ONBOARDING_RECORDS;
  }
}

export function setStoredOnboardingRecords(records: SupplierOnboardingRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(records));
    sessionStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(records));
    window.dispatchEvent(new Event("supplier_onboarding_updated"));
    try {
      window.dispatchEvent(new StorageEvent("storage", { key: ONBOARDING_STORAGE_KEY }));
    } catch {}
  } catch (err) {
    console.error("Failed to persist onboarding records to storage:", err);
  }
}

export function getOnboardingRecordByToken(token?: string): SupplierOnboardingRecord | undefined {
  if (!token) return undefined;
  const cleanToken = decodeURIComponent(token).trim().toLowerCase().replace(/\/+$/, "");
  const records = getStoredOnboardingRecords();

  // 1. Exact match by invitationToken
  const foundByToken = records.find(
    (r) => r.invitationToken && r.invitationToken.trim().toLowerCase() === cleanToken
  );
  if (foundByToken) return foundByToken;

  // 2. Lookup in dedicated Invitation Registry
  if (typeof window !== "undefined") {
    try {
      const reg = getInvitationByToken(cleanToken);
      if (reg) {
        // Find existing record for this supplier
        const existingRec = records.find(
          (r) =>
            (reg.supplierId && r.supplierId?.toLowerCase() === reg.supplierId.toLowerCase()) ||
            (reg.vendorCode && r.vendorCode?.toLowerCase() === reg.vendorCode.toLowerCase())
        );
        if (existingRec) {
          existingRec.invitationToken = reg.token;
          saveOnboardingRecord(existingRec);
          return existingRec;
        }

        // Check proc_suppliers_v2 to reconstruct
        const rawSuppliers = localStorage.getItem("proc_suppliers_v2");
        if (rawSuppliers) {
          const parsedSuppliers = JSON.parse(rawSuppliers);
          if (Array.isArray(parsedSuppliers)) {
            const sup = parsedSuppliers.find(
              (s: any) =>
                (reg.supplierId && s.id && s.id.toLowerCase() === reg.supplierId.toLowerCase()) ||
                (reg.vendorCode && s.vendorCode && s.vendorCode.toLowerCase() === reg.vendorCode.toLowerCase())
            );
            if (sup) {
              const newRecord = createOnboardingInvitation({
                ...sup,
                yearsInGarmentIndustry: sup.yearsInGarmentIndustry || "5+ Years",
              });
              newRecord.invitationToken = reg.token;
              saveOnboardingRecord(newRecord);
              return newRecord;
            }
          }
        }
      }
    } catch (e) {
      console.error("Error resolving invitation from registry:", e);
    }
  }

  // 3. Fallback: check proc_suppliers_v2 in localStorage by onboardingToken
  if (typeof window !== "undefined") {
    try {
      const rawSuppliers = localStorage.getItem("proc_suppliers_v2");
      if (rawSuppliers) {
        const parsedSuppliers = JSON.parse(rawSuppliers);
        if (Array.isArray(parsedSuppliers)) {
          const matchedSupplier = parsedSuppliers.find(
            (s: any) =>
              s.onboardingToken && s.onboardingToken.trim().toLowerCase() === cleanToken
          );
          if (matchedSupplier) {
            // Find existing record for this supplier
            const existingForSupplier = records.find(
              (r) =>
                (matchedSupplier.id && r.supplierId?.toLowerCase() === matchedSupplier.id.toLowerCase()) ||
                (matchedSupplier.vendorCode && r.vendorCode?.toLowerCase() === matchedSupplier.vendorCode.toLowerCase())
            );
            if (existingForSupplier) {
              existingForSupplier.invitationToken = matchedSupplier.onboardingToken;
              saveOnboardingRecord(existingForSupplier);
              return existingForSupplier;
            }
            const newRecord = createOnboardingInvitation({
              ...matchedSupplier,
              yearsInGarmentIndustry: matchedSupplier.yearsInGarmentIndustry || "5+ Years",
            });
            newRecord.invitationToken = cleanToken;
            saveOnboardingRecord(newRecord);
            return newRecord;
          }
        }
      }
    } catch (e) {
      console.error("Error matching supplier for token:", e);
    }
  }

  // 4. Fallback for legacy direct record ID
  const foundById = records.find((r) => r.id && r.id.toLowerCase() === cleanToken);
  if (foundById) return foundById;

  return undefined;
}

export function getOnboardingRecordForSupplier(
  supplierOrId?: any
): SupplierOnboardingRecord | undefined {
  if (!supplierOrId) return undefined;
  const records = getStoredOnboardingRecords();

  if (typeof supplierOrId === "string") {
    const clean = supplierOrId.trim().toLowerCase();
    // 1. By direct token
    const byToken = records.find((r) => r.invitationToken?.toLowerCase().trim() === clean);
    if (byToken) return byToken;
    // 2. By ID
    const byId = records.find((r) => r.id?.toLowerCase().trim() === clean || r.supplierId?.toLowerCase().trim() === clean);
    if (byId) return byId;
    // 3. By vendorCode
    const byCode = records.find((r) => r.vendorCode?.toLowerCase().trim() === clean);
    if (byCode) return byCode;
    return undefined;
  }

  const s = supplierOrId;
  // 1. By direct onboardingToken (highest precedence & exact match)
  if (s.onboardingToken) {
    const tokenClean = String(s.onboardingToken).trim().toLowerCase();
    const found = records.find((r) => r.invitationToken?.toLowerCase().trim() === tokenClean);
    if (found) return found;
    // Auto-heal and persist if token was assigned to supplier
    try {
      const newRec = createOnboardingInvitation({
        ...s,
        yearsInGarmentIndustry: s.yearsInGarmentIndustry || "5+ Years",
      });
      newRec.invitationToken = String(s.onboardingToken).trim();
      saveOnboardingRecord(newRec);
      return newRec;
    } catch {}
  }

  // 2. By onboardingRecordId
  if (s.onboardingRecordId) {
    const idClean = String(s.onboardingRecordId).trim().toLowerCase();
    const found = records.find((r) => r.id?.toLowerCase().trim() === idClean);
    if (found) return found;
  }

  // 3. By supplier id (ensures strict 1-to-1 supplier mapping)
  if (s.id) {
    const sIdClean = String(s.id).trim().toLowerCase();
    const found = records.find(
      (r) => r.supplierId?.toLowerCase().trim() === sIdClean || r.id?.toLowerCase().trim() === sIdClean
    );
    if (found) return found;
  }

  // 4. By vendorCode
  if (s.vendorCode) {
    const codeClean = String(s.vendorCode).trim().toLowerCase();
    const found = records.find((r) => r.vendorCode?.toLowerCase().trim() === codeClean);
    if (found) return found;
  }

  return undefined;
}

export function getOnboardingRecordBySupplierId(supplierIdOrSupplier: any): SupplierOnboardingRecord | undefined {
  return getOnboardingRecordForSupplier(supplierIdOrSupplier);
}

export function syncOnboardingWithProcurementSuppliers(onb: SupplierOnboardingRecord): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem("proc_suppliers_v2");
    let suppliers: any[] = [];
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) suppliers = parsed;
      } catch {}
    }

    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const onboardingUrl = onb.invitationToken ? `${origin}/supplier-onboarding/invitation/${onb.invitationToken}` : "";

    let modified = false;
    const updatedSuppliers = suppliers.map((s: any) => {
      const matchById = onb.supplierId && s.id && s.id.toLowerCase() === onb.supplierId.toLowerCase();
      const matchByCode = onb.vendorCode && s.vendorCode && s.vendorCode.toLowerCase() === onb.vendorCode.toLowerCase();
      const matchByToken = s.onboardingToken && onb.invitationToken && s.onboardingToken.toLowerCase() === onb.invitationToken.toLowerCase();

      if (matchById || matchByCode || matchByToken) {
        modified = true;
        return {
          ...s,
          onboardingToken: onb.invitationToken,
          onboardingRecordId: onb.id,
          onboardingStatus: onb.approvalStatus === "Approved" ? "Approved" : onb.approvalStatus === "Rejected" ? "Rejected" : onb.submissionStatus === "Submitted" ? "Pending Approval" : "Pending",
          onboardingUrl,
          approvalStatus: onb.approvalStatus === "Approved" ? "Approved" : s.approvalStatus,
          status: onb.approvalStatus === "Approved" ? "Active" : s.status,
        };
      }
      return s;
    });

    if (!modified && onb.vendorProfile?.supplierName) {
      const newSup: any = {
        id: onb.supplierId || `sup-${Date.now()}`,
        vendorCode: onb.vendorCode || `SUP-${Date.now()}`,
        vendorName: onb.vendorProfile.supplierName,
        supplierName: onb.vendorProfile.supplierName,
        vendorCategory: onb.vendorProfile.vendorCategory || onb.vendorProfile.accessoryCategoryType || "General",
        address: onb.vendorProfile.factoryLocation || "",
        contactPersonName: onb.vendorProfile.primaryContactPerson || "",
        designation: onb.vendorProfile.designation || "",
        mobileNumber: onb.vendorProfile.contactNo || "",
        emailAddress: onb.vendorProfile.contactEmail || "",
        tradeLicenseNo: onb.vendorProfile.tradeLicenseNo || "",
        tin: onb.vendorProfile.tin || "",
        country: "Bangladesh",
        localForeignStatus: "Local",
        status: onb.approvalStatus === "Approved" ? "Active" : "Active",
        createDate: onb.createdAt?.split(" ")[0] || new Date().toISOString().split("T")[0],
        onboardingToken: onb.invitationToken,
        onboardingRecordId: onb.id,
        onboardingStatus: onb.approvalStatus === "Approved" ? "Approved" : onb.approvalStatus === "Rejected" ? "Rejected" : onb.submissionStatus === "Submitted" ? "Pending Approval" : "Pending",
        onboardingUrl,
      };
      updatedSuppliers.unshift(newSup);
      modified = true;
    }

    if (modified) {
      localStorage.setItem("proc_suppliers_v2", JSON.stringify(updatedSuppliers));
      window.dispatchEvent(new Event("proc_suppliers_updated"));
    }
  } catch (e) {
    console.error("Error syncing onboarding with suppliers:", e);
  }
}

export function saveOnboardingRecord(record: SupplierOnboardingRecord): SupplierOnboardingRecord {
  const records = getStoredOnboardingRecords();
  const cleanToken = record.invitationToken?.toLowerCase().trim();
  const cleanId = record.id?.toLowerCase().trim();
  const cleanSupId = record.supplierId?.toLowerCase().trim();

  const index = records.findIndex((r) => {
    if (cleanToken && r.invitationToken?.toLowerCase().trim() === cleanToken) return true;
    if (cleanId && r.id?.toLowerCase().trim() === cleanId) return true;
    if (cleanSupId && r.supplierId && r.supplierId.toLowerCase().trim() === cleanSupId) return true;
    return false;
  });

  const timestamp = new Date().toISOString().replace("T", " ").substring(0, 16);
  const toSave: SupplierOnboardingRecord = {
    ...record,
    updatedAt: timestamp,
    createdAt: record.createdAt || timestamp,
  };

  if (index >= 0) {
    records[index] = toSave;
  } else {
    records.unshift(toSave);
  }

  setStoredOnboardingRecords(records);

  // Register in dedicated Invitation Registry for fast lookup & persistence
  if (toSave.invitationToken) {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    registerInvitationToken({
      token: toSave.invitationToken,
      url: `${origin}/supplier-onboarding/invitation/${toSave.invitationToken}`,
      supplierId: toSave.supplierId,
      vendorCode: toSave.vendorCode,
      supplierName: toSave.vendorProfile?.supplierName || "Supplier",
      invitationStatus: (toSave.submissionStatus === "Submitted" ? "Submitted" : toSave.invitationStatus || "Sent") as any,
      expiryDate: toSave.invitationExpiryDate,
      createdAt: toSave.createdAt,
      updatedAt: toSave.updatedAt,
    });
  }

  syncOnboardingWithProcurementSuppliers(toSave);
  return toSave;
}

export function updateOnboardingRecord(
  idOrToken: string,
  updates: Partial<SupplierOnboardingRecord>
): SupplierOnboardingRecord | undefined {
  const records = getStoredOnboardingRecords();
  const clean = idOrToken.trim().toLowerCase();
  const index = records.findIndex(
    (r) =>
      r.invitationToken.toLowerCase() === clean ||
      r.id.toLowerCase() === clean ||
      r.supplierId.toLowerCase() === clean ||
      r.vendorCode.toLowerCase() === clean
  );
  if (index < 0) return undefined;

  const existing = records[index];
  const updated: SupplierOnboardingRecord = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
  };

  // Recalculate summary if checklist or commercials are modified
  if (updates.auditChecklist || updates.commercialTerms) {
    const checklist = updates.auditChecklist || existing.auditChecklist;
    const commercials = updates.commercialTerms || existing.commercialTerms;
    updated.auditSummary = calculateAuditSummary(
      checklist,
      commercials,
      updated.auditSummary?.auditorName,
      updated.auditSummary?.auditExecutionDate
    );
  }

  records[index] = updated;
  setStoredOnboardingRecords(records);

  if (updated.invitationToken) {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    registerInvitationToken({
      token: updated.invitationToken,
      url: `${origin}/supplier-onboarding/invitation/${updated.invitationToken}`,
      supplierId: updated.supplierId,
      vendorCode: updated.vendorCode,
      supplierName: updated.vendorProfile?.supplierName || "Supplier",
      invitationStatus: (updated.submissionStatus === "Submitted" ? "Submitted" : updated.invitationStatus || "Sent") as any,
      expiryDate: updated.invitationExpiryDate,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    });
  }

  return updated;
}

// -----------------------------------------------------------------------------
// Generator: Create Onboarding Invitation from Supplier Creation
// -----------------------------------------------------------------------------
export function createOnboardingInvitation(supplierData: {
  id?: string;
  vendorCode?: string;
  vendorName: string;
  companyName?: string;
  address?: string;
  contactPersonName?: string;
  designation?: string;
  mobileNumber?: string;
  emailAddress?: string;
  vendorCategory?: string;
  tradeLicenseNo?: string;
  tin?: string;
  yearsInGarmentIndustry?: string;
}): SupplierOnboardingRecord {
  const token = `onb-tok-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date();
  const expiry = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days validity

  const checklist = createBlankChecklist();
  const commercials = createBlankCommercials();
  const summary = calculateAuditSummary(checklist, commercials);

  const supplierId = supplierData.id || `sup-${Date.now()}`;
  const vendorCode = supplierData.vendorCode || `SUP-${Math.floor(100 + Math.random() * 900)}`;

  const record: SupplierOnboardingRecord = {
    id: `onb-${Date.now()}`,
    invitationToken: token,
    supplierId: supplierId,
    vendorCode: vendorCode,
    companyName: supplierData.companyName || "Pakiza Knit Composite Ltd",
    vendorProfile: {
      supplierName: supplierData.vendorName,
      factoryLocation: supplierData.address || "Factory premises, Bangladesh",
      primaryContactPerson: supplierData.contactPersonName || "Account Representative",
      designation: supplierData.designation || "Manager - Marketing & Supply",
      contactNo: supplierData.mobileNumber || "",
      contactEmail: supplierData.emailAddress || "",
      accessoryCategoryType: supplierData.vendorCategory || "General Accessories",
      vendorCategory: supplierData.vendorCategory || "General Accessories",
      tradeLicenseNo: supplierData.tradeLicenseNo || "",
      tin: supplierData.tin || "",
      yearsInGarmentIndustry: supplierData.yearsInGarmentIndustry || "5+ Years",
    },
    auditChecklist: checklist,
    commercialTerms: commercials,
    supportingDocuments: [],
    auditSummary: summary,
    invitationStatus: "Sent",
    invitationDate: now.toISOString().replace("T", " ").substring(0, 16),
    invitationExpiryDate: expiry.toISOString().replace("T", " ").substring(0, 16),
    submissionStatus: "Draft",
    approvalStatus: "Pending",
    createdAt: now.toISOString().replace("T", " ").substring(0, 16),
    updatedAt: now.toISOString().replace("T", " ").substring(0, 16),
  };

  saveOnboardingRecord(record);
  return record;
}
