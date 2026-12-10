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
      <div className="bg-white rounded-2xl border border-border/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-bold text-xs mb-2 border border-blue-200">
              <span className="size-2 rounded-full bg-blue-600 animate-pulse" />
              FORM 1 OF 2 • QUOTATION SUBMISSION
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              Supplier Quotation Entry Form
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Please enter your competitive unit rates and commercial terms for Comparative Statement{" "}
              <strong className="text-foreground">{data.csNumber}</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
              Currency: <strong>{data.currency}</strong>
            </span>
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase border ${
                data.status === "Submitted"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              Status: {data.status}
            </span>
          </div>
        </div>

        {/* SECTION A: Quotation Information */}
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
              A
            </div>
            <h2 className="text-lg font-bold text-foreground">Quotation Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* 1. Supplier Name (Read-Only) */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-foreground mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                Supplier Name
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-muted-foreground font-semibold border border-slate-200 ml-auto">
                  System Provided (Read-Only)
                </span>
              </label>
              <input
                type="text"
                readOnly
                value={data.supplierName}
                className="w-full h-10 px-3 rounded-xl bg-slate-100/80 border border-border/80 text-foreground font-bold text-sm cursor-not-allowed outline-none shadow-2xs"
              />
              <span className="text-[11px] text-muted-foreground mt-1 block">
                Code: {data.supplierCode} • Contact: {data.contactPerson} ({data.mobile})
              </span>
            </div>

            {/* 2. Quotation Ref No. */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-primary" />
                Quotation Ref No. <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={data.quotationRef}
                onChange={(e) => handleFieldChange("quotationRef", e.target.value)}
                placeholder="e.g. QT-2026-0889"
                className={`w-full h-10 px-3 rounded-xl bg-white border ${
                  errors.quotationRef ? "border-destructive ring-1 ring-destructive" : "border-border"
                } text-foreground text-sm font-semibold focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition shadow-2xs`}
              />
              {errors.quotationRef && (
                <span className="text-[11px] text-destructive mt-1 block font-medium">
                  {errors.quotationRef}
                </span>
              )}
            </div>

            {/* 3. Quotation Date */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                Quotation Date <span className="text-destructive">*</span>
              </label>
              <input
                type="date"
                value={data.quotationDate}
                onChange={(e) => handleFieldChange("quotationDate", e.target.value)}
                className={`w-full h-10 px-3 rounded-xl bg-white border ${
                  errors.quotationDate ? "border-destructive ring-1 ring-destructive" : "border-border"
                } text-foreground text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition shadow-2xs`}
              />
              {errors.quotationDate && (
                <span className="text-[11px] text-destructive mt-1 block font-medium">
                  {errors.quotationDate}
                </span>
              )}
            </div>

            {/* 4. Lead Time (Days) */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" />
                Lead Time (Days) <span className="text-destructive">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={data.leadTimeDays || ""}
                onChange={(e) => handleFieldChange("leadTimeDays", parseInt(e.target.value, 10) || 0)}
                placeholder="e.g. 14"
                className={`w-full h-10 px-3 rounded-xl bg-white border ${
                  errors.leadTimeDays ? "border-destructive ring-1 ring-destructive" : "border-border"
                } text-foreground text-sm font-semibold focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition shadow-2xs`}
              />
              {errors.leadTimeDays && (
                <span className="text-[11px] text-destructive mt-1 block font-medium">
                  {errors.leadTimeDays}
                </span>
              )}
            </div>

            {/* 5. Payment Terms */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-foreground mb-1.5 flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-primary" />
                Payment Terms <span className="text-destructive">*</span>
              </label>
              <select
                value={data.paymentTerms || ""}
                onChange={(e) => handleFieldChange("paymentTerms", e.target.value)}
                className={`w-full h-10 px-3 rounded-xl bg-white border ${
                  errors.paymentTerms ? "border-destructive ring-1 ring-destructive" : "border-border"
                } text-foreground text-sm font-medium focus:border-primary outline-none transition shadow-2xs`}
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

            {/* 6. Remarks */}
            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-foreground mb-1.5">
                Remarks
              </label>
              <input
                type="text"
                value={data.remarks || ""}
                onChange={(e) => handleFieldChange("remarks", e.target.value)}
                placeholder="Enter quotation remarks, validity notes, or delivery conditions..."
                className="w-full h-10 px-3 rounded-xl bg-white border border-border text-foreground text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition shadow-2xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION B: Item-wise Quotation Details */}
      <div className="bg-white rounded-2xl border border-border/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
              B
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Item-wise Quotation Details
              </h2>
              <span className="text-xs text-muted-foreground block">
                {data.items.length} Procurement Item(s) in CS Invitation • Only Quoted Unit Rate is editable
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-blue-50/70 border border-blue-200/80 px-3 py-1.5 rounded-xl">
            <HelpCircle className="w-3.5 h-3.5 text-primary shrink-0" />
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
        <div className="overflow-x-auto border border-border/80 rounded-xl shadow-2xs">
          <table className="w-full text-xs text-left border-collapse min-w-[980px]">
            <thead className="bg-muted text-muted-foreground uppercase text-[10.5px] font-bold tracking-wider border-b border-border">
              <tr>
                <th className="py-3 px-3 text-center w-10">SL</th>
                <th className="py-3 px-3 min-w-[200px]">Item Description</th>
                <th className="py-3 px-3 min-w-[220px]">Specification</th>
                <th className="py-3 px-3 min-w-[120px]">Brand</th>
                <th className="py-3 px-3 min-w-[110px]">Origin</th>
                <th className="py-3 px-3 text-center w-16">MKT UoM</th>
                <th className="py-3 px-3 text-right min-w-[95px]">Required Qty</th>
                <th className="py-3 px-3 text-right min-w-[135px] bg-primary/10 text-primary">
                  Quoted Unit Rate (৳) *
                </th>
                <th className="py-3 px-3 text-right min-w-[110px] bg-primary/5">
                  Discount (৳)
                </th>
                <th className="py-3 px-3 text-right min-w-[95px] bg-primary/5">
                  VAT (%)
                </th>
                <th className="py-3 px-3 text-right min-w-[95px] bg-primary/5">
                  Tax (%)
                </th>
                <th className="py-3 px-3 text-right min-w-[115px] bg-primary/5">
                  Other Charges (৳)
                </th>
                <th className="py-3 px-3 text-right min-w-[140px] bg-primary/5 text-primary">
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
                    <td className="py-3 px-3 text-foreground font-medium">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px]">
                        {item.brand || "OEM / Approved"}
                      </span>
                    </td>

                    {/* Origin (Read-Only) */}
                    <td className="py-3 px-3 text-muted-foreground font-medium">
                      {item.origin || "International"}
                    </td>

                    {/* UOM (Read-Only) */}
                    <td className="py-3 px-3 text-center font-bold text-foreground">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px]">
                        {item.uom}
                      </span>
                    </td>

                    {/* Required Quantity (Read-Only) */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-foreground">
                      {item.requiredQuantity.toLocaleString()}
                    </td>

                    {/* Quoted Unit Rate (Supplier Input) */}
                    <td className="py-2.5 px-3 bg-primary/5">
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 text-muted-foreground text-xs font-semibold">
                          ৳
                        </span>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={item.quotedUnitRate || ""}
                          onChange={(e) => handleItemFieldChange(idx, "quotedUnitRate", e.target.value)}
                          placeholder="0.00"
                          className={`w-full h-8 pl-7 pr-2 rounded-lg bg-white border ${
                            hasItemError
                              ? "border-destructive ring-1 ring-destructive"
                              : "border-primary/40 focus:border-primary"
                          } text-right font-mono font-bold text-foreground text-xs focus:ring-2 focus:ring-primary/20 outline-none transition`}
                        />
                      </div>
                      {hasItemError && (
                        <span className="text-[10px] text-destructive block text-right mt-0.5 font-medium">
                          Required
                        </span>
                      )}
                    </td>

                    {/* Discount (৳) */}
                    <td className="py-2.5 px-2 bg-primary/5">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={item.discountAmount ?? ""}
                        onChange={(e) => handleItemFieldChange(idx, "discountAmount", e.target.value)}
                        placeholder="0.00"
                        className="w-full h-8 px-2 rounded-lg bg-white border border-border text-right font-mono font-semibold text-xs focus:border-primary outline-none"
                      />
                    </td>

                    {/* VAT (%) */}
                    <td className="py-2.5 px-2 bg-primary/5">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={item.vatPercent ?? ""}
                        onChange={(e) => handleItemFieldChange(idx, "vatPercent", e.target.value)}
                        placeholder="0.0"
                        className="w-full h-8 px-2 rounded-lg bg-white border border-border text-right font-mono font-semibold text-xs focus:border-primary outline-none"
                      />
                    </td>

                    {/* Tax (%) */}
                    <td className="py-2.5 px-2 bg-primary/5">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={item.taxPercent ?? ""}
                        onChange={(e) => handleItemFieldChange(idx, "taxPercent", e.target.value)}
                        placeholder="0.0"
                        className="w-full h-8 px-2 rounded-lg bg-white border border-border text-right font-mono font-semibold text-xs focus:border-primary outline-none"
                      />
                    </td>

                    {/* Other Charges (৳) */}
                    <td className="py-2.5 px-2 bg-primary/5">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={item.otherCharges ?? ""}
                        onChange={(e) => handleItemFieldChange(idx, "otherCharges", e.target.value)}
                        placeholder="0.00"
                        className="w-full h-8 px-2 rounded-lg bg-white border border-border text-right font-mono font-semibold text-xs focus:border-primary outline-none"
                      />
                    </td>

                    {/* Quoted Total (System Calculated) */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-primary bg-primary/5 text-sm">
                      ৳{" "}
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
            <tfoot className="bg-muted/70 font-bold border-t-2 border-border">
              <tr>
                <td colSpan={6} className="py-3 px-3 text-right text-xs uppercase tracking-wider text-muted-foreground">
                  Item-wise Totals:
                </td>
                <td className="py-3 px-3 text-right font-mono text-foreground font-bold">
                  {data.items.reduce((s, it) => s + it.requiredQuantity, 0).toLocaleString()}
                </td>
                <td colSpan={5} className="py-3 px-3 text-right text-xs text-muted-foreground font-semibold">
                  Net Quoted Total:
                </td>
                <td className="py-3 px-3 text-right font-mono text-sm font-black text-primary">
                  ৳ {formattedNet}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* SECTION C: Financial Summary & Taxes */}
      <div className="bg-white rounded-2xl border border-border/80 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
            C
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Financial Summary &amp; Taxes
            </h2>
            <span className="text-xs text-muted-foreground block">
              Auto-consolidated from item-wise rates, discounts, VAT, Tax/AIT, and other charges.
            </span>
          </div>
        </div>

        {/* Redesigned Calculation Breakdown */}
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white shadow-lg border border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white/[0.03]">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
              Calculation Breakdown
            </span>
            <span className="text-[11px] font-mono text-cyan-400">
              Gross − Discount + VAT + Tax + Other Charges = Net Payable
            </span>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-white/10">
                <span className="text-slate-300">Gross Quoted Amount</span>
                <span className="font-mono font-bold text-white tabular-nums">৳ {formattedGross}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/10 text-amber-300">
                <span>− Total Discount Amount</span>
                <span className="font-mono font-bold tabular-nums">
                  − ৳ {data.financialSummary.discountAmount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/10 text-slate-200 font-semibold">
                <span>Taxable Base (Gross − Discount)</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  ৳ {data.financialSummary.netAfterDiscount.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/10 text-cyan-300">
                <span>+ Total VAT ({data.financialSummary.vatPercent}%)</span>
                <span className="font-mono font-bold tabular-nums">+ ৳ {formattedVat}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/10 text-indigo-300">
                <span>+ Total Tax / AIT ({data.financialSummary.taxPercent}%)</span>
                <span className="font-mono font-bold tabular-nums">+ ৳ {formattedTax}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 text-emerald-300">
                <span>+ Total Other Charges</span>
                <span className="font-mono font-bold tabular-nums">
                  + ৳ {data.financialSummary.otherCharges.toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col justify-between h-full">
              <div>
                <span className="text-[11px] uppercase font-extrabold text-cyan-400 tracking-wider block">
                  Final Net Payable Total
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  Consolidated payable amount across {data.items.length} item(s)
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/15 flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-mono font-black text-white tracking-tight tabular-nums">
                  ৳ {formattedNet}
                </span>
                <span className="text-[11px] font-bold text-slate-300">
                  {data.currency}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION D: Supporting Attachment */}
      <div className="bg-white rounded-2xl border border-border/80 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
            D
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Supporting Attachment
            </h2>
            <span className="text-xs text-muted-foreground block">
              Upload official quotation dossier, technical brochures, data sheets, and compliance certificates.
            </span>
          </div>
        </div>

        {/* Upload Dropzone */}
        <label
          htmlFor={fileInputId}
          className="border-2 border-dashed border-border/80 hover:border-primary/60 bg-muted/20 hover:bg-muted/40 transition-all rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer group"
        >
          <input
            id={fileInputId}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-6 h-6" />
          </div>
          <span className="text-sm font-bold text-foreground block">
            Click to Browse or Drag &amp; Drop supporting files here
          </span>
          <span className="text-xs text-muted-foreground mt-1 block">
            Supported formats: PDF, Word (DOCX), Excel (XLSX), Images (PNG, JPG) • Max 15MB each
          </span>
        </label>

        {/* Attachments List */}
        {data.attachments && data.attachments.length > 0 && (
          <div className="mt-4 space-y-2">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider block">
              Attached Files ({data.attachments.length})
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.attachments.map((file) => (
                <div
                  key={file.id}
                  className="p-3 rounded-xl border border-border bg-slate-50/60 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileCheck2 className="w-4 h-4 text-primary shrink-0" />
                    <div className="min-w-0">
                      <span className="font-semibold text-foreground truncate block">
                        {file.fileName}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        {file.fileSizeFormatted} • Uploaded {file.uploadedAt}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachment(file.id)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer shrink-0"
                    title="Remove attachment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SECTION E: Form Actions */}
      <div className="bg-white rounded-2xl border border-border/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-30 backdrop-blur-md bg-white/95">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Save className="w-4 h-4 text-primary" />
          <span>
            {isSaving ? "Saving draft..." : data.lastSavedAt ? `Last draft saved ${new Date(data.lastSavedAt).toLocaleTimeString()}` : "Ready to save or submit"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Action 1: Save as Draft */}
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSaving}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-white hover:bg-slate-50 active:bg-slate-100 text-foreground font-bold text-xs transition shadow-2xs cursor-pointer"
          >
            <Save className="w-4 h-4 text-primary" />
            Save as Draft
          </button>

          {/* Action 2: Preview Quotation */}
          <button
            type="button"
            onClick={handlePreviewClick}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 active:bg-primary/95 text-white font-bold text-xs transition shadow-md shadow-primary/20 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            Preview Quotation
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Action 3: Submit Quotation */}
          <button
            type="button"
            onClick={handleSubmitClick}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs transition shadow-md shadow-emerald-600/20 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Submit Quotation
          </button>
        </div>
      </div>
    </div>
  );
}
