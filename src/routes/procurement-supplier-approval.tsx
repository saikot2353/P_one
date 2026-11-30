// src/routes/procurement-supplier-approval.tsx
// Internal Supplier / Vendor Approval & Review Workflow Page
// Provides Dossier Register Table, Dedicated Full-Page Review Interface, Reviewer Comments, and Decision Authorization

import { useState, useMemo, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Search,
  Building,
  User,
  Phone,
  Mail,
  Award,
  Calendar,
  FileText,
  Clock,
  Check,
  X,
  AlertCircle,
  ExternalLink,
  Save,
  ArrowLeft,
  Paperclip,
  TrendingUp,
  FileCheck,
  Eye,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import {
  SupplierOnboardingRecord,
  AuditChecklistItem,
  OperationalCommercialItem,
  getStoredOnboardingRecords,
  saveOnboardingRecord,
  updateOnboardingRecord,
} from "@/lib/supplier-onboarding-data";

export const Route = createFileRoute("/procurement-supplier-approval")({
  validateSearch: (search: Record<string, unknown>) => ({
    reviewId: (search.reviewId as string) || undefined,
  }),
  head: () => ({
    meta: [
      { title: "Supplier / Vendor Approval & Review — CriptonHRIS" },
      {
        name: "description",
        content:
          "Internal review, audit scoring inspection, and approval for supplier onboarding dossiers.",
      },
    ],
  }),
  component: ProcurementSupplierApprovalPage,
});

const CHECKLIST_CATEGORIES = [
  "Legal & Compliance",
  "Quality Assurance",
  "Lab & Physical Tests",
  "Operations & Supply",
] as const;

function ProcurementSupplierApprovalPage() {
  const { reviewId } = Route.useSearch();
  const navigate = useNavigate();

  const [records, setRecords] = useState<SupplierOnboardingRecord[]>(() =>
    getStoredOnboardingRecords()
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Selected Record for Review Page
  const selectedRecord = useMemo(() => {
    if (!reviewId) return null;
    return records.find(
      (r) =>
        r.id === reviewId ||
        r.invitationToken === reviewId ||
        r.vendorCode.toLowerCase() === reviewId.toLowerCase()
    ) || null;
  }, [records, reviewId]);

  // Review Page State (for editable reviewer comments and decisions)
  const [reviewTab, setReviewTab] = useState<"profile" | "checklist" | "commercial">("profile");
  const [editableChecklist, setEditableChecklist] = useState<AuditChecklistItem[]>([]);
  const [editableCommercials, setEditableCommercials] = useState<OperationalCommercialItem[]>([]);
  const [approverName, setApproverName] = useState("Md. Rafiqul Islam (CPO)");
  const [approverRemarks, setApproverRemarks] = useState("");

  // Sync on local storage updates and cross-tab storage changes
  useEffect(() => {
    const handleUpdate = () => {
      setRecords(getStoredOnboardingRecords());
    };
    handleUpdate(); // Immediate hydration on mount
    window.addEventListener("supplier_onboarding_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    window.addEventListener("focus", handleUpdate);
    return () => {
      window.removeEventListener("supplier_onboarding_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("focus", handleUpdate);
    };
  }, []);

  // When selectedRecord changes, sync local review state
  useEffect(() => {
    if (selectedRecord) {
      setEditableChecklist(selectedRecord.auditChecklist || []);
      setEditableCommercials(selectedRecord.commercialTerms || []);
      setApproverName(selectedRecord.approverName || "Md. Rafiqul Islam (CPO)");
      setApproverRemarks(selectedRecord.approverRemarks || "");
      setReviewTab("profile");
    }
  }, [selectedRecord]);

  // Filtered List for Table
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (statusFilter === "Pending") {
        const isPending =
          r.approvalStatus === "Pending" ||
          r.approvalStatus === "Pending Review" ||
          (r.submissionStatus === "Submitted" && r.approvalStatus !== "Approved" && r.approvalStatus !== "Rejected");
        if (!isPending) return false;
      } else if (statusFilter === "Draft / Invited") {
        if (r.submissionStatus !== "Draft") return false;
      } else if (statusFilter !== "All" && r.approvalStatus !== statusFilter) {
        return false;
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.vendorProfile?.supplierName?.toLowerCase().includes(q) ||
        r.vendorCode?.toLowerCase().includes(q) ||
        r.vendorProfile?.primaryContactPerson?.toLowerCase().includes(q) ||
        (r.vendorProfile?.vendorCategory && r.vendorProfile.vendorCategory.toLowerCase().includes(q)) ||
        r.vendorProfile?.accessoryCategoryType?.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = records.length;
    const pending = records.filter(
      (r) =>
        r.approvalStatus === "Pending" ||
        r.approvalStatus === "Pending Review" ||
        (r.submissionStatus === "Submitted" && r.approvalStatus !== "Approved" && r.approvalStatus !== "Rejected")
    ).length;
    const approved = records.filter((r) => r.approvalStatus === "Approved").length;
    const rejected = records.filter((r) => r.approvalStatus === "Rejected").length;
    return { total, pending, approved, rejected };
  }, [records]);

  // Reviewer Comments Handlers
  const handleChecklistReviewerCommentChange = (id: string, comment: string) => {
    setEditableChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, reviewerComments: comment } : item))
    );
  };

  const handleCommercialReviewerCommentChange = (id: string, comment: string) => {
    setEditableCommercials((prev) =>
      prev.map((item) => (item.id === id ? { ...item, reviewerComments: comment } : item))
    );
  };

  // Open Review Page for a record
  const handleOpenReviewPage = (rec: SupplierOnboardingRecord) => {
    navigate({
      to: "/procurement-supplier-approval",
      search: { reviewId: rec.id },
    });
  };

  const handleBackToRegister = () => {
    navigate({
      to: "/procurement-supplier-approval",
      search: { reviewId: undefined },
    });
  };

  // Decision Actions: Save Progress without Status Change
  const handleSaveProgress = () => {
    if (!selectedRecord) return;
    const now = new Date().toISOString().replace("T", " ").substring(0, 16);
    const updatedRecord: SupplierOnboardingRecord = {
      ...selectedRecord,
      auditChecklist: editableChecklist,
      commercialTerms: editableCommercials,
      approverName: approverName.trim() || "Md. Rafiqul Islam (CPO)",
      approverRemarks: approverRemarks.trim(),
      updatedAt: now,
    };

    saveOnboardingRecord(updatedRecord);
    setRecords(getStoredOnboardingRecords());
    toast.success("Review updates and comments saved successfully!");
  };

  // Decision Actions: Approve
  const handleApproveDecision = () => {
    if (!selectedRecord) return;
    const now = new Date().toISOString().replace("T", " ").substring(0, 16);
    const updatedRecord: SupplierOnboardingRecord = {
      ...selectedRecord,
      auditChecklist: editableChecklist,
      commercialTerms: editableCommercials,
      approvalStatus: "Approved",
      approvalDate: now,
      approverName: approverName.trim() || "Md. Rafiqul Islam (CPO)",
      approverRemarks:
        approverRemarks.trim() ||
        "Compliance score verified and authorized for Central Procurement Master Data integration.",
    };

    saveOnboardingRecord(updatedRecord);
    setRecords(getStoredOnboardingRecords());
    toast.success(`Supplier "${selectedRecord.vendorProfile.supplierName}" APPROVED successfully!`);
  };

  // Decision Actions: Reject
  const handleRejectDecision = () => {
    if (!selectedRecord) return;
    const now = new Date().toISOString().replace("T", " ").substring(0, 16);
    const updatedRecord: SupplierOnboardingRecord = {
      ...selectedRecord,
      auditChecklist: editableChecklist,
      commercialTerms: editableCommercials,
      approvalStatus: "Rejected",
      approvalDate: now,
      approverName: approverName.trim() || "Md. Rafiqul Islam (CPO)",
      approverRemarks:
        approverRemarks.trim() ||
        "Failed to meet compliance standards or verification threshold. Onboarding permanently closed.",
    };

    saveOnboardingRecord(updatedRecord);
    setRecords(getStoredOnboardingRecords());
    toast.error(`Supplier "${selectedRecord.vendorProfile.supplierName}" has been REJECTED.`);
  };

  return (
    <div className="flex h-screen bg-slate-100/70 font-sans antialiased text-slate-800 overflow-hidden">
      <ProcurementSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ProcurementTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          {/* =================================================================== */}
          {/* VIEW MODE 1: DEDICATED SEPARATE REVIEW PAGE                         */}
          {/* =================================================================== */}
          {selectedRecord ? (
            <div className="space-y-6 max-w-[1560px] w-full mx-auto pb-24">
              {/* Review Page Header & Breadcrumb */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleBackToRegister}
                    className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition shadow-2xs cursor-pointer"
                    title="Back to Dossier Register"
                  >
                    <ArrowLeft className="size-4.5" />
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400">
                        Procurement / Supplier Approval
                      </span>
                      <span className="text-slate-300">•</span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                          selectedRecord.approvalStatus === "Approved"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : selectedRecord.approvalStatus === "Rejected"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {selectedRecord.approvalStatus}
                      </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                      Review Dossier — {selectedRecord.vendorProfile.supplierName}
                    </h1>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Score Pill */}
                  <div className="flex items-center gap-2.5 bg-white border border-slate-200/90 px-3.5 py-1.5 rounded-xl shadow-2xs">
                    <Award className="size-4 text-emerald-600 shrink-0" />
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block leading-tight">
                        Compliance Score
                      </span>
                      <span className="font-mono font-black text-xs text-slate-900">
                        {selectedRecord.auditSummary.complianceScorePercent}%{" "}
                        <span className="text-slate-500 font-medium">
                          ({selectedRecord.auditSummary.totalPassedPoints}/
                          {selectedRecord.auditSummary.totalCheckedPoints} pts)
                        </span>
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        selectedRecord.auditSummary.finalStatus === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {selectedRecord.auditSummary.finalStatus}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleBackToRegister}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-2xs cursor-pointer"
                  >
                    Back to Register
                  </button>
                </div>
              </div>

              {/* Status Alert Banners */}
              {selectedRecord.approvalStatus === "Approved" && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3 shadow-2xs">
                  <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs">Onboarding Approved &amp; Authorized:</h4>
                    <p className="text-xs text-emerald-900 mt-0.5">
                      Approved by <strong>{selectedRecord.approverName}</strong> on{" "}
                      <strong>{selectedRecord.approvalDate}</strong>.
                    </p>
                    {selectedRecord.approverRemarks && (
                      <p className="text-[11px] font-mono text-emerald-800 mt-1">
                        <strong>Approval Notes:</strong> {selectedRecord.approverRemarks}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selectedRecord.approvalStatus === "Rejected" && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 flex items-start gap-3 shadow-2xs">
                  <XCircle className="size-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs">Onboarding Dossier Rejected:</h4>
                    <p className="text-xs text-rose-900 mt-0.5">
                      Rejected by <strong>{selectedRecord.approverName}</strong> on{" "}
                      <strong>{selectedRecord.approvalDate}</strong>. Further submissions for this vendor are permanently locked.
                    </p>
                    {selectedRecord.approverRemarks && (
                      <p className="text-[11px] font-mono text-rose-800 mt-1">
                        <strong>Rejection Reason:</strong> {selectedRecord.approverRemarks}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Review Page Tab Navigation */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200/90 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setReviewTab("profile")}
                  className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    reviewTab === "profile"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/80"
                  }`}
                >
                  <Building className="size-4" />
                  <span>Vendor Profile &amp; Overview</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReviewTab("checklist")}
                  className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    reviewTab === "checklist"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/80"
                  }`}
                >
                  <ShieldCheck className="size-4" />
                  <span>Audit Checklist &amp; Scoring Matrix</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      reviewTab === "checklist"
                        ? "bg-slate-800 text-slate-200"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {editableChecklist.reduce((s, c) => s + (c.points || 0), 0)}/60 pts
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setReviewTab("commercial")}
                  className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    reviewTab === "commercial"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/80"
                  }`}
                >
                  <TrendingUp className="size-4" />
                  <span>Operational &amp; Commercial Terms</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      reviewTab === "commercial"
                        ? "bg-slate-800 text-slate-200"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {editableCommercials.reduce((s, c) => s + (c.points || 0), 0)}/30 pts
                  </span>
                </button>
              </div>

              {/* TAB 1: VENDOR PROFILE & OVERVIEW */}
              {reviewTab === "profile" && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      Vendor Profile &amp; Overview
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Submitted manufacturer identification, legal credentials, and industry tenure.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 text-xs">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-500 mb-1">Supplier Name</label>
                      <p className="text-sm font-bold text-slate-900 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        {selectedRecord.vendorProfile.supplierName}
                      </p>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Vendor Code</label>
                      <p className="text-sm font-mono font-bold text-blue-700 p-2.5 bg-blue-50/50 rounded-xl border border-blue-200">
                        {selectedRecord.vendorCode}
                      </p>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Vendor Category</label>
                      <p className="text-xs font-bold text-slate-800 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        {selectedRecord.vendorProfile.vendorCategory ||
                          selectedRecord.vendorProfile.accessoryCategoryType ||
                          "General"}
                      </p>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Contact Person</label>
                      <p className="text-xs font-semibold text-slate-800 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        {selectedRecord.vendorProfile.primaryContactPerson}
                      </p>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Designation</label>
                      <p className="text-xs font-semibold text-slate-800 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        {selectedRecord.vendorProfile.designation || "—"}
                      </p>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Contact No.</label>
                      <p className="text-xs font-mono font-semibold text-slate-800 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        {selectedRecord.vendorProfile.contactNo}
                      </p>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Contact Email</label>
                      <p className="text-xs font-semibold text-slate-800 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        {selectedRecord.vendorProfile.contactEmail}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-500 mb-1">Factory Location / Address</label>
                      <p className="text-xs text-slate-800 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        {selectedRecord.vendorProfile.factoryLocation}
                      </p>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-500 mb-1">Years in Garment Industry</label>
                      <p className="text-xs font-bold text-slate-800 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        {selectedRecord.vendorProfile.yearsInGarmentIndustry}
                      </p>
                    </div>

                    {/* Trade License with Attached Document */}
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-500 mb-1">Trade License / Reg Number</label>
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900">
                          {selectedRecord.vendorProfile.tradeLicenseNo || "—"}
                        </span>
                        {selectedRecord.vendorProfile.tradeLicenseAttachment ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                            <FileCheck className="size-3.5 text-emerald-600" />
                            <span className="max-w-[140px] truncate" title={selectedRecord.vendorProfile.tradeLicenseAttachment.name}>
                              {selectedRecord.vendorProfile.tradeLicenseAttachment.name}
                            </span>
                            <span className="text-[10px] text-emerald-700">
                              ({selectedRecord.vendorProfile.tradeLicenseAttachment.size})
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">No document attached</span>
                        )}
                      </div>
                    </div>

                    {/* TIN with Attached Document */}
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-500 mb-1">Tax Identification Number (TIN)</label>
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900">
                          {selectedRecord.vendorProfile.tin || "—"}
                        </span>
                        {selectedRecord.vendorProfile.tinAttachment ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                            <FileCheck className="size-3.5 text-emerald-600" />
                            <span className="max-w-[140px] truncate" title={selectedRecord.vendorProfile.tinAttachment.name}>
                              {selectedRecord.vendorProfile.tinAttachment.name}
                            </span>
                            <span className="text-[10px] text-emerald-700">
                              ({selectedRecord.vendorProfile.tinAttachment.size})
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">No document attached</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: AUDIT CHECKLIST & SCORING MATRIX */}
              {reviewTab === "checklist" && (
                <div className="space-y-6">
                  {CHECKLIST_CATEGORIES.map((category) => {
                    const categoryItems = editableChecklist.filter((item) => item.category === category);
                    const categoryEarned = categoryItems.reduce((s, it) => s + (it.points || 0), 0);
                    const categoryApplicable = categoryItems.filter((it) => it.status !== "N/A").length * 5;

                    return (
                      <div
                        key={category}
                        className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs"
                      >
                        {/* Category Header */}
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
                                {categoryItems.length} Checkpoints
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

                        {/* Category Table with Reviewer Comments Column */}
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50/50 border-b border-slate-200/70 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                                <th className="py-3 px-4 w-[20%]">Checkpoint</th>
                                <th className="py-3 px-4 w-[22%]">Requirement / Verification</th>
                                <th className="py-3 px-3 w-28 text-center">Status</th>
                                <th className="py-3 px-2 w-16 text-center">Points</th>
                                <th className="py-3 px-3 w-40 text-center">Attachment</th>
                                <th className="py-3 px-4 w-[22%]">Supplier Comments</th>
                                <th className="py-3 px-4 w-[24%] bg-blue-50/30 text-blue-900">
                                  Reviewer Comments
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                              {categoryItems.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50/60 transition">
                                  <td className="py-3 px-4 font-bold text-slate-800 align-top">
                                    {item.checkpoint}
                                  </td>
                                  <td className="py-3 px-4 text-slate-600 align-top text-[11.5px] leading-relaxed">
                                    {item.requirement}
                                  </td>
                                  <td className="py-3 px-3 align-top text-center">
                                    <span
                                      className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold border ${
                                        item.status === "Yes"
                                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                          : item.status === "Conditional"
                                          ? "bg-amber-50 text-amber-800 border-amber-300"
                                          : item.status === "No"
                                          ? "bg-rose-50 text-rose-800 border-rose-300"
                                          : "bg-slate-100 text-slate-700 border-slate-300"
                                      }`}
                                    >
                                      {item.status}
                                    </span>
                                  </td>
                                  <td className="py-3 px-2 align-top text-center">
                                    <span className="font-mono font-black text-sm text-slate-900">
                                      {item.points}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 align-top text-center">
                                    {item.attachment ? (
                                      <div className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 flex items-center justify-between gap-1 text-[11px] font-medium">
                                        <div className="flex items-center gap-1 min-w-0">
                                          <FileCheck className="size-3.5 text-emerald-600 shrink-0" />
                                          <span className="truncate max-w-[100px] text-left" title={item.attachment.name}>
                                            {item.attachment.name}
                                          </span>
                                        </div>
                                        <span className="text-[10px] text-emerald-600 shrink-0 font-mono">
                                          {item.attachment.size}
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="text-[11px] text-slate-400 italic">—</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 align-top text-[11.5px] text-slate-600">
                                    {item.supplierComments || "—"}
                                  </td>
                                  {/* Reviewer Comments Column */}
                                  <td className="py-2.5 px-4 align-top bg-blue-50/20">
                                    <textarea
                                      rows={2}
                                      value={item.reviewerComments || ""}
                                      onChange={(e) =>
                                        handleChecklistReviewerCommentChange(item.id, e.target.value)
                                      }
                                      placeholder="Auditor observation, verification note..."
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
                </div>
              )}

              {/* TAB 3: OPERATIONAL & COMMERCIAL TERMS */}
              {reviewTab === "commercial" && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Operational &amp; Commercial Terms
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Supplier proposals on MOQ, lead times, production capacity, and payment benchmarks.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-slate-600">Commercial Points:</span>
                      <span className="font-mono font-black text-emerald-700 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200/80">
                        {editableCommercials.reduce((s, c) => s + (c.points || 0), 0)} / 30 pts
                      </span>
                    </div>
                  </div>

                  <div className="border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50/70 border-b border-slate-200/80 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                          <th className="py-3 px-4 w-[22%]">Commercial Metric</th>
                          <th className="py-3 px-4 w-[20%]">Supplier Offer</th>
                          <th className="py-3 px-4 w-[24%]">Target Factory Benchmark</th>
                          <th className="py-3 px-3 w-28 text-center">Status</th>
                          <th className="py-3 px-2 w-16 text-center">Points</th>
                          <th className="py-3 px-4 w-[22%]">Supplier Comments</th>
                          <th className="py-3 px-4 w-[24%] bg-blue-50/30 text-blue-900">
                            Reviewer Comments
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {editableCommercials.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/60 transition">
                            <td className="py-3 px-4 font-bold text-slate-800 align-top">
                              {item.metric}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-900 align-top">
                              {item.supplierOffer}
                            </td>
                            {/* Target Factory Benchmark - Clean text without grey box background */}
                            <td className="py-3 px-4 text-slate-700 align-top text-[11.5px] leading-relaxed font-medium">
                              {item.targetBenchmark}
                            </td>
                            <td className="py-3 px-3 align-top text-center">
                              <span
                                className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold border ${
                                  item.status === "Allow"
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                    : item.status === "Partial"
                                    ? "bg-amber-50 text-amber-800 border-amber-300"
                                    : "bg-rose-50 text-rose-800 border-rose-300"
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="py-3 px-2 align-top text-center">
                              <span className="font-mono font-black text-sm text-slate-900">
                                {item.points}
                              </span>
                            </td>
                            <td className="py-3 px-4 align-top text-[11.5px] text-slate-600">
                              {item.supplierComments || "—"}
                            </td>
                            {/* Reviewer Comments Column */}
                            <td className="py-2.5 px-4 align-top bg-blue-50/20">
                              <textarea
                                rows={2}
                                value={item.reviewerComments || ""}
                                onChange={(e) =>
                                  handleCommercialReviewerCommentChange(item.id, e.target.value)
                                }
                                placeholder="Commercial terms feedback, SLA condition..."
                                className="w-full p-2 rounded-lg border border-slate-200 bg-white text-[11.5px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Review Decision Authorization Card */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-2xs space-y-5">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="size-5 text-blue-600" />
                    <h3 className="text-base font-bold text-slate-900">
                      Approval &amp; Rejection Authorization
                    </h3>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    Central Procurement Board Decision
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">
                      Reviewer / Approver Name
                    </label>
                    <input
                      type="text"
                      value={approverName}
                      onChange={(e) => setApproverName(e.target.value)}
                      placeholder="e.g. Md. Rafiqul Islam (Chief Procurement Officer)"
                      className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">
                      Decision Authority Remarks
                    </label>
                    <textarea
                      rows={2}
                      value={approverRemarks}
                      onChange={(e) => setApproverRemarks(e.target.value)}
                      placeholder="Enter approval rationale or rejection explanation for audit trail..."
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition resize-none"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleBackToRegister}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
                  >
                    ← Return to Register
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSaveProgress}
                      className="px-4.5 py-2.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      title="Save reviewer notes and checklist adjustments without finalizing approval"
                    >
                      <CheckCircle2 className="size-4" />
                      <span>Save Progress</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRejectDecision}
                      className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <X className="size-4" />
                      <span>Reject Supplier</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleApproveDecision}
                      className="px-7 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Check className="size-4" />
                      <span>Approve Supplier</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* =================================================================== */
            /* VIEW MODE 2: DOSSIER REGISTER TABLE                                 */
            /* =================================================================== */
            <div className="space-y-6">
              {/* Header - No introductory text */}
              <div className="pb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 mb-1">
                  <span>Procurement</span>
                  <span>›</span>
                  <span className="text-slate-900 font-bold">Supplier / Vendor Approval</span>
                </div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Supplier Onboarding Approval &amp; Review
                </h1>
              </div>

              {/* KPI Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div
                  onClick={() => setStatusFilter("All")}
                  className={`bg-white p-4.5 rounded-2xl border transition shadow-2xs flex items-center justify-between cursor-pointer ${
                    statusFilter === "All" ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <span className="text-[11px] uppercase font-bold text-slate-400">Total Onboarded</span>
                    <p className="text-2xl font-black font-mono text-slate-900 mt-1">{stats.total}</p>
                    <span className="text-[11px] text-slate-500">Vendors in onboarding pipeline</span>
                  </div>
                  <div className="size-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Building className="size-5" />
                  </div>
                </div>

                <div
                  onClick={() => setStatusFilter("Pending")}
                  className={`bg-white p-4.5 rounded-2xl border transition shadow-2xs flex items-center justify-between cursor-pointer ${
                    statusFilter === "Pending" ? "border-amber-500 ring-2 ring-amber-500/20" : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <span className="text-[11px] uppercase font-bold text-amber-600">Pending Review</span>
                    <p className="text-2xl font-black font-mono text-amber-600 mt-1">{stats.pending}</p>
                    <span className="text-[11px] text-slate-500">Awaiting approval sign-off</span>
                  </div>
                  <div className="size-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    <Clock className="size-5" />
                  </div>
                </div>

                <div
                  onClick={() => setStatusFilter("Approved")}
                  className={`bg-white p-4.5 rounded-2xl border transition shadow-2xs flex items-center justify-between cursor-pointer ${
                    statusFilter === "Approved" ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <span className="text-[11px] uppercase font-bold text-emerald-600">Approved Vendors</span>
                    <p className="text-2xl font-black font-mono text-emerald-700 mt-1">{stats.approved}</p>
                    <span className="text-[11px] text-slate-500">Compliance score &gt;= 80% • Authorized</span>
                  </div>
                  <div className="size-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <CheckCircle2 className="size-5" />
                  </div>
                </div>

                <div
                  onClick={() => setStatusFilter("Rejected")}
                  className={`bg-white p-4.5 rounded-2xl border transition shadow-2xs flex items-center justify-between cursor-pointer ${
                    statusFilter === "Rejected" ? "border-rose-500 ring-2 ring-rose-500/20" : "border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <span className="text-[11px] uppercase font-bold text-rose-600">Rejected Suppliers</span>
                    <p className="text-2xl font-black font-mono text-rose-600 mt-1">{stats.rejected}</p>
                    <span className="text-[11px] text-slate-500">Permanently closed</span>
                  </div>
                  <div className="size-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                    <XCircle className="size-5" />
                  </div>
                </div>
              </div>

              {/* Table Container */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden space-y-4 p-5">
                {/* Table Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="relative w-72">
                      <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search supplier, code, contact..."
                        className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                      />
                    </div>

                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
                      {["All", "Pending", "Approved", "Rejected", "Draft / Invited"].map((st) => (
                        <button
                          key={st}
                          onClick={() => setStatusFilter(st)}
                          className={`px-3 py-1 rounded-lg transition cursor-pointer text-[11px] ${
                            statusFilter === st
                              ? "bg-white text-slate-900 shadow-2xs font-extrabold"
                              : "hover:text-slate-900"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <span className="text-xs font-bold text-slate-500">
                    Showing <strong className="text-slate-900">{filteredRecords.length}</strong> Dossiers
                  </span>
                </div>

                {/* Assessment Records Table - Audit Result column removed */}
                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-3.5">Vendor Code</th>
                        <th className="py-3 px-3.5">Supplier Name</th>
                        <th className="py-3 px-3.5">Category</th>
                        <th className="py-3 px-3.5">Contact Person</th>
                        <th className="py-3 px-3.5">Submission Date</th>
                        <th className="py-3 px-3.5 text-center">Compliance Score</th>
                        <th className="py-3 px-3.5 text-center">Approval Status</th>
                        <th className="py-3 px-3.5 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      {filteredRecords.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-slate-400 italic text-xs">
                            No supplier onboarding assessment dossiers found matching your criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredRecords.map((item) => (
                          <tr
                            key={item.id}
                            className="hover:bg-slate-50/70 transition cursor-pointer group"
                            onClick={() => handleOpenReviewPage(item)}
                          >
                            <td className="py-3 px-3.5 font-mono font-bold text-blue-700">
                              {item.vendorCode}
                            </td>
                            <td className="py-3 px-3.5 font-bold text-slate-900">
                              {item.vendorProfile.supplierName}
                            </td>
                            <td className="py-3 px-3.5 text-slate-600">
                              {item.vendorProfile.vendorCategory ||
                                item.vendorProfile.accessoryCategoryType ||
                                "General"}
                            </td>
                            <td className="py-3 px-3.5">
                              <span className="font-semibold text-slate-800 block">
                                {item.vendorProfile.primaryContactPerson}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {item.vendorProfile.contactNo}
                              </span>
                            </td>
                            <td className="py-3 px-3.5 font-mono text-slate-500">
                              {item.submissionDate || "Draft / Pending"}
                            </td>
                            <td className="py-3 px-3.5 text-center">
                              <div className="inline-flex items-center gap-1.5 font-mono font-bold">
                                <span className="text-sm font-black text-slate-900">
                                  {item.auditSummary.complianceScorePercent}%
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  ({item.auditSummary.totalPassedPoints}/{item.auditSummary.totalCheckedPoints})
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3.5 text-center">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  item.approvalStatus === "Approved"
                                    ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                    : item.approvalStatus === "Rejected"
                                    ? "bg-rose-100 text-rose-800 border border-rose-200"
                                    : item.approvalStatus === "Revision Requested"
                                    ? "bg-amber-100 text-amber-800 border border-amber-200"
                                    : item.submissionStatus === "Draft"
                                    ? "bg-slate-100 text-slate-700 border border-slate-300"
                                    : "bg-blue-100 text-blue-800 border border-blue-200"
                                }`}
                              >
                                {item.approvalStatus === "Approved"
                                  ? "Approved"
                                  : item.approvalStatus === "Rejected"
                                  ? "Rejected"
                                  : item.approvalStatus === "Revision Requested"
                                  ? "Revision Requested"
                                  : item.submissionStatus === "Draft"
                                  ? "Draft / Invited"
                                  : "Pending"}
                              </span>
                            </td>
                            <td className="py-3 px-3.5 text-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenReviewPage(item);
                                }}
                                className="px-3.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1 mx-auto transition cursor-pointer"
                              >
                                <Eye className="size-3.5" />
                                <span>Review</span>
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
          )}
        </main>
      </div>
    </div>
  );
}
