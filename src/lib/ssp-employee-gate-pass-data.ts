export type EmployeeGatePassType = "Short Gate Pass" | "Long Gate Pass";

export type EmployeeGatePassStatus = "Draft" | "Pending" | "Approved" | "Rejected";

export interface EmployeeGatePassRecord {
  id: string;
  reqNo: string;
  employeeId: string;
  employeeName: string;
  designation: string;
  department: string;
  company: string;
  contactNumber: string;
  onBehalfEmployeeId?: string;
  onBehalfEmployeeName?: string;
  onBehalfDesignation?: string;
  onBehalfDepartment?: string;
  gatePassType: EmployeeGatePassType;
  // Short Gate Pass fields
  gatePassDate?: string;
  outTime?: string;
  expectedReturnTime?: string;
  shortDestination?: string;
  shortPurpose?: string;
  contactDuringLeave?: string;
  shortRemarks?: string;
  // Long Gate Pass fields
  fromDate?: string;
  toDate?: string;
  expectedReturnDate?: string;
  longDestination?: string;
  longPurpose?: string;
  emergencyContactNumber?: string;
  contactPersonId?: string;
  contactPerson?: string;
  longRemarks?: string;
  // Workflow
  status: EmployeeGatePassStatus;
  reviewerComments?: string;
  reviewedBy?: string;
  reviewedDate?: string;
  // Security Gate Pass Processing
  securityStatus?: "Pending" | "Pass";
  securityPassedAt?: string;
  securityPassedBy?: string;
  actualOutTime?: string;
  securityRemarks?: string;
  createdAt: string;
  updatedAt?: string;
}

const STORAGE_KEY = "cripton_ssp_employee_gate_passes_v1";
const SEED_FLAG_KEY = "cripton_ssp_egp_sample20_seeded_v1";

export const SAMPLE_SECURITY_GATE_PASSES: EmployeeGatePassRecord[] = [
  {
    id: "egp-sample-01",
    reqNo: "EGP-2026-0001",
    employeeId: "EMP-2023044011",
    employeeName: "Tahmid Afsar",
    designation: "Assistant Manager",
    department: "Software Engineering",
    company: "Pakiza Software Limited",
    contactNumber: "01711001101",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "10:15",
    expectedReturnTime: "12:30",
    shortDestination: "Motijheel Bank Branch",
    shortPurpose: "Corporate cheque deposit & LC document submission",
    contactPerson: "Dipan Kumar Kundu",
    contactDuringLeave: "01711001101",
    shortRemarks: "Official bank visit",
    status: "Approved",
    reviewedBy: "Dipon Saha",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved for official banking work",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-02",
    reqNo: "EGP-2026-0002",
    employeeId: "EMP-2023044078",
    employeeName: "Md. Anik Islam",
    designation: "Senior Software Engineer",
    department: "WEB-Team",
    company: "Pakiza Software Limited",
    contactNumber: "01711001102",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "11:00",
    expectedReturnTime: "14:00",
    shortDestination: "Gulshan Client Office",
    shortPurpose: "ERP UAT deployment & client training session",
    contactPerson: "Tahmid Afsar",
    contactDuringLeave: "01711001102",
    status: "Approved",
    reviewedBy: "Dipon Saha",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-03",
    reqNo: "EGP-2026-0003",
    employeeId: "EMP-2022031045",
    employeeName: "Fahim Chowdhury",
    designation: "Executive",
    department: "Supply Chain & Procurement",
    company: "Pakiza Knit Composite Ltd.",
    contactNumber: "01711001103",
    gatePassType: "Long Gate Pass",
    gatePassDate: "2026-12-08",
    fromDate: "2026-12-08",
    outTime: "09:30",
    longDestination: "Chattogram Port Customs House",
    longPurpose: "Import shipment customs clearance inspection",
    contactPerson: "Md. Aminul Islam",
    emergencyContactNumber: "01811223303",
    longRemarks: "Will return next working day",
    status: "Approved",
    reviewedBy: "Head of SCM",
    reviewedDate: "2026-12-07",
    reviewerComments: "Approved for port clearance",
    securityStatus: "Pending",
    createdAt: "2026-12-07",
  },
  {
    id: "egp-sample-04",
    reqNo: "EGP-2026-0004",
    employeeId: "EMP-2021019022",
    employeeName: "Nusrat Jahan",
    designation: "HR Officer",
    department: "Human Resources",
    company: "Pakiza Apparels Ltd.",
    contactNumber: "01711001104",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "14:00",
    expectedReturnTime: "16:30",
    shortDestination: "Savar Labor Office",
    shortPurpose: "Monthly compliance register submission",
    contactPerson: "Sharmin Akter",
    contactDuringLeave: "01711001104",
    status: "Approved",
    reviewedBy: "HR Manager",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-05",
    reqNo: "EGP-2026-0005",
    employeeId: "EMP-2020055019",
    employeeName: "Kazi Moniruzzaman",
    designation: "Store In-Charge",
    department: "General Store",
    company: "Pakiza Apparels Ltd.",
    contactNumber: "01711001105",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "10:45",
    expectedReturnTime: "13:15",
    shortDestination: "Nawabpur Hardware Market",
    shortPurpose: "Urgent electrical spare parts local purchase",
    contactPerson: "Md. Shafiqul Islam",
    contactDuringLeave: "01711001105",
    status: "Approved",
    reviewedBy: "Plant Head",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved urgent purchase",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-06",
    reqNo: "EGP-2026-0006",
    employeeId: "EMP-2023078012",
    employeeName: "Sadia Afrin",
    designation: "Senior Merchandiser",
    department: "Merchandising",
    company: "Pakiza Knit Composite Ltd.",
    contactNumber: "01711001106",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "11:30",
    expectedReturnTime: "15:30",
    shortDestination: "Banani Buyer Liaison Office",
    shortPurpose: "SS27 fabric swatch & sample approval meeting",
    contactPerson: "Rakibul Hasan",
    contactDuringLeave: "01711001106",
    status: "Approved",
    reviewedBy: "GM Merchandising",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-07",
    reqNo: "EGP-2026-0007",
    employeeId: "EMP-2021044033",
    employeeName: "Engr. Tariqul Hasan",
    designation: "Maintenance Engineer",
    department: "Engineering & Maintenance",
    company: "Pakiza Spinning Mills Ltd.",
    contactNumber: "01711001107",
    gatePassType: "Long Gate Pass",
    gatePassDate: "2026-12-08",
    fromDate: "2026-12-08",
    outTime: "08:45",
    longDestination: "Gazipur Compressor Service Center",
    longPurpose: "Generator & air compressor warranty calibration",
    contactPerson: "Md. Aminul Islam",
    emergencyContactNumber: "01911223307",
    status: "Approved",
    reviewedBy: "Chief Engineer",
    reviewedDate: "2026-12-07",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-07",
  },
  {
    id: "egp-sample-08",
    reqNo: "EGP-2026-0008",
    employeeId: "EMP-2022091004",
    employeeName: "Tanvir Ahmed",
    designation: "Accounts Executive",
    department: "Accounts & Finance",
    company: "Pakiza Software Limited",
    contactNumber: "01711001108",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "13:30",
    expectedReturnTime: "16:00",
    shortDestination: "NBR Tax Circle Office, Segunbagicha",
    shortPurpose: "VAT Mushak 6.3 & withholding tax return filing",
    contactPerson: "Dipan Kumar Kundu",
    contactDuringLeave: "01711001108",
    status: "Approved",
    reviewedBy: "CFO",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-09",
    reqNo: "EGP-2026-0009",
    employeeId: "EMP-2024012088",
    employeeName: "Mehedi Hasan",
    designation: "QA Engineer",
    department: "Quality Assurance",
    company: "Pakiza Software Limited",
    contactNumber: "01711001109",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "15:00",
    expectedReturnTime: "17:00",
    shortDestination: "Dhanmondi Clinic",
    shortPurpose: "Personal medical checkup",
    contactPerson: "Tahmid Afsar",
    contactDuringLeave: "01711001109",
    status: "Approved",
    reviewedBy: "Dipon Saha",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-10",
    reqNo: "EGP-2026-0010",
    employeeId: "EMP-2021088055",
    employeeName: "Md. Shafiqul Islam",
    designation: "Dyeing Supervisor",
    department: "Dyeing Production",
    company: "Pakiza Knit Composite Ltd.",
    contactNumber: "01711001110",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "10:30",
    expectedReturnTime: "13:00",
    shortDestination: "Dystar Chemical Lab, Uttara",
    shortPurpose: "Lab dip shade matching verification",
    contactPerson: "Sadia Afrin",
    contactDuringLeave: "01711001110",
    status: "Approved",
    reviewedBy: "Dyeing Manager",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-11",
    reqNo: "EGP-2026-0011",
    employeeId: "EMP-2020023061",
    employeeName: "Sharmin Akter",
    designation: "Compliance Officer",
    department: "Admin & Compliance",
    company: "Pakiza Apparels Ltd.",
    contactNumber: "01711001111",
    gatePassType: "Long Gate Pass",
    gatePassDate: "2026-12-08",
    fromDate: "2026-12-08",
    outTime: "09:00",
    longDestination: "DIFE Office, Karwan Bazar",
    longPurpose: "Annual factory safety license renewal hearing",
    contactPerson: "Nusrat Jahan",
    emergencyContactNumber: "01711001111",
    status: "Approved",
    reviewedBy: "Admin Head",
    reviewedDate: "2026-12-07",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-07",
  },
  {
    id: "egp-sample-12",
    reqNo: "EGP-2026-0012",
    employeeId: "EMP-2023067029",
    employeeName: "Rakibul Hasan",
    designation: "IT Support Specialist",
    department: "ICT",
    company: "Pakiza Software Limited",
    contactNumber: "01711001112",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "12:00",
    expectedReturnTime: "14:30",
    shortDestination: "IDB Bhaban, Agargaon",
    shortPurpose: "Network switch replacement pickup",
    contactPerson: "Mehedi Hasan",
    contactDuringLeave: "01711001112",
    status: "Approved",
    reviewedBy: "IT Manager",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-13",
    reqNo: "EGP-2026-0013",
    employeeId: "EMP-2022045018",
    employeeName: "Ariful Islam",
    designation: "Commercial Officer",
    department: "Commercial",
    company: "Pakiza Knit Composite Ltd.",
    contactNumber: "01711001113",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-08",
    outTime: "11:15",
    expectedReturnTime: "15:00",
    shortDestination: "EPB Office & BGMEA",
    shortPurpose: "UD & GSP certificate endorsement",
    contactPerson: "Fahim Chowdhury",
    contactDuringLeave: "01711001113",
    status: "Approved",
    reviewedBy: "Commercial Manager",
    reviewedDate: "2026-12-08",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-08",
  },
  {
    id: "egp-sample-14",
    reqNo: "EGP-2026-0014",
    employeeId: "EMP-2021077091",
    employeeName: "Farhana Yasmin",
    designation: "Sample Coordinator",
    department: "Sample",
    company: "Pakiza Apparels Ltd.",
    contactNumber: "01711001114",
    gatePassType: "Long Gate Pass",
    gatePassDate: "2026-12-08",
    fromDate: "2026-12-08",
    outTime: "09:15",
    longDestination: "Narayanganj Washing Plant",
    longPurpose: "Proto sample enzyme wash trial supervision",
    contactPerson: "Sadia Afrin",
    emergencyContactNumber: "01811001114",
    status: "Approved",
    reviewedBy: "Sample Head",
    reviewedDate: "2026-12-07",
    reviewerComments: "Approved",
    securityStatus: "Pending",
    createdAt: "2026-12-07",
  },
  {
    id: "egp-sample-15",
    reqNo: "EGP-2026-0015",
    employeeId: "EMP-2019011005",
    employeeName: "Dipan Kumar Kundu",
    designation: "Sr. Executive",
    department: "Software Engineering",
    company: "Pakiza Software Limited",
    contactNumber: "01711001115",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-07",
    outTime: "10:00",
    expectedReturnTime: "12:30",
    shortDestination: "Karwan Bazar Bank Branch",
    shortPurpose: "Vendor pay-order collection",
    contactPerson: "Tahmid Afsar",
    contactDuringLeave: "01711001115",
    status: "Approved",
    reviewedBy: "Dipon Saha",
    reviewedDate: "2026-12-07",
    reviewerComments: "Approved",
    securityStatus: "Pass",
    actualOutTime: "10:05",
    securityPassedBy: "Md. Kamal Hossain (Security In-Charge)",
    securityPassedAt: "2026-12-07T10:05:00Z",
    createdAt: "2026-12-07",
  },
  {
    id: "egp-sample-16",
    reqNo: "EGP-2026-0016",
    employeeId: "EMP-2022083044",
    employeeName: "Mahmudul Hasan",
    designation: "Production Officer",
    department: "Knitting",
    company: "Pakiza Knit Composite Ltd.",
    contactNumber: "01711001116",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-07",
    outTime: "14:15",
    expectedReturnTime: "16:45",
    shortDestination: "Savar Yarn Supplier Warehouse",
    shortPurpose: "40/1 Combed yarn lot quality inspection",
    contactPerson: "Md. Shafiqul Islam",
    contactDuringLeave: "01711001116",
    status: "Approved",
    reviewedBy: "Knitting Manager",
    reviewedDate: "2026-12-07",
    reviewerComments: "Approved",
    securityStatus: "Pass",
    actualOutTime: "14:20",
    securityPassedBy: "Md. Kamal Hossain (Security In-Charge)",
    securityPassedAt: "2026-12-07T14:20:00Z",
    createdAt: "2026-12-07",
  },
  {
    id: "egp-sample-17",
    reqNo: "EGP-2026-0017",
    employeeId: "EMP-2020066072",
    employeeName: "Rasheda Begum",
    designation: "Welfare Officer",
    department: "Human Resources",
    company: "Pakiza Apparels Ltd.",
    contactNumber: "01711001117",
    gatePassType: "Long Gate Pass",
    gatePassDate: "2026-12-07",
    fromDate: "2026-12-07",
    outTime: "09:00",
    longDestination: "Dhaka Medical College Hospital",
    longPurpose: "Employee maternity medical board verification",
    contactPerson: "Nusrat Jahan",
    emergencyContactNumber: "01711001117",
    status: "Approved",
    reviewedBy: "HR Manager",
    reviewedDate: "2026-12-06",
    reviewerComments: "Approved",
    securityStatus: "Pass",
    actualOutTime: "09:08",
    securityPassedBy: "Md. Kamal Hossain (Security In-Charge)",
    securityPassedAt: "2026-12-07T09:08:00Z",
    createdAt: "2026-12-06",
  },
  {
    id: "egp-sample-18",
    reqNo: "EGP-2026-0018",
    employeeId: "EMP-2023051039",
    employeeName: "Imran Hossain",
    designation: "IE Executive",
    department: "Industrial Engineering(I.E)",
    company: "Pakiza Apparels Ltd.",
    contactNumber: "01711001118",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-06",
    outTime: "11:00",
    expectedReturnTime: "13:30",
    shortDestination: "Ashulia Sister Concern Plant",
    shortPurpose: "SMV line balancing audit",
    contactPerson: "Kazi Moniruzzaman",
    contactDuringLeave: "01711001118",
    status: "Approved",
    reviewedBy: "IE Manager",
    reviewedDate: "2026-12-06",
    reviewerComments: "Approved",
    securityStatus: "Pass",
    actualOutTime: "11:04",
    securityPassedBy: "Md. Kamal Hossain (Security In-Charge)",
    securityPassedAt: "2026-12-06T11:04:00Z",
    createdAt: "2026-12-06",
  },
  {
    id: "egp-sample-19",
    reqNo: "EGP-2026-0019",
    employeeId: "EMP-2021094015",
    employeeName: "Kamrul Islam",
    designation: "Spinning Shift Officer",
    department: "Spinning Production",
    company: "Pakiza Spinning Mills Ltd.",
    contactNumber: "01711001119",
    gatePassType: "Short Gate Pass",
    gatePassDate: "2026-12-06",
    outTime: "15:15",
    expectedReturnTime: "17:15",
    shortDestination: "Gazipur Power Sub-Station",
    shortPurpose: "REB meter load inspection coordination",
    contactPerson: "Engr. Tariqul Hasan",
    contactDuringLeave: "01711001119",
    status: "Approved",
    reviewedBy: "Mill GM",
    reviewedDate: "2026-12-06",
    reviewerComments: "Approved",
    securityStatus: "Pass",
    actualOutTime: "15:18",
    securityPassedBy: "Md. Kamal Hossain (Security In-Charge)",
    securityPassedAt: "2026-12-06T15:18:00Z",
    createdAt: "2026-12-06",
  },
  {
    id: "egp-sample-20",
    reqNo: "EGP-2026-0020",
    employeeId: "EMP-2022038067",
    employeeName: "Sumaiya Rahman",
    designation: "UI/UX Designer",
    department: "Product Design",
    company: "Pakiza Software Limited",
    contactNumber: "01711001120",
    gatePassType: "Long Gate Pass",
    gatePassDate: "2026-12-06",
    fromDate: "2026-12-06",
    outTime: "10:00",
    longDestination: "Mirpur Design Studio",
    longPurpose: "Client brand workshop & design sprint",
    contactPerson: "Tahmid Afsar",
    emergencyContactNumber: "01711001120",
    status: "Approved",
    reviewedBy: "Dipon Saha",
    reviewedDate: "2026-12-05",
    reviewerComments: "Approved",
    securityStatus: "Pass",
    actualOutTime: "10:06",
    securityPassedBy: "Md. Kamal Hossain (Security In-Charge)",
    securityPassedAt: "2026-12-06T10:06:00Z",
    createdAt: "2026-12-05",
  },
];

export function getStoredEmployeeGatePasses(): EmployeeGatePassRecord[] {
  if (typeof window === "undefined") return SAMPLE_SECURITY_GATE_PASSES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: EmployeeGatePassRecord[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];

    if (!localStorage.getItem(SEED_FLAG_KEY)) {
      const existingIds = new Set(list.map((r) => r.id));
      const missingSamples = SAMPLE_SECURITY_GATE_PASSES.filter(
        (s) => !existingIds.has(s.id)
      );
      const merged = [...list, ...missingSamples];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      localStorage.setItem(SEED_FLAG_KEY, "1");
      return merged;
    }

    return list;
  } catch {
    return SAMPLE_SECURITY_GATE_PASSES;
  }
}

export function setStoredEmployeeGatePasses(data: EmployeeGatePassRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Failed to save Employee Gate Passes to localStorage:", err);
  }
  window.dispatchEvent(new Event("ssp_employee_gate_passes_updated"));
}

export function generateNextEmployeeGatePassNo(existing: EmployeeGatePassRecord[]): string {
  const year = new Date().getFullYear();
  let maxNum = 0;
  existing.forEach((r) => {
    const match = r.reqNo.match(/EGP-\d{4}-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return `EGP-${year}-${String(maxNum + 1).padStart(4, "0")}`;
}

export interface SecurityGatePassLog {
  employeeGatePassId: string;
  reqNo: string;
  securityStatus: "Pass";
  passedAt: string;
  passedBy: string;
  actualOutTime: string;
  securityRemarks?: string;
}

const SECURITY_LOG_KEY = "cripton_security_gate_pass_logs_v1";

export function getStoredSecurityGatePassLogs(): SecurityGatePassLog[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SECURITY_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getApprovedSecurityGatePasses(): EmployeeGatePassRecord[] {
  const passes = getStoredEmployeeGatePasses();
  const logs = getStoredSecurityGatePassLogs();

  // Deduplicate by id and keep only Approved records
  const seen = new Set<string>();
  const approved: EmployeeGatePassRecord[] = [];

  passes.forEach((p) => {
    if (p.status !== "Approved" || seen.has(p.id)) return;
    seen.add(p.id);
    const log = logs.find((l) => l.employeeGatePassId === p.id);
    approved.push({
      ...p,
      securityStatus:
        p.securityStatus === "Pass" || log?.securityStatus === "Pass"
          ? "Pass"
          : "Pending",
      securityPassedAt: p.securityPassedAt || log?.passedAt,
      securityPassedBy: p.securityPassedBy || log?.passedBy,
      actualOutTime: p.actualOutTime || log?.actualOutTime,
      securityRemarks: p.securityRemarks || log?.securityRemarks,
    });
  });

  return approved;
}

export function markEmployeeGatePassAsPassed(params: {
  id: string;
  passedBy: string;
  actualOutTime: string;
  securityRemarks?: string;
}): void {
  if (typeof window === "undefined") return;
  const nowIso = new Date().toISOString();
  const passes = getStoredEmployeeGatePasses();
  const target = passes.find((p) => p.id === params.id);
  if (!target) return;

  const updatedPasses = passes.map((p) =>
    p.id === params.id
      ? {
          ...p,
          securityStatus: "Pass" as const,
          securityPassedAt: nowIso,
          securityPassedBy: params.passedBy,
          actualOutTime: params.actualOutTime,
          securityRemarks: params.securityRemarks?.trim() || undefined,
          updatedAt: nowIso.split("T")[0],
        }
      : p
  );
  setStoredEmployeeGatePasses(updatedPasses);

  const logs = getStoredSecurityGatePassLogs();
  const existingIdx = logs.findIndex((l) => l.employeeGatePassId === params.id);
  const newLog: SecurityGatePassLog = {
    employeeGatePassId: params.id,
    reqNo: target.reqNo,
    securityStatus: "Pass",
    passedAt: nowIso,
    passedBy: params.passedBy,
    actualOutTime: params.actualOutTime,
    securityRemarks: params.securityRemarks?.trim() || undefined,
  };
  const updatedLogs =
    existingIdx >= 0
      ? logs.map((l, i) => (i === existingIdx ? newLog : l))
      : [newLog, ...logs];

  try {
    localStorage.setItem(SECURITY_LOG_KEY, JSON.stringify(updatedLogs));
  } catch (err) {
    console.error("Failed to save Security Gate Pass logs:", err);
  }
  window.dispatchEvent(new Event("security_gate_pass_updated"));
}
