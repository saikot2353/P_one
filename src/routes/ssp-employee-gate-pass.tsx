import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Eye,
  FileText,
  MapPin,
  Phone,
  Save,
  Send,
  ShieldCheck,
  User,
  UserCheck,
  Users,
  AlertCircle,
  Edit3,
} from "lucide-react";
import { toast } from "sonner";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { employeesData } from "@/routes/personnel-list";
import {
  EmployeeGatePassRecord,
  EmployeeGatePassStatus,
  EmployeeGatePassType,
  generateNextEmployeeGatePassNo,
  getStoredEmployeeGatePasses,
  setStoredEmployeeGatePasses,
} from "@/lib/ssp-employee-gate-pass-data";
import { EmployeeGatePassPrintModal } from "@/components/ssp/EmployeeGatePassPrintModal";

export const Route = createFileRoute("/ssp-employee-gate-pass")({
  validateSearch: (search: Record<string, unknown>) => ({
    action:
      search.action === "edit" || search.action === "view"
        ? (search.action as "edit" | "view")
        : ("create" as "create" | "edit" | "view"),
    id: typeof search.id === "string" ? search.id : undefined,
  }),
  component: EmployeeGatePassPage,
});

function getDefaultEmployee() {
  const preferred =
    employeesData.find((e) => e.name.toLowerCase().includes("tahmid")) ||
    employeesData[0];
  return preferred;
}

function EmployeeGatePassPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();

  const isViewMode = search.action === "view";
  const defaultEmp = useMemo(() => getDefaultEmployee(), []);
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  const [recordId, setRecordId] = useState<string>("");
  const [reqNo, setReqNo] = useState<string>("");
  const [status, setStatus] = useState<EmployeeGatePassStatus>("Draft");
  const [createdAt, setCreatedAt] = useState<string>(todayStr);

  // Employee Information (auto-populated from HRIS)
  const [employeeId, setEmployeeId] = useState<string>(defaultEmp?.id || "");
  const [employeeName, setEmployeeName] = useState<string>(defaultEmp?.name || "");
  const [designation, setDesignation] = useState<string>(
    defaultEmp?.designation || ""
  );
  const [department, setDepartment] = useState<string>(defaultEmp?.dept || "");
  const [company, setCompany] = useState<string>(defaultEmp?.company || "");
  const [contactNumber, setContactNumber] = useState<string>(
    defaultEmp?.mobile || defaultEmp?.phone || ""
  );

  // On Behalf (filtered by same company)
  const [onBehalfEmployeeId, setOnBehalfEmployeeId] = useState<string>("");
  const [onBehalfEmployeeName, setOnBehalfEmployeeName] = useState<string>("");
  const [onBehalfDesignation, setOnBehalfDesignation] = useState<string>("");
  const [onBehalfDepartment, setOnBehalfDepartment] = useState<string>("");

  // Gate Pass Type
  const [gatePassType, setGatePassType] =
    useState<EmployeeGatePassType>("Short Gate Pass");

  // Short Gate Pass fields
  const [gatePassDate, setGatePassDate] = useState<string>(todayStr);
  const [outTime, setOutTime] = useState<string>("10:00");
  const [expectedReturnTime, setExpectedReturnTime] = useState<string>("13:00");
  const [shortDestination, setShortDestination] = useState<string>("");
  const [shortContactPersonId, setShortContactPersonId] = useState<string>("");
  const [shortContactPersonName, setShortContactPersonName] =
    useState<string>("");
  const [contactDuringLeave, setContactDuringLeave] = useState<string>("");
  const [shortPurpose, setShortPurpose] = useState<string>("");
  const [shortRemarks, setShortRemarks] = useState<string>("");

  // Long Gate Pass fields
  const [longGatePassDate, setLongGatePassDate] = useState<string>(todayStr);
  const [longOutTime, setLongOutTime] = useState<string>("10:00");
  const [longDestination, setLongDestination] = useState<string>("");
  const [longContactPersonId, setLongContactPersonId] = useState<string>("");
  const [contactPerson, setContactPerson] = useState<string>("");
  const [emergencyContactNumber, setEmergencyContactNumber] =
    useState<string>("");
  const [longPurpose, setLongPurpose] = useState<string>("");
  const [longRemarks, setLongRemarks] = useState<string>("");

  // Approval info
  const [reviewerComments, setReviewerComments] = useState<string | undefined>();
  const [reviewedBy, setReviewedBy] = useState<string | undefined>();
  const [reviewedDate, setReviewedDate] = useState<string | undefined>();

  // UI state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);

  // Load existing record when id is provided
  useEffect(() => {
    const existing = getStoredEmployeeGatePasses();
    if (search.id) {
      const found = existing.find((r) => r.id === search.id);
      if (found) {
        setRecordId(found.id);
        setReqNo(found.reqNo);
        setStatus(found.status);
        setCreatedAt(found.createdAt);
        setEmployeeId(found.employeeId);
        setEmployeeName(found.employeeName);
        setDesignation(found.designation);
        setDepartment(found.department);
        setCompany(found.company);
        setContactNumber(found.contactNumber);
        setOnBehalfEmployeeId(found.onBehalfEmployeeId || "");
        setOnBehalfEmployeeName(found.onBehalfEmployeeName || "");
        setOnBehalfDesignation(found.onBehalfDesignation || "");
        setOnBehalfDepartment(found.onBehalfDepartment || "");
        setGatePassType(found.gatePassType);

        setGatePassDate(found.gatePassDate || todayStr);
        setOutTime(found.outTime || "10:00");
        setExpectedReturnTime(found.expectedReturnTime || "");
        setShortDestination(found.shortDestination || "");
        setShortContactPersonId(found.contactPersonId || "");
        setShortContactPersonName(found.contactPerson || "");
        setContactDuringLeave(found.contactDuringLeave || "");
        setShortPurpose(found.shortPurpose || "");
        setShortRemarks(found.shortRemarks || "");

        setLongGatePassDate(found.gatePassDate || found.fromDate || todayStr);
        setLongOutTime(found.outTime || "10:00");
        setLongDestination(found.longDestination || "");
        setLongContactPersonId(found.contactPersonId || "");
        setContactPerson(found.contactPerson || "");
        setEmergencyContactNumber(found.emergencyContactNumber || "");
        setLongPurpose(found.longPurpose || "");
        setLongRemarks(found.longRemarks || "");

        setReviewerComments(found.reviewerComments);
        setReviewedBy(found.reviewedBy);
        setReviewedDate(found.reviewedDate);
        return;
      }
    }
    setReqNo(generateNextEmployeeGatePassNo(existing));
  }, [search.id, todayStr]);

  // Filter employees belonging to the requester's company for On Behalf
  const companyEmployeeOptions = useMemo(() => {
    const sameCompany = employeesData.filter(
      (emp) => !company || emp.company === company
    );
    return [
      { value: "", label: "Self (No On-Behalf)" },
      ...sameCompany.map((emp) => ({
        value: emp.id,
        label: `${emp.id} — ${emp.name} (${emp.designation} • ${emp.dept})`,
      })),
    ];
  }, [company]);

  // All employees list with filtering for Contact Person Name During Leave
  const leaveContactEmployeeOptions = useMemo(
    () =>
      employeesData.map((emp) => ({
        value: emp.id,
        label: `${emp.id} — ${emp.name} (${emp.designation} • ${emp.dept})`,
      })),
    []
  );

  const handleOnBehalfChange = (selectedId: string) => {
    if (!selectedId) {
      setOnBehalfEmployeeId("");
      setOnBehalfEmployeeName("");
      setOnBehalfDesignation("");
      setOnBehalfDepartment("");
      return;
    }
    const emp = employeesData.find((e) => e.id === selectedId);
    if (!emp) return;
    setOnBehalfEmployeeId(emp.id);
    setOnBehalfEmployeeName(emp.name);
    setOnBehalfDesignation(emp.designation);
    setOnBehalfDepartment(emp.dept);
  };

  const handleShortContactPersonChange = (selectedId: string) => {
    const emp = employeesData.find((e) => e.id === selectedId);
    if (emp) {
      setShortContactPersonId(emp.id);
      setShortContactPersonName(emp.name);
      setContactDuringLeave(emp.mobile || emp.phone || "");
    } else {
      setShortContactPersonId(selectedId);
      setShortContactPersonName(selectedId);
    }
  };

  const handleLongContactPersonChange = (selectedId: string) => {
    const emp = employeesData.find((e) => e.id === selectedId);
    if (emp) {
      setLongContactPersonId(emp.id);
      setContactPerson(emp.name);
      setEmergencyContactNumber(emp.mobile || emp.phone || "");
    } else {
      setLongContactPersonId(selectedId);
      setContactPerson(selectedId);
    }
  };

  const buildPayload = (
    targetStatus: EmployeeGatePassStatus,
    existingList: EmployeeGatePassRecord[]
  ): EmployeeGatePassRecord => {
    const nowDate = new Date().toISOString().split("T")[0];
    const finalId = recordId || `egp-${Date.now()}`;
    const finalReqNo = reqNo || generateNextEmployeeGatePassNo(existingList);
    const isShort = gatePassType === "Short Gate Pass";

    return {
      id: finalId,
      reqNo: finalReqNo,
      employeeId,
      employeeName,
      designation,
      department,
      company,
      contactNumber,
      onBehalfEmployeeId: onBehalfEmployeeId || undefined,
      onBehalfEmployeeName: onBehalfEmployeeName || undefined,
      onBehalfDesignation: onBehalfDesignation || undefined,
      onBehalfDepartment: onBehalfDepartment || undefined,
      gatePassType,
      gatePassDate: isShort ? gatePassDate : longGatePassDate,
      outTime: isShort ? outTime : longOutTime,
      expectedReturnTime: isShort ? expectedReturnTime : undefined,
      shortDestination: isShort ? shortDestination.trim() : undefined,
      shortPurpose: isShort ? shortPurpose.trim() : undefined,
      contactDuringLeave: isShort ? contactDuringLeave.trim() : undefined,
      shortRemarks: isShort ? shortRemarks.trim() : undefined,
      fromDate: !isShort ? longGatePassDate : undefined,
      longDestination: !isShort ? longDestination.trim() : undefined,
      longPurpose: !isShort ? longPurpose.trim() : undefined,
      emergencyContactNumber: !isShort
        ? emergencyContactNumber.trim()
        : undefined,
      contactPersonId: isShort
        ? shortContactPersonId || undefined
        : longContactPersonId || undefined,
      contactPerson: isShort
        ? shortContactPersonName.trim() || undefined
        : contactPerson.trim() || undefined,
      longRemarks: !isShort ? longRemarks.trim() : undefined,
      status: targetStatus,
      reviewerComments,
      reviewedBy,
      reviewedDate,
      createdAt: createdAt || nowDate,
      updatedAt: nowDate,
    };
  };

  const validateForSubmit = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (gatePassType === "Short Gate Pass") {
      if (!gatePassDate) nextErrors.gatePassDate = "Gate Pass Date is required.";
      if (!outTime) nextErrors.outTime = "Out Time is required.";
      if (!expectedReturnTime)
        nextErrors.expectedReturnTime = "Expected Return Time is required.";
      if (!shortDestination.trim())
        nextErrors.shortDestination = "Destination / Address is required.";
      if (!shortContactPersonName.trim())
        nextErrors.shortContactPerson =
          "Contact Person Name During Leave is required.";
      if (!contactDuringLeave.trim())
        nextErrors.contactDuringLeave =
          "Contact Number During Leave is required.";
      if (!shortPurpose.trim())
        nextErrors.shortPurpose = "Purpose / Reason is required.";
    } else {
      if (!longGatePassDate)
        nextErrors.longGatePassDate = "Gate Pass Date is required.";
      if (!longOutTime) nextErrors.longOutTime = "Out Time is required.";
      if (!longDestination.trim())
        nextErrors.longDestination = "Destination / Address is required.";
      if (!contactPerson.trim())
        nextErrors.longContactPerson =
          "Contact Person Name During Leave is required.";
      if (!emergencyContactNumber.trim())
        nextErrors.emergencyContactNumber =
          "Contact Number During Leave is required.";
      if (!longPurpose.trim())
        nextErrors.longPurpose = "Purpose / Reason is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveRecord = (targetStatus: EmployeeGatePassStatus) => {
    if (targetStatus === "Pending" && !validateForSubmit()) {
      const msg = "Please fill in all required fields before submitting.";
      setToastMsg(msg);
      toast.error(msg);
      setTimeout(() => setToastMsg(null), 4000);
      return;
    }

    const existing = getStoredEmployeeGatePasses();
    const payload = buildPayload(targetStatus, existing);
    const idx = existing.findIndex((r) => r.id === payload.id);
    const updated =
      idx >= 0
        ? existing.map((r, i) => (i === idx ? payload : r))
        : [payload, ...existing];

    setStoredEmployeeGatePasses(updated);
    toast.success(
      targetStatus === "Draft"
        ? `Employee Gate Pass (${payload.reqNo}) saved as Draft.`
        : `Employee Gate Pass (${payload.reqNo}) submitted successfully.`
    );
    navigate({ to: "/ssp-my-requisition" });
  };

  const previewData: Partial<EmployeeGatePassRecord> = buildPayload(
    status,
    getStoredEmployeeGatePasses()
  );

  const statusBadgeClass =
    status === "Approved"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "Rejected"
        ? "bg-rose-50 text-rose-700 border-rose-200"
        : status === "Pending"
          ? "bg-amber-50 text-amber-700 border-amber-200"
          : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="h-screen flex bg-[#f1f5f9] text-[#334155] overflow-hidden font-sans antialiased tracking-tight">
      <Sidebar />

      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <Topbar />

        <div className="flex-1 overflow-y-auto p-4 xl:p-6 space-y-5">
          {/* Header Block */}
          <div className="bg-white border border-slate-200/80 rounded-xl px-5 py-4 shadow-3xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={search.id ? "/ssp-my-requisition" : "/ssp-new-requisition"}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 shadow-3xs transition"
                >
                  <ArrowLeft className="size-3.5" />
                  {search.id ? "Back to My Requisition" : "Back to New Requisition"}
                </Link>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-slate-900 text-white">
                  {reqNo || "NEW"}
                </span>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-md border ${statusBadgeClass}`}
                >
                  {status}
                </span>
              </div>
              <h1 className="text-xl font-black tracking-tight text-slate-900 pt-1">
                Employee Gate Pass{" "}
                {isViewMode ? "Details" : search.id ? "Edit" : "Requisition"}
              </h1>
              <p className="text-xs text-slate-500">
                Submit a Short Gate Pass or Long Gate Pass requisition with automatic HRIS employee profile binding.
              </p>
            </div>

            {isViewMode && (status === "Draft" || status === "Pending") && search.id && (
              <button
                type="button"
                onClick={() =>
                  navigate({
                    to: "/ssp-employee-gate-pass",
                    search: { action: "edit", id: search.id },
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition cursor-pointer self-start sm:self-auto"
              >
                <Edit3 className="size-3.5" />
                Edit Requisition
              </button>
            )}
          </div>

          {toastMsg && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              <AlertCircle className="size-4 shrink-0" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* Section 1: Employee Information */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-3xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center gap-2.5">
              <div className="size-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600">
                <UserCheck className="size-4" />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  Employee Information
                </h2>
                <p className="text-[11px] text-slate-500">
                  Auto-populated from HRIS Employee Master Data
                </p>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Employee ID
                </label>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 font-mono">
                  {employeeId || "—"}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Employee Name
                </label>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-2">
                  <User className="size-3.5 text-slate-400" />
                  <span>{employeeName || "—"}</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Designation
                </label>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
                  {designation || "—"}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Department
                </label>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
                  {department || "—"}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Company
                </label>
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-2">
                  <Building2 className="size-3.5 text-slate-400" />
                  <span>{company || "—"}</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Contact Number
                </label>
                <div className="relative">
                  <Phone className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={contactNumber}
                    disabled={isViewMode}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="Contact Number"
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50 disabled:text-slate-600"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  On Behalf ({company || "Company"} Employees)
                </label>
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-slate-400 shrink-0" />
                  <div className="flex-1">
                    <SearchableSelect
                      options={companyEmployeeOptions}
                      value={onBehalfEmployeeId}
                      onChange={handleOnBehalfChange}
                      placeholder="Select employee on behalf (optional)..."
                      disabled={isViewMode}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Gate Pass Type */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-3xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center gap-2.5">
              <div className="size-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600">
                <ShieldCheck className="size-4" />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  Gate Pass Type & Details
                </h2>
                <p className="text-[11px] text-slate-500">
                  Select Short Gate Pass or Long Gate Pass to fill in the corresponding details
                </p>
              </div>
            </div>

            <div className="p-5 space-y-6">
              {/* Type Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(["Short Gate Pass", "Long Gate Pass"] as const).map((type) => {
                  const active = gatePassType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      disabled={isViewMode}
                      onClick={() => {
                        setGatePassType(type);
                        setErrors({});
                      }}
                      className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 cursor-pointer disabled:cursor-default ${
                        active
                          ? "bg-blue-50/80 border-blue-500 ring-2 ring-blue-500/15"
                          : "bg-slate-50/60 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`size-9 rounded-lg flex items-center justify-center shrink-0 border ${
                          active
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-slate-500 border-slate-200"
                        }`}
                      >
                        {type === "Short Gate Pass" ? (
                          <Clock className="size-4" />
                        ) : (
                          <Calendar className="size-4" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900">
                          {type}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {type === "Short Gate Pass"
                            ? "Same-day hourly exit with out time & expected return time"
                            : "Extended gate pass with leave contact person & emergency details"}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Fields */}
              {gatePassType === "Short Gate Pass" ? (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Gate Pass Date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={gatePassDate}
                        disabled={isViewMode}
                        onChange={(e) => setGatePassDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.gatePassDate && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.gatePassDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Out Time <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="time"
                        value={outTime}
                        disabled={isViewMode}
                        onChange={(e) => setOutTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.outTime && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.outTime}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Expected Return Time <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="time"
                        value={expectedReturnTime}
                        disabled={isViewMode}
                        onChange={(e) => setExpectedReturnTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.expectedReturnTime && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.expectedReturnTime}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Destination / Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={shortDestination}
                          disabled={isViewMode}
                          onChange={(e) => setShortDestination(e.target.value)}
                          placeholder="e.g., Motijheel Bank Branch / Client Office"
                          className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                        />
                      </div>
                      {errors.shortDestination && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.shortDestination}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Contact Person Name During Leave{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <SearchableSelect
                        options={leaveContactEmployeeOptions}
                        value={shortContactPersonId}
                        onChange={handleShortContactPersonChange}
                        placeholder="Select employee..."
                        disabled={isViewMode}
                        allowCustom={true}
                      />
                      {errors.shortContactPerson && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.shortContactPerson}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Contact Number During Leave{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={contactDuringLeave}
                        disabled={isViewMode}
                        onChange={(e) => setContactDuringLeave(e.target.value)}
                        placeholder="Auto-filled from employee (editable)"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.contactDuringLeave && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.contactDuringLeave}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Purpose / Reason <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={2}
                        value={shortPurpose}
                        disabled={isViewMode}
                        onChange={(e) => setShortPurpose(e.target.value)}
                        placeholder="Describe the official or personal purpose for the short gate pass..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.shortPurpose && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.shortPurpose}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Remarks
                      </label>
                      <textarea
                        rows={2}
                        value={shortRemarks}
                        disabled={isViewMode}
                        onChange={(e) => setShortRemarks(e.target.value)}
                        placeholder="Any additional notes or instructions"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Gate Pass Date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={longGatePassDate}
                        disabled={isViewMode}
                        onChange={(e) => setLongGatePassDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.longGatePassDate && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.longGatePassDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Out Time <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="time"
                        value={longOutTime}
                        disabled={isViewMode}
                        onChange={(e) => setLongOutTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.longOutTime && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.longOutTime}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Destination / Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={longDestination}
                          disabled={isViewMode}
                          onChange={(e) => setLongDestination(e.target.value)}
                          placeholder="Full destination address"
                          className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                        />
                      </div>
                      {errors.longDestination && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.longDestination}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Contact Person Name During Leave{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <SearchableSelect
                        options={leaveContactEmployeeOptions}
                        value={longContactPersonId}
                        onChange={handleLongContactPersonChange}
                        placeholder="Select employee..."
                        disabled={isViewMode}
                        allowCustom={true}
                      />
                      {errors.longContactPerson && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.longContactPerson}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Contact Number During Leave{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={emergencyContactNumber}
                        disabled={isViewMode}
                        onChange={(e) =>
                          setEmergencyContactNumber(e.target.value)
                        }
                        placeholder="Auto-filled from employee (editable)"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.emergencyContactNumber && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.emergencyContactNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Purpose / Reason <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={2}
                        value={longPurpose}
                        disabled={isViewMode}
                        onChange={(e) => setLongPurpose(e.target.value)}
                        placeholder="Explain the reason for the gate pass..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                      {errors.longPurpose && (
                        <p className="text-[11px] text-rose-600 mt-1">
                          {errors.longPurpose}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Remarks
                      </label>
                      <textarea
                        rows={2}
                        value={longRemarks}
                        disabled={isViewMode}
                        onChange={(e) => setLongRemarks(e.target.value)}
                        placeholder="Additional remarks"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-slate-50"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Approval Info when reviewed */}
          {(reviewedBy || reviewerComments) && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 shadow-3xs">
              <div className="flex items-center gap-2 text-xs font-black text-slate-800">
                <FileText className="size-4 text-blue-600" />
                <span>Approval Information</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                <div>
                  <span className="font-bold text-slate-700">Reviewed By: </span>
                  {reviewedBy || "—"}
                </div>
                <div>
                  <span className="font-bold text-slate-700">Reviewed Date: </span>
                  {reviewedDate || "—"}
                </div>
                <div>
                  <span className="font-bold text-slate-700">Comments: </span>
                  {reviewerComments || "—"}
                </div>
              </div>
            </section>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pb-4">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-3xs transition cursor-pointer"
            >
              <Eye className="size-4 text-blue-600" />
              Preview Printable Gate Pass
            </button>

            {!isViewMode && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => saveRecord("Draft")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-200/80 hover:bg-slate-300 text-slate-800 border border-slate-300 transition cursor-pointer"
                >
                  <Save className="size-4" />
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => saveRecord("Pending")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition cursor-pointer"
                >
                  <Send className="size-4" />
                  Submit Gate Pass
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <EmployeeGatePassPrintModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        data={previewData}
      />
    </div>
  );
}
