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

  // Helper for Quoted Unit Rate change on an item
  const handleItemRateChange = (index: number, newRateRaw: string) => {
    const numRate = parseFloat(newRateRaw);
    const safeRate = isNaN(numRate) ? 0 : Math.max(0, numRate);

    const updatedItems = [...data.items];
    const item = { ...updatedItems[index] };
    item.quotedUnitRate = safeRate;
    item.quotedTotal = calculateItemTotal(item.requiredQuantity, safeRate);
    updatedItems[index] = item;

    // Recalculate financial summary
    const newSummary = calculateFinancials(
      updatedItems,
      data.financialSummary.discountAmount,
      data.financialSummary.vatPercent,
      data.financialSummary.taxPercent,
      data.financialSummary.otherCharges
    );

    onChange({
      ...data,
      items: updatedItems,
      financialSummary: newSummary,
    });

    if (errors[`item_${index}`]) {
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
            <div className="lg:col-span-5">
              <label className="block text-xs font-bold text-foreground mb-1.5 flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-primary" />
                Payment Terms <span className="text-destructive">*</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={
                    COMMON_PAYMENT_TERMS.includes(data.paymentTerms)
                      ? data.paymentTerms
                      : "custom"
                  }
                  onChange={(e) => {
                    if (e.target.value !== "custom") {
                      handleFieldChange("paymentTerms", e.target.value);
                    }
                  }}
                  className="h-10 px-3 rounded-xl bg-white border border-border text-foreground text-sm font-medium focus:border-primary outline-none transition shadow-2xs sm:w-72"
                >
                  <option value="" disabled>
                    Select standard payment term...
                  </option>
                  {COMMON_PAYMENT_TERMS.map((term) => (
                    <option key={term} value={term}>
                      {term}
                    </option>
                  ))}
                  <option value="custom">Custom Payment Term...</option>
                </select>

                <input
                  type="text"
                  value={data.paymentTerms}
                  onChange={(e) => handleFieldChange("paymentTerms", e.target.value)}
                  placeholder="Or enter custom terms (e.g. 30 Days Credit after QA inspection)"
                  className={`flex-1 h-10 px-3 rounded-xl bg-white border ${
                    errors.paymentTerms ? "border-destructive ring-1 ring-destructive" : "border-border"
                  } text-foreground text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition shadow-2xs`}
                />
              </div>
              {errors.paymentTerms && (
                <span className="text-[11px] text-destructive mt-1 block font-medium">
                  {errors.paymentTerms}
                </span>
              )}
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
                <th className="py-3 px-3 text-center w-16">UOM</th>
                <th className="py-3 px-3 text-right min-w-[95px]">Required Qty</th>
                <th className="py-3 px-3 text-right min-w-[110px] bg-slate-100/60">
                  PR Unit Rate (৳)
                </th>
                <th className="py-3 px-3 text-right min-w-[145px] bg-primary/10 text-primary">
                  Quoted Unit Rate (৳) *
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

                    {/* PR Unit Rate (Read-Only) */}
                    <td className="py-3 px-3 text-right font-mono text-muted-foreground bg-slate-50/50">
                      ৳ {item.prUnitRate.toLocaleString()}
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
                          onChange={(e) => handleItemRateChange(idx, e.target.value)}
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
                <td className="py-3 px-3"></td>
                <td className="py-3 px-3 text-right text-xs text-muted-foreground font-semibold">
                  Gross Quoted:
                </td>
                <td className="py-3 px-3 text-right font-mono text-sm font-black text-primary">
                  ৳ {formattedGross}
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
              Configure overall discount, statutory VAT, Tax/AIT, and ancillary charges.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Input Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Gross Quoted Amount (Auto) */}
            <div className="sm:col-span-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                  Gross Quoted Amount
                </span>
                <span className="text-xs text-muted-foreground">
                  Sum of all item-wise quoted totals
                </span>
              </div>
              <div className="text-right">
                <span className="text-lg font-mono font-black text-foreground">
                  ৳ {formattedGross}
                </span>
                <span className="block text-[10px] text-muted-foreground uppercase font-bold">
                  Auto Calculated
                </span>
              </div>
            </div>

            {/* 2. Discount Amount */}
            <div className="p-4 rounded-xl border border-border bg-white shadow-2xs">
              <label className="block text-xs font-bold text-foreground mb-1">
                Discount Amount (৳)
              </label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-2.5 text-muted-foreground text-xs font-semibold">
                  ৳
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={data.financialSummary.discountAmount || ""}
                  onChange={(e) => handleFinancialChange("discountAmount", e.target.value)}
                  placeholder="0.00"
                  className="w-full h-10 pl-8 pr-3 rounded-lg border border-border text-foreground font-mono font-bold text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
                />
              </div>
              <span className="text-[11px] text-muted-foreground mt-1 block">
                Direct commercial lump-sum discount
              </span>
            </div>

            {/* 3. Other Charges */}
            <div className="p-4 rounded-xl border border-border bg-white shadow-2xs">
              <label className="block text-xs font-bold text-foreground mb-1">
                Other Charges (৳)
              </label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-2.5 text-muted-foreground text-xs font-semibold">
                  ৳
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={data.financialSummary.otherCharges || ""}
                  onChange={(e) => handleFinancialChange("otherCharges", e.target.value)}
                  placeholder="0.00"
                  className="w-full h-10 pl-8 pr-3 rounded-lg border border-border text-foreground font-mono font-bold text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
                />
              </div>
              <span className="text-[11px] text-muted-foreground mt-1 block">
                Freight, logistics, installation, etc.
              </span>
            </div>

            {/* 4. VAT (%) */}
            <div className="p-4 rounded-xl border border-border bg-white shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-foreground">
                  VAT (%)
                </label>
                <span className="text-xs font-mono font-bold text-primary">
                  + ৳ {formattedVat}
                </span>
              </div>
              <div className="relative mt-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={data.financialSummary.vatPercent || ""}
                  onChange={(e) => handleFinancialChange("vatPercent", e.target.value)}
                  placeholder="0.0"
                  className="w-full h-10 px-3 pr-8 rounded-lg border border-border text-foreground font-mono font-bold text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
                />
                <span className="absolute right-3 top-2.5 text-muted-foreground text-xs font-bold">
                  %
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground mt-1 block">
                Applied on taxable amount (Gross − Discount)
              </span>
            </div>

            {/* 5. Tax / AIT (%) */}
            <div className="p-4 rounded-xl border border-border bg-white shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-foreground">
                  Tax / AIT (%)
                </label>
                <span className="text-xs font-mono font-bold text-primary">
                  + ৳ {formattedTax}
                </span>
              </div>
              <div className="relative mt-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={data.financialSummary.taxPercent || ""}
                  onChange={(e) => handleFinancialChange("taxPercent", e.target.value)}
                  placeholder="0.0"
                  className="w-full h-10 px-3 pr-8 rounded-lg border border-border text-foreground font-mono font-bold text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
                />
                <span className="absolute right-3 top-2.5 text-muted-foreground text-xs font-bold">
                  %
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground mt-1 block">
                Advance Income Tax rate
              </span>
            </div>
          </div>

          {/* Real-time Calculation Breakdown Summary */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                Calculation Breakdown
              </span>
              <span className="text-[11px] font-mono text-cyan-400">
                Formula: Gross − Discount + VAT + Tax + Other
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Gross Quoted Amount:</span>
                <span className="font-mono font-bold text-white">৳ {formattedGross}</span>
              </div>

              <div className="flex items-center justify-between text-amber-300">
                <span>− Less Discount Amount:</span>
                <span className="font-mono font-bold">
                  − ৳ {data.financialSummary.discountAmount.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-white/10 text-slate-300">
                <span>Taxable Base:</span>
                <span className="font-mono font-bold text-white">
                  ৳{" "}
                  {data.financialSummary.netAfterDiscount.toLocaleString("en-BD", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>

              <div className="flex items-center justify-between text-cyan-300">
                <span>+ VAT ({data.financialSummary.vatPercent}%):</span>
                <span className="font-mono font-bold">+ ৳ {formattedVat}</span>
              </div>

              <div className="flex items-center justify-between text-indigo-300">
                <span>+ Tax / AIT ({data.financialSummary.taxPercent}%):</span>
                <span className="font-mono font-bold">+ ৳ {formattedTax}</span>
              </div>

              <div className="flex items-center justify-between text-emerald-300">
                <span>+ Other Charges:</span>
                <span className="font-mono font-bold">
                  + ৳ {data.financialSummary.otherCharges.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Net Payable Highlight */}
            <div className="pt-4 border-t border-white/20">
              <span className="text-[11px] uppercase font-extrabold text-cyan-400 tracking-wider block">
                Final Net Payable Total
              </span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl sm:text-3xl font-mono font-black text-white tracking-tight">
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
