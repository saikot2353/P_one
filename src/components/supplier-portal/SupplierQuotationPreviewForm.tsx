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
  Calculator,
  Paperclip,
} from "lucide-react";
import { TwoFormQuotationData } from "@/lib/supplier-portal/types";
import { toast } from "sonner";
import { DocumentStorageAttachmentControl } from "@/components/shared/DocumentStorageAttachmentControl";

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
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Hero Banner */}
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
                FORM 2 OF 2 • PREVIEW &amp; VERIFICATION
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Quotation Preview Form
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Please thoroughly verify all item rates, calculated totals, and commercial terms before final submission.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-200/90 bg-white/95 hover:bg-white text-xs font-bold text-slate-800 transition shadow-2xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#1d64e6]" />
              Print Preview
            </button>
            <button
              type="button"
              onClick={onBackToEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white/95 hover:bg-slate-50 text-xs font-bold text-slate-800 transition shadow-2xs cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-600" />
              Back to Edit
            </button>
          </div>
        </div>
      </div>

      {/* Main Dossier Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-6">
        {/* Corporate Dossier Header */}
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#eef5ff] via-[#f6faff] to-[#e4efff] border border-blue-200/70">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-[10.5px] uppercase font-extrabold text-[#1d64e6] tracking-widest block">
                PAKIZA GROUP • ENTERPRISE PROCUREMENT
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                Official Supplier Quotation Dossier
              </h2>
              <span className="text-xs text-slate-600 mt-1 block font-medium">
                Comparative Statement (CS): <strong className="text-slate-900">{data.csNumber}</strong> • {data.csSubject}
              </span>
            </div>
            <div className="text-left md:text-right text-xs space-y-1.5 shrink-0">
              <span className="inline-block px-3 py-1 rounded-full bg-white/95 border border-blue-200/80 text-slate-900 font-mono font-bold shadow-2xs">
                Ref: {data.quotationRef}
              </span>
              <span className="text-slate-600 block text-[11px]">
                Submission Date: <strong className="text-slate-900">{data.quotationDate}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Two Column Grid: 1. Supplier Information | 2. Quotation Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Box 1: Supplier Information */}
          <div className="p-5 rounded-xl border border-slate-200/90 bg-white shadow-2xs space-y-3.5">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100 text-slate-900 font-bold text-sm">
              <div className="w-7 h-7 rounded-lg bg-[#eef4fc] text-[#1d64e6] flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <span>Supplier Information</span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Supplier Name:</span>
                <span className="font-bold text-slate-900 text-right">{data.supplierName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Supplier Code:</span>
                <span className="font-mono text-slate-800 font-semibold text-right">{data.supplierCode}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Contact Person:</span>
                <span className="font-semibold text-slate-800 text-right">{data.contactPerson}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Contact Mobile:</span>
                <span className="font-mono text-slate-800 font-medium text-right">{data.mobile}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Email:</span>
                <span className="text-slate-800 font-medium text-right">{data.email}</span>
              </div>
              <div className="flex justify-between items-start gap-4 pt-2 border-t border-slate-100">
                <span className="text-slate-500 shrink-0">Registered Address:</span>
                <span className="text-slate-800 font-medium text-right max-w-xs">{data.officeAddress}</span>
              </div>
            </div>
          </div>

          {/* Box 2: Quotation Information */}
          <div className="p-5 rounded-xl border border-slate-200/90 bg-white shadow-2xs space-y-3.5">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100 text-slate-900 font-bold text-sm">
              <div className="w-7 h-7 rounded-lg bg-[#eef4fc] text-[#1d64e6] flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <span>Quotation Information</span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Quotation Ref No.:</span>
                <span className="font-mono font-bold text-[#1d64e6] text-right">{data.quotationRef}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Quotation Date:</span>
                <span className="font-semibold text-slate-800 text-right">{data.quotationDate}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Quotation Valid Until:</span>
                <span className="font-semibold text-slate-800 text-right">{data.quotationValidUntil || "—"}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Delivery Lead Time:</span>
                <span className="font-bold text-slate-900 text-right">{data.leadTimeDays} Calendar Days</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Payment Terms:</span>
                <span className="font-bold text-slate-900 text-right">{data.paymentTerms}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Currency:</span>
                <span className="font-bold text-slate-900 text-right">{data.currency}</span>
              </div>
              {data.remarks && (
                <div className="flex justify-between gap-4 pt-2 border-t border-slate-100">
                  <span className="text-slate-500 shrink-0">Remarks:</span>
                  <span className="text-slate-800 text-right font-medium max-w-xs">
                    {data.remarks}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4 pt-2 border-t border-slate-100">
                <span className="text-slate-500 shrink-0">Delivery Location:</span>
                <span className="text-slate-800 text-right font-medium max-w-xs">
                  {data.deliveryLocation}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION: Item-wise Quoted Rates and Total Amounts */}
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-7 h-7 rounded-lg bg-[#eef4fc] text-[#1d64e6] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Item-wise Quoted Rates &amp; Total Amounts
            </h3>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs text-left border-collapse min-w-[960px]">
              <thead className="bg-[#eef4fc] text-slate-700 text-[11px] font-bold border-b border-blue-100">
                <tr>
                  <th className="py-3 px-3 text-center w-10">SL</th>
                  <th className="py-3 px-3 min-w-[200px]">
                    Item Description
                    <span className="block text-[10px] font-medium text-slate-500">Code</span>
                  </th>
                  <th className="py-3 px-3 min-w-[220px]">Specification</th>
                  <th className="py-3 px-3 min-w-[110px]">Brand</th>
                  <th className="py-3 px-3 min-w-[100px]">Origin</th>
                  <th className="py-3 px-3 text-center w-16">MKT UoM</th>
                  <th className="py-3 px-3 text-right min-w-[85px]">Req. Qty</th>
                  <th className="py-3 px-3 text-right min-w-[125px] text-[#1d64e6]">
                    Quoted Unit Rate (৳)
                  </th>
                  <th className="py-3 px-3 text-right min-w-[95px]">Discount (৳)</th>
                  <th className="py-3 px-3 text-right min-w-[75px]">VAT (%)</th>
                  <th className="py-3 px-3 text-right min-w-[75px]">Tax (%)</th>
                  <th className="py-3 px-3 text-right min-w-[95px]">Other Charges (৳)</th>
                  <th className="py-3 px-3 text-right min-w-[130px] text-[#1d64e6]">
                    Quoted Total (৳)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((item, idx) => (
                  <tr key={item.itemId || idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3 text-center font-bold text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      {item.itemName}
                      {item.itemCode && (
                        <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                          Code: {item.itemCode}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-600 text-[11px] leading-relaxed">
                      {item.specification || "—"}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-800">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#eef4fc] border border-blue-200/70 text-[11px] font-semibold text-[#1d4ed8]">
                        {item.brand || "OEM"}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-medium">
                      {item.origin || "International"}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800">
                      {item.uom}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {item.requiredQuantity.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-[#1d64e6] tabular-nums">
                      ৳ {item.quotedUnitRate.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-amber-600 font-medium tabular-nums">
                      ৳ {(item.discountAmount || 0).toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-600 tabular-nums">
                      {item.vatPercent || 0}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-600 tabular-nums">
                      {item.taxPercent || 0}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-600 tabular-nums">
                      ৳ {(item.otherCharges || 0).toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-[#1d64e6] text-xs sm:text-sm tabular-nums">
                      ৳ {item.quotedTotal.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-[#f8fafc] font-bold border-t border-slate-200">
                <tr>
                  <td colSpan={6} className="py-3 px-3 text-right text-[11px] uppercase tracking-wider text-slate-600">
                    GROSS ITEM TOTAL:
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-900 tabular-nums">
                    {data.items.reduce((s, it) => s + it.requiredQuantity, 0).toLocaleString()}
                  </td>
                  <td colSpan={5} className="py-3 px-3 text-right text-xs text-slate-500 font-semibold">
                    Net Quoted Total:
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-sm font-black text-[#1d64e6] tabular-nums">
                    ৳ {data.financialSummary.netPayableTotal.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* SECTION: Supporting Attachments + Financial Summary & Taxes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Supporting Attachments Card */}
          <div className="lg:col-span-5 p-5 rounded-2xl border border-slate-200/90 bg-white shadow-2xs flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 text-slate-900 font-bold text-sm">
                <div className="w-7 h-7 rounded-lg bg-[#eef4fc] text-[#1d64e6] flex items-center justify-center">
                  <Paperclip className="w-4 h-4" />
                </div>
                <span>Supporting Attachments ({data.attachments.length})</span>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                View and download official quotation dossiers, technical brochures, and compliance certificates attached with this quotation.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-600">
                {data.attachments.length > 0
                  ? `${data.attachments.length} document(s) attached`
                  : "No documents attached"}
              </span>
              <DocumentStorageAttachmentControl
                attachments={(data.attachments || []).map((a) => ({
                  id: a.id,
                  title: a.fileName.replace(/\.[^/.]+$/, ""),
                  fileName: a.fileName,
                  fileSize: a.fileSizeFormatted,
                  uploadTime: a.uploadedAt,
                  dataUrl: a.fileUrl,
                }))}
                readOnly
                modalTitle="Document Storage — Material Receive Attachments"
                referenceText={`CS: ${data.csNumber || "Draft"} • Ref: ${data.quotationRef}`}
                uploadedByDefault={data.supplierName}
                buttonLabel="Attachment"
              />
            </div>
          </div>

          {/* Financial Breakdown Card (Light Blue & White Color Combination matching Entry Form) */}
          <div className="lg:col-span-7 rounded-2xl bg-[#f4f8fe] border border-blue-100/90 p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-[#eef4fc] text-[#1d64e6] flex items-center justify-center">
                <Calculator className="w-4 h-4" />
              </div>
              <span className="text-sm font-bold text-slate-900">
                Financial Summary &amp; Taxes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
              <div className="sm:col-span-7 bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs divide-y divide-slate-100 text-xs">
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-600 font-medium">Gross Quoted Amount:</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">৳ {formattedGross}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#1d64e6] font-medium">Discount Amount:</span>
                  <span className="font-mono font-bold text-[#1d64e6] tabular-nums">
                    − ৳ {data.financialSummary.discountAmount.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-600 font-medium">Taxable Amount (Gross − Discount):</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    ৳ {data.financialSummary.netAfterDiscount.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-600 font-medium">VAT ({data.financialSummary.vatPercent}%):</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">+ ৳ {formattedVat}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-600 font-medium">Tax / AIT ({data.financialSummary.taxPercent}%):</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">+ ৳ {formattedTax}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-600 font-medium">Other Charges:</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    + ৳ {data.financialSummary.otherCharges.toLocaleString("en-BD", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Net Payable Total Light Gradient Card */}
              <div className="sm:col-span-5 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#eff6ff] via-[#e0eeff] to-[#cfe3ff] border border-blue-200/90 text-slate-900 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
                <div className="pointer-events-none absolute -right-8 -bottom-10 h-32 w-32 rounded-full bg-white/50 blur-xl" />
                <div className="relative">
                  <div className="w-8 h-8 rounded-lg bg-white/80 border border-blue-200/80 text-[#1d64e6] flex items-center justify-center mb-3 shadow-2xs">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] uppercase font-extrabold text-slate-600 tracking-wider block">
                    NET PAYABLE TOTAL
                  </span>
                </div>
                <div className="relative mt-4 pt-3 border-t border-blue-200/80">
                  <span className="text-xl sm:text-2xl font-mono font-black text-[#1d4ed8] tracking-tight tabular-nums block">
                    ৳ {formattedNet}
                  </span>
                  <span className="text-[11px] font-bold text-[#1d64e6] mt-0.5 block">
                    {data.currency}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Declaration & Certification Checkbox */}
        <div className="p-5 rounded-xl border border-blue-200/80 bg-[#f4f8fe] space-y-3">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={declarationAccepted}
              onChange={(e) => setDeclarationAccepted(e.target.checked)}
              className="mt-1 size-4 rounded border-blue-300 text-[#1d64e6] focus:ring-[#1d64e6] cursor-pointer"
            />
            <div className="text-xs text-slate-700 leading-relaxed">
              <strong className="block text-[#1d64e6] mb-0.5">
                Official Supplier Declaration &amp; Commercial Warranty
              </strong>
              I, on behalf of <strong className="text-slate-900">{data.supplierName}</strong>, hereby declare and certify that all quoted rates, specifications, delivery schedule ({data.leadTimeDays} days), and payment terms stated in this quotation are genuine, accurate, and binding upon our organization. We agree to comply fully with the procurement guidelines of Pakiza Group upon issuance of a formal Purchase Order or Work Order.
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
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-30 backdrop-blur-md bg-white/95">
        <button
          type="button"
          onClick={onBackToEdit}
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs transition shadow-2xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Edit
        </button>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-lg bg-[#1677ff] hover:bg-[#0958d9] active:bg-[#003eb3] text-white font-bold text-xs uppercase tracking-wider transition shadow-sm shadow-blue-600/20 cursor-pointer disabled:opacity-50"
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
