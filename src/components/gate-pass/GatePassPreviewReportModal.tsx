import { Printer, X } from "lucide-react";
import { GatePassRequisition } from "@/lib/gate-pass-data";

interface GatePassPreviewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: Partial<GatePassRequisition> | null;
}

function formatDateDDMMYYYY(dateStr?: string): string {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

function formatDateTime(isoStr?: string): string {
  if (!isoStr) {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
  }
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return isoStr;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
}

export function GatePassPreviewReportModal({
  isOpen,
  onClose,
  data,
}: GatePassPreviewReportModalProps) {
  if (!isOpen || !data) return null;

  const status = data.status || "Draft";
  const isReturnable = (data.purpose || "Returnable") === "Returnable";
  const items = data.items || [];
  const totalRows = Math.max(10, items.length);
  const paddedRows = Array.from({ length: totalRows }, (_, idx) => items[idx] || null);

  const statusBadgeClass =
    status === "Approved"
      ? "bg-[#4f7d3a] text-white"
      : status === "Pending Approval"
        ? "bg-blue-600 text-white"
        : status === "Returned"
          ? "bg-amber-600 text-white"
          : status === "Rejected"
            ? "bg-rose-600 text-white"
            : "bg-slate-600 text-white";

  const reqNoDisplay = data.requisitionNo
    ? data.requisitionNo.startsWith("Request No")
      ? data.requisitionNo
      : `Request No-${data.requisitionNo}`
    : "Request No-DRAFT";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-xs print:p-0 print:bg-white">
      <div className="bg-white text-slate-900 border border-slate-300 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col print:max-h-none print:shadow-none print:border-0 print:rounded-none">
        {/* Modal Toolbar (hidden when printing) */}
        <div className="px-5 py-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between print:hidden">
          <span className="text-xs font-bold text-slate-700">
            Gate Pass Requisition — Print Preview
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer"
            >
              <Printer className="size-3.5" />
              Print Report
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition cursor-pointer"
              title="Close Preview"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-white text-black font-serif text-[13px] leading-relaxed print:p-4 print:overflow-visible">
          {/* Top Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-0.5 text-[13px]">
              <div>To,</div>
              <div>MCD</div>
              <div>Pakiza Software Limited (PSL)</div>
              <div>Khan ABC Tradeplex House#37, Floor#11 (B-11), Road#2, Dhaka-1205</div>
              <div className="pt-2">
                <span className="font-bold">Subject:</span>{" "}
                <span className="underline">{data.subject?.trim() || "Gate Pass"}</span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-4 shrink-0">
              <span
                className={`px-5 py-1 rounded-full text-xs font-sans font-bold tracking-wide ${statusBadgeClass}`}
              >
                {status}
              </span>
              <div className="px-5 py-1.5 rounded-md bg-[#2f75d6] text-white text-xs font-sans font-bold shadow-xs">
                {reqNoDisplay}
              </div>
            </div>
          </div>

          {/* Salutation */}
          <div className="mt-5 mb-3 space-y-0.5 text-[13px]">
            <div>Dear MCD,</div>
            <div>We have need a &ldquo;Item Gate Pass&rdquo; &amp; Details information under given below:</div>
          </div>

          {/* Info Box Table */}
          <table className="w-full border-collapse border-[1.5px] border-black text-[12.5px]">
            <tbody>
              <tr className="border-b border-black">
                <td colSpan={2} className="px-2.5 py-1.5">
                  <span className="font-bold">Name of Department:</span>{" "}
                  <span>{data.department || "—"}</span>
                </td>
              </tr>
              <tr className="border-b border-black">
                <td colSpan={2} className="px-2.5 py-1.5">
                  <span className="font-bold mr-3">Purpose:</span>
                  <span className="inline-flex items-center gap-1.5 mr-6">
                    <span className="inline-block size-2.5 rounded-full border border-black relative">
                      {isReturnable && (
                        <span className="absolute inset-0.5 rounded-full bg-black" />
                      )}
                    </span>
                    <span>Returnable</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block size-2.5 rounded-full border border-black relative">
                      {!isReturnable && (
                        <span className="absolute inset-0.5 rounded-full bg-black" />
                      )}
                    </span>
                    <span>Non-Returnable</span>
                  </span>
                </td>
              </tr>
              <tr className="border-b border-black">
                <td colSpan={2} className="px-2.5 py-1.5">
                  <span className="font-bold">Name of Receiver / Supplier:</span>{" "}
                  <span>{data.receiverSupplierName || "—"}</span>
                </td>
              </tr>
              <tr className="border-b border-black">
                <td colSpan={2} className="px-2.5 py-1.5">
                  <span className="font-bold">Address:</span>{" "}
                  <span>{data.address || "—"}</span>
                </td>
              </tr>
              <tr className="border-b border-black">
                <td colSpan={2} className="px-2.5 py-1.5">
                  <span className="font-bold">Received By:</span>{" "}
                  <span>{data.receivedBy || "—"}</span>
                </td>
              </tr>
              <tr className="border-b border-black">
                <td
                  colSpan={isReturnable ? 1 : 2}
                  className={`px-2.5 py-1.5 ${isReturnable ? "w-1/2 border-r border-black" : ""}`}
                >
                  <span className="font-bold">Date:</span>{" "}
                  <span>{formatDateDDMMYYYY(data.date)}</span>
                </td>
                {isReturnable && (
                  <td className="px-2.5 py-1.5 w-1/2">
                    <span className="font-bold">Return Date Approximately:</span>{" "}
                    <span>{formatDateDDMMYYYY(data.approxReturnDate)}</span>
                  </td>
                )}
              </tr>
              <tr>
                <td colSpan={2} className="px-2.5 py-1.5">
                  <span className="font-bold">Reason:</span>{" "}
                  <span>{data.reason || "—"}</span>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Item Details Table */}
          <table className="w-full border-collapse border-[1.5px] border-black text-[12.5px] mt-3">
            <thead>
              <tr className="border-b border-black font-bold text-center">
                <th className="border-r border-black px-2 py-2 w-10">SL</th>
                <th className="border-r border-black px-2.5 py-2">Product Name &amp; Description</th>
                <th className="border-r border-black px-2.5 py-2 w-36">
                  Product Code or Serial no
                </th>
                <th className="border-r border-black px-2 py-2 w-16">Unit</th>
                <th className="border-r border-black px-2 py-2 w-20">Quantity</th>
                <th className="px-2.5 py-2 w-36">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {paddedRows.map((item, idx) => (
                <tr key={item?.id || `empty-${idx}`} className="border-b border-black h-7">
                  <td className="border-r border-black px-2 py-1 text-center">{idx + 1}</td>
                  <td className="border-r border-black px-2.5 py-1">
                    {item ? item.productNameDescription : ""}
                  </td>
                  <td className="border-r border-black px-2.5 py-1 text-center">
                    {item ? item.productCodeSerialNo : ""}
                  </td>
                  <td className="border-r border-black px-2 py-1 text-center">
                    {item ? item.unit : ""}
                  </td>
                  <td className="border-r border-black px-2 py-1 text-center">
                    {item ? item.quantity : ""}
                  </td>
                  <td className="px-2.5 py-1 text-center">{item ? item.remarks : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Note & Signatures Box */}
          <table className="w-full border-collapse border-[1.5px] border-t-0 border-black text-[12px]">
            <tbody>
              <tr className="border-b border-black">
                <td colSpan={2} className="px-2.5 py-2 h-11 align-top">
                  <span className="font-bold">Note:</span>{" "}
                  <span>{data.approvalRemarks || ""}</span>
                </td>
              </tr>
              <tr className="border-b border-black font-bold">
                <td className="w-1/2 border-r border-black px-2.5 py-1.5">Created By</td>
                <td className="w-1/2 px-2.5 py-1.5">
                  Checked By :: {status === "Approved" ? "Approved" : status}
                </td>
              </tr>
              <tr>
                <td className="w-1/2 border-r border-black px-2.5 py-2.5 align-top leading-snug">
                  <div>{data.createdBy || "Ruhul Amin Saikot"}</div>
                  <div>{data.createdByDesignation || "Deputy Manager"}</div>
                  <div>{data.department || "Business Innovation"}</div>
                  <div>{formatDateTime(data.createdAt)}</div>
                </td>
                <td className="w-1/2 px-2.5 py-2.5 align-top leading-snug">
                  {status === "Approved" || status === "Rejected" || status === "Returned" ? (
                    <>
                      <div>{data.checkedBy || "Rajebul Hasan Rajon"}</div>
                      <div>{data.checkedByDesignation || "Deputy Manager"}</div>
                      <div>{data.checkedByDepartment || "HR, Admin and Compliance"}</div>
                      <div>{formatDateTime(data.checkedAt)}</div>
                    </>
                  ) : (
                    <div className="text-slate-500 italic">
                      {status === "Pending Approval"
                        ? "Pending Departmental & Admin Approval"
                        : "Draft — Not yet submitted for approval"}
                    </div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Footer Line */}
          <div className="mt-3 italic text-[12px]">
            Please kindly prepare a gate pass regarding this issue.
          </div>
        </div>
      </div>
    </div>
  );
}
