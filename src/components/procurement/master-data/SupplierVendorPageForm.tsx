import { useState, useRef, useEffect, useMemo } from "react";
import {
  ArrowLeft,
  Save,
  Users,
  Building,
  CreditCard,
  FileText,
  Edit,
  Check,
  ChevronDown,
  X,
  Search,
  Globe,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link as LinkIcon,
  Mail,
  MessageSquare,
  ShieldCheck,
  Clock,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  SupplierVendor,
  VendorCategory,
  Origin,
  BusinessType,
  DEFAULT_BUSINESS_TYPES,
  DEFAULT_SUPPLIERS,
  getStoredData,
  setStoredData,
} from "@/lib/procurement-master-data";
import { isSupplierOnboardingEnabled } from "@/lib/procurement-config-data";
import {
  createOnboardingInvitation,
  SupplierOnboardingRecord,
  getOnboardingRecordForSupplier,
  formatWhatsAppPhone,
} from "@/lib/supplier-onboarding-data";
import { SupplierOnboardingInvitationModal } from "@/components/procurement/SupplierOnboardingInvitationModal";

interface SupplierVendorPageFormProps {
  mode: "create" | "edit" | "view";
  initialData?: SupplierVendor | null;
  vendorCategories: VendorCategory[];
  businessTypes?: BusinessType[];
  origins: Origin[];
  onSave: (data: SupplierVendor) => void;
  onCreatedWithOnboarding?: (record: SupplierOnboardingRecord, data: SupplierVendor) => void;
  onCancel: () => void;
  onSwitchToEdit?: () => void;
}

export function SupplierVendorPageForm({
  mode,
  initialData,
  vendorCategories,
  businessTypes,
  origins,
  onSave,
  onCreatedWithOnboarding,
  onCancel,
  onSwitchToEdit,
}: SupplierVendorPageFormProps) {
  const [formData, setFormData] = useState<Partial<SupplierVendor>>(() => {
    if (initialData) return { ...initialData };
    return {
      vendorCode: `SUP-${Math.floor(100 + Math.random() * 900)}`,
      vendorName: "",
      vendorCategory: vendorCategories[0]?.categoryName || "General",
      businessType: "Manufacturing",
      tradeLicenseNo: "",
      tin: "",
      bin: "",
      registrationNo: "",
      country: origins[0]?.originName || "Bangladesh",
      localForeignStatus: (origins[0]?.originName || "Bangladesh").toLowerCase() === "bangladesh" ? "Local" : "Foreign",
      address: "",
      status: "Active",
      createDate: new Date().toISOString().split("T")[0],
      contactPersonName: "",
      designation: "",
      mobileNumber: "",
      emailAddress: "",
      website: "",
      bankName: "",
      branchName: "",
      accountName: "",
      accountNumber: "",
      routingNumber: "",
      swiftCode: "",
      termsConditionsDescription: "",
    };
  });

  const [allBusinessTypes, setAllBusinessTypes] = useState<BusinessType[]>(() => {
    if (businessTypes && businessTypes.length > 0) return businessTypes;
    return getStoredData("proc_business_types", DEFAULT_BUSINESS_TYPES);
  });

  useEffect(() => {
    if (businessTypes && businessTypes.length > 0) {
      setAllBusinessTypes(businessTypes);
    }
  }, [businessTypes]);

  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState("");

  const isOnboardingRequired = isSupplierOnboardingEnabled();
  const [showInvitationModal, setShowInvitationModal] = useState(false);
  const [createdOnboardingRecord, setCreatedOnboardingRecord] = useState<SupplierOnboardingRecord | null>(null);
  const [savedPayload, setSavedPayload] = useState<SupplierVendor | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const activeOnboardingRecord = useMemo(() => {
    return createdOnboardingRecord || getOnboardingRecordForSupplier(initialData || formData);
  }, [createdOnboardingRecord, initialData, formData]);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const isView = mode === "view";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isView) return;

    const errors: Record<string, string> = {};
    if (!formData.vendorName?.trim()) errors.vendorName = "Supplier / Vendor Name is required";
    if (!formData.mobileNumber?.trim()) errors.mobileNumber = "Mobile Number is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload: SupplierVendor = {
      id: initialData?.id || `sup-${Date.now()}`,
      vendorCode: formData.vendorCode || `SUP-${Date.now()}`,
      vendorName: formData.vendorName || "",
      vendorCategory: formData.vendorCategory || "General",
      businessType: formData.businessType || "Trading",
      tradeLicenseNo: formData.tradeLicenseNo || "",
      tin: formData.tin || "",
      bin: formData.bin || "",
      registrationNo: formData.registrationNo || "",
      country: formData.country || "Bangladesh",
      localForeignStatus: (formData.country || "Bangladesh").toLowerCase() === "bangladesh" ? "Local" : "Foreign",
      address: formData.address || "",
      status: formData.status || "Active",
      createDate: formData.createDate || new Date().toISOString().split("T")[0],
      contactPersonName: formData.contactPersonName || "",
      designation: formData.designation || "",
      mobileNumber: formData.mobileNumber || "",
      emailAddress: formData.emailAddress || "",
      website: formData.website || "",
      bankName: formData.bankName || "",
      branchName: formData.branchName || "",
      accountName: formData.accountName || "",
      accountNumber: formData.accountNumber || "",
      routingNumber: formData.routingNumber || "",
      swiftCode: formData.swiftCode || "",
      termsConditionsDescription: formData.termsConditionsDescription || "",
      ...((formData as any).yearsInGarmentIndustry ? { yearsInGarmentIndustry: (formData as any).yearsInGarmentIndustry } : {}),
    };

    if (isOnboardingRequired && mode === "create") {
      const record = createOnboardingInvitation({
        ...payload,
        yearsInGarmentIndustry: (formData as any).yearsInGarmentIndustry || "17 Years",
      });
      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
      const supplierWithToken: SupplierVendor = {
        ...payload,
        onboardingToken: record.invitationToken,
        onboardingRecordId: record.id,
        onboardingStatus: "Pending",
        onboardingUrl: `${origin}/supplier-onboarding/invitation/${record.invitationToken}`,
      };

      // Ensure synchronously saved to proc_suppliers_v2 in localStorage
      try {
        const existingList = getStoredData("proc_suppliers_v2", DEFAULT_SUPPLIERS);
        const nextList = [supplierWithToken, ...existingList.filter((s) => s.id !== supplierWithToken.id)];
        setStoredData("proc_suppliers_v2", nextList);
        window.dispatchEvent(new Event("proc_suppliers_updated"));
      } catch (err) {
        console.error("Error saving supplier to storage:", err);
      }

      setCreatedOnboardingRecord(record);
      setSavedPayload(supplierWithToken);

      if (onCreatedWithOnboarding) {
        onCreatedWithOnboarding(record, supplierWithToken);
      } else {
        onSave(supplierWithToken);
        setShowInvitationModal(true);
      }
    } else {
      // Direct save or update
      const existingToken = initialData?.onboardingToken || activeOnboardingRecord?.invitationToken;
      const finalPayload: SupplierVendor = {
        ...payload,
        ...(existingToken ? { onboardingToken: existingToken } : {}),
        ...(activeOnboardingRecord?.id ? { onboardingRecordId: activeOnboardingRecord.id } : {}),
      };

      try {
        const existingList = getStoredData("proc_suppliers_v2", DEFAULT_SUPPLIERS);
        const nextList = [finalPayload, ...existingList.filter((s) => s.id !== finalPayload.id)];
        setStoredData("proc_suppliers_v2", nextList);
        window.dispatchEvent(new Event("proc_suppliers_updated"));
      } catch (err) {
        console.error("Error saving supplier to storage:", err);
      }

      onSave(finalPayload);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/70">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl border border-border/80 bg-card hover:bg-muted text-foreground transition shadow-2xs cursor-pointer"
            title="Back to Supplier List"
          >
            <ArrowLeft className="size-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground">
                Master Data / Supplier & Vendor Master
              </span>
              <span className="text-muted-foreground/40">•</span>
              <span
                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                  mode === "create"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                    : mode === "edit"
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                      : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                }`}
              >
                {mode === "create" ? "New Entry" : mode === "edit" ? "Edit Mode" : "Read-Only View"}
              </span>
            </div>
            <h1 className="text-xl font-black text-foreground tracking-tight mt-0.5">
              {mode === "create"
                ? "Create Supplier / Vendor"
                : mode === "edit"
                  ? `Edit Supplier — ${formData.vendorName || formData.vendorCode}`
                  : `Supplier Profile — ${formData.vendorName || formData.vendorCode}`}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-border/80 bg-card hover:bg-muted text-foreground text-xs font-bold transition cursor-pointer"
          >
            {isView ? "Back to List" : "Cancel"}
          </button>
          {isView && onSwitchToEdit ? (
            <button
              type="button"
              onClick={onSwitchToEdit}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Edit className="size-3.5" />
              <span>Edit Record</span>
            </button>
          ) : !isView ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Save className="size-3.5" />
              <span>
                {mode === "create"
                  ? isOnboardingRequired
                    ? "Save & Generate Onboarding Invitation"
                    : "Save Supplier"
                  : "Update Supplier"}
              </span>
            </button>
          ) : null}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Active Supplier Onboarding Invitation Card (persists across reloads, edits, & views) */}
        {activeOnboardingRecord ? (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-50/90 via-sky-50/60 to-emerald-50/40 border border-blue-200/90 shadow-2xs space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-blue-200/60">
              <div className="flex items-center gap-2.5">
                <div className="size-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
                  <ShieldCheck className="size-4.5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-blue-950">
                      Supplier Onboarding Assessment Link
                    </h3>
                    <span
                      className={`text-[9.5px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        activeOnboardingRecord.approvalStatus === "Approved"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : activeOnboardingRecord.approvalStatus === "Rejected"
                          ? "bg-rose-100 text-rose-800 border-rose-300"
                          : activeOnboardingRecord.submissionStatus === "Submitted"
                          ? "bg-blue-100 text-blue-800 border-blue-300"
                          : "bg-amber-100 text-amber-800 border-amber-300"
                      }`}
                    >
                      {activeOnboardingRecord.approvalStatus === "Approved"
                        ? "Approved"
                        : activeOnboardingRecord.approvalStatus === "Rejected"
                        ? "Rejected"
                        : activeOnboardingRecord.submissionStatus === "Submitted"
                        ? "Submitted • Pending Approval"
                        : "Invitation Sent • Awaiting Submission"}
                    </span>
                  </div>
                  <span className="text-[11px] text-blue-800/80 font-mono">
                    Token: <strong>{activeOnboardingRecord.invitationToken}</strong> • Valid until: {activeOnboardingRecord.invitationExpiryDate}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
                    const url = `${origin}/supplier-onboarding/invitation/${activeOnboardingRecord.invitationToken}`;
                    navigator.clipboard.writeText(url);
                    setCopiedLink(true);
                    toast.success("Onboarding invitation URL copied to clipboard!");
                    setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-blue-800 border border-blue-200 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  {copiedLink ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5 text-blue-600" />}
                  <span>{copiedLink ? "Copied" : "Copy Link"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    window.open(
                      `/supplier-onboarding/invitation/${activeOnboardingRecord.invitationToken}`,
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <ExternalLink className="size-3.5" />
                  <span>Open Portal</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="flex-1 w-full bg-white px-3.5 py-2 rounded-xl border border-blue-200 text-xs font-mono text-slate-700 truncate select-all">
                {(typeof window !== "undefined" ? window.location.origin : "http://localhost:3000") +
                  `/supplier-onboarding/invitation/${activeOnboardingRecord.invitationToken}`}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
                    const url = `${origin}/supplier-onboarding/invitation/${activeOnboardingRecord.invitationToken}`;
                    const intlPhone = formatWhatsAppPhone(formData.mobileNumber);
                    const text = encodeURIComponent(
                      `*Pakiza Group - Supplier Onboarding Invitation*\n\nDear Partner,\nPlease complete your onboarding assessment at:\n${url}`
                    );
                    const waUrl = intlPhone ? `https://wa.me/${intlPhone}?text=${text}` : `https://wa.me/?text=${text}`;
                    window.open(waUrl, "_blank", "noopener,noreferrer");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1 shadow-2xs cursor-pointer"
                  title="Share via WhatsApp"
                >
                  <MessageSquare className="size-3.5" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
                    const url = `${origin}/supplier-onboarding/invitation/${activeOnboardingRecord.invitationToken}`;
                    const mailto = `mailto:${encodeURIComponent(formData.emailAddress || "")}?subject=${encodeURIComponent(
                      `Supplier Onboarding Invitation — ${formData.vendorName}`
                    )}&body=${encodeURIComponent(
                      `Dear Partner,\n\nYou are invited to complete the Supplier Onboarding Compliance Assessment for Pakiza Group.\n\nPlease access your assessment portal here:\n${url}\n\nBest regards,\nProcurement Team`
                    )}`;
                    window.location.href = mailto;
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1 shadow-2xs cursor-pointer"
                  title="Share via Email"
                >
                  <Mail className="size-3.5" />
                  <span>Email</span>
                </button>
              </div>
            </div>
          </div>
        ) : isOnboardingRequired && mode === "create" ? (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50/50 border border-emerald-200 text-emerald-950 flex items-start gap-3 shadow-2xs">
            <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-xs">Supplier Onboarding Workflow Active:</span>
              <p className="text-[11.5px] text-emerald-800 leading-relaxed">
                Saving this Supplier / Vendor profile will automatically generate a secure onboarding invitation link. The supplier can evaluate checkpoints, submit test reports, and propose commercial terms without internal ERP access.
              </p>
            </div>
          </div>
        ) : null}

        {/* Section 1: Supplier / Vendor Profile */}
        <div className="bg-card rounded-2xl border border-border/70 p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border/60">
            <Users className="size-4 text-amber-500" />
            <h2 className="text-sm font-bold text-foreground">Supplier / Vendor Profile</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold mb-1 text-foreground">
                Supplier / Vendor Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                disabled={isView}
                value={formData.vendorName || ""}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                placeholder="e.g. Apex Textile Chemical & Dyestuffs Ltd"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
              {formErrors.vendorName && (
                <p className="text-[10px] text-rose-500 mt-1">{formErrors.vendorName}</p>
              )}
            </div>

            {/* Multi-Selection Vendor Category */}
            <div className="relative">
              <label className="block text-xs font-bold mb-1 text-foreground">
                Vendor Category
              </label>
              
              {/* Selected Categories Tags */}
              <div
                onClick={() => !isView && setCategoryDropdownOpen((prev) => !prev)}
                className={`min-h-9 p-1.5 rounded-lg border border-border/80 bg-background text-xs font-medium focus-within:border-amber-500 flex flex-wrap items-center gap-1.5 cursor-pointer ${
                  isView ? "bg-muted/50 cursor-default" : ""
                }`}
              >
                {(() => {
                  const selectedList = formData.vendorCategory
                    ? formData.vendorCategory.split(",").map((s) => s.trim()).filter(Boolean)
                    : [];
                  if (selectedList.length === 0) {
                    return <span className="text-muted-foreground text-xs px-1.5">Select Vendor Categories...</span>;
                  }
                  return selectedList.map((catName) => (
                    <span
                      key={catName}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[11px] font-bold"
                    >
                      {catName}
                      {!isView && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const next = selectedList.filter((c) => c !== catName);
                            setFormData({ ...formData, vendorCategory: next.join(", ") });
                          }}
                          className="hover:text-rose-500 transition-colors"
                        >
                          <X className="size-3" />
                        </button>
                      )}
                    </span>
                  ));
                })()}
                {!isView && (
                  <ChevronDown className="size-3.5 text-muted-foreground ml-auto shrink-0 mr-1" />
                )}
              </div>

              {/* Multi-Selection Dropdown Menu */}
              {categoryDropdownOpen && !isView && (
                <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-card rounded-xl border border-border shadow-xl p-2 space-y-1.5 max-h-56 flex flex-col">
                  <div className="relative shrink-0">
                    <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      autoFocus
                      value={categorySearchQuery}
                      onChange={(e) => setCategorySearchQuery(e.target.value)}
                      placeholder="Search categories..."
                      className="w-full pl-8 pr-2.5 h-7.5 rounded-lg border border-border/80 bg-muted/40 text-xs font-medium focus:border-amber-500 outline-none"
                    />
                  </div>
                  <div className="overflow-y-auto flex-1 divide-y divide-border/40 pr-0.5">
                    {vendorCategories
                      .filter((vc) =>
                        !categorySearchQuery.trim() ||
                        vc.categoryName.toLowerCase().includes(categorySearchQuery.toLowerCase())
                      )
                      .map((vc) => {
                        const selectedList = formData.vendorCategory
                          ? formData.vendorCategory.split(",").map((s) => s.trim()).filter(Boolean)
                          : [];
                        const isSelected = selectedList.includes(vc.categoryName);
                        return (
                          <button
                            type="button"
                            key={vc.id}
                            onClick={() => {
                              let next: string[];
                              if (isSelected) {
                                next = selectedList.filter((c) => c !== vc.categoryName);
                              } else {
                                next = [...selectedList, vc.categoryName];
                              }
                              setFormData({ ...formData, vendorCategory: next.join(", ") });
                            }}
                            className={`w-full py-1.5 px-2 rounded-md text-xs font-medium text-left flex items-center justify-between hover:bg-amber-500/10 hover:text-amber-600 transition cursor-pointer ${
                              isSelected ? "bg-amber-500/15 text-amber-600 font-bold" : "text-foreground"
                            }`}
                          >
                            <span>{vc.categoryName}</span>
                            {isSelected && <Check className="size-3.5 text-amber-500 shrink-0" />}
                          </button>
                        );
                      })}
                  </div>
                  <div className="pt-1 border-t border-border/40 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setCategoryDropdownOpen(false)}
                      className="px-2.5 py-1 text-[11px] font-bold rounded bg-amber-500 text-white hover:bg-amber-600 cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-foreground">Business Type</label>
                <span className="text-[10px] text-muted-foreground font-semibold">Master Data</span>
              </div>
              <select
                disabled={isView}
                value={
                  formData.businessType ||
                  (allBusinessTypes.length > 0 ? allBusinessTypes[0].businessTypeName : "Manufacturing")
                }
                onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              >
                {allBusinessTypes.map((bt) => (
                  <option key={bt.id} value={bt.businessTypeName}>
                    {bt.businessTypeName} ({bt.typeCode})
                  </option>
                ))}
                {formData.businessType &&
                  !allBusinessTypes.some((bt) => bt.businessTypeName === formData.businessType) && (
                    <option value={formData.businessType}>{formData.businessType}</option>
                  )}
              </select>
            </div>

            {/* Country with Auto-derived Local / Foreign Determination */}
            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Country</label>
              <select
                disabled={isView}
                value={formData.country || "Bangladesh"}
                onChange={(e) => {
                  const country = e.target.value;
                  const localForeignStatus = country.trim().toLowerCase() === "bangladesh" ? "Local" : "Foreign";
                  setFormData({ ...formData, country, localForeignStatus });
                }}
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              >
                {origins.map((o) => (
                  <option key={o.id} value={o.originName}>
                    {o.originName}
                  </option>
                ))}
              </select>
            </div>

            {/* Auto-derived Local / Foreign Status Indicator */}
            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">
                Origin Status
              </label>
              <div className="w-full h-9 px-3 rounded-lg border border-border/80 bg-muted/40 flex items-center justify-between text-xs">
                <span
                  className={`font-black uppercase tracking-wider text-[11px] px-2 py-0.5 rounded-full border ${
                    (formData.localForeignStatus || (formData.country?.toLowerCase() === "bangladesh" ? "Local" : "Foreign")) === "Local"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                      : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30"
                  }`}
                >
                  {formData.localForeignStatus || (formData.country?.toLowerCase() === "bangladesh" ? "Local" : "Foreign")}
                </span>
                <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                  <Globe className="size-3 text-muted-foreground" />
                  Auto
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Trade License No</label>
              <input
                type="text"
                disabled={isView}
                value={formData.tradeLicenseNo || ""}
                onChange={(e) => setFormData({ ...formData, tradeLicenseNo: e.target.value })}
                placeholder="e.g. TRAD/DNCC/120934/2024"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">TIN</label>
              <input
                type="text"
                disabled={isView}
                value={formData.tin || ""}
                onChange={(e) => setFormData({ ...formData, tin: e.target.value })}
                placeholder="Tax Identification Number"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">BIN / VAT Reg</label>
              <input
                type="text"
                disabled={isView}
                value={formData.bin || ""}
                onChange={(e) => setFormData({ ...formData, bin: e.target.value })}
                placeholder="Business Identification Number"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            {isOnboardingRequired && (
              <div>
                <label className="block text-xs font-bold mb-1 text-foreground">
                  Years in Garment Industry
                </label>
                <input
                  type="text"
                  disabled={isView}
                  value={(formData as any).yearsInGarmentIndustry || "17 Years"}
                  onChange={(e) =>
                    setFormData({ ...formData, yearsInGarmentIndustry: e.target.value } as any)
                  }
                  placeholder="e.g. 17 Years (Min 3 yrs preferred)"
                  className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Status</label>
              <select
                disabled={isView}
                value={formData.status || "Active"}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as "Active" | "Inactive" })
                }
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="col-span-full">
              <label className="block text-xs font-bold mb-1 text-foreground">Full Address</label>
              <textarea
                rows={2}
                disabled={isView}
                value={formData.address || ""}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Corporate Office, Factory or Warehouse location"
                className="w-full p-2.5 rounded-lg border border-border/80 bg-background text-xs resize-none focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact Information */}
        <div className="bg-card rounded-2xl border border-border/70 p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border/60">
            <Building className="size-4 text-blue-500" />
            <h2 className="text-sm font-bold text-foreground">Contact Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">
                Contact Person Name
              </label>
              <input
                type="text"
                disabled={isView}
                value={formData.contactPersonName || ""}
                onChange={(e) => setFormData({ ...formData, contactPersonName: e.target.value })}
                placeholder="e.g. Engr. M. A. Hasan"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Designation</label>
              <input
                type="text"
                disabled={isView}
                value={formData.designation || ""}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                placeholder="e.g. Head of Commercial / Sales Director"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                disabled={isView}
                value={formData.mobileNumber || ""}
                onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                placeholder="e.g. +880 1711-XXXXXX"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
              {formErrors.mobileNumber && (
                <p className="text-[10px] text-rose-500 mt-1">{formErrors.mobileNumber}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Email Address</label>
              <input
                type="email"
                disabled={isView}
                value={formData.emailAddress || ""}
                onChange={(e) => setFormData({ ...formData, emailAddress: e.target.value })}
                placeholder="commercial@supplier.com"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1 text-foreground">Website</label>
              <input
                type="text"
                disabled={isView}
                value={formData.website || ""}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                placeholder="https://www.supplier-company.com"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Bank Information */}
        <div className="bg-card rounded-2xl border border-border/70 p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border/60">
            <CreditCard className="size-4 text-emerald-500" />
            <h2 className="text-sm font-bold text-foreground">Bank Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Bank Name</label>
              <input
                type="text"
                disabled={isView}
                value={formData.bankName || ""}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="e.g. Eastern Bank PLC"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Branch Name</label>
              <input
                type="text"
                disabled={isView}
                value={formData.branchName || ""}
                onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                placeholder="e.g. Principal Branch, Dhaka"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Account Name</label>
              <input
                type="text"
                disabled={isView}
                value={formData.accountName || ""}
                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                placeholder="Exact legal corporate account name"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Account Number</label>
              <input
                type="text"
                disabled={isView}
                value={formData.accountNumber || ""}
                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                placeholder="e.g. 1011020030405"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-mono font-bold focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">Routing Number</label>
              <input
                type="text"
                disabled={isView}
                value={formData.routingNumber || ""}
                onChange={(e) => setFormData({ ...formData, routingNumber: e.target.value })}
                placeholder="e.g. 095260123"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-mono focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-foreground">SWIFT Code</label>
              <input
                type="text"
                disabled={isView}
                value={formData.swiftCode || ""}
                onChange={(e) => setFormData({ ...formData, swiftCode: e.target.value })}
                placeholder="e.g. EBLBBDDH"
                className="w-full h-9 px-3 rounded-lg border border-border/80 bg-background text-xs font-mono focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Procurement Terms */}
        <div className="bg-card rounded-2xl border border-border/70 p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border/60">
            <FileText className="size-4 text-purple-500" />
            <h2 className="text-sm font-bold text-foreground">Procurement Terms</h2>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1 text-foreground">
              Terms & Conditions Short Description
            </label>
            <textarea
              rows={3}
              disabled={isView}
              value={formData.termsConditionsDescription || ""}
              onChange={(e) =>
                setFormData({ ...formData, termsConditionsDescription: e.target.value })
              }
              placeholder="Commercial agreement terms, warranty clauses, inspection standards, payment protocol..."
              className="w-full p-2.5 rounded-lg border border-border/80 bg-background text-xs resize-none focus:border-amber-500 outline-none disabled:bg-muted/50 disabled:text-foreground"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-border/80 bg-card hover:bg-muted text-foreground text-xs font-bold transition cursor-pointer"
          >
            {isView ? "Back to Supplier List" : "Cancel"}
          </button>
          {!isView && (
            <button
              type="submit"
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Save className="size-4" />
              <span>
                {mode === "create"
                  ? isOnboardingRequired
                    ? "Save & Generate Onboarding Invitation"
                    : "Save Supplier"
                  : "Update Supplier"}
              </span>
            </button>
          )}
        </div>
      </form>

      {/* Supplier Onboarding Invitation Modal */}
      <SupplierOnboardingInvitationModal
        isOpen={showInvitationModal}
        onClose={() => {
          setShowInvitationModal(false);
          onCancel(); // Supplier is already saved; return to master list
        }}
        onboardingRecord={createdOnboardingRecord}
        onOpenSupplierPortal={(token) => {
          window.open(`/supplier-onboarding/invitation/${token}`, "_blank", "noopener,noreferrer");
        }}
      />
    </div>
  );
}
