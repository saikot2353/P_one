import { Printer, X } from "lucide-react";
import {
  MasterGatePassRequisition,
  ReturnableGatePassReceive,
} from "@/lib/gate-pass-data";

interface ReturnableGatePassPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  txn: ReturnableGatePassReceive | null;
  mgp: MasterGatePassRequisition | null;
}

function formatDateDDMMYYYY(dateStr?: string): string {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

export function ReturnableGatePassPrintModal({
  isOpen,
  onClose,
  txn,
  mgp,
}: ReturnableGatePassPrintModalProps) {
  if (!isOpen || !txn) return null;

  const items = txn.items || [];
  const totalSent = items.reduce((s, it) => s + (Number(it.sentQty) || 0), 0);
  const totalPrev = items.reduce((s, it) => s + (Number(it.prevReceivedQty) || 0), 0);
  const totalCurr = items.reduce((s, it) => s + (Number(it.receivingNow) || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-xs print:p-0 print:bg-white">
      <div className="bg-slate-100 border border-slate-300 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col print:max-h-none print:shadow-none print:border-0 print:rounded-none print:bg-white">
        {/* Top Action Bar */}
        <div className="px-6 py-3 bg-white border-b border-slate-200 flex items-center justify-between print:hidden">
          <span className="text-xs font-bold text-slate-700">
            Returnable Gate Pass Receive — {txn.returnReceiveNo}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-[#1976d2] hover:bg-[#1565c0] text-white transition shadow-xs cursor-pointer"
            >
              <Printer className="size-3.5" />
              Print Gate Pass
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition cursor-pointer"
              title="Close"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="p-5 sm:p-8 overflow-y-auto print:p-2 print:overflow-visible">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5 text-slate-900 print:border-0 print:shadow-none print:p-2">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-2 border-[#1976d2]">
              <div>
                <h2 className="text-lg font-extrabold text-[#1976d2]">
                  Pakiza Software Limited
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Khan ABC Tradeplex House#37, Floor#11 (B-11), Road#2, Dhaka-1205
                </p>
              </div>
              <span className="inline-flex items-center px-5 py-1.5 rounded-full bg-[#1976d2] text-white text-xs font-bold self-start">
                Returnable Gate Pass
              </span>
            </div>

            {/* To / Address */}
            <div className="space-y-1 text-xs">
              <div>
                <span className="font-bold text-slate-600">TO:</span>{" "}
                <span className="font-semibold text-slate-900">{mgp?.sendTo || "—"}</span>
              </div>
              <div>
                <span className="font-bold text-slate-600">ADDRESS:</span>{" "}
                <span className="font-semibold text-slate-900">{mgp?.address || "—"}</span>
              </div>
            </div>

            {/* 2x3 Info Grid Box */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-200 rounded-xl overflow-hidden text-xs">
              <div className="p-3 border-b sm:border-r border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  MAIN GATE PASS NO
                </div>
                <div className="font-mono font-bold text-slate-900 mt-1">
                  {txn.mainGatePassNo}
                </div>
              </div>
              <div className="p-3 border-b sm:border-r border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  RETURNABLE GATE PASS NO
                </div>
                <div className="font-mono font-bold text-slate-900 mt-1">
                  {txn.returnableGatePassNo}
                </div>
              </div>
              <div className="p-3 border-b border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  DELIVERY DATE
                </div>
                <div className="font-mono font-bold text-slate-900 mt-1">
                  {formatDateDDMMYYYY(mgp?.gatePassDate)}
                </div>
              </div>

              <div className="p-3 border-b sm:border-b-0 sm:border-r border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  APPROX RETURN DATE
                </div>
                <div className="font-mono font-bold text-slate-900 mt-1">
                  {formatDateDDMMYYYY(txn.approxReturnDate)}
                </div>
              </div>
              <div className="p-3 border-b sm:border-b-0 sm:border-r border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  RCV RETURN DATE
                </div>
                <div className="font-mono font-bold text-slate-900 mt-1">
                  {formatDateDDMMYYYY(txn.rcvReturnDate)}
                </div>
              </div>
              <div className="p-3">
                <div className="text-[10px] font-bold uppercase text-slate-500">DEPARTMENT</div>
                <div className="font-bold text-slate-900 mt-1">
                  {mgp?.department || "Business Innovation"}
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#1976d2] text-white text-[10.5px] font-bold uppercase">
                    <th className="py-2.5 px-3 text-left w-10">SL</th>
                    <th className="py-2.5 px-3 text-center">PRODUCT&apos;S DESCRIPTION</th>
                    <th className="py-2.5 px-3 text-center">SERIAL NO</th>
                    <th className="py-2.5 px-3 text-center">UNIT</th>
                    <th className="py-2.5 px-3 text-center">SENT QTY</th>
                    <th className="py-2.5 px-3 text-center">PREV RECV QTY</th>
                    <th className="py-2.5 px-3 text-center">CURRENT RECV QTY</th>
                    <th className="py-2.5 px-3 text-center">REMARKS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {items.map((item, idx) => {
                    const remainingAfter = Math.max(
                      0,
                      item.sentQty - item.prevReceivedQty - item.receivingNow
                    );
                    const statusLabel =
                      item.remarks?.trim() ||
                      (remainingAfter === 0 ? "Fully Received" : "Partially Received");
                    return (
                      <tr key={item.itemId || idx} className="bg-white">
                        <td className="py-2.5 px-3 font-semibold text-slate-700">{idx + 1}</td>
                        <td className="py-2.5 px-3 text-center font-medium text-slate-900">
                          {item.product}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-slate-700">
                          {item.serialNo}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-700">{item.unit}</td>
                        <td className="py-2.5 px-3 text-center font-mono">
                          {Number(item.sentQty || 0).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">
                          {Number(item.prevReceivedQty || 0).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold">
                          {Number(item.receivingNow || 0).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-700">{statusLabel}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-blue-50/80 border-t border-slate-200 font-bold text-[#1976d2]">
                    <td colSpan={4} className="py-2.5 px-3 text-center">
                      Grand Total
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono">{totalSent.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-center font-mono">{totalPrev.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-center font-mono">{totalCurr.toFixed(2)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Note Box */}
            <div className="p-3 rounded-lg bg-slate-50 border-l-4 border-l-[#1976d2] text-xs">
              <span className="font-bold text-slate-900">Note:</span>{" "}
              <span className="text-slate-700">{txn.note || "—"}</span>
            </div>

            {/* Transport Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-800">
              <div>
                <span className="font-bold">Vehicle No:</span> {mgp?.vehicleNo || "—"}
              </div>
              <div>
                <span className="font-bold">Driver Name:</span> {mgp?.driverName || "—"}
              </div>
              <div>
                <span className="font-bold">Mobile No:</span> {mgp?.mobileNumber || "—"}
              </div>
              <div>
                <span className="font-bold">Lock Number:</span> {mgp?.lockNo || "N/A"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
