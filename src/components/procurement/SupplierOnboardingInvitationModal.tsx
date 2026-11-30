// src/components/procurement/SupplierOnboardingInvitationModal.tsx
// Modal for generating, displaying, and sharing unique Supplier Onboarding links via Email & WhatsApp

import { useState } from "react";
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Mail,
  Send,
  MessageSquare,
  Clock,
  ShieldCheck,
  Building,
  User,
  Phone,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  SupplierOnboardingRecord,
  formatWhatsAppPhone,
} from "@/lib/supplier-onboarding-data";

interface SupplierOnboardingInvitationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onboardingRecord: SupplierOnboardingRecord | null;
  onOpenSupplierPortal?: (token: string) => void;
}

export function SupplierOnboardingInvitationModal({
  isOpen,
  onClose,
  onboardingRecord,
  onOpenSupplierPortal,
}: SupplierOnboardingInvitationModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !onboardingRecord) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const onboardingUrl = `${origin}/supplier-onboarding/invitation/${onboardingRecord.invitationToken}`;

  const handleCopyLink = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(onboardingUrl);
      } else {
        // Fallback for older environments
        const textArea = document.createElement("textarea");
        textArea.value = onboardingUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      toast.success("Unique Supplier Onboarding URL copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Failed to copy link. Please select and copy manually.");
    }
  };

  // Compose Email Content
  const emailRecipient = onboardingRecord.vendorProfile.contactEmail || "supplier@example.com";
  const emailSubject = `Supplier Onboarding & Compliance Assessment – ${onboardingRecord.vendorProfile.supplierName}`;
  const emailBody = `Dear ${onboardingRecord.vendorProfile.primaryContactPerson || "Partner"},\n\n` +
    `Greetings from Pakiza Group Procurement & Supply Chain Division.\n\n` +
    `As part of our vendor evaluation policy, you are invited to complete the Supplier Onboarding Compliance Assessment for ${onboardingRecord.vendorProfile.supplierName}.\n\n` +
    `Please click the unique and secure link below to review your profile, fill out the compliance audit checklist, and submit your commercial benchmarks:\n\n` +
    `${onboardingUrl}\n\n` +
    `Note: This assessment link is personalized to your organization and valid for 30 days. No internal ERP account or login credentials are required.\n\n` +
    `Best regards,\n` +
    `Procurement Management Team\n` +
    `Pakiza Group`;

  const handleLaunchEmail = () => {
    const mailtoUrl = `mailto:${encodeURIComponent(emailRecipient)}?subject=${encodeURIComponent(
      emailSubject
    )}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailtoUrl;
    toast.info("Opened default email client with pre-composed onboarding invitation.");
  };

  // Compose WhatsApp Content
  const intlPhone = formatWhatsAppPhone(onboardingRecord.vendorProfile.contactNo);
  const displayPhone = onboardingRecord.vendorProfile.contactNo || (intlPhone ? `+${intlPhone}` : "");
  const whatsappText = `*Pakiza Group - Supplier Onboarding Invitation*\n\n` +
    `Dear ${onboardingRecord.vendorProfile.primaryContactPerson || "Partner"},\n` +
    `You are invited to complete the compliance and commercial assessment for *${onboardingRecord.vendorProfile.supplierName}*.\n\n` +
    `Access your secure onboarding portal here:\n${onboardingUrl}\n\n` +
    `Kindly submit your audit points and commercial terms to proceed with vendor approval.\n\n` +
    `_Pakiza Group Procurement Team_`;

  const handleLaunchWhatsApp = () => {
    const encodedText = encodeURIComponent(whatsappText);
    // Universal wa.me link: opens native WhatsApp App or WhatsApp Web selector seamlessly
    const waUrl = intlPhone
      ? `https://wa.me/${intlPhone}?text=${encodedText}`
      : `https://wa.me/?text=${encodedText}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    toast.info("Opening WhatsApp with pre-composed onboarding invitation.");
  };

  const handleLaunchWhatsAppWeb = () => {
    const encodedText = encodeURIComponent(whatsappText);
    const webUrl = intlPhone
      ? `https://web.whatsapp.com/send?phone=${intlPhone}&text=${encodedText}`
      : `https://web.whatsapp.com/send?text=${encodedText}`;
    window.open(webUrl, "_blank", "noopener,noreferrer");
    toast.info("Opening WhatsApp Web with pre-composed onboarding invitation.");
  };

  const handleDirectOpen = () => {
    if (onOpenSupplierPortal) {
      onOpenSupplierPortal(onboardingRecord.invitationToken);
    } else {
      window.open(onboardingUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden text-slate-800">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50/40">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <CheckCircle2 className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Supplier Onboarding Invitation
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                  Ready to Share
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Unique assessment link generated for vendor compliance audit
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Supplier Info Summary Strip */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Building className="size-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 text-sm block">
                  {onboardingRecord.vendorProfile.supplierName}
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  Code: <strong className="text-slate-700">{onboardingRecord.vendorCode}</strong> • Category: {onboardingRecord.vendorProfile.accessoryCategoryType}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-slate-500 text-[11px] block">Primary Contact</span>
              <span className="font-semibold text-slate-800">
                {onboardingRecord.vendorProfile.primaryContactPerson} ({onboardingRecord.vendorProfile.designation})
              </span>
            </div>
          </div>

          {/* Unique Onboarding URL Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-emerald-600" />
                <span>Unique &amp; Secure Supplier Onboarding URL</span>
              </label>
              <span className="text-[11px] text-slate-500 font-medium">
                Expires: {onboardingRecord.invitationExpiryDate.split(" ")[0]} (30 days)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <input
                  type="text"
                  readOnly
                  value={onboardingUrl}
                  className="w-full px-3 py-2 text-xs font-mono font-medium bg-slate-50 border border-slate-200 rounded-xl text-blue-700 select-all focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                  copied
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                }`}
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                <span>{copied ? "Copied!" : "Copy Link"}</span>
              </button>

              <button
                type="button"
                onClick={handleDirectOpen}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition cursor-pointer shrink-0"
                title="Preview supplier onboarding interface"
              >
                <ExternalLink className="size-3.5 text-slate-500" />
                <span className="hidden sm:inline">Open Portal</span>
              </button>
            </div>
          </div>

          {/* Channel Sharing Cards (Integration Ready) */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Share Invitation with Supplier
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Channel 1: Email */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-all flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Mail className="size-4" />
                      </div>
                      <span className="font-bold text-slate-900">Email Invitation</span>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                      Integration Ready
                    </span>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <p className="truncate">
                      <strong>To:</strong> {emailRecipient}
                    </p>
                    <p className="truncate">
                      <strong>Subject:</strong> {emailSubject}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLaunchEmail}
                  className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="size-3.5" />
                  <span>Send via Email Client</span>
                </button>
              </div>

              {/* Channel 2: WhatsApp */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 transition-all flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <MessageSquare className="size-4" />
                      </div>
                      <span className="font-bold text-slate-900">WhatsApp Notification</span>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Integration Ready
                    </span>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <p className="truncate">
                      <strong>Mobile:</strong> {displayPhone || "Contact number"}
                    </p>
                    <p className="truncate text-slate-500">
                      {intlPhone ? `Formatted: +${intlPhone}` : "Shareable to any WhatsApp contact or chat"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLaunchWhatsApp}
                    className="flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
                  >
                    <Phone className="size-3.5" />
                    <span>Open WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLaunchWhatsAppWeb}
                    className="py-2 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer"
                    title="Open directly in WhatsApp Web in browser"
                  >
                    <span>Web</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Invitation Tracking Info */}
          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 text-[11px] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Invitation Status:</span>
              <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                {onboardingRecord.invitationStatus || "Sent"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Submission Status:</span>
              <span className="font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                {onboardingRecord.submissionStatus === "Submitted"
                  ? `Submitted on ${onboardingRecord.submissionDate}`
                  : "Awaiting Supplier Submission"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Invitation Generated:</span>
              <span className="font-mono text-slate-700">{onboardingRecord.invitationDate}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-mono">
            Token: {onboardingRecord.invitationToken.substring(0, 16)}...
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white shadow-xs transition cursor-pointer"
          >
            Done &amp; Return
          </button>
        </div>
      </div>
    </div>
  );
}
