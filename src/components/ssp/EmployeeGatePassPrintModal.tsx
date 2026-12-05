import {
  Building2,
  Calendar,
  Clock,
  FileText,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import { EmployeeGatePassRecord } from "@/lib/ssp-employee-gate-pass-data";

interface EmployeeGatePassPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: Partial<EmployeeGatePassRecord> | null;
}

function formatDate(d?: string): string {
  if (!d) return "—";
  const parts = d.split("-");
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return d;
}

export function EmployeeGatePassPrintModal({
  isOpen,
  onClose,
  data,
}: EmployeeGatePassPrintModalProps) {
  if (!isOpen || !data) return null;

  const isShort = (data.gatePassType || "Short Gate Pass") === "Short Gate Pass";
  const status = data.status || "Draft";

  const statusBadge =
    status === "Approved"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "Rejected"
        ? "bg-rose-50 text-rose-700 border-rose-200"
        : status === "Pending"
          ? "bg-amber-50 text-amber-700 border-amber-200"
          : "bg-slate-100 text-slate-700 border-slate-200";

  const displayDate = data.gatePassDate || data.fromDate;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-xs print:p-0 print:bg-white">
      <div className="bg-slate-100 border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col print:max-h-none print:shadow-none print:border-0 print:rounded-none print:bg-white">
        {/* Modal Toolbar */}
        <div className="px-6 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <FileText className="size-4" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">
                Employee Gate Pass — Print Preview ({data.reqNo || "DRAFT"})
              </p>
              <p className="text-[11px] text-slate-500">
                Ready for A4 printing or PDF export
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition cursor-pointer"
            >
              <Printer className="size-3.5" />
              Print Gate Pass
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Printable Document */}
        <div className="p-5 sm:p-8 overflow-y-auto print:p-0 print:overflow-visible">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-slate-900 print:border-0 print:shadow-none print:rounded-none">
            {/* Top Accent Strip */}
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500" />

            <div className="p-6 sm:p-8 space-y-6">
              {/* Document Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-bold uppercase tracking-wider">
                    <ShieldCheck className="size-3" />
                    Employee Gate Pass
                  </div>
                  <h2 className="text-xl font-black tracking-tight text-slate-900 pt-1">
                    {data.company || "Pakiza Software Limited"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    HRIS Self-Service Portal (SSP) • Personnel Exit Authorization
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-slate-900 text-white font-mono text-xs font-bold">
                      {data.reqNo || "DRAFT"}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-lg border text-xs font-bold ${statusBadge}`}
                    >
                      {status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Created Date:{" "}
                    <span className="font-mono font-semibold text-slate-700">
                      {formatDate(data.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Employee Information */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <User className="size-3.5 text-blue-600" />
                  <span>Employee Information</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50/70 border border-slate-200 rounded-xl p-4 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Employee ID
                    </div>
                    <div className="font-mono font-bold text-slate-900 mt-0.5">
                      {data.employeeId || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Employee Name
                    </div>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {data.employeeName || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Designation
                    </div>
                    <div className="font-semibold text-slate-700 mt-0.5">
                      {data.designation || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Department
                    </div>
                    <div className="font-semibold text-slate-700 mt-0.5">
                      {data.department || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                      <Building2 className="size-3" /> Company
                    </div>
                    <div className="font-semibold text-slate-700 mt-0.5">
                      {data.company || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                      <Phone className="size-3" /> Contact Number
                    </div>
                    <div className="font-mono font-semibold text-slate-700 mt-0.5">
                      {data.contactNumber || "—"}
                    </div>
                  </div>
                </div>

                {data.onBehalfEmployeeName && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80 text-xs">
                    <div className="flex items-center gap-2 font-bold text-indigo-900">
                      <Users className="size-3.5 text-indigo-600" />
                      <span>Applied On Behalf Of:</span>
                      <span>
                        {data.onBehalfEmployeeName} ({data.onBehalfEmployeeId})
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-indigo-700">
                      {data.onBehalfDesignation || "—"} •{" "}
                      {data.onBehalfDepartment || "—"}
                    </div>
                  </div>
                )}
              </div>

              {/* Gate Pass Details */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    {isShort ? (
                      <Clock className="size-3.5 text-indigo-600" />
                    ) : (
                      <Calendar className="size-3.5 text-indigo-600" />
                    )}
                    <span>Gate Pass Details</span>
                  </div>
                  <span className="px-3 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                    {data.gatePassType || "Short Gate Pass"}
                  </span>
                </div>

                {isShort ? (
                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs divide-y divide-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Gate Pass Date
                        </div>
                        <div className="font-mono font-bold text-slate-900 mt-0.5">
                          {formatDate(displayDate)}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Out Time
                        </div>
                        <div className="font-mono font-bold text-slate-900 mt-0.5">
                          {data.outTime || "—"}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Expected Return Time
                        </div>
                        <div className="font-mono font-bold text-slate-900 mt-0.5">
                          {data.expectedReturnTime || "—"}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                          <MapPin className="size-3" /> Destination / Address
                        </div>
                        <div className="font-semibold text-slate-800 mt-0.5">
                          {data.shortDestination || "—"}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Contact Person Name During Leave
                        </div>
                        <div className="font-semibold text-slate-800 mt-0.5">
                          {data.contactPerson || "—"}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Contact Number During Leave
                        </div>
                        <div className="font-mono font-semibold text-slate-800 mt-0.5">
                          {data.contactDuringLeave || "—"}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Purpose / Reason
                        </div>
                        <div className="font-medium text-slate-800 mt-0.5 whitespace-pre-wrap">
                          {data.shortPurpose || "—"}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Remarks
                        </div>
                        <div className="font-medium text-slate-700 mt-0.5 whitespace-pre-wrap">
                          {data.shortRemarks || "—"}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-hidden text-xs divide-y divide-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Gate Pass Date
                        </div>
                        <div className="font-mono font-bold text-slate-900 mt-0.5">
                          {formatDate(displayDate)}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Out Time
                        </div>
                        <div className="font-mono font-bold text-slate-900 mt-0.5">
                          {data.outTime || "—"}
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5">
                      <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                        <MapPin className="size-3" /> Destination / Address
                      </div>
                      <div className="font-semibold text-slate-800 mt-0.5">
                        {data.longDestination || "—"}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Contact Person Name During Leave
                        </div>
                        <div className="font-semibold text-slate-800 mt-0.5">
                          {data.contactPerson || "—"}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Contact Number During Leave
                        </div>
                        <div className="font-mono font-bold text-slate-900 mt-0.5">
                          {data.emergencyContactNumber || "—"}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Purpose / Reason
                        </div>
                        <div className="font-medium text-slate-800 mt-0.5 whitespace-pre-wrap">
                          {data.longPurpose || "—"}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Remarks
                        </div>
                        <div className="font-medium text-slate-700 mt-0.5 whitespace-pre-wrap">
                          {data.longRemarks || "—"}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Approval & Gate Verification Footer */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Requested By
                  </div>
                  <div className="font-bold text-slate-900 mt-2">
                    {data.employeeName || "—"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {data.designation || "—"} • {data.department || "—"}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Approval Status ({status})
                  </div>
                  <div className="font-bold text-slate-900 mt-2">
                    {data.reviewedBy || "Pending Review"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {data.reviewerComments || "Awaiting departmental authorization"}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    Security Gate Check
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 space-y-1">
                    <div>Actual Out: _______________</div>
                    <div>Actual In: &nbsp;_______________</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
