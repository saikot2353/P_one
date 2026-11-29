import { useState, useEffect } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  ChevronRight,
  ClipboardCheck,
  User,
  TrendingUp,
  Award,
  Briefcase,
  CheckCircle2,
  ArrowLeft,
  ShieldAlert,
  UserPlus,
  Camera,
  Upload,
  X,
} from "lucide-react";

export const Route = createFileRoute("/recruitment-hr-assessment/$id")({
  head: () => ({
    meta: [
      { title: "HR Assessment Form — CRIPTON HRIS" },
      { name: "description", content: "HR Assessment evaluation." },
    ],
  }),
  component: HRAssessmentPage,
});

// ─── Reusable Info Field ────────────────────────────────────────────────────
function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
        {label}
      </p>
      <p className="text-sm font-bold text-foreground">{value || "—"}</p>
    </div>
  );
}

// ─── Summary Card ───────────────────────────────────────────────────────────
function SummaryCard({
  label,
  value,
  sub,
  accent = "bg-slate-50 border-slate-200",
  textColor = "text-slate-800",
  bold = false,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  textColor?: string;
  bold?: boolean;
}) {
  return (
    <div className={`rounded-xl border p-4 ${accent} flex flex-col gap-1`}>
      <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
        {label}
      </p>
      <p className={`text-xl font-black ${textColor} ${bold ? "text-2xl" : ""}`}>{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
    </div>
  );
}

function HRAssessmentPage() {
  const router = useRouter();
  const { id } = Route.useParams();

  const [candidate, setCandidate] = useState<any>(null);
  const [ieData, setIeData] = useState<any>(null);

  // HR Inputs
  const [proposedSalary, setProposedSalary] = useState("0.00");
  const [hrDesignation, setHrDesignation] = useState("Operator");
  const [hrNote, setHrNote] = useState("");

  // Mandatory Info Approval Modal State
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [regName, setRegName] = useState("");
  const [regAssessmentDate, setRegAssessmentDate] = useState("2026-11-29");
  const [regDob, setRegDob] = useState("");
  const [regReligion, setRegReligion] = useState("Islam");
  const [regMaritalStatus, setRegMaritalStatus] = useState("Single");
  const [regContactNo, setRegContactNo] = useState("");
  const [regEmpType, setRegEmpType] = useState("Worker");
  const [regDepartment, setRegDepartment] = useState("RMG Operation");
  const [regSection, setRegSection] = useState("Sewing");
  const [regDesignation, setRegDesignation] = useState("Operator");
  const [regUnit, setRegUnit] = useState("Unit-6");
  const [regLine, setRegLine] = useState("");
  const [regPhoto, setRegPhoto] = useState<string>("");
  const [regSignature, setRegSignature] = useState<string>("");
  const [modalError, setModalError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCand = localStorage.getItem("recruitment_candidates");
      if (savedCand) {
        const parsed = JSON.parse(savedCand);
        const found = parsed.find((c: any) => c.empIdTemp === id);
        if (found) {
          setCandidate(found);
          const fallbackIeData = found.ieEvaluation || {
            skills: [
              {
                id: "1",
                opName: "Attach Neck Rib - Tube, No Fold",
                mc: "OL-4TH",
                meas: "44 CM",
                ct1: "15",
                ct2: "15",
                ct3: "15",
                ct4: "15",
                ct5: "15",
                capacity: "180",
                standard: "230",
                eff: "78.26",
              },
            ],
            totalGradePoint: "4.13",
            grade: "B",
            salaryRange: "৳14,000 – ৳14,273",
            noOfMc: "1. OL-4TH",
            additionalAmt: "0.00",
            maxPossibleSalary: "14273.00",
            ieDesignation: found.designation || "Operator",
            ieNote: "Pre-seeded candidate. IE evaluation generated automatically.",
          };
          setIeData(fallbackIeData);
          setHrDesignation(fallbackIeData.ieDesignation || "Operator");
          setProposedSalary(fallbackIeData.maxPossibleSalary || "0.00");

          // Pre-fill Mandatory Registration Modal fields from candidate
          setRegName(found.empNameEng || "");
          setRegContactNo(found.contact || "");
          setRegEmpType(found.empType || "Worker");
          setRegDepartment(found.department || "RMG Operation");
          setRegSection(found.section || "Sewing");
          setRegDesignation(found.hrEvaluation?.hrDesignation || fallbackIeData.ieDesignation || found.designation || "Operator");
          setRegUnit(found.unit || "Unit-6");
          setRegLine(found.line || "");
          setRegDob(found.dob || "");
          if (found.doj) setRegAssessmentDate(found.doj);

          if (found.hrEvaluation) {
            setProposedSalary(found.hrEvaluation.proposedSalary);
            setHrDesignation(found.hrEvaluation.hrDesignation);
            setHrNote(found.hrEvaluation.hrNote);
          }
        }
      }
    }
  }, [id]);

  const handleOpenApproveModal = () => {
    setModalError("");
    setRegDesignation((prev) => hrDesignation || prev);
    setIsApproveModalOpen(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmApprove = () => {
    if (
      !regName.trim() ||
      !regAssessmentDate ||
      !regDob ||
      !regReligion ||
      !regMaritalStatus ||
      !regContactNo.trim() ||
      !regEmpType ||
      !regDepartment ||
      !regSection ||
      !regDesignation ||
      !regUnit ||
      !regLine
    ) {
      setModalError("Please fill in all required (*) mandatory fields before approving.");
      return;
    }

    const saved = localStorage.getItem("recruitment_candidates");
    if (saved) {
      let parsed = JSON.parse(saved);
      parsed = parsed.map((c: any) => {
        if (c.empIdTemp === id) {
          return {
            ...c,
            empNameEng: regName.trim(),
            doj: regAssessmentDate,
            dob: regDob,
            religion: regReligion,
            maritalStatus: regMaritalStatus,
            contact: regContactNo.trim(),
            empType: regEmpType,
            department: regDepartment,
            section: regSection,
            designation: regDesignation,
            unit: regUnit,
            line: regLine,
            photoUrl: regPhoto || c.photoUrl,
            signatureUrl: regSignature || c.signatureUrl,
            assessStatus: "HR Approved",
            hrEvaluation: {
              proposedSalary,
              hrDesignation: regDesignation,
              hrNote,
            },
          };
        }
        return c;
      });
      localStorage.setItem("recruitment_candidates", JSON.stringify(parsed));
      setIsApproveModalOpen(false);
      alert(
        "HR Approved! Personnel Form generated with mandatory candidate details.",
      );
      router.navigate({ to: "/recruitment-assessment-list" });
    }
  };

  const handleReject = () => {
    const saved = localStorage.getItem("recruitment_candidates");
    if (saved) {
      let parsed = JSON.parse(saved);
      parsed = parsed.map((c: any) => {
        if (c.empIdTemp === id) {
          return { ...c, assessStatus: "HR Rejected" };
        }
        return c;
      });
      localStorage.setItem("recruitment_candidates", JSON.stringify(parsed));
      router.navigate({ to: "/recruitment-assessment-list" });
    }
  };

  if (!candidate || !ieData)
    return (
      <div className="min-h-screen flex bg-background">
        <Sidebar />
        <main className="flex-1 flex flex-col">
          <Topbar />
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="size-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
              <p className="text-sm text-muted-foreground font-semibold">
                Loading candidate evaluation data…
              </p>
            </div>
          </div>
        </main>
      </div>
    );

  const isViewOnly =
    candidate.assessStatus === "HR Approved" || candidate.assessStatus === "HR Rejected";
  const labelCls = "text-[11px] font-black text-muted-foreground/80 uppercase tracking-wide";
  const inputCls =
    "h-10 w-full rounded-xl border border-border/50 bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all font-semibold disabled:opacity-75 disabled:cursor-not-allowed";

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar />
        <div className="p-4 md:p-6 space-y-5 w-full">
          {/* ── Page Header ── */}
          <div className="bg-card rounded-lg border border-border/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-muted-foreground/60 uppercase tracking-wider mb-1.5">
                <Link to="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
                <ChevronRight className="size-3" />
                <span>IE Recruitment</span>
                <ChevronRight className="size-3" />
                <Link
                  to="/recruitment-assessment-list"
                  className="hover:text-primary transition-colors"
                >
                  HR Evaluation
                </Link>
                <ChevronRight className="size-3" />
                <span className="text-primary font-black">{id}</span>
              </div>
              <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
                <ClipboardCheck className="size-5.5 text-primary" />
                Employee Skill Evaluation — {isViewOnly ? "Assessment View" : "HR Assessment"}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-bold border rounded-lg px-3 py-1.5 
                ${candidate.assessStatus === "HR Approved"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : candidate.assessStatus === "HR Rejected"
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : "bg-purple-50 text-purple-700 border-purple-200"
                  }`}
              >
                Status: <strong>{candidate.assessStatus}</strong>
              </span>
              <Link
                to="/recruitment-assessment-list"
                className="flex items-center gap-1.5 h-9 px-4 rounded-xl border border-border/60 text-muted-foreground text-sm font-bold hover:bg-muted/60 transition-all"
              >
                <ArrowLeft className="size-4" /> Back
              </Link>
            </div>
          </div>

          {/* ── Candidate Info Card ── */}
          <div className="bg-card rounded-lg border border-border/80 shadow-xs overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3 border-b border-border/50 bg-muted/30">
              <User className="size-4 text-muted-foreground" />
              <h2 className="text-[11px] font-black text-foreground/70 uppercase tracking-widest">
                Candidate Information
              </h2>
            </div>
            <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-8 gap-y-5">
              <InfoField label="Emp Name" value={candidate.nameEng} />
              <InfoField label="Temp ID" value={candidate.empIdTemp} />
              <InfoField
                label="Designation"
                value={candidate.appliedFor || candidate.designation || "Operator"}
              />
              <InfoField label="Department" value={candidate.department || "RMG Operation"} />
              <InfoField label="Section" value={candidate.section || "Sewing"} />
              <InfoField label="Unit" value={candidate.unit || "Unit-6"} />
              <InfoField label="Line" value={candidate.line || "55"} />
              <InfoField label="Date of Joining" value={candidate.doj} />
              <InfoField label="Contact" value={candidate.personalContact || "—"} />
              <InfoField label="Emp Type" value={candidate.employeeType || "Worker"} />
            </div>
          </div>

          {/* ── Skill Details Table (Readonly) ── */}
          <div className="bg-card rounded-lg border border-border/80 shadow-xs overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3 border-b border-border/50 bg-muted/30">
              <TrendingUp className="size-4 text-muted-foreground" />
              <h2 className="text-[11px] font-black text-foreground/70 uppercase tracking-widest">
                Skill Evaluation Results
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left" style={{ minWidth: 950 }}>
                <thead>
                  <tr className="bg-muted/40 border-b border-border/50 text-muted-foreground font-black uppercase tracking-wide text-[10px]">
                    <th className="px-4 py-3.5 text-center w-12 border-r border-border/30">#</th>
                    <th className="px-4 py-3.5 min-w-[200px] border-r border-border/30">
                      Operation Name
                    </th>
                    <th className="px-4 py-3.5 min-w-[90px] border-r border-border/30 text-center">
                      M/C
                    </th>
                    <th className="px-4 py-3.5 w-[80px] border-r border-border/30 text-center">
                      Meas.
                    </th>
                    {["CT1", "CT2", "CT3", "CT4", "CT5"].map((ct) => (
                      <th
                        key={ct}
                        className="px-2 py-3.5 text-center w-14 border-r border-border/30"
                      >
                        {ct} (s)
                      </th>
                    ))}
                    <th className="px-4 py-3.5 text-center w-24 border-r border-border/30 text-blue-600/80">
                      Capacity
                    </th>
                    <th className="px-4 py-3.5 text-center w-24 border-r border-border/30 text-violet-600/80">
                      Standard
                    </th>
                    <th className="px-4 py-3.5 text-center w-24 text-emerald-600/80">Eff. %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20 text-foreground">
                  {ieData.skills.map((skill: any, idx: number) => {
                    const isEven = idx % 2 === 0;
                    const rowBgClass = isEven
                      ? "bg-white dark:bg-[#0f172a]"
                      : "bg-[#f8fafc] dark:bg-[#131d30]";
                    const effNum = parseFloat(skill.eff) || 0;
                    const effColor =
                      effNum >= 80
                        ? "text-emerald-700 font-bold"
                        : effNum >= 60
                          ? "text-amber-700 font-bold"
                          : "text-red-600 font-bold";
                    return (
                      <tr
                        key={skill.id}
                        className={`hover:bg-[#f1f5f9] dark:hover:bg-[#1c283d] transition-all ${rowBgClass}`}
                      >
                        <td className="px-4 py-3 text-center text-slate-500 font-bold border-r border-border/30">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3 font-semibold border-r border-border/30">
                          {skill.opName}
                        </td>
                        <td className="px-4 py-3 text-center border-r border-border/30">
                          <span className="bg-muted px-1.5 py-0.5 rounded text-[10px] font-bold">
                            {skill.mc}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center border-r border-border/30 font-medium text-slate-600">
                          {skill.meas}
                        </td>
                        <td className="px-2 py-3 text-center border-r border-border/30 font-mono">
                          {skill.ct1}
                        </td>
                        <td className="px-2 py-3 text-center border-r border-border/30 font-mono">
                          {skill.ct2}
                        </td>
                        <td className="px-2 py-3 text-center border-r border-border/30 font-mono">
                          {skill.ct3}
                        </td>
                        <td className="px-2 py-3 text-center border-r border-border/30 font-mono">
                          {skill.ct4}
                        </td>
                        <td className="px-2 py-3 text-center border-r border-border/30 font-mono">
                          {skill.ct5}
                        </td>
                        <td className="px-4 py-3 text-center border-r border-border/30 font-bold text-blue-600">
                          {skill.capacity}
                        </td>
                        <td className="px-4 py-3 text-center border-r border-border/30 font-bold text-violet-600">
                          {skill.standard === "Infinity" ? "0" : skill.standard}
                        </td>
                        <td className={`px-4 py-3 text-center font-black ${effColor}`}>
                          {effNum.toFixed(2)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Summary & Recommendation Panel ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Assessment Summary (Readonly) */}
            <div className="bg-card rounded-lg border border-border/80 shadow-xs overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-3 border-b border-border/50 bg-muted/30">
                <Award className="size-4 text-muted-foreground" />
                <h2 className="text-[11px] font-black text-foreground/70 uppercase tracking-widest">
                  Assessment Summary
                </h2>
              </div>
              <div className="p-5 grid grid-cols-2 gap-3">
                <SummaryCard
                  label="Total Grade Point"
                  value={ieData.totalGradePoint}
                  accent="bg-slate-50 border-slate-200"
                  textColor="text-slate-700"
                />
                <SummaryCard
                  label="Grade"
                  value={ieData.grade}
                  accent="bg-amber-50 border-amber-200"
                  textColor="text-amber-700"
                  bold
                />
                <SummaryCard
                  label="Salary Range"
                  value={ieData.salaryRange}
                  accent="bg-sky-50 border-sky-200"
                  textColor="text-sky-700"
                />
                <SummaryCard
                  label="M/C Can Handle"
                  value={
                    ieData.noOfMc.length > 20 ? ieData.noOfMc.slice(0, 20) + "…" : ieData.noOfMc
                  }
                  sub={ieData.noOfMc.length > 20 ? ieData.noOfMc : undefined}
                  accent="bg-violet-50 border-violet-200"
                  textColor="text-violet-700"
                />
                <SummaryCard
                  label="Additional Amt"
                  value={`৳${ieData.additionalAmt}`}
                  accent="bg-orange-50 border-orange-200"
                  textColor="text-orange-700"
                />
                <SummaryCard
                  label="Max Possible Salary"
                  value={`৳${Number(ieData.maxPossibleSalary).toLocaleString()}`}
                  accent="bg-emerald-50 border-emerald-200"
                  textColor="text-emerald-700"
                  bold
                />
              </div>
            </div>

            {/* IE Recommendation (Readonly Info) */}
            <div className="bg-card rounded-lg border border-border/80 shadow-xs overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-3 border-b border-border/50 bg-muted/30">
                <Briefcase className="size-4 text-muted-foreground" />
                <h2 className="text-[11px] font-black text-foreground/70 uppercase tracking-widest">
                  IE Recommendation
                </h2>
              </div>
              <div className="p-5 space-y-5">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
                    Recommended Designation
                  </p>
                  <p className="text-sm font-bold text-foreground bg-muted/50 border border-border/50 px-3 py-2 rounded-xl">
                    {ieData.ieDesignation}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
                    IE Notes / Observations
                  </p>
                  <div className="text-xs text-muted-foreground bg-muted/30 border border-border/40 p-3.5 rounded-xl min-h-[120px] leading-relaxed">
                    {ieData.ieNote || "No notes provided by IE Assessor."}
                  </div>
                </div>
              </div>
            </div>

            {/* HR Recommendation (Interactive) */}
            <div className="bg-card rounded-lg border border-border/80 shadow-xs overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-3 border-b border-border/50 bg-muted/30">
                <ShieldAlert className="size-4 text-muted-foreground" />
                <h2 className="text-[11px] font-black text-foreground/70 uppercase tracking-widest">
                  HR Recommendation
                </h2>
              </div>
              <div className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Proposed Gross Salary <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={proposedSalary}
                    disabled={isViewOnly}
                    onChange={(e) => setProposedSalary(e.target.value)}
                    className={inputCls}
                    placeholder="e.g. 14500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={labelCls}>
                    HR Final Designation <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={hrDesignation}
                    disabled={isViewOnly}
                    onChange={(e) => setHrDesignation(e.target.value)}
                    className={inputCls}
                    placeholder="e.g. Operator"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className={labelCls}>HR Comments / Notes</label>
                  <textarea
                    value={hrNote}
                    disabled={isViewOnly}
                    onChange={(e) => setHrNote(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-border/50 bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all resize-none disabled:opacity-75 disabled:cursor-not-allowed"
                    placeholder="Add manual comments, salary details, approval notes..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── Submit Footer / Signature Blocks ── */}
          {!isViewOnly ? (
            <div className="bg-card rounded-lg border border-border/80 shadow-xs p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-[11px] text-muted-foreground">
                Approval promotes candidate to{" "}
                <strong className="text-emerald-600">HR Approved</strong> and registers them in
                Personnel List.
              </p>
              <div className="flex items-center gap-3">
                <Link
                  to="/recruitment-assessment-list"
                  className="h-10 px-6 rounded-xl border-2 border-border text-muted-foreground font-bold text-sm hover:border-red-300 hover:text-red-500 hover:bg-red-50/50 transition-all flex items-center gap-2"
                >
                  Close
                </Link>
                <button
                  onClick={handleReject}
                  className="h-10 px-6 rounded-xl bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 font-bold text-sm hover:bg-rose-500 hover:text-white transition-all flex items-center gap-2"
                >
                  Reject Candidate
                </button>
                <button
                  type="button"
                  onClick={handleOpenApproveModal}
                  className="h-10 px-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="size-4" /> Approve &amp; Generate Form
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-lg border border-border/80 shadow-xs p-8 space-y-8">
              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest pb-4 border-b border-border/40">
                <span>Evaluation Completed</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-y-10 gap-x-4 pt-4 text-[10px] font-bold text-muted-foreground uppercase text-center">
                <div className="space-y-10">
                  <div className="w-24 mx-auto border-t border-muted-foreground/60 pt-2">
                    Operator
                  </div>
                </div>
                <div className="space-y-10">
                  <div className="w-28 mx-auto border-t border-muted-foreground/60 pt-2">
                    Assessor (IE)
                  </div>
                </div>
                <div className="space-y-10">
                  <div className="w-24 mx-auto border-t border-muted-foreground/60 pt-2">
                    PM / Sr. PM
                  </div>
                </div>
                <div className="space-y-10">
                  <div className="w-24 mx-auto border-t border-muted-foreground/60 pt-2">
                    HR Executive
                  </div>
                </div>
                <div className="space-y-10">
                  <div className="w-28 mx-auto border-t border-muted-foreground/60 pt-2">
                    Unit Leader (IE)
                  </div>
                </div>
                <div className="space-y-10">
                  <div className="w-28 mx-auto border-t border-muted-foreground/60 pt-2">
                    Sr. Manager (IE)
                  </div>
                </div>
                <div className="space-y-10">
                  <div className="w-28 mx-auto border-t border-muted-foreground/60 pt-2">
                    Head of Production
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mandatory Information Approval Modal */}
      {isApproveModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsApproveModalOpen(false)}
        >
          <div
            className="bg-card border border-red-500/30 rounded-2xl shadow-2xl max-w-6xl w-[95vw] max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border/60 flex items-center justify-between gap-3 bg-gradient-to-r from-red-500/[0.04] to-transparent">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center border border-red-500/20">
                  <UserPlus className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-foreground uppercase tracking-wide">
                    Mandatory Information
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    All required candidate registration fields &amp; picture info gathered together before HR Approval
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsApproveModalOpen(false)}
                className="size-8 rounded-lg hover:bg-muted text-muted-foreground flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {modalError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-600 dark:text-rose-400">
                  {modalError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Employee Name (Eng) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Enter full name"
                    className={inputCls}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Assessment Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={regAssessmentDate}
                    onChange={(e) => setRegAssessmentDate(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Date of Birth (DOB) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={regDob}
                    onChange={(e) => setRegDob(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Religion <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={regReligion}
                    onChange={(e) => setRegReligion(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select RELIGION</option>
                    <option value="Islam">Islam</option>
                    <option value="Hinduism">Hinduism</option>
                    <option value="Christianity">Christianity</option>
                    <option value="Buddhism">Buddhism</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Marital Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={regMaritalStatus}
                    onChange={(e) => setRegMaritalStatus(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Personal Contact No <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={regContactNo}
                    onChange={(e) => setRegContactNo(e.target.value)}
                    placeholder="e.g. 01XXXXXXXXX"
                    className={inputCls}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Employee Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={regEmpType}
                    onChange={(e) => setRegEmpType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select EMPLOYEE TYPE</option>
                    <option value="Worker">Worker</option>
                    <option value="Staff">Staff</option>
                    <option value="Management">Management</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={regDepartment}
                    onChange={(e) => setRegDepartment(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select DEPARTMENT</option>
                    <option value="RMG Operation">RMG Operation</option>
                    <option value="Quality Control">Quality Control</option>
                    <option value="Sewing Floor">Sewing Floor</option>
                    <option value="Cutting Unit">Cutting Unit</option>
                    <option value="Finishing">Finishing</option>
                    <option value="HR & Admin">HR &amp; Admin</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Section <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={regSection}
                    onChange={(e) => setRegSection(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select SECTION</option>
                    <option value="Sewing">Sewing</option>
                    <option value="Cutting">Cutting</option>
                    <option value="Finishing">Finishing</option>
                    <option value="Inspection">Inspection</option>
                    <option value="Packing">Packing</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Designation Title <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={regDesignation}
                    onChange={(e) => setRegDesignation(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select DESIGNATION TITLE</option>
                    <option value="Operator">Operator</option>
                    <option value="Jr. Operator">Jr. Operator</option>
                    <option value="Sr. Operator">Sr. Operator</option>
                    <option value="QC Inspector">QC Inspector</option>
                    <option value="Spreader">Spreader</option>
                    <option value="Cutter">Cutter</option>
                    <option value="Poly Man">Poly Man</option>
                    <option value="Helper">Helper</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Unit <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={regUnit}
                    onChange={(e) => setRegUnit(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select UNIT</option>
                    <option value="Unit-1">Unit-1</option>
                    <option value="Unit-2">Unit-2</option>
                    <option value="Unit-6">Unit-6</option>
                    <option value="Unit-8">Unit-8</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>
                    Line <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={regLine}
                    onChange={(e) => setRegLine(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select LINE</option>
                    <option value="QC1">QC1</option>
                    <option value="13">13</option>
                    <option value="15">15</option>
                    <option value="81">81</option>
                    <option value="F-3">F-3</option>
                    <option value="Line-01">Line-01</option>
                    <option value="Line-02">Line-02</option>
                  </select>
                </div>
              </div>

              {/* Employee Picture & Signature */}
              <div className="pt-4 border-t border-border/50 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="size-7 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
                    <Camera className="size-3.5" />
                  </span>
                  <span className="text-xs font-black text-foreground uppercase tracking-wide">
                    Employee Picture &amp; Signature
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Employee Photo */}
                  <div className="p-5 rounded-xl border border-border/70 bg-muted/10 flex flex-col items-center justify-center text-center gap-2.5">
                    {regPhoto ? (
                      <img
                        src={regPhoto}
                        alt="Employee Photo"
                        className="size-20 rounded-full object-cover border-2 border-primary/30"
                      />
                    ) : (
                      <div className="size-12 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center border border-blue-500/20">
                        <User className="size-5" />
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-black text-foreground uppercase">Employee Photo</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Upload a passport-sized color photo of the candidate (minimum 200x200px format).
                      </p>
                    </div>
                    <label className="h-8 px-3.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-bold text-primary flex items-center gap-1.5 cursor-pointer">
                      <Upload className="size-3.5" /> Select Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileSelect(e, setRegPhoto)}
                      />
                    </label>
                  </div>

                  {/* Employee Signature */}
                  <div className="p-5 rounded-xl border border-border/70 bg-muted/10 flex flex-col items-center justify-center text-center gap-2.5">
                    {regSignature ? (
                      <img
                        src={regSignature}
                        alt="Employee Signature"
                        className="h-16 max-w-[200px] object-contain border border-border rounded-lg bg-white p-1"
                      />
                    ) : (
                      <div className="size-12 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center border border-blue-500/20">
                        <ClipboardCheck className="size-5" />
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-black text-foreground uppercase">Employee Signature</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Upload a clear digital signature image. Ensure background is white or transparent.
                      </p>
                    </div>
                    <label className="h-8 px-3.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-bold text-primary flex items-center gap-1.5 cursor-pointer">
                      <Upload className="size-3.5" /> Select Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileSelect(e, setRegSignature)}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-border/60 flex items-center justify-end gap-3 bg-muted/10">
              <button
                type="button"
                onClick={() => setIsApproveModalOpen(false)}
                className="h-9 px-5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApprove}
                className="h-9 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="size-4" /> Confirm &amp; Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
