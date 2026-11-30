import React from "react";
import {
  CheckCircle2,
  FileText,
  ExternalLink,
  Printer,
  RotateCcw,
  Building2,
  Calendar,
  Clock,
  Layers,
  ArrowRight,
  ShieldCheck,
  Eye,
} from "lucide-react";
import { TwoFormQuotationData } from "@/lib/supplier-portal/types";
import { Link } from "@tanstack/react-router";

interface Props {
  data: TwoFormQuotationData;
  onViewQuotation: () => void;
  onReviseQuotation: () => void;
}

export function SupplierQuotationSubmittedView({
  data,
  onViewQuotation,
  onReviseQuotation,
}: Props) {
  const formattedNet = data.financialSummary.netPayableTotal.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="bg-white rounded-2xl border border-border/80 p-8 sm:p-12 shadow-xs max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Success Hero */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 flex items-center justify-center mx-auto shadow-sm shadow-emerald-600/10">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200">
          SUBMISSION SUCCESSFUL &bull; SYNCHRONIZED WITH CS ENTRY
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
          Quotation Submitted Successfully
        </h1>
        <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
          Your official quotation for Comparative Statement{" "}
          <strong className="text-foreground">{data.csNumber}</strong> has been securely logged
          and automatically transferred into the procurement evaluation matrix.
        </p>
      </div>

      {/* Confirmation Summary Card */}
      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between border-b border-border/80 pb-3">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Quotation Receipt Details
          </span>
          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
            Status: Submitted
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-muted-foreground block text-[11px]">Quotation Ref No.</span>
            <span className="font-mono font-bold text-foreground text-sm">
              {data.quotationRef}
            </span>
          </div>

          <div>
            <span className="text-muted-foreground block text-[11px]">CS Reference No.</span>
            <span className="font-mono font-bold text-primary text-sm">
              {data.csNumber}
            </span>
          </div>

          <div>
            <span className="text-muted-foreground block text-[11px]">Submission Time</span>
            <span className="font-medium text-foreground text-sm">
              {data.submittedAt
                ? new Date(data.submittedAt).toLocaleString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : new Date().toLocaleDateString()}
            </span>
          </div>

          <div>
            <span className="text-muted-foreground block text-[11px]">Net Payable Total</span>
            <span className="font-mono font-black text-primary text-base">
              ৳ {formattedNet}
            </span>
          </div>
        </div>
      </div>

      {/* CS Integration Notice */}
      <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 flex items-start gap-3 text-xs text-blue-900">
        <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold block">
            Procurement Comparative Statement Integration Verified
          </span>
          <p className="text-blue-800 text-[11.5px] leading-relaxed">
            All item-wise unit rates, calculated line totals, discount, VAT ({data.financialSummary.vatPercent}%), Tax ({data.financialSummary.taxPercent}%), and other charges have been updated in the procurement Comparative Statement without altering procurement-only controls.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-border/80">
        <button
          type="button"
          onClick={onViewQuotation}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-white hover:bg-slate-50 text-foreground font-bold text-xs transition shadow-2xs cursor-pointer"
        >
          <Eye className="w-4 h-4 text-primary" />
          View Complete Quotation Dossier
        </button>

        <Link
          to="/procurement-comparative-statement"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-xs transition shadow-md shadow-primary/20 cursor-pointer"
        >
          <ExternalLink className="w-4 h-4" />
          Open in Procurement Comparative Statement
        </Link>

        <button
          type="button"
          onClick={onReviseQuotation}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-slate-100 font-semibold text-xs transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Revise Quotation
        </button>
      </div>
    </div>
  );
}
