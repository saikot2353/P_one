import React, { useState } from "react";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Building2,
  X,
  Layers,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { SupplierInvitationRecord } from "@/lib/supplier-portal/types";
import { getStoredInvitations, resetSupplierPortalData } from "@/lib/supplier-portal/storage";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

interface Props {
  invitation: SupplierInvitationRecord;
  activeForm?: "entry" | "preview" | "submitted";
  isSaving?: boolean;
  lastSavedTime?: string | null;
  onSelectInvitation?: (token: string) => void;
  onResetData?: () => void;
}

export function SupplierPortalHeader({
  invitation,
  activeForm = "entry",
  isSaving = false,
  lastSavedTime = null,
  onSelectInvitation,
  onResetData,
}: Props) {
  const [showDemoModal, setShowDemoModal] = useState(false);
  const allInvitations = getStoredInvitations();

  // Compute countdown to submission deadline
  const deadline = new Date(invitation.csInfo.submissionDeadline);
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const isExpired = diffMs <= 0;

  const handleReset = () => {
    if (confirm("Reset all Supplier Portal demonstration data back to default?")) {
      resetSupplierPortalData();
      toast.success("Supplier Portal demonstration data reset successfully.");
      if (onResetData) onResetData();
      else window.location.reload();
    }
  };

  return (
    <header className="bg-white border-b border-[#E2E8F0] text-[#172554] sticky top-0 z-40 shadow-xs">
      {/* Top Utility Ribbon */}
      <div className="border-b border-[#E2E8F0]/70 bg-[#F8FAFC]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-[#4169E1] font-bold border border-blue-200 text-[11px]">
              <span className="size-1.5 rounded-full bg-[#4169E1] animate-pulse" />
              OFFICIAL SUPPLIER PORTAL
            </span>
            <span className="text-slate-300 hidden sm:inline">•</span>
            <span className="text-[#64748B] font-medium hidden sm:inline">
              Pakiza Group Enterprise Procurement Subsystem
            </span>
          </div>

          {/* Demo Switcher & Auto-save status */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Auto-save indicator */}
            <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
              {isSaving ? (
                <>
                  <span className="size-2 rounded-full bg-amber-500 animate-ping" />
                  <span className="text-amber-700 font-medium">Saving draft...</span>
                </>
              ) : lastSavedTime ? (
                <>
                  <CheckCircle2 className="size-3.5 text-emerald-600" />
                  <span className="text-[#64748B]">Draft saved {lastSavedTime}</span>
                </>
              ) : null}
            </div>

            {/* Switch Demo Invitation Dropdown Button */}
            <button
              type="button"
              onClick={() => setShowDemoModal(true)}
              className="h-7 px-2.5 rounded-lg bg-white hover:bg-slate-50 text-[#172554] border border-[#E2E8F0] text-xs font-semibold flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
              title="Switch between sample supplier invitations"
            >
              <Sparkles className="size-3 text-[#4169E1]" />
              <span>Switch Supplier ({allInvitations.length})</span>
              <ChevronDown className="size-3 text-[#64748B]" />
            </button>

            {/* Reset Seed Button */}
            <button
              type="button"
              onClick={handleReset}
              className="h-7 px-2.5 rounded-lg bg-white hover:bg-slate-50 text-[#64748B] hover:text-[#172554] border border-[#E2E8F0] text-xs font-medium flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
              title="Reset all supplier portal demo data back to defaults"
            >
              <RotateCcw className="size-3 text-[#4169E1]" />
              <span className="hidden sm:inline">Reset Seed</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary Navigation / Meta Header */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Brand & Supplier Info */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#4169E1] flex items-center justify-center font-black text-white text-xl shadow-md shadow-[#4169E1]/20 shrink-0">
            P
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-[#172554] text-base sm:text-lg tracking-tight">
                Pakiza Group
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-sm sm:text-base font-bold text-foreground truncate">
                {invitation.supplierMaster.supplierName}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#64748B] text-[10px] font-mono font-bold">
                {invitation.supplierMaster.supplierCode}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#64748B] mt-0.5 flex-wrap">
              <span>CS Ref: <strong className="text-foreground">{invitation.csInfo.csNumber}</strong></span>
              <span>&bull;</span>
              <span className="truncate max-w-md hidden sm:inline">{invitation.csInfo.csSubject}</span>
            </div>
          </div>
        </div>

        {/* Workflow Badges & Countdown */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Two-Form Workflow Indicator */}
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 border border-border text-xs font-bold">
            <span
              className={`px-3 py-1 rounded-lg transition-all ${
                activeForm === "entry"
                  ? "bg-white text-primary shadow-xs font-black"
                  : "text-muted-foreground"
              }`}
            >
              1. Quotation Entry
            </span>
            <span
              className={`px-3 py-1 rounded-lg transition-all ${
                activeForm === "preview"
                  ? "bg-white text-primary shadow-xs font-black"
                  : "text-muted-foreground"
              }`}
            >
              2. Review &amp; Submit
            </span>
          </div>

          {/* Submission Deadline countdown badge */}
          <div
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              isExpired
                ? "bg-red-50 text-red-700 border-red-200"
                : diffDays <= 3
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-blue-50 text-[#4169E1] border-blue-200"
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isExpired
                ? "Submission Closed"
                : `Deadline: ${diffDays} day${diffDays === 1 ? "" : "s"} left`}
            </span>
          </div>
        </div>
      </div>

      {/* Switch Demo Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-border shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-primary" />
                <div>
                  <h3 className="font-bold text-foreground text-base">
                    Switch Supplier / Invitation
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Select an invitation scenario to test different tender specifications and items.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3">
              {allInvitations.map((inv) => {
                const isSelected =
                  inv.invitationToken.toLowerCase() ===
                  invitation.invitationToken.toLowerCase();

                return (
                  <div
                    key={inv.invitationToken}
                    onClick={() => {
                      if (onSelectInvitation) onSelectInvitation(inv.invitationToken);
                      setShowDemoModal(false);
                    }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected
                        ? "bg-primary/5 border-primary shadow-xs ring-1 ring-primary/30"
                        : "bg-white hover:bg-slate-50 border-border"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground text-sm">
                          {inv.supplierMaster.supplierName}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {inv.supplierMaster.supplierCode}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground mt-0.5 block truncate">
                        CS: <strong className="text-foreground">{inv.csInfo.csNumber}</strong> &bull; {inv.csInfo.csSubject}
                      </span>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1.5">
                        <span>{inv.items.length} tender items</span>
                        <span>&bull;</span>
                        <span className="font-mono">Ref: {inv.quotationData?.quotationRef || "QT-2026"}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-[10px] uppercase font-extrabold px-2.5 py-1 rounded-full border ${
                          inv.invitationStatus === "Submitted"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {inv.invitationStatus}
                      </span>
                      {isSelected ? (
                        <span className="text-xs font-bold text-primary block mt-1">
                          Current
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground hover:text-primary block mt-1">
                          Switch &rarr;
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 border-t border-border bg-slate-50 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                All records persist safely in browser Local Storage (<span className="font-mono text-primary">cripton_sqp_*</span>).
              </span>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="px-4 py-2 rounded-xl bg-white border border-border text-xs font-bold text-foreground hover:bg-slate-100 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
