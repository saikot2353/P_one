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
  createdAt: string;
  updatedAt?: string;
}

const STORAGE_KEY = "cripton_ssp_employee_gate_passes_v1";

export function getStoredEmployeeGatePasses(): EmployeeGatePassRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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
