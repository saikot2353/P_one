import React, { useState } from "react";
import {
  Building2,
  Calendar,
  Clock,
  CreditCard,
  FileText,
  DollarSign,
  FileCheck2,
  CheckCircle2,
  ArrowLeft,
  Send,
  Printer,
  ShieldCheck,
  AlertCircle,
  FileBadge2,
  Package,
  Layers,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { TwoFormQuotationData } from "@/lib/supplier-portal/types";
import { toast } from "sonner";

interface Props {
  data: TwoFormQuotationData;
  onBackToEdit: () => void;
  onConfirmSubmit: () => void;
  isSubmitting?: boolean;
}

export function SupplierQuotationPreviewForm({
  data,
  onBackToEdit,
  onConfirmSubmit,
  isSubmitting = false,
}: Props) {
  const [declarationAccepted, setDeclarationAccepted] = useState(data.declarationAccepted ?? true);
  const [errorNotice, setErrorNotice] = useState("");

  const handleConfirmClick = () => {
    if (!declarationAccepted) {
      setErrorNotice("You must accept the supplier certification declaration before submission.");
      toast.error("Please tick the declaration checkbox to confirm submission.");
      return;
    }
    setErrorNotice("");
    onConfirmSubmit();
  };

  const handlePrint = () => {
    window.print();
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
      {/* Top Banner Notice */}
      <div className="bg-white rounded-2xl border border-border/80 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs mb-2 border border-emerald-200">
              <span className="size-2 rounded-full bg-emerald-600 animate-pulse" />
              FORM 2 OF 2 • PREVIEW &amp; VERIFICATION
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              Quotation Preview Form
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Please thoroughly verify all item rates, calculated totals, and commercial terms before final submission.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-white hover:bg-slate-50 text-xs font-bold text-foreground transition shadow-2xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-primary" />
              Print Preview
            </button>
            <button
              type="button"
              onClick={onBackToEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-foreground transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Edit
            </button>
          </div>
        </div>

        {/* Corporate Dossier Header */}
        <div className="mt-6 p-6 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-black text-primary tracking-widest block">
                PAKIZA GROUP • ENTERPRISE PROCUREMENT
              </span>
              <h2 className="text-xl font-black text-foreground mt-0.5">
                Official Supplier Quotation Dossier
              </h2>
              <span className="text-xs text-muted-foreground mt-1 block font-medium">
                Comparative Statement (CS): <strong className="text-foreground">{data.csNumber}</strong> • {data.csSubject}
              </span>
            </div>
            <div className="text-right text-xs space-y-1">
              <span className="px-2.5 py-1 rounded-lg bg-white border border-border text-foreground font-mono font-bold block">
                Ref: {data.quotationRef}
              </span>
              <span className="text-muted-foreground block text-[11px]">
                Submission Date: <strong>{data.quotationDate}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Two Column Grid: 1. Supplier Information | 2. Quotation Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Box 1: Supplier Information */}
          <div className="p-5 rounded-xl border border-border bg-white shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-border text-foreground font-bold text-sm">
              <Building2 className="w-4 h-4 text-primary" />
              <span>Supplier Information</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Supplier Name:</span>
                <span className="font-bold text-foreground">{data.supplierName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Supplier Code:</span>
                <span className="font-mono text-foreground font-semibold">{data.supplierCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Contact Person:</span>
                <span className="font-medium text-foreground">{data.contactPerson}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Contact Mobile:</span>
                <span className="font-mono text-foreground">{data.mobile}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email:</span>
                <span className="text-foreground">{data.email}</span>
              </div>
              <div className="flex justify-between items-start pt-1 border-t border-border/60">
                <span className="text-muted-foreground">Registered Address:</span>
                <span className="text-foreground text-right max-w-xs">{data.officeAddress}</span>
              </div>
            </div>
          </div>

          {/* Box 2: Quotation Information */}
          <div className="p-5 rounded-xl border border-border bg-white shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-border text-foreground font-bold text-sm">
              <FileText className="w-4 h-4 text-primary" />
              <span>Quotation Information</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Quotation Ref No.:</span>
                <span className="font-mono font-bold text-primary">{data.quotationRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Quotation Date:</span>
                <span className="font-medium text-foreground">{data.quotationDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Lead Time:</span>
                <span className="font-bold text-foreground">{data.leadTimeDays} Calendar Days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Terms:</span>
                <span className="font-bold text-foreground">{data.paymentTerms}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Currency:</span>
                <span className="font-bold text-foreground">{data.currency}</span>
              </div>
              {data.remarks && (
                <div className="flex justify-between pt-1 border-t border-border/60">
                  <span className="text-muted-foreground">Remarks:</span>
                  <span className="text-foreground text-right font-medium max-w-xs">
                    {data.remarks}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1 border-t border-border/60">
                <span className="text-muted-foreground">Delivery Location:</span>
                <span className="text-foreground text-right font-medium max-w-xs">
                  {data.deliveryLocation}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION: Item-wise Quoted Rates and Total Amounts */}
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-primary" />
            <h3 className="text-base font-bold text-foreground">
              Item-wise Quoted Rates &amp; Total Amounts
            </h3>
          </div>

          <div className="overflow-x-auto border border-border/80 rounded-xl shadow-2xs">
            <table className="w-full text-xs text-left border-collapse min-w-[960px]">
              <thead className="bg-muted text-muted-foreground uppercase text-[10.5px] font-bold tracking-wider border-b border-border">
                <tr>
                  <th className="py-3 px-3 text-center w-10">SL</th>
                  <th className="py-3 px-3 min-w-[200px]">Item Description</th>
                  <th className="py-3 px-3 min-w-[220px]">Specification</th>
                  <th className="py-3 px-3 min-w-[110px]">Brand</th>
                  <th className="py-3 px-3 min-w-[100px]">Origin</th>
                  <th className="py-3 px-3 text-center w-16">MKT UoM</th>
                  <th className="py-3 px-3 text-right min-w-[90px]">Req. Qty</th>
                  <th className="py-3 px-3 text-right min-w-[125px] bg-primary/10 text-primary">
                    Quoted Unit Rate (৳)
                  </th>
                  <th className="py-3 px-3 text-right min-w-[100px]">Discount (৳)</th>
                  <th className="py-3 px-3 text-right min-w-[80px]">VAT (%)</th>
                  <th className="py-3 px-3 text-right min-w-[80px]">Tax (%)</th>
                  <th className="py-3 px-3 text-right min-w-[100px]">Other (৳)</th>
                  <th className="py-3 px-3 text-right min-w-[130px] bg-primary/5 text-primary">
                    Quoted Total (৳)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {data.items.map((item, idx) => (
                  <tr key={item.itemId || idx} className="hover:bg-muted/30">
                    <td className="py-3 px-3 text-center font-bold text-muted-foreground">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3 font-semibold text-foreground">
                      {item.itemName}
                      {item.itemCode && (
                        <span className="text-[10px] font-mono text-muted-foreground block">
                          {item.itemCode}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground text-[11px]">
                      {item.specification || "—"}
                    </td>
                    <td className="py-3 px-3 font-medium text-foreground">
                      {item.brand || "OEM"}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground font-medium">
                      {item.origin || "International"}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-foreground">
                      {item.uom}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-foreground">
                      {item.requiredQuantity.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-primary bg-primary/5">
                      ৳ {item.quotedUnitRate.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-amber-700">
                      ৳ {(item.discountAmount || 0).toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-muted-foreground">
                      {item.vatPercent || 0}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-muted-foreground">
                      {item.taxPercent || 0}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-muted-foreground">
                      ৳ {(item.otherCharges || 0).toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-primary bg-primary/5 text-sm">
                      ৳ {item.quotedTotal.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-muted/70 font-bold border-t-2 border-border">
                <tr>
                  <td colSpan={6} className="py-3 px-3 text-right text-xs uppercase text-muted-foreground">
                    Gross Item Total:
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-foreground">
                    {data.items.reduce((s, it) => s + it.requiredQuantity, 0).toLocaleString()}
                  </td>
                  <td colSpan={5} className="py-3 px-3 text-right text-xs text-muted-foreground">
                    Net Quoted Total:
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-sm font-black text-primary">
                    ৳ {data.financialSummary.netPayableTotal.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* SECTION: Financial Summary & Taxes + Supporting Attachments */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
          {/* Supporting Attachments Card */}
          <div className="lg:col-span-5 p-5 rounded-xl border border-border bg-slate-50/60 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-border text-foreground font-bold text-sm">
              <FileCheck2 className="w-4 h-4 text-primary" />
              <span>Supporting Attachments ({data.attachments.length})</span>
            </div>

            {data.attachments && data.attachments.length > 0 ? (
              <div className="space-y-2">
                {data.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="p-2.5 rounded-lg border border-border bg-white flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileBadge2 className="w-4 h-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <span className="font-semibold text-foreground truncate block">
                          {att.fileName}
                        </span>
                        <span className="text-[10px] text-muted-foreground block">
                          {att.fileSizeFormatted}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-muted-foreground shrink-0">
                      Attached
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-xs text-muted-foreground italic block py-2">
                No supporting documents attached.
              </span>
            )}
          </div>

          {/* Financial Breakdown Table Card */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900 text-white shadow-lg space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-cyan-400 block border-b border-white/10 pb-2">
              Financial Summary &amp; Taxes
            </span>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-300">Gross Quoted Amount:</span>
                <span className="font-mono font-bold text-white">৳ {formattedGross}</span>
              </div>
              <div className="flex justify-between text-amber-300">
                <span>Discount Amount:</span>
                <span className="font-mono font-bold">
                  − ৳ {data.financialSummary.discountAmount.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-white/10 text-slate-300 font-semibold">
                <span>Taxable Amount (Gross − Discount):</span>
                <span className="font-mono text-white">
                  ৳ {data.financialSummary.netAfterDiscount.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between text-cyan-300">
                <span>VAT ({data.financialSummary.vatPercent}%):</span>
                <span className="font-mono font-bold">+ ৳ {formattedVat}</span>
              </div>
              <div className="flex justify-between text-indigo-300">
                <span>Tax / AIT ({data.financialSummary.taxPercent}%):</span>
                <span className="font-mono font-bold">+ ৳ {formattedTax}</span>
              </div>
              <div className="flex justify-between text-emerald-300">
                <span>Other Charges:</span>
                <span className="font-mono font-bold">
                  + ৳ {data.financialSummary.otherCharges.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                </span>
              </div>

              {/* Net Payable Total */}
              <div className="pt-3 border-t border-white/20 flex items-baseline justify-between">
                <span className="text-xs uppercase font-extrabold text-cyan-400 tracking-wider">
                  Net Payable Total:
                </span>
                <span className="text-2xl font-mono font-black text-white">
                  ৳ {formattedNet}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Declaration & Certification Checkbox */}
        <div className="mt-8 p-5 rounded-xl border border-primary/30 bg-primary/5 space-y-3">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={declarationAccepted}
              onChange={(e) => setDeclarationAccepted(e.target.checked)}
              className="mt-1 size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
            />
            <div className="text-xs text-foreground leading-relaxed">
              <strong className="block text-primary">
                Official Supplier Declaration &amp; Commercial Warranty
              </strong>
              I, on behalf of <strong>{data.supplierName}</strong>, hereby declare and certify that all quoted rates, specifications, delivery schedule ({data.leadTimeDays} days), and payment terms stated in this quotation are genuine, accurate, and binding upon our organization. We agree to comply fully with the procurement guidelines of Pakiza Group upon issuance of a formal Purchase Order or Work Order.
            </div>
          </label>

          {errorNotice && (
            <div className="p-2.5 rounded-lg bg-destructive/10 text-destructive text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorNotice}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="bg-white rounded-2xl border border-border/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-30 backdrop-blur-md bg-white/95">
        <button
          type="button"
          onClick={onBackToEdit}
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-border bg-white hover:bg-slate-50 text-foreground font-bold text-xs transition shadow-2xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Edit
        </button>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black text-xs uppercase tracking-wider transition shadow-lg shadow-emerald-600/25 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <span className="size-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                Transferring Quotation to CS Entry...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Confirm &amp; Submit Quotation
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
