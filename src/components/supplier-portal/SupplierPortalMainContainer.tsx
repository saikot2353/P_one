import React, { useState, useEffect, useCallback } from "react";
import {
  getStoredInvitations,
  getInvitationByToken,
  saveQuotationDraft,
  submitQuotation,
  resetSupplierPortalData,
  STORAGE_KEY_ACTIVE_TOKEN,
} from "@/lib/supplier-portal/storage";
import {
  SupplierInvitationRecord,
  TwoFormQuotationData,
} from "@/lib/supplier-portal/types";
import { SupplierPortalHeader } from "./SupplierPortalHeader";
import { SupplierPortalFooter } from "./SupplierPortalFooter";
import { SupplierQuotationEntryForm } from "./SupplierQuotationEntryForm";
import { SupplierQuotationPreviewForm } from "./SupplierQuotationPreviewForm";
import { SupplierQuotationSubmittedView } from "./SupplierQuotationSubmittedView";
import { toast } from "sonner";
import { AlertCircle, RefreshCw } from "lucide-react";

interface Props {
  initialToken?: string;
}

export function SupplierPortalMainContainer({ initialToken }: Props) {
  const [activeToken, setActiveToken] = useState<string>("");
  const [invitation, setInvitation] = useState<SupplierInvitationRecord | null>(null);
  const [formData, setFormData] = useState<TwoFormQuotationData | null>(null);
  const [activeView, setActiveView] = useState<"entry" | "preview" | "submitted">("entry");
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Initialize invitation on mount or token change
  useEffect(() => {
    const all = getStoredInvitations();
    let tokenToUse = initialToken;

    if (!tokenToUse && typeof window !== "undefined") {
      const savedActive = localStorage.getItem(STORAGE_KEY_ACTIVE_TOKEN);
      if (savedActive && all.some((inv) => inv.invitationToken.toLowerCase() === savedActive.toLowerCase())) {
        tokenToUse = savedActive;
      } else if (all.length > 0) {
        tokenToUse = all[0].invitationToken;
      }
    }

    if (!tokenToUse && all.length > 0) {
      tokenToUse = all[0].invitationToken;
    }

    if (tokenToUse) {
      setActiveToken(tokenToUse);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY_ACTIVE_TOKEN, tokenToUse);
      }

      const inv = getInvitationByToken(tokenToUse);
      if (inv) {
        setInvitation(inv);
        setFormData(inv.quotationData);
        if (inv.quotationData.status === "Submitted") {
          setActiveView("submitted");
        } else {
          setActiveView("entry");
        }
      }
    }
    setHasLoaded(true);
  }, [initialToken]);

  const handleSelectInvitation = (token: string) => {
    setActiveToken(token);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_ACTIVE_TOKEN, token);
    }
    const inv = getInvitationByToken(token);
    if (inv) {
      setInvitation(inv);
      setFormData(inv.quotationData);
      if (inv.quotationData.status === "Submitted") {
        setActiveView("submitted");
      } else {
        setActiveView("entry");
      }
      toast.info(`Switched to ${inv.supplierMaster.supplierName} (${inv.csInfo.csNumber})`);
    }
  };

  const handleResetData = () => {
    const fresh = resetSupplierPortalData();
    if (fresh.length > 0) {
      handleSelectInvitation(fresh[0].invitationToken);
    }
  };

  const handleFormDataChange = (updated: TwoFormQuotationData) => {
    setFormData(updated);
  };

  // Save Draft action
  const handleSaveDraft = useCallback(() => {
    if (!activeToken || !formData) return;
    setIsSaving(true);
    const success = saveQuotationDraft(activeToken, formData);
    setIsSaving(false);
    if (success) {
      const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setLastSavedTime(nowTime);
      toast.success("Quotation draft saved successfully to Local Storage.");
    } else {
      toast.error("Failed to save quotation draft.");
    }
  }, [activeToken, formData]);

  // Preview action (transitions Form 1 -> Form 2)
  const handlePreview = () => {
    if (!formData) return;
    handleSaveDraft();
    setActiveView("preview");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Back to Edit action (transitions Form 2 -> Form 1)
  const handleBackToEdit = () => {
    setActiveView("entry");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Submit action
  const handleSubmit = () => {
    if (!activeToken || !formData) return;
    setIsSubmitting(true);

    // Short simulated delay for smooth UX transition
    setTimeout(() => {
      const res = submitQuotation(activeToken, formData);
      setIsSubmitting(false);

      if (res.success && res.record) {
        setInvitation(res.record);
        setFormData(res.record.quotationData);
        setActiveView("submitted");
        window.scrollTo({ top: 0, behavior: "smooth" });

        if (res.syncedToCS) {
          toast.success(
            `Quotation submitted and transferred to CS Entry ${formData.csNumber} successfully!`
          );
        } else {
          toast.success("Quotation submitted successfully!");
        }
      } else {
        toast.error("Quotation submission encountered an error. Please try again.");
      }
    }, 400);
  };

  // Revise quotation action
  const handleReviseQuotation = () => {
    if (!formData) return;
    const unlocked: TwoFormQuotationData = {
      ...formData,
      status: "Draft",
      version: (formData.version || 1) + 1,
      quotationRef: `${formData.quotationRef.replace(/-V\d+$/i, "")}-V${(formData.version || 1) + 1}`,
    };
    setFormData(unlocked);
    saveQuotationDraft(activeToken, unlocked);
    setActiveView("entry");
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.info("Quotation unlocked for revision.");
  };

  if (!hasLoaded) {
    return (
      <div className="min-h-screen bg-[#F5F8FF] flex items-center justify-center p-6 text-foreground font-sans">
        <div className="flex items-center gap-3 p-6 rounded-2xl bg-white border border-border shadow-xs">
          <RefreshCw className="w-5 h-5 text-primary animate-spin" />
          <span className="text-sm font-bold">Loading Supplier Quotation Portal...</span>
        </div>
      </div>
    );
  }

  if (!invitation || !formData) {
    return (
      <div className="min-h-screen bg-[#F5F8FF] flex flex-col justify-between text-foreground font-sans">
        <header className="bg-white border-b border-border py-4 px-6">
          <span className="font-extrabold text-lg text-primary">Pakiza Group</span>
        </header>
        <div className="max-w-md mx-auto p-8 rounded-2xl bg-white border border-border text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold">Invitation Not Found</h2>
          <p className="text-xs text-muted-foreground">
            The supplier invitation token could not be verified or has expired.
          </p>
          <button
            type="button"
            onClick={handleResetData}
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md cursor-pointer"
          >
            Reset Demo Data &amp; Load Default Invitation
          </button>
        </div>
        <SupplierPortalFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF] text-foreground flex flex-col font-sans selection:bg-primary selection:text-white">
      {/* Universal Header */}
      <SupplierPortalHeader
        invitation={invitation}
        activeForm={activeView}
        isSaving={isSaving}
        lastSavedTime={lastSavedTime}
        onSelectInvitation={handleSelectInvitation}
        onResetData={handleResetData}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-8">
        {activeView === "entry" && (
          <SupplierQuotationEntryForm
            data={formData}
            onChange={handleFormDataChange}
            onSaveDraft={handleSaveDraft}
            onPreview={handlePreview}
            onSubmit={handleSubmit}
            isSaving={isSaving}
          />
        )}

        {activeView === "preview" && (
          <SupplierQuotationPreviewForm
            data={formData}
            onBackToEdit={handleBackToEdit}
            onConfirmSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        )}

        {activeView === "submitted" && (
          <SupplierQuotationSubmittedView
            data={formData}
            onViewQuotation={() => setActiveView("preview")}
            onReviseQuotation={handleReviseQuotation}
          />
        )}
      </main>

      {/* Universal Footer */}
      <SupplierPortalFooter />
    </div>
  );
}
