import React, { useState, useId } from "react";
import {
  Building2,
  Calendar,
  Clock,
  CreditCard,
  FileText,
  DollarSign,
  UploadCloud,
  FileCheck2,
  Trash2,
  Save,
  Eye,
  Send,
  AlertCircle,
  HelpCircle,
  Percent,
  CheckCircle2,
  FileUp,
  Package,
  Layers,
  ArrowRight,
  ShieldAlert,
  MessageSquare,
  Download,
  Calculator,
} from "lucide-react";
import {
  TwoFormQuotationData,
  QuotationItemDetail,
  PortalAttachment,
} from "@/lib/supplier-portal/types";
import {
  calculateFinancials,
  calculateItemTotal,
} from "@/lib/supplier-portal/mock-data";
import { toast } from "sonner";
import {
  DocumentStorageAttachmentControl,
  DocumentStorageAttachment,
} from "@/components/shared/DocumentStorageAttachmentControl";

interface Props {
  data: TwoFormQuotationData;
  onChange: (updated: TwoFormQuotationData) => void;
  onSaveDraft: () => void;
  onPreview: () => void;
  onSubmit: () => void;
  isSaving?: boolean;
}

const COMMON_PAYMENT_TERMS = [
  "30 Days Net Credit",
  "45 Days Net Credit",
  "60 Days Net Credit",
  "Immediate / Cash on Delivery (COD)",
  "50% Advance, 50% on Delivery",
  "LC at Sight (Letter of Credit)",
  "100% Against Shipping Documents",
];

export function SupplierQuotationEntryForm({
  data,
  onChange,
  onSaveDraft,
  onPreview,
  onSubmit,
  isSaving = false,
}: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputId = useId();

  // Helper to update top-level fields
  const handleFieldChange = (
    field: keyof TwoFormQuotationData,
    value: any
  ) => {
    const updated = { ...data, [field]: value };
    onChange(updated);
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  // Helper to recalculate item total and aggregate financial summary from items
  const computeItemAndSummary = (updatedItems: QuotationItemDetail[]) => {
    let grossQuotedAmount = 0;
    let totalDiscount = 0;
    let totalVat = 0;
    let totalTax = 0;
    let totalOther = 0;

    const computedItems = updatedItems.map((it) => {
      const qty = Number(it.requiredQuantity) || 0;
      const rate = Number(it.quotedUnitRate) || 0;
      const base = qty * rate;
      const disc = Number(it.discountAmount) || 0;
      const net = Math.max(0, base - disc);
      const vatPct = Number(it.vatPercent) || 0;
      const taxPct = Number(it.taxPercent) || 0;
      const vatAmt = (net * vatPct) / 100;
      const taxAmt = (net * taxPct) / 100;
      const other = Number(it.otherCharges) || 0;
      const quotedTotal = rate > 0 ? net + vatAmt + taxAmt + other : 0;

      grossQuotedAmount += base;
      totalDiscount += disc;
      totalVat += vatAmt;
      totalTax += taxAmt;
      totalOther += other;

      return { ...it, quotedTotal };
    });

    const netAfterDiscount = Math.max(0, grossQuotedAmount - totalDiscount);
    const vatPercent =
      netAfterDiscount > 0 ? Number(((totalVat / netAfterDiscount) * 100).toFixed(2)) : 0;
    const taxPercent =
      netAfterDiscount > 0 ? Number(((totalTax / netAfterDiscount) * 100).toFixed(2)) : 0;
    const netPayableTotal = netAfterDiscount + totalVat + totalTax + totalOther;

    return {
      items: computedItems,
      financialSummary: {
        grossQuotedAmount,
        discountAmount: totalDiscount,
        netAfterDiscount,
        vatPercent,
        vatAmount: totalVat,
        taxPercent,
        taxAmount: totalTax,
        otherCharges: totalOther,
        netPayableTotal,
      },
    };
  };

  // Helper for Quoted Unit Rate / Item Charge changes
  const handleItemFieldChange = (
    index: number,
    field: "quotedUnitRate" | "discountAmount" | "vatPercent" | "taxPercent" | "otherCharges",
    rawVal: string
  ) => {
    const numVal = parseFloat(rawVal);
    const safeVal = isNaN(numVal) ? 0 : Math.max(0, numVal);

    const updatedItems = [...data.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: safeVal,
    };

    const { items: computedItems, financialSummary } = computeItemAndSummary(updatedItems);

    onChange({
      ...data,
      items: computedItems,
      financialSummary,
    });

    if (field === "quotedUnitRate" && errors[`item_${index}`]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[`item_${index}`];
        return copy;
      });
    }
  };

  // Helper for Financial Summary inputs
  const handleFinancialChange = (
    field: "discountAmount" | "vatPercent" | "taxPercent" | "otherCharges",
    rawVal: string
  ) => {
    const num = parseFloat(rawVal);
    const safeVal = isNaN(num) ? 0 : Math.max(0, num);

    const currentFin = { ...data.financialSummary, [field]: safeVal };
    const recalculated = calculateFinancials(
      data.items,
      currentFin.discountAmount,
      currentFin.vatPercent,
      currentFin.taxPercent,
      currentFin.otherCharges
    );

    onChange({
      ...data,
      financialSummary: recalculated,
    });
  };

  // File Upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: PortalAttachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const sizeFormatted =
        file.size > 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(file.size / 1024)} KB`;

      newAttachments.push({
        id: `att-${Date.now()}-${i}`,
        category: "Official Quotation (PDF)",
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        fileSize: file.size,
        fileSizeFormatted: sizeFormatted,
        uploadedAt: new Date().toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    }

    onChange({
      ...data,
      attachments: [...data.attachments, ...newAttachments],
    });
    toast.success(`Attached ${files.length} document(s) successfully.`);
    e.target.value = "";
  };

  const handleRemoveAttachment = (id: string) => {
    onChange({
      ...data,
      attachments: data.attachments.filter((a) => a.id !== id),
    });
    toast.info("Attachment removed.");
  };

  // Validation before Preview / Submit
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!data.quotationRef || !data.quotationRef.trim()) {
      newErrors.quotationRef = "Quotation Reference No. is required.";
    }
    if (!data.quotationDate) {
      newErrors.quotationDate = "Quotation Date is required.";
    }
    if (!data.leadTimeDays || data.leadTimeDays <= 0) {
      newErrors.leadTimeDays = "Valid Delivery Lead Time (Days) is required.";
    }
    if (!data.paymentTerms || !data.paymentTerms.trim()) {
      newErrors.paymentTerms = "Payment Terms are required.";
    }

    // Check that at least one item has a quoted unit rate > 0
    let hasAnyQuoted = false;
    data.items.forEach((item, idx) => {
      if (item.quotedUnitRate && item.quotedUnitRate > 0) {
        hasAnyQuoted = true;
      } else {
        newErrors[`item_${idx}`] = "Quoted Unit Rate is required.";
      }
    });

    if (!hasAnyQuoted) {
      newErrors.itemsGeneral = "Please provide Quoted Unit Rates for the invited items.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all mandatory quotation fields marked in red.");
      return false;
    }

    return true;
  };

  const handlePreviewClick = () => {
    if (validateForm()) {
      onPreview();
    }
  };

  const handleSubmitClick = () => {
    if (validateForm()) {
      onSubmit();
    }
  };

  const formattedGross = data.financialSummary.grossQuotedAmount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedVat = data.financialSummary.vatAmount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedTax = data.financialSummary.taxAmount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedNet = data.financialSummary.netPayableTotal.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Form Title & Top Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-blue-200/80 bg-gradient-to-r from-[#eef5ff] via-[#f6faff] to-[#e4efff] p-5 sm:p-6 shadow-xs">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-blue-300/20 blur-2xl" />
        <div className="pointer-events-none absolute right-24 -bottom-16 h-40 w-40 rounded-full bg-sky-200/30 blur-2xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600 block mb-0.5">
                FORM 1 OF 2 - QUOTATION SUBMISSION
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Supplier Quotation Entry Form
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Please enter your competitive unit rates and commercial terms for Comparative Statement{" "}
                <strong className="text-slate-900 font-bold">{data.csNumber}</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
            <span className="px-3.5 py-1.5 rounded-full bg-white/95 text-slate-700 text-xs font-semibold border border-blue-200/80 shadow-2xs">
              Currency: <strong className="text-slate-900">{data.currency}</strong>
            </span>
            <span
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border shadow-2xs ${
                data.status === "Submitted"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-300/80"
              }`}
            >
              Status: {data.status}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION A: Quotation Information */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-7 h-7 rounded-full bg-[#1d64e6] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              A
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Quotation Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
            {/* 1. Supplier Name (Read-Only) */}
            <div className="lg:col-span-4">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                Supplier Name
              </label>
              <input
                type="text"
                readOnly
                value={data.supplierName}
                className="w-full h-10 px-3 rounded-lg bg-slate-50/90 border border-slate-200 text-slate-900 font-semibold text-sm cursor-not-allowed outline-none"
              />
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                Code: {data.supplierCode} • Contact: {data.contactPerson} ({data.mobile})
              </span>
            </div>

            {/* 2. Quotation Ref No. */}
            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#1d64e6]" />
                Quotation Ref No. <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={data.quotationRef}
                onChange={(e) => handleFieldChange("quotationRef", e.target.value)}
                placeholder="e.g. QT-2026-0889"
                className={`w-full h-10 px-3 rounded-lg bg-white border ${
                  errors.quotationRef ? "border-destructive ring-1 ring-destructive" : "border-slate-200"
                } text-slate-900 text-sm font-medium focus:border-[#1d64e6] focus:ring-2 focus:ring-blue-500/15 outline-none transition`}
              />
              {errors.quotationRef && (
                <span className="text-[11px] text-destructive mt-1 block font-medium">
                  {errors.quotationRef}
                </span>
              )}
            </div>

            {/* 3. Quotation Date */}
            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#1d64e6]" />
                Quotation Date <span className="text-destructive">*</span>
              </label>
              <input
                type="date"
                value={data.quotationDate}
                onChange={(e) => handleFieldChange("quotationDate", e.target.value)}
                className={`w-full h-10 px-3 rounded-lg bg-white border ${
                  errors.quotationDate ? "border-destructive ring-1 ring-destructive" : "border-slate-200"
                } text-slate-900 text-sm font-medium focus:border-[#1d64e6] focus:ring-2 focus:ring-blue-500/15 outline-none transition`}
              />
              {errors.quotationDate && (
                <span className="text-[11px] text-destructive mt-1 block font-medium">
                  {errors.quotationDate}
                </span>
              )}
            </div>

            {/* 4. Lead Time (Days) */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#1d64e6]" />
                Lead Time (Days) <span className="text-destructive">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={data.leadTimeDays || ""}
                onChange={(e) => handleFieldChange("leadTimeDays", parseInt(e.target.value, 10) || 0)}
                placeholder="e.g. 14"
                className={`w-full h-10 px-3 rounded-lg bg-white border ${
                  errors.leadTimeDays ? "border-destructive ring-1 ring-destructive" : "border-slate-200"
                } text-slate-900 text-sm font-medium focus:border-[#1d64e6] focus:ring-2 focus:ring-blue-500/15 outline-none transition`}
              />
              {errors.leadTimeDays && (
                <span className="text-[11px] text-destructive mt-1 block font-medium">
                  {errors.leadTimeDays}
                </span>
              )}
            </div>

            {/* 5. Quotation Valid Until */}
            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#1d64e6]" />
                Quotation Valid Until
              </label>
              <input
                type="date"
                value={data.quotationValidUntil || ""}
                onChange={(e) => handleFieldChange("quotationValidUntil", e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-slate-200 text-slate-900 text-sm font-medium focus:border-[#1d64e6] focus:ring-2 focus:ring-blue-500/15 outline-none transition"
              />
            </div>

            {/* 6. Payment Terms */}
            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#1d64e6]" />
                Payment Terms <span className="text-destructive">*</span>
              </label>
              <select
                value={data.paymentTerms || ""}
                onChange={(e) => handleFieldChange("paymentTerms", e.target.value)}
                className={`w-full h-10 px-3 rounded-lg bg-white border ${
                  errors.paymentTerms ? "border-destructive ring-1 ring-destructive" : "border-slate-200"
                } text-slate-900 text-sm font-medium focus:border-[#1d64e6] outline-none transition`}
              >
                <option value="" disabled>
                  Select payment term...
                </option>
                {COMMON_PAYMENT_TERMS.map((term) => (
                  <option key={term} value={term}>
                    {term}
                  </option>
                ))}
                {data.paymentTerms && !COMMON_PAYMENT_TERMS.includes(data.paymentTerms) && (
                  <option value={data.paymentTerms}>{data.paymentTerms}</option>
                )}
              </select>
              {errors.paymentTerms && (
                <span className="text-[11px] text-destructive mt-1 block font-medium">
                  {errors.paymentTerms}
                </span>
              )}
            </div>

            {/* 7. Remarks */}
            <div className="lg:col-span-6">
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                Remarks
              </label>
              <input
                type="text"
                value={data.remarks || ""}
                onChange={(e) => handleFieldChange("remarks", e.target.value)}
                placeholder="Enter quotation remarks, validity notes, or delivery conditions..."
                className="w-full h-10 px-3 rounded-lg bg-white border border-slate-200 text-slate-900 text-sm font-medium focus:border-[#1d64e6] focus:ring-2 focus:ring-blue-500/15 outline-none transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION B: Item-wise Quotation Details */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#1d64e6] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              B
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Item-wise Quotation Details
              </h2>
              <span className="text-xs text-slate-500 block">
                {data.items.length} Procurement Item(s) in CS Invitation • Only Quoted Unit Rate is editable
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 bg-[#eff6ff] border border-blue-200/80 px-3.5 py-1.5 rounded-full">
            <HelpCircle className="w-3.5 h-3.5 text-[#1d64e6] shrink-0" />
            <span>
              Original specs, brand, origin, UOM &amp; quantities are fixed by Procurement.
            </span>
          </div>
        </div>

        {errors.itemsGeneral && (
          <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.itemsGeneral}</span>
          </div>
        )}

        {/* Table: Location/Item wise Quotation */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-xs text-left border-collapse min-w-[980px]">
            <thead className="bg-[#eef4fc] text-slate-700 text-[11px] font-bold border-b border-blue-100">
              <tr>
                <th className="py-3 px-3 text-center w-10">SL</th>
                <th className="py-3 px-3 min-w-[200px]">
                  Item Description
                  <span className="block text-[10px] font-medium text-slate-500">Code</span>
                </th>
                <th className="py-3 px-3 min-w-[220px]">Specification</th>
                <th className="py-3 px-3 min-w-[120px]">Brand</th>
                <th className="py-3 px-3 min-w-[100px]">Origin</th>
                <th className="py-3 px-3 text-center w-16">MKT UoM</th>
                <th className="py-3 px-3 text-right min-w-[85px]">Required Qty</th>
                <th className="py-3 px-3 text-right min-w-[130px] text-[#1d64e6]">
                  Quoted Unit Rate (৳) <span className="text-destructive">*</span>
                </th>
                <th className="py-3 px-3 text-right min-w-[95px]">
                  Discount (৳)
                </th>
                <th className="py-3 px-3 text-right min-w-[80px]">
                  VAT (%)
                </th>
                <th className="py-3 px-3 text-right min-w-[80px]">
                  Tax (%)
                </th>
                <th className="py-3 px-3 text-right min-w-[100px]">
                  Other Charges (৳)
                </th>
                <th className="py-3 px-3 text-right min-w-[135px] text-[#1d64e6]">
                  Quoted Total (৳)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {data.items.map((item, idx) => {
                const hasItemError = Boolean(errors[`item_${idx}`]);
                return (
                  <tr key={item.itemId || idx} className="hover:bg-muted/30 transition-colors">
                    {/* SL */}
                    <td className="py-3 px-3 text-center font-bold text-muted-foreground">
                      {idx + 1}
                    </td>

                    {/* Item Description (Read-Only) */}
                    <td className="py-3 px-3 font-semibold text-foreground">
                      <div>{item.itemName}</div>
                      {item.itemCode && (
                        <span className="text-[10px] font-mono text-muted-foreground">
                          Code: {item.itemCode}
                        </span>
                      )}
                    </td>

                    {/* Specification (Read-Only) */}
                    <td className="py-3 px-3 text-muted-foreground text-[11px] leading-relaxed">
                      {item.specification || "Standard Specification"}
                    </td>

                    {/* Brand (Read-Only) */}
                    <td className="py-3 px-3 text-slate-800 font-medium">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#eef4fc] border border-blue-200/70 text-[11px] font-semibold text-[#1d4ed8]">
                        {item.brand || "OEM / Approved"}
                      </span>
                    </td>

                    {/* Origin (Read-Only) */}
                    <td className="py-3 px-3 text-slate-600 font-medium">
                      {item.origin || "International"}
                    </td>

                    {/* UOM (Read-Only) */}
                    <td className="py-3 px-3 text-center font-bold text-slate-800">
                      <span className="text-[11px] font-bold text-slate-800">
                        {item.uom}
                      </span>
                    </td>

                    {/* Required Quantity (Read-Only) */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-foreground">
                      {item.requiredQuantity.toLocaleString()}
                    </td>

                    {/* Quoted Unit Rate (Supplier Input) */}
                    <td className="py-2.5 px-2.5">
                      <div className="relative">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={item.quotedUnitRate || ""}
                          onChange={(e) => handleItemFieldChange(idx, "quotedUnitRate", e.target.value)}
                          placeholder="0.00"
                          className={`w-full h-8 px-2.5 rounded-md bg-white border ${
                            hasItemError
                              ? "border-destructive ring-1 ring-destructive"
                              : "border-slate-200 focus:border-[#1d64e6]"
                          } text-right font-mono font-bold text-slate-900 text-xs focus:ring-2 focus:ring-blue-500/15 outline-none transition`}
                        />
                      </div>
                      {hasItemError && (
                        <span className="text-[10px] text-destructive block text-right mt-0.5 font-medium">
                          Required
                        </span>
                      )}
                    </td>

                    {/* Discount (৳) */}
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={item.discountAmount ?? ""}
                        onChange={(e) => handleItemFieldChange(idx, "discountAmount", e.target.value)}
                        placeholder="0.00"
                        className="w-full h-8 px-2 rounded-md bg-white border border-slate-200 text-right font-mono font-medium text-slate-800 text-xs focus:border-[#1d64e6] outline-none"
                      />
                    </td>

                    {/* VAT (%) */}
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={item.vatPercent ?? ""}
                        onChange={(e) => handleItemFieldChange(idx, "vatPercent", e.target.value)}
                        placeholder="0.0"
                        className="w-full h-8 px-2 rounded-md bg-white border border-slate-200 text-right font-mono font-medium text-slate-800 text-xs focus:border-[#1d64e6] outline-none"
                      />
                    </td>

                    {/* Tax (%) */}
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={item.taxPercent ?? ""}
                        onChange={(e) => handleItemFieldChange(idx, "taxPercent", e.target.value)}
                        placeholder="0.0"
                        className="w-full h-8 px-2 rounded-md bg-white border border-slate-200 text-right font-mono font-medium text-slate-800 text-xs focus:border-[#1d64e6] outline-none"
                      />
                    </td>

                    {/* Other Charges (৳) */}
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={item.otherCharges ?? ""}
                        onChange={(e) => handleItemFieldChange(idx, "otherCharges", e.target.value)}
                        placeholder="0.00"
                        className="w-full h-8 px-2 rounded-md bg-white border border-slate-200 text-right font-mono font-medium text-slate-800 text-xs focus:border-[#1d64e6] outline-none"
                      />
                    </td>

                    {/* Quoted Total (System Calculated) */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-[#1d64e6] text-xs sm:text-sm tabular-nums">
                      {item.quotedTotal.toLocaleString("en-BD", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Table Subtotal Footer */}
            <tfoot className="bg-[#f8fafc] font-bold border-t border-slate-200">
              <tr>
                <td colSpan={6} className="py-3 px-3 text-right text-[11px] uppercase tracking-wider text-slate-600">
                  ITEM-WISE TOTALS:
                </td>
                <td className="py-3 px-3 text-right font-mono text-slate-900 font-bold">
                  {data.items.reduce((s, it) => s + it.requiredQuantity, 0).toLocaleString()}
                </td>
                <td colSpan={5} className="py-3 px-3 text-right text-xs text-slate-500 font-semibold">
                  Net Quoted Total:
                </td>
                <td className="py-3 px-3 text-right font-mono text-sm font-black text-[#1d64e6]">
                  ৳ {formattedNet}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* SECTION C: Financial Summary & Taxes */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#1d64e6] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              C
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Financial Summary &amp; Taxes
              </h2>
              <span className="text-xs text-slate-500 block">
                Auto-consolidated from item-wise rates, discounts, VAT, Tax/AIT, and other charges.
              </span>
            </div>
          </div>

          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#eff6ff] border border-blue-200/80 text-[#1d64e6] text-xs font-semibold self-start sm:self-center">
            Gross − Discount + VAT + Tax + Other Charges = Net Payable
          </span>
        </div>

        {/* Redesigned Calculation Breakdown */}
        <div className="rounded-2xl bg-[#f4f8fe] border border-blue-100/90 p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            {/* Left Card: Calculation Breakdown */}
            <div className="md:col-span-7 bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-7 h-7 rounded-lg bg-[#eef4fc] text-[#1d64e6] flex items-center justify-center">
                  <Calculator className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-slate-900">
                  Calculation Breakdown
                </span>
              </div>

              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-700 font-medium">Gross Quoted Amount</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">৳ {formattedGross}</span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-[#1d64e6] font-medium">Total Discount Amount</span>
                  <span className="font-mono font-bold text-[#1d64e6] tabular-nums">
                    − ৳ {data.financialSummary.discountAmount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-700 font-medium">Taxable Base (Gross − Discount)</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    ৳ {data.financialSummary.netAfterDiscount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-700 font-medium">Total VAT ({data.financialSummary.vatPercent}%)</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">+ ৳ {formattedVat}</span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-700 font-medium">Total Tax / AIT ({data.financialSummary.taxPercent}%)</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">+ ৳ {formattedTax}</span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-700 font-medium">Total Other Charges</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    + ৳ {data.financialSummary.otherCharges.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Card: Final Net Payable Total */}
            <div className="md:col-span-5 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#eff6ff] via-[#e0eeff] to-[#cfe3ff] border border-blue-200/90 text-slate-900 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
              <div className="pointer-events-none absolute -right-10 -bottom-12 h-44 w-44 rounded-full bg-white/50 blur-xl" />
              <div className="pointer-events-none absolute right-12 top-6 h-24 w-24 rounded-full bg-blue-300/20 blur-xl" />

              <div className="relative">
                <div className="w-9 h-9 rounded-lg bg-white/80 border border-blue-200/80 text-[#1d64e6] flex items-center justify-center mb-4 shadow-2xs">
                  <Calculator className="w-4 h-4" />
                </div>
                <span className="text-base sm:text-lg font-bold text-slate-900 block">
                  Final Net Payable Total
                </span>
                <p className="text-xs text-slate-600 mt-1">
                  Consolidated payable amount across {data.items.length} item(s)
                </p>
              </div>

              <div className="relative mt-6 pt-4 border-t border-blue-200/80 flex items-center justify-between gap-2">
                <span className="text-2xl sm:text-3xl font-mono font-black text-[#1d4ed8] tracking-tight tabular-nums">
                  ৳ {formattedNet}
                </span>
                <span className="px-3 py-1 rounded-lg bg-white/80 border border-blue-200/80 text-xs font-bold text-[#1d64e6] shrink-0">
                  {data.currency}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION D: Supporting Attachment */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#1d64e6] text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
              D
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Supporting Attachment
              </h2>
              <span className="text-xs text-slate-500 block">
                Upload official quotation dossier, technical brochures, data sheets, and compliance certificates.
              </span>
            </div>
          </div>

          <DocumentStorageAttachmentControl
            attachments={(data.attachments || []).map((a) => ({
              id: a.id,
              title: a.fileName.replace(/\.[^/.]+$/, ""),
              fileName: a.fileName,
              fileSize: a.fileSizeFormatted,
              uploadTime: a.uploadedAt,
              dataUrl: a.fileUrl,
            }))}
            onChange={(nextAtts: DocumentStorageAttachment[]) => {
              const mapped: PortalAttachment[] = nextAtts.map((d) => ({
                id: d.id,
                fileName: d.fileName,
                fileSizeFormatted: d.fileSize || "Uploaded",
                uploadedAt: d.uploadTime || new Date().toLocaleDateString(),
                fileUrl: d.dataUrl,
              }));
              onChange({
                ...data,
                attachments: mapped,
              });
            }}
            modalTitle="Document Storage — Material Receive Attachments"
            referenceText={`CS: ${data.csNumber || "Draft"} • Supplier: ${data.supplierName}`}
            uploadedByDefault={data.supplierName}
            buttonLabel="Attachment"
          />
        </div>
      </div>

      {/* SECTION E: Form Actions */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-30 backdrop-blur-md bg-white/95">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Save className="w-4 h-4 text-slate-400" />
          <span>
            {isSaving ? "Saving draft..." : data.lastSavedAt ? `Last draft saved ${new Date(data.lastSavedAt).toLocaleTimeString()}` : "Ready to save or submit"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {/* Action 1: Save as Draft */}
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSaving}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 font-semibold text-xs transition shadow-2xs cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#1d64e6]" />
            Save as Draft
          </button>

          {/* Action 2: Preview Quotation */}
          <button
            type="button"
            onClick={handlePreviewClick}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] active:bg-[#1e40af] text-white font-semibold text-xs transition shadow-sm shadow-blue-600/20 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            Preview Quotation
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Action 3: Submit Quotation */}
          <button
            type="button"
            onClick={handleSubmitClick}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] active:bg-[#003eb3] text-white font-semibold text-xs transition shadow-sm shadow-blue-600/20 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Submit Quotation
          </button>
        </div>
      </div>
    </div>
  );
}
