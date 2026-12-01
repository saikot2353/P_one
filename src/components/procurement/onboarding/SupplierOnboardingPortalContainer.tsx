// src/components/procurement/onboarding/SupplierOnboardingPortalContainer.tsx
// Standalone Supplier-Facing Onboarding Portal for Compliance Audit & Commercial Evaluation
// Redesigned with Premium Enterprise SaaS UI/UX, Grouped Checkpoint Categories, Inline Attachments, and Full Responsiveness

import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  ShieldCheck,
  Building,
  CheckCircle2,
  AlertTriangle,
  Upload,
  FileText,
  Save,
  Send,
  Printer,
  Calendar,
  User,
  Phone,
  Mail,
  Award,
  Layers,
  Clock,
  Check,
  X,
  FileCheck,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  RotateCcw,
  Paperclip,
  Search,
  ChevronDown,
  Trash2,
  ExternalLink,
  Briefcase,
} from "lucide-react";
import { toast } from "sonner";
import {
  SupplierOnboardingRecord,
  AuditChecklistItem,
  OperationalCommercialItem,
  ChecklistStatus,
  CommercialStatus,
  OnboardingDocument,
  getOnboardingRecordByToken,
  saveOnboardingRecord,
  getChecklistPoints,
  getCommercialPoints,
  calculateAuditSummary,
  isInvitationExpired,
} from "@/lib/supplier-onboarding-data";
import {
  DEFAULT_VENDOR_CATEGORIES,
  VendorCategory,
  getStoredData,
} from "@/lib/procurement-master-data";

interface SupplierOnboardingPortalContainerProps {
  initialToken?: string;
}

type ActivePortalTab = "profile" | "checklist" | "commercial";

const CHECKLIST_CATEGORIES = [
  "Legal & Compliance",
  "Quality Assurance",
  "Lab & Physical Tests",
  "Operations & Supply",
] as const;

export function SupplierOnboardingPortalContainer({
  initialToken,
}: SupplierOnboardingPortalContainerProps) {
  // Resolve effective token from prop, browser pathname, or query parameters
  const effectiveToken = useMemo(() => {
    if (initialToken && initialToken !== "$invitationToken" && !initialToken.startsWith(":")) {
      return decodeURIComponent(initialToken).trim();
    }
    if (typeof window !== "undefined") {
      const path = window.location.pathname;
      const match = path.match(/\/supplier-onboarding\/invitation\/([^/?#]+)/i);
      if (match && match[1] && match[1] !== "$invitationToken") {
        return decodeURIComponent(match[1]).trim();
      }
      const urlParams = new URLSearchParams(window.location.search);
      const qToken = urlParams.get("token") || urlParams.get("invitationToken");
      if (qToken) return decodeURIComponent(qToken).trim();
    }
    return initialToken && initialToken !== "$invitationToken" ? initialToken.trim() : "";
  }, [initialToken]);

  const [isHydrated, setIsHydrated] = useState(false);

  const [record, setRecord] = useState<SupplierOnboardingRecord | null>(() => {
    if (!effectiveToken) return null;
    return getOnboardingRecordByToken(effectiveToken) || null;
  });

  const [activeTab, setActiveTab] = useState<ActivePortalTab>("profile");

  // Editable local state
  const [profile, setProfile] = useState(record?.vendorProfile);
  const [checklist, setChecklist] = useState<AuditChecklistItem[]>(
    record?.auditChecklist || []
  );
  const [commercials, setCommercials] = useState<OperationalCommercialItem[]>(
    record?.commercialTerms || []
  );
  const [documents, setDocuments] = useState<OnboardingDocument[]>(
    record?.supportingDocuments || []
  );

  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(
    record?.submissionStatus === "Submitted"
  );
  const isReadOnly =
    (record?.submissionStatus === "Submitted" && record?.approvalStatus !== "Revision Requested") ||
    record?.approvalStatus === "Approved" ||
    record?.approvalStatus === "Rejected";

  // Category Multi-Select State for Vendor Profile
  const [vendorCategories] = useState<VendorCategory[]>(() =>
    getStoredData("proc_vendor_categories", DEFAULT_VENDOR_CATEGORIES)
  );
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState("");
  const categoryDropdownRef = useRef<HTMLDivElement>(null);

  // Hidden file inputs for Trade License, TIN, and Checkpoint attachments
  const tradeLicenseInputRef = useRef<HTMLInputElement>(null);
  const tinInputRef = useRef<HTMLInputElement>(null);
  const checkpointInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // Close category dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(e.target as Node)
      ) {
        setCategoryDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Check if invitation is expired
  const isExpired = useMemo(() => {
    return record ? isInvitationExpired(record) : false;
  }, [record]);

  // Client-side hydration and token validation
  useEffect(() => {
    setIsHydrated(true);
    if (effectiveToken) {
      const found = getOnboardingRecordByToken(effectiveToken);
      if (found) {
        setRecord(found);
        setProfile(found.vendorProfile);
        setChecklist(found.auditChecklist || []);
        setCommercials(found.commercialTerms || []);
        setDocuments(found.supportingDocuments || []);
        setIsSubmittedSuccess(found.submissionStatus === "Submitted");
      }
    }
  }, [effectiveToken]);

  // Recalculate summary dynamically
  const liveSummary = useMemo(() => {
    return calculateAuditSummary(checklist, commercials, record?.auditSummary?.auditorName);
  }, [checklist, commercials, record?.auditSummary?.auditorName]);

  // Current category values for profile multi-select (must be called unconditionally before early returns)
  const currentCategories = useMemo(() => {
    if (!profile) return [];
    const val = profile.vendorCategory || profile.accessoryCategoryType || "";
    return val ? val.split(",").map((s) => s.trim()).filter(Boolean) : [];
  }, [profile?.vendorCategory, profile?.accessoryCategoryType]);

  const handleToggleCategory = (categoryName: string) => {
    if (isReadOnly || !profile) return;
    let next: string[];
    if (currentCategories.includes(categoryName)) {
      next = currentCategories.filter((c) => c !== categoryName);
    } else {
      next = [...currentCategories, categoryName];
    }
    const joined = next.join(", ");
    setProfile({
      ...profile,
      vendorCategory: joined,
      accessoryCategoryType: joined,
    });
  };

  // 1. Initial hydration loader: prevent flashing "Invalid Onboarding Link" on initial load
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center space-y-4 animate-in fade-in duration-200">
          <div className="size-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="size-7" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Verifying Supplier Invitation...
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Connecting to Pakiza Group Supplier Compliance Portal and validating security token.
          </p>
        </div>
      </div>
    );
  }

  // 2. Display dedicated Expired screen if beyond 30-day validity and not yet submitted
  if (record && profile && isExpired && record.submissionStatus !== "Submitted") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-amber-200 p-8 text-center space-y-4">
          <div className="size-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Clock className="size-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Onboarding Invitation Expired
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            The onboarding invitation link for <strong>{profile.supplierName}</strong> expired on{" "}
            <strong>{record.invitationExpiryDate}</strong>. Submissions can no longer be accepted through this link.
          </p>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left text-[11px] space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Supplier:</span>
              <span className="font-bold text-slate-800">{profile.supplierName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Vendor Code:</span>
              <span className="font-mono text-slate-700">{record.vendorCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Validity Ended:</span>
              <span className="font-mono text-rose-600">{record.invitationExpiryDate}</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Please contact the Pakiza Procurement Department to request a renewed assessment link.
          </p>
          <div className="pt-2">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Check Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Invalid or unassigned token screen
  if (!record || !profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center space-y-4">
          <div className="size-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="size-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Invalid Onboarding Link
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            The supplier onboarding invitation token is invalid or unassigned. Please check the invitation URL or contact Pakiza Group Procurement &amp; Compliance Team.
          </p>
          {effectiveToken && (
            <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-mono text-slate-600 break-all">
              Token: {effectiveToken}
            </div>
          )}
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Retry Access
            </button>
            <a
              href="/procurement-master-data"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition inline-block"
            >
              Go to Procurement
            </a>
          </div>
        </div>
      </div>
    );
  }

  // --- Handlers for Checklist ---
  const handleChecklistStatusChange = (id: string, newStatus: ChecklistStatus) => {
    if (isReadOnly) return;
    const pts = getChecklistPoints(newStatus);
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus, points: pts } : item))
    );
  };

  const handleChecklistCommentsChange = (id: string, comments: string) => {
    if (isReadOnly) return;
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, supplierComments: comments } : item))
    );
  };

  // Checkpoint Attachment Handlers
  const handleCheckpointFileUpload = (
    checkpointId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (isReadOnly || !e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const newDoc: OnboardingDocument = {
      id: `doc-chk-${Date.now()}`,
      name: file.name,
      type: file.type || "Document",
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      uploadDate: new Date().toISOString().split("T")[0],
    };

    setChecklist((prev) =>
      prev.map((item) => (item.id === checkpointId ? { ...item, attachment: newDoc } : item))
    );
    setDocuments((prev) => [newDoc, ...prev.filter((d) => d.id !== newDoc.id)]);
    toast.success(`Attached "${file.name}" to checkpoint!`);
    e.target.value = "";
  };

  const handleRemoveCheckpointAttachment = (checkpointId: string) => {
    if (isReadOnly) return;
    setChecklist((prev) =>
      prev.map((item) => {
        if (item.id === checkpointId) {
          const { attachment, ...rest } = item;
          return rest;
        }
        return item;
      })
    );
    toast.info("Attachment removed from checkpoint.");
  };

  // --- Trade License & TIN Attachment Handlers ---
  const handleTradeLicenseUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly || !e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const newDoc: OnboardingDocument = {
      id: `doc-tl-${Date.now()}`,
      name: file.name,
      type: file.type || "Trade License Document",
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      uploadDate: new Date().toISOString().split("T")[0],
    };
    setProfile((prev) => (prev ? { ...prev, tradeLicenseAttachment: newDoc } : prev));
    setDocuments((prev) => [newDoc, ...prev.filter((d) => d.id !== newDoc.id)]);
    toast.success(`Trade License "${file.name}" attached successfully!`);
    e.target.value = "";
  };

  const handleRemoveTradeLicenseAttachment = () => {
    if (isReadOnly) return;
    setProfile((prev) => {
      if (!prev) return prev;
      const { tradeLicenseAttachment, ...rest } = prev;
      return rest;
    });
    toast.info("Trade License attachment removed.");
  };

  const handleTinUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly || !e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const newDoc: OnboardingDocument = {
      id: `doc-tin-${Date.now()}`,
      name: file.name,
      type: file.type || "TIN Certificate",
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      uploadDate: new Date().toISOString().split("T")[0],
    };
    setProfile((prev) => (prev ? { ...prev, tinAttachment: newDoc } : prev));
    setDocuments((prev) => [newDoc, ...prev.filter((d) => d.id !== newDoc.id)]);
    toast.success(`TIN Certificate "${file.name}" attached successfully!`);
    e.target.value = "";
  };

  const handleRemoveTinAttachment = () => {
    if (isReadOnly) return;
    setProfile((prev) => {
      if (!prev) return prev;
      const { tinAttachment, ...rest } = prev;
      return rest;
    });
    toast.info("TIN Certificate attachment removed.");
  };

  // --- Handlers for Commercials ---
  const handleCommercialStatusChange = (id: string, newStatus: CommercialStatus) => {
    if (isReadOnly) return;
    const pts = getCommercialPoints(newStatus);
    setCommercials((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus, points: pts } : item))
    );
  };

  const handleCommercialOfferChange = (id: string, offer: string) => {
    if (isReadOnly) return;
    setCommercials((prev) =>
      prev.map((item) => (item.id === id ? { ...item, supplierOffer: offer } : item))
    );
  };

  const handleCommercialCommentsChange = (id: string, comments: string) => {
    if (isReadOnly) return;
    setCommercials((prev) =>
      prev.map((item) => (item.id === id ? { ...item, supplierComments: comments } : item))
    );
  };

  // Save Draft
  const handleSaveDraft = () => {
    const updated: SupplierOnboardingRecord = {
      ...record,
      vendorProfile: profile,
      auditChecklist: checklist,
      commercialTerms: commercials,
      supportingDocuments: documents,
      auditSummary: liveSummary,
      submissionStatus: "Draft",
      approvalStatus: record?.approvalStatus || "Pending",
    };
    saveOnboardingRecord(updated);
    setRecord(updated);
    toast.success("Onboarding assessment draft saved successfully!");
  };

  // Final Submit
  const handleSubmitAssessment = () => {
    if (!profile.supplierName.trim()) {
      toast.error("Supplier Name is required.");
      setActiveTab("profile");
      return;
    }
    if (!profile.primaryContactPerson.trim()) {
      toast.error("Contact Person Name is required.");
      setActiveTab("profile");
      return;
    }
    if (!profile.contactNo.trim()) {
      toast.error("Contact Phone Number is required.");
      setActiveTab("profile");
      return;
    }

    const updated: SupplierOnboardingRecord = {
      ...record,
      vendorProfile: profile,
      auditChecklist: checklist,
      commercialTerms: commercials,
      supportingDocuments: documents,
      auditSummary: liveSummary,
      submissionStatus: "Submitted",
      submissionDate: new Date().toISOString().replace("T", " ").substring(0, 16),
      approvalStatus: "Pending",
    };

    saveOnboardingRecord(updated);
    setRecord(updated);
    setIsSubmittedSuccess(true);
    toast.success("Supplier Onboarding Assessment submitted successfully for review!");
  };

  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-800 font-sans pb-28 antialiased">
      {/* Top Navigation Brand Header - Full Responsive SaaS Toolbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-[1560px] w-full mx-auto px-4 sm:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="size-11 rounded-xl bg-gradient-to-tr from-[#9f1239] via-rose-700 to-rose-600 text-white flex items-center justify-center font-black shadow-xs tracking-tight text-sm">
              PAK
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-tight text-slate-900">
                  Pakiza Group • Central Procurement &amp; Supply Chain Division
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200/80">
                  Supplier Assessment Portal
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5">
                Supplier Onboarding &amp; Compliance Assessment
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {/* Live Score Counter Pill */}
            <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/90 px-3.5 py-1.5 rounded-xl shadow-2xs">
              <Award className="size-4 text-emerald-600 shrink-0" />
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block leading-tight">
                  Compliance Score
                </span>
                <span className="font-mono font-black text-xs text-slate-900">
                  {liveSummary.complianceScorePercent}%{" "}
                  <span className="text-slate-500 font-medium">
                    ({liveSummary.totalPassedPoints}/{liveSummary.totalCheckedPoints} pts)
                  </span>
                </span>
              </div>
              <span
                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                  liveSummary.finalStatus === "APPROVED"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {liveSummary.finalStatus}
              </span>
            </div>

            {/* Print button */}
            <button
              type="button"
              onClick={() => window.print()}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition shadow-2xs cursor-pointer"
              title="Print Assessment Dossier"
            >
              <Printer className="size-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container - Fully Responsive across Laptop & Desktop Displays */}
      <main className="max-w-[1560px] w-full mx-auto px-4 sm:px-8 pt-6 space-y-6">
        {/* Rejection Permanent Notice */}
        {record.approvalStatus === "Rejected" && (
          <div className="p-4 rounded-2xl bg-rose-50/90 border border-rose-300/80 text-rose-950 flex items-start gap-3 shadow-2xs">
            <X className="size-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-xs">Onboarding Application Rejected:</h4>
              <p className="text-xs text-rose-900 leading-relaxed">
                This supplier onboarding assessment has been reviewed and marked as Rejected by the Central Procurement Authority. Further submissions or revisions are permanently locked.
              </p>
              {record.approverRemarks && (
                <p className="text-[11px] font-mono text-rose-800 bg-rose-100/60 p-2 rounded-lg border border-rose-200/60 mt-1">
                  <strong>Authority Remarks:</strong> {record.approverRemarks}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Approval Notice */}
        {record.approvalStatus === "Approved" && (
          <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-300/80 text-emerald-950 flex items-start gap-3 shadow-2xs">
            <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-xs">Onboarding Application Approved:</h4>
              <p className="text-xs text-emerald-900 leading-relaxed">
                Congratulations! This supplier has been verified, approved, and authorized for Central Procurement Master Data integration.
              </p>
              {record.approverRemarks && (
                <p className="text-[11px] font-mono text-emerald-800 bg-emerald-100/60 p-2 rounded-lg border border-emerald-200/60 mt-1">
                  <strong>Approval Notes:</strong> {record.approverRemarks}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Revision Requested Notice */}
        {record.approvalStatus === "Revision Requested" && (
          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300/80 text-amber-950 flex items-start gap-3 shadow-2xs">
            <RotateCcw className="size-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs">Revision Requested by Compliance Authority:</h4>
              <p className="text-xs text-amber-900 mt-0.5 leading-relaxed">
                {record.revisionNotes ||
                  "Please update the indicated checkpoints and commercial lead times, then re-submit the assessment."}
              </p>
            </div>
          </div>
        )}

        {/* Submission Success Alert */}
        {isSubmittedSuccess && !isReadOnly && (
          <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-300/80 text-emerald-950 flex items-start gap-3 shadow-2xs">
            <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-xs">Assessment Successfully Submitted</h4>
              <p className="text-xs text-emerald-800 mt-0.5">
                Submitted on <strong>{record.submissionDate}</strong>. The assessment is currently under review by the Central Procurement Quality Assurance board.
              </p>
            </div>
          </div>
        )}

        {/* Tab Navigation - No alphabetical prefix labels */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200/90 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === "profile"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/80"
            }`}
          >
            <Building className="size-4" />
            <span>Vendor Profile &amp; Overview</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("checklist")}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === "checklist"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/80"
            }`}
          >
            <ShieldCheck className="size-4" />
            <span>Audit Checklist &amp; Scoring Matrix</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                activeTab === "checklist"
                  ? "bg-slate-800 text-slate-200"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {checklist.reduce((s, c) => s + (c.points || 0), 0)}/60 pts
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("commercial")}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === "commercial"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/80"
            }`}
          >
            <TrendingUp className="size-4" />
            <span>Operational &amp; Commercial Terms</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                activeTab === "commercial"
                  ? "bg-slate-800 text-slate-200"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {commercials.reduce((s, c) => s + (c.points || 0), 0)}/30 pts
            </span>
          </button>
        </div>

        {/* ===================================================================== */}
        {/* SECTION 1: VENDOR PROFILE & OVERVIEW */}
        {/* ===================================================================== */}
        {activeTab === "profile" && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Vendor Profile &amp; Overview
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Verify manufacturer registration, corporate contact details, and garment industry credentials.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 text-xs">
              {/* Supplier Name */}
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1.5">
                  Supplier Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={profile.supplierName}
                  onChange={(e) => setProfile({ ...profile, supplierName: e.target.value })}
                  placeholder="e.g. Apex Textile Chemical & Dyestuffs Ltd"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Primary Contact Person */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Primary Contact Person <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={profile.primaryContactPerson}
                  onChange={(e) => setProfile({ ...profile, primaryContactPerson: e.target.value })}
                  placeholder="Account Manager / Sales Director"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Designation */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Designation</label>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={profile.designation}
                  onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                  placeholder="e.g. Head of Commercial / Marketing"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Contact No. */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Contact No. <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={profile.contactNo}
                  onChange={(e) => setProfile({ ...profile, contactNo: e.target.value })}
                  placeholder="+880 17XX-XXXXXX"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Contact Email */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Contact Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  disabled={isReadOnly}
                  value={profile.contactEmail}
                  onChange={(e) => setProfile({ ...profile, contactEmail: e.target.value })}
                  placeholder="commercial@supplier.com"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Factory Location / Address */}
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1.5">
                  Factory Location / Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={profile.factoryLocation}
                  onChange={(e) => setProfile({ ...profile, factoryLocation: e.target.value })}
                  placeholder="Street, City, Industrial Area, District"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Vendor Category - Multi-Selection Dropdown matching Supplier/Vendor Form */}
              <div className="sm:col-span-2 relative" ref={categoryDropdownRef}>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Vendor Category
                </label>

                {/* Selected Category Tags Box */}
                <div
                  onClick={() => !isReadOnly && setCategoryDropdownOpen((prev) => !prev)}
                  className={`min-h-10 p-2 rounded-xl border border-slate-200 bg-white text-xs font-medium flex flex-wrap items-center gap-1.5 transition ${
                    isReadOnly
                      ? "bg-slate-50 cursor-default"
                      : "cursor-pointer hover:border-slate-300 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500"
                  }`}
                >
                  {currentCategories.length === 0 ? (
                    <span className="text-slate-400 text-xs px-1">Select Vendor Categories...</span>
                  ) : (
                    currentCategories.map((catName) => (
                      <span
                        key={catName}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold"
                      >
                        {catName}
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCategory(catName);
                            }}
                            className="hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </span>
                    ))
                  )}
                  {!isReadOnly && (
                    <ChevronDown className="size-3.5 text-slate-400 ml-auto shrink-0 mr-1" />
                  )}
                </div>

                {/* Multi-Select Menu Popup */}
                {categoryDropdownOpen && !isReadOnly && (
                  <div className="absolute z-50 left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl p-2.5 space-y-2 max-h-60 flex flex-col">
                    <div className="relative shrink-0">
                      <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        autoFocus
                        value={categorySearchQuery}
                        onChange={(e) => setCategorySearchQuery(e.target.value)}
                        placeholder="Search categories..."
                        className="w-full pl-8 pr-3 h-8 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div className="overflow-y-auto flex-1 divide-y divide-slate-100 pr-0.5">
                      {vendorCategories
                        .filter(
                          (vc) =>
                            !categorySearchQuery.trim() ||
                            vc.categoryName
                              .toLowerCase()
                              .includes(categorySearchQuery.toLowerCase())
                        )
                        .map((vc) => {
                          const isSelected = currentCategories.includes(vc.categoryName);
                          return (
                            <button
                              type="button"
                              key={vc.id}
                              onClick={() => handleToggleCategory(vc.categoryName)}
                              className={`w-full py-2 px-2.5 rounded-lg text-xs font-medium text-left flex items-center justify-between hover:bg-slate-50 transition cursor-pointer ${
                                isSelected ? "bg-blue-50/70 text-blue-700 font-bold" : "text-slate-700"
                              }`}
                            >
                              <span>{vc.categoryName}</span>
                              {isSelected && <Check className="size-3.5 text-blue-600 shrink-0" />}
                            </button>
                          );
                        })}
                    </div>
                    <div className="pt-1.5 border-t border-slate-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setCategoryDropdownOpen(false)}
                        className="px-3 py-1 text-[11px] font-bold rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Trade License / Reg Number with Inline Attachment */}
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1.5">
                  Trade License / Reg Number
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={profile.tradeLicenseNo}
                    onChange={(e) => setProfile({ ...profile, tradeLicenseNo: e.target.value })}
                    placeholder="e.g. TRAD/DNCC/012984/2026"
                    className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  />
                  <input
                    type="file"
                    ref={tradeLicenseInputRef}
                    className="hidden"
                    onChange={handleTradeLicenseUpload}
                    accept=".pdf,.docx,.doc,.jpg,.png,.jpeg"
                  />
                  {profile.tradeLicenseAttachment ? (
                    <div className="h-10 px-3 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 flex items-center gap-2 text-xs font-medium shrink-0">
                      <FileCheck className="size-4 text-emerald-600 shrink-0" />
                      <span className="max-w-[130px] truncate" title={profile.tradeLicenseAttachment.name}>
                        {profile.tradeLicenseAttachment.name}
                      </span>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={handleRemoveTradeLicenseAttachment}
                          className="hover:text-rose-600 transition p-0.5 cursor-pointer"
                          title="Remove attached file"
                        >
                          <X className="size-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    !isReadOnly && (
                      <button
                        type="button"
                        onClick={() => tradeLicenseInputRef.current?.click()}
                        className="h-10 px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                      >
                        <Paperclip className="size-3.5 text-slate-500" />
                        <span>Attach Document</span>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Tax Identification Number (TIN) with Inline Attachment */}
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1.5">
                  Tax Identification Number (TIN)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={profile.tin}
                    onChange={(e) => setProfile({ ...profile, tin: e.target.value })}
                    placeholder="e.g. 5431-8976-2034"
                    className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  />
                  <input
                    type="file"
                    ref={tinInputRef}
                    className="hidden"
                    onChange={handleTinUpload}
                    accept=".pdf,.docx,.doc,.jpg,.png,.jpeg"
                  />
                  {profile.tinAttachment ? (
                    <div className="h-10 px-3 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 flex items-center gap-2 text-xs font-medium shrink-0">
                      <FileCheck className="size-4 text-emerald-600 shrink-0" />
                      <span className="max-w-[130px] truncate" title={profile.tinAttachment.name}>
                        {profile.tinAttachment.name}
                      </span>
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={handleRemoveTinAttachment}
                          className="hover:text-rose-600 transition p-0.5 cursor-pointer"
                          title="Remove attached file"
                        >
                          <X className="size-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    !isReadOnly && (
                      <button
                        type="button"
                        onClick={() => tinInputRef.current?.click()}
                        className="h-10 px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                      >
                        <Paperclip className="size-3.5 text-slate-500" />
                        <span>Attach TIN</span>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Years in Garment Industry */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Years in Garment Industry
                </label>
                <input
                  type="text"
                  disabled={isReadOnly}
                  value={profile.yearsInGarmentIndustry}
                  onChange={(e) => setProfile({ ...profile, yearsInGarmentIndustry: e.target.value })}
                  placeholder="e.g. 17 Years (Min 3 yrs preferred)"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab("checklist")}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 transition shadow-xs cursor-pointer"
              >
                <span>Proceed to Audit Checklist</span>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* SECTION 2: AUDIT CHECKLIST & SCORING MATRIX */}
        {/* ===================================================================== */}
        {activeTab === "checklist" && (
          <div className="space-y-6">
            {CHECKLIST_CATEGORIES.map((category) => {
              const categoryItems = checklist.filter((item) => item.category === category);
              const categoryEarned = categoryItems.reduce((s, it) => s + (it.points || 0), 0);
              const categoryApplicable = categoryItems.filter((it) => it.status !== "N/A").length * 5;

              return (
                <div
                  key={category}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs"
                >
                  {/* Category Header - Clean Modern Styling without black text shadow */}
                  <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/90 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="size-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                        <ShieldCheck className="size-4.5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                          {category}
                        </h4>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {categoryItems.length} Verification Checkpoints
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">Category Points:</span>
                      <span className="font-mono font-bold text-xs text-blue-700 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200/80">
                        {categoryEarned} / {categoryApplicable} pts
                      </span>
                    </div>
                  </div>

                  {/* Category Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-200/70 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                          <th className="py-3 px-4 w-[22%]">Checkpoint</th>
                          <th className="py-3 px-4 w-[26%]">Requirement / Verification</th>
                          <th className="py-3 px-3 w-32 text-center">Status</th>
                          <th className="py-3 px-2 w-16 text-center">Points</th>
                          <th className="py-3 px-3 w-44 text-center">Attachment</th>
                          <th className="py-3 px-4 w-[26%]">Supplier Comments</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {categoryItems.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/60 transition">
                            {/* Checkpoint */}
                            <td className="py-3 px-4 font-bold text-slate-800 align-top">
                              {item.checkpoint}
                            </td>

                            {/* Requirement / Verification */}
                            <td className="py-3 px-4 text-slate-600 align-top text-[11.5px] leading-relaxed">
                              {item.requirement}
                            </td>

                            {/* Status Dropdown - Clean options without (5 pts) or (3 pts) */}
                            <td className="py-2.5 px-3 align-top text-center w-36 min-w-[140px]">
                              <select
                                disabled={isReadOnly}
                                value={item.status}
                                onChange={(e) =>
                                  handleChecklistStatusChange(item.id, e.target.value as ChecklistStatus)
                                }
                                className={`w-full h-9 px-2.5 rounded-xl text-xs font-bold border transition ${
                                  item.status === "Yes"
                                    ? "bg-emerald-50 text-emerald-950 border-emerald-300"
                                    : item.status === "Conditional"
                                    ? "bg-amber-50 text-amber-950 border-amber-300"
                                    : item.status === "No"
                                    ? "bg-rose-50 text-rose-950 border-rose-300"
                                    : "bg-slate-100 text-slate-800 border-slate-300"
                                }`}
                              >
                                <option value="Yes" className="bg-white text-slate-900 font-bold">Yes</option>
                                <option value="Conditional" className="bg-white text-slate-900 font-bold">Conditional</option>
                                <option value="No" className="bg-white text-slate-900 font-bold">No</option>
                                <option value="N/A" className="bg-white text-slate-900 font-bold">N/A</option>
                              </select>
                            </td>

                            {/* Points */}
                            <td className="py-3 px-2 align-top text-center">
                              <span className="font-mono font-black text-sm text-slate-900">
                                {item.points}
                              </span>
                            </td>

                            {/* Attachment Column immediately after Points */}
                            <td className="py-2.5 px-3 align-top text-center">
                              <input
                                type="file"
                                ref={(el) => {
                                  checkpointInputRefs.current[item.id] = el;
                                }}
                                className="hidden"
                                onChange={(e) => handleCheckpointFileUpload(item.id, e)}
                                accept=".pdf,.docx,.doc,.jpg,.png,.jpeg"
                              />

                              {item.attachment ? (
                                <div className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 flex items-center justify-between gap-1.5 text-[11px] font-medium">
                                  <div className="flex items-center gap-1 min-w-0">
                                    <FileCheck className="size-3.5 text-emerald-600 shrink-0" />
                                    <span
                                      className="truncate max-w-[100px] text-left"
                                      title={item.attachment.name}
                                    >
                                      {item.attachment.name}
                                    </span>
                                  </div>
                                  {!isReadOnly && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveCheckpointAttachment(item.id)}
                                      className="text-slate-400 hover:text-rose-600 p-0.5 transition cursor-pointer shrink-0"
                                      title="Remove document"
                                    >
                                      <X className="size-3" />
                                    </button>
                                  )}
                                </div>
                              ) : (
                                !isReadOnly && (
                                  <button
                                    type="button"
                                    onClick={() => checkpointInputRefs.current[item.id]?.click()}
                                    className="w-full py-1.5 px-2 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-600 text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                                  >
                                    <Paperclip className="size-3 text-slate-500" />
                                    <span>Attach File</span>
                                  </button>
                                )
                              )}
                            </td>

                            {/* Supplier Comments */}
                            <td className="py-2.5 px-4 align-top">
                              <textarea
                                rows={2}
                                disabled={isReadOnly}
                                value={item.supplierComments}
                                onChange={(e) => handleChecklistCommentsChange(item.id, e.target.value)}
                                placeholder="Evidence ref, report validity, cert numbers..."
                                className="w-full p-2 rounded-lg border border-slate-200 bg-white text-[11.5px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}

            {/* Bottom Actions for Checklist Tab */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex items-center justify-between shadow-2xs">
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to Profile</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("commercial")}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs cursor-pointer"
              >
                <span>Proceed to Commercial Terms</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* SECTION 3: OPERATIONAL & COMMERCIAL TERMS */}
        {/* ===================================================================== */}
        {activeTab === "commercial" && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Operational &amp; Commercial Terms
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Propose commercial terms, sample development timeline, bulk production lead time, and payment benchmarks.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-600">Commercial Points:</span>
                <span className="font-mono font-black text-emerald-700 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200/80">
                  {commercials.reduce((s, c) => s + (c.points || 0), 0)} / 30 pts
                </span>
              </div>
            </div>

            <div className="border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-200/80 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4 w-[24%]">Commercial Metric</th>
                    <th className="py-3 px-4 w-[22%]">Supplier Offer</th>
                    <th className="py-3 px-4 w-[26%]">Target Factory Benchmark</th>
                    <th className="py-3 px-3 w-40 min-w-[150px] text-center">Status</th>
                    <th className="py-3 px-2 w-16 text-center">Points</th>
                    <th className="py-3 px-4 w-[28%]">Supplier Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {commercials.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition">
                      {/* Metric Name */}
                      <td className="py-3 px-4 font-bold text-slate-800 align-top">
                        {item.metric}
                      </td>

                      {/* Supplier Offer */}
                      <td className="py-2.5 px-4 align-top">
                        <input
                          type="text"
                          disabled={isReadOnly}
                          value={item.supplierOffer}
                          onChange={(e) => handleCommercialOfferChange(item.id, e.target.value)}
                          placeholder="e.g. 300 pcs, 7 days..."
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                        />
                      </td>

                      {/* Target Factory Benchmark - Clean text without grey box background styling */}
                      <td className="py-3 px-4 text-slate-700 align-top text-[11.5px] leading-relaxed font-medium">
                        {item.targetBenchmark}
                      </td>

                      {/* Status - Increased width & high-contrast clearly readable text */}
                      <td className="py-2.5 px-3 align-top text-center w-40 min-w-[150px]">
                        <select
                          disabled={isReadOnly}
                          value={item.status}
                          onChange={(e) =>
                            handleCommercialStatusChange(item.id, e.target.value as CommercialStatus)
                          }
                          className={`w-full h-9 px-3 rounded-xl text-xs font-bold border transition ${
                            item.status === "Allow"
                              ? "bg-emerald-50 text-emerald-950 border-emerald-300"
                              : item.status === "Partial"
                              ? "bg-amber-50 text-amber-950 border-amber-300"
                              : "bg-rose-50 text-rose-950 border-rose-300"
                          }`}
                        >
                          <option value="Allow" className="bg-white text-slate-900 font-bold">Allow</option>
                          <option value="Partial" className="bg-white text-slate-900 font-bold">Partial</option>
                          <option value="Not Allow" className="bg-white text-slate-900 font-bold">Not Allow</option>
                        </select>
                      </td>

                      {/* Points */}
                      <td className="py-3 px-2 align-top text-center">
                        <span className="font-mono font-black text-sm text-slate-900">
                          {item.points}
                        </span>
                      </td>

                      {/* Supplier Comments */}
                      <td className="py-2.5 px-4 align-top">
                        <textarea
                          rows={2}
                          disabled={isReadOnly}
                          value={item.supplierComments}
                          onChange={(e) => handleCommercialCommentsChange(item.id, e.target.value)}
                          placeholder="Terms rationale, payment mode, SLA guarantee..."
                          className="w-full p-2 rounded-lg border border-slate-200 bg-white text-[11.5px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveTab("checklist")}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to Checklist</span>
              </button>

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={handleSubmitAssessment}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 transition shadow-xs cursor-pointer"
                >
                  <Send className="size-3.5" />
                  <span>Submit Assessment</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Sticky Action Footer - Fixed Bottom Floating Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 sm:px-8 py-3 shadow-lg">
          <div className="max-w-[1560px] w-full mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold text-slate-800 hidden sm:inline">
                {profile.supplierName}
              </span>
              <span className="text-slate-400 hidden sm:inline font-mono">
                ({record.vendorCode})
              </span>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <span className="font-mono font-bold text-slate-800">
                Score: {liveSummary.complianceScorePercent}%
              </span>
              <span
                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                  liveSummary.finalStatus === "APPROVED"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {liveSummary.finalStatus}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Save className="size-3.5" />
                  <span>Save as Draft</span>
                </button>
              )}

              {!isReadOnly ? (
                <button
                  type="button"
                  onClick={handleSubmitAssessment}
                  className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                >
                  <Send className="size-3.5" />
                  <span>Submit Assessment</span>
                </button>
              ) : (
                <span className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs border border-slate-200">
                  Assessment Submitted (Locked)
                </span>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
