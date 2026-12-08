import { Printer, X } from "lucide-react";
import { MasterGatePassRequisition } from "@/lib/gate-pass-data";

interface MasterGatePassPreviewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: Partial<MasterGatePassRequisition> | null;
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

const CODE39_MAP: Record<string, string> = {
  "0": "nnnwwnwnn",
  "1": "wnnwnnnnw",
  "2": "nnwwnnnnw",
  "3": "wnwwnnnnn",
  "4": "nnnwwnnnw",
  "5": "wnnwwnnnn",
  "6": "nnwwwnnnn",
  "7": "nnnwnnwnw",
  "8": "wnnwnnwnn",
  "9": "nnwwnnwnn",
  A: "wnnnnwnnw",
  B: "nnwnnwnnw",
  C: "wnwnnwnnn",
  D: "nnnnwwnnw",
  E: "wnnnwwnnn",
  F: "nnwnwwnnn",
  G: "nnnnnwwnw",
  H: "wnnnnwwnn",
  I: "nnwnnwwnn",
  J: "nnnnwwwnn",
  K: "wnnnnnnww",
  L: "nnwnnnnww",
  M: "wnwnnnnwn",
  N: "nnnnwnnww",
  O: "wnnnwnnwn",
  P: "nnwnwnnwn",
  Q: "nnnnnnwww",
  R: "wnnnnnwwn",
  S: "nnwnnnwwn",
  T: "nnnnwnwwn",
  U: "wwnnnnnnw",
  V: "nwwnnnnnw",
  W: "wwwnnnnnn",
  X: "nwnnwnnnw",
  Y: "wwnnwnnnn",
  Z: "nwwnwnnnn",
  "-": "nwnnnnwnw",
  ".": "wwnnnnwnn",
  " ": "nwwnnnwnn",
  $: "nwnwnwnnn",
  "/": "nwnwnnnwn",
  "+": "nwnnnwnwn",
  "%": "nnnwnwnwn",
  "*": "nwnnwnwnn",
};

function GatePassBarcode({ value }: { value: string }) {
  const sanitized = `*${(value || "DRAFT")
    .toUpperCase()
    .replace(/[^0-9A-Z\-. $/+%]/g, "-")}*`;
  const narrow = 1.4;
  const wide = 3.2;
  const gap = 1.4;
  const height = 34;

  const rects: Array<{ x: number; w: number }> = [];
  let cursor = 0;

  for (let c = 0; c < sanitized.length; c++) {
    const pattern = CODE39_MAP[sanitized[c]] || CODE39_MAP["-"];
    for (let i = 0; i < pattern.length; i++) {
      const w = pattern[i] === "w" ? wide : narrow;
      if (i % 2 === 0) {
        rects.push({ x: cursor, w });
      }
      cursor += w;
    }
    cursor += gap;
  }

  return (
    <div className="inline-flex flex-col items-center">
      <svg
        width={Math.max(cursor, 120)}
        height={height}
        viewBox={`0 0 ${Math.max(cursor, 120)} ${height}`}
        className="block"
        aria-label={`Barcode ${value}`}
      >
        {rects.map((r, idx) => (
          <rect key={idx} x={r.x} y={0} width={r.w} height={height} fill="#000000" />
        ))}
      </svg>
      <span className="text-[10px] font-mono font-bold tracking-widest text-slate-900 mt-0.5">
        {value || "DRAFT"}
      </span>
    </div>
  );
}

export function MasterGatePassPreviewReportModal({
  isOpen,
  onClose,
  data,
}: MasterGatePassPreviewReportModalProps) {
  if (!isOpen || !data) return null;

  const items = data.items || [];
  const totalQty = items.reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
  const totalBagRoll = items.reduce((sum, it) => sum + (Number(it.bagRollQty) || 0), 0);
  const status = data.status || "Draft";
  const isApproved = status === "Approved";

  const challanDisplay =
    data.challanNo === "Yes"
      ? `PSL/DC/${(data.masterGatePassNo || "0001").split("-").pop()}`
      : data.challanNo === "No"
        ? "N/A"
        : data.challanNo || "N/A";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-xs print:p-0 print:bg-white">
      <div className="bg-white text-slate-900 border border-slate-300 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col print:max-h-none print:shadow-none print:border-0 print:rounded-none">
        {/* Modal Toolbar */}
        <div className="px-5 py-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between print:hidden">
          <span className="text-xs font-bold text-slate-700">
            Master Gate Pass — Delivery Challan Preview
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

        {/* Printable Delivery Challan Document */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-white text-black font-sans text-[12px] leading-snug print:p-4 print:overflow-visible">
          {/* 3-Column Header */}
          <div className="grid grid-cols-3 gap-4 items-start">
            <div className="text-[11px] leading-tight space-y-0.5">
              <div>PKCL/REC/STR/42</div>
              <div>Head Office</div>
              <div>House#97, Road#11A</div>
              <div>Dhanmondi, Dhaka-1209</div>
              <div>Tel+880 29123626, 8157346</div>
              <div>Fax +880 28112868</div>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-md bg-[#1e3a8a] text-white font-black text-sm flex items-center justify-center">
                  P
                </div>
                <div className="text-left leading-none">
                  <div className="font-black text-sm tracking-wide text-slate-900">PAKIZA</div>
                  <div className="text-[9px] font-bold tracking-widest text-slate-600">
                    SOFTWARE
                  </div>
                </div>
              </div>
              <div className="text-[8.5px] italic text-slate-500 mt-0.5">
                Excellence | Intelligence | Automation
              </div>
              <div className="mt-2 px-10 py-1 bg-[#fef3c7]/70 font-bold text-xs underline text-slate-900">
                Delivery Challan
              </div>
            </div>

            <div className="text-right text-[11px] leading-tight space-y-0.5">
              <div>REVISION NO: 00</div>
              <div className="font-bold">Pakiza Software Limited</div>
              <div>Khan ABC Tradeplex House#37, Floor#11 (B-11),</div>
              <div>Road#2, Dhaka-1205</div>
            </div>
          </div>

          {/* To / Address & Gate Pass Box */}
          <div className="mt-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1 text-[12px]">
              <div>
                <span className="font-bold">To:</span> {data.sendTo || "—"}
              </div>
              <div>
                <span className="font-bold">Address:</span> {data.address || "—"}
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <GatePassBarcode value={data.masterGatePassNo || "DRAFT"} />
              <table className="border-collapse border border-black text-[11.5px] min-w-[230px]">
              <tbody>
                <tr className="border-b border-black">
                  <td className="px-2.5 py-1 font-bold border-r border-black">Gate Pass No:</td>
                  <td className="px-2.5 py-1 font-mono font-semibold">
                    {data.masterGatePassNo || "DRAFT"}
                  </td>
                </tr>
                <tr className="border-b border-black">
                  <td className="px-2.5 py-1 font-bold border-r border-black">Challan No:</td>
                  <td className="px-2.5 py-1 font-mono">{challanDisplay}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="px-2.5 py-1 font-bold border-r border-black">Date:</td>
                  <td className="px-2.5 py-1 font-mono">
                    {formatDateDDMMYYYY(data.gatePassDate)}
                  </td>
                </tr>
                <tr>
                  <td className="px-2.5 py-1 font-bold border-r border-black">Return Date:</td>
                  <td className="px-2.5 py-1 font-mono">
                    {data.returnDate ? formatDateDDMMYYYY(data.returnDate) : "N/A"}
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>

          {/* Purpose Line */}
          <div className="mt-3 mb-2 text-[12px]">
            <span className="font-medium">Purpose:</span> {data.purpose || "—"}
          </div>

          {/* Items Table with SYSTEM GENERATED Watermark */}
          <div className="relative">
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <span className="-rotate-30 text-3xl sm:text-4xl font-black tracking-widest text-slate-300/45 select-none">
                SYSTEM GENERATED
              </span>
            </div>

            <table className="w-full border-collapse border border-black text-[11.5px] relative z-10">
              <thead>
                <tr className="border-b border-black font-bold text-center bg-slate-50/70">
                  <th className="border-r border-black px-2 py-2 w-10">SL</th>
                  <th className="border-r border-black px-2.5 py-2">Product&apos;s Description</th>
                  <th className="border-r border-black px-2.5 py-2 w-36">Product Serial No</th>
                  <th className="border-r border-black px-2 py-2 w-16">Unit</th>
                  <th className="border-r border-black px-2 py-2 w-24">Quantity</th>
                  <th className="border-r border-black px-2 py-2 w-32">Total Rolls/Bag Qty</th>
                  <th className="px-2.5 py-2 w-28">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr className="border-b border-black h-10">
                    <td colSpan={7} className="text-center text-slate-500 italic">
                      No items added.
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => (
                    <tr key={item.id || idx} className="border-b border-black">
                      <td className="border-r border-black px-2 py-1.5 text-center">{idx + 1}</td>
                      <td className="border-r border-black px-2.5 py-1.5 text-center">
                        {item.productDescription}
                      </td>
                      <td className="border-r border-black px-2.5 py-1.5 text-center font-mono">
                        {item.serialNo || "—"}
                      </td>
                      <td className="border-r border-black px-2 py-1.5 text-center">{item.uom}</td>
                      <td className="border-r border-black px-2 py-1.5 text-center font-mono">
                        {Number(item.qty || 0).toFixed(2)}
                      </td>
                      <td className="border-r border-black px-2 py-1.5 text-center font-mono">
                        {Number(item.bagRollQty || 0).toFixed(2)}
                      </td>
                      <td className="px-2.5 py-1.5 text-center">{item.remarks || ""}</td>
                    </tr>
                  ))
                )}
                <tr className="font-bold">
                  <td colSpan={4} className="border-r border-black px-2.5 py-1.5 text-right">
                    Grand Total:
                  </td>
                  <td className="border-r border-black px-2 py-1.5 text-center font-mono">
                    {totalQty.toFixed(2)}
                  </td>
                  <td className="border-r border-black px-2 py-1.5 text-center font-mono">
                    {totalBagRoll.toFixed(2)}
                  </td>
                  <td className="px-2.5 py-1.5"></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Note & Received By */}
          <div className="mt-3 space-y-2 text-[11.5px]">
            <div>
              <span className="font-bold">Note :</span> {data.note || ""}
            </div>
            <div>
              <span className="font-bold">Note :</span> Receive the above Items in good condition for
              handling &amp; delivery, after signature in receive option, claim will not be accepted.
            </div>
          </div>

          <div className="mt-4 space-y-1 text-[11.5px]">
            <div className="font-bold underline">Received By</div>
            <div>Vehicle No: {data.vehicleNo || ""}</div>
            <div>Driver Name: {data.driverName || ""}</div>
            <div>Mobile No: {data.mobileNumber || ""}</div>
            <div>Lock Number: {data.lockNo || "N/A"}</div>
          </div>

          {/* 3-Column Signatures Box */}
          <table className="w-full border-collapse border border-black text-[11.5px] mt-6">
            <tbody>
              <tr className="border-b border-black font-bold">
                <td className="w-1/3 border-r border-black px-2.5 py-1.5">Created By</td>
                <td className="w-1/3 border-r border-black px-2.5 py-1.5">
                  Checked By :: {isApproved ? "Approved" : status}
                </td>
                <td className="w-1/3 px-2.5 py-1.5">
                  Checked By HOD :: {isApproved ? "Approved" : status}
                </td>
              </tr>
              <tr>
                <td className="w-1/3 border-r border-black px-2.5 py-2 align-top leading-snug">
                  <div>{data.createdBy || "Ruhul Amin Saikot"}</div>
                  <div>{data.createdByDesignation || "Deputy Manager"}</div>
                  <div>{formatDateDDMMYYYY(data.gatePassDate)}</div>
                </td>
                <td className="w-1/3 border-r border-black px-2.5 py-2 align-top leading-snug">
                  {isApproved ? (
                    <>
                      <div>{data.checkedBy || "Dipan Kumar Kundu"}</div>
                      <div>{data.checkedByDesignation || "Sr. Executive"}</div>
                      <div>{formatDateTime(data.checkedAt)}</div>
                    </>
                  ) : (
                    <div className="text-slate-500 italic">Pending</div>
                  )}
                </td>
                <td className="w-1/3 px-2.5 py-2 align-top leading-snug">
                  {isApproved ? (
                    <>
                      <div>Dipon Saha</div>
                      <div>Manager</div>
                      <div>{formatDateTime(data.checkedAt)}</div>
                    </>
                  ) : (
                    <div className="text-slate-500 italic">Pending</div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
