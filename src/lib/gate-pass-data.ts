export interface GatePassItem {
  id: string;
  productNameDescription: string;
  productCodeSerialNo: string;
  unit: string;
  quantity: number;
  remarks: string;
}

export interface GatePassRequisition {
  id: string;
  requisitionNo: string;
  subject: string;
  department: string;
  date: string; // YYYY-MM-DD
  receivedBy: string;
  purpose: "Returnable" | "Non-Returnable";
  approxReturnDate?: string; // YYYY-MM-DD (mandatory when Returnable)
  receiverSupplierName: string;
  address: string;
  reason: string;
  items: GatePassItem[];
  status: "Draft" | "Pending Approval" | "Approved" | "Returned" | "Rejected";
  createdBy: string;
  createdByDesignation?: string;
  createdAt: string;
  checkedBy?: string;
  checkedByDesignation?: string;
  checkedByDepartment?: string;
  checkedAt?: string;
  approvalRemarks?: string;
  updatedAt?: string;
}

export const GATE_PASS_DEPARTMENTS = [
  "Business Innovation",
  "Information Technology",
  "Human Resources",
  "Procurement",
  "Finance & Accounts",
  "Operations",
  "Merchandising",
  "Maintenance & Engineering",
  "Admin & Logistics",
];

export const GATE_PASS_UNITS = [
  "PCS",
  "KG",
  "BOX",
  "SET",
  "ROLL",
  "MTR",
  "LTR",
  "CTN",
  "PKT",
  "UNIT",
  "BAG",
  "PAIR",
];

const STORAGE_KEY = "cripton_gate_pass_requisitions_v1";

export const DEFAULT_GATE_PASS_REQUISITIONS: GatePassRequisition[] = [
  {
    id: "gp-req-1",
    requisitionNo: "GP-2026-0001",
    subject: "Laptop & Projector Dispatch for Client Demo",
    department: "Business Innovation",
    date: "2026-12-01",
    receivedBy: "Tariqul Islam",
    purpose: "Returnable",
    approxReturnDate: "2026-12-05",
    receiverSupplierName: "Bengal Information Systems",
    address: "House 42, Road 11, Banani, Dhaka-1213",
    reason: "Temporary hardware demonstration at client premises for 3 days.",
    items: [
      {
        id: "gp-item-1",
        productNameDescription: "Dell Latitude 5540 Core i7 Laptop",
        productCodeSerialNo: "SN-DL5540-9821",
        unit: "PCS",
        quantity: 2,
        remarks: "With charger and carry bag",
      },
      {
        id: "gp-item-2",
        productNameDescription: "Epson EB-X51 Portable Projector",
        productCodeSerialNo: "SN-EPX51-3340",
        unit: "UNIT",
        quantity: 1,
        remarks: "HDMI cable included",
      },
    ],
    status: "Pending Approval",
    createdBy: "Ruhul Amin Saikot",
    createdAt: "2026-12-01T09:30:00.000Z",
  },
  {
    id: "gp-req-2",
    requisitionNo: "GP-2026-0002",
    subject: "Defective Servo Motor Sent for Repair",
    department: "Maintenance & Engineering",
    date: "2026-12-02",
    receivedBy: "Kamrul Hasan",
    purpose: "Returnable",
    approxReturnDate: "2026-12-10",
    receiverSupplierName: "Dhaka Industrial Automation Ltd",
    address: "Plot 18, BSCIC Industrial Area, Tongi, Gazipur",
    reason: "Sending faulty knitting machine servo motor for warranty servicing.",
    items: [
      {
        id: "gp-item-3",
        productNameDescription: "Mitsubishi AC Servo Motor 1.5kW",
        productCodeSerialNo: "MTR-SV-77412",
        unit: "PCS",
        quantity: 1,
        remarks: "Under vendor warranty",
      },
    ],
    status: "Draft",
    createdBy: "Ruhul Amin Saikot",
    createdAt: "2026-12-02T08:15:00.000Z",
  },
];

export function getStoredGatePassRequisitions(): GatePassRequisition[] {
  if (typeof window === "undefined") return DEFAULT_GATE_PASS_REQUISITIONS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_GATE_PASS_REQUISITIONS));
      return DEFAULT_GATE_PASS_REQUISITIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setStoredGatePassRequisitions(data: GatePassRequisition[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event("gate_pass_requisitions_updated"));
}

export function generateNextGatePassReqNo(existing: GatePassRequisition[]): string {
  const year = new Date().getFullYear();
  let maxNum = 0;
  existing.forEach((r) => {
    const match = r.requisitionNo.match(/GP-\d{4}-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return `GP-${year}-${String(maxNum + 1).padStart(4, "0")}`;
}

// ---------------------------------------------------------------------------
// Master Gate Pass Requisition Types & LocalStorage Helpers
// ---------------------------------------------------------------------------
export interface MasterGatePassItem {
  id: string;
  sourceRequisitionNo?: string;
  sourceItemId?: string;
  productDescription: string;
  uom: string;
  productImage?: string;
  productImageName?: string;
  qty: number;
  bagRollQty: number;
  remarks: string;
  serialNo: string;
}

export interface MasterGatePassRequisition {
  id: string;
  masterGatePassNo: string;
  requisitionNos: string[];
  gatePassDate: string;
  sendTo: string;
  address: string;
  driverName: string;
  mobileNumber: string;
  vehicleNo: string;
  lockNo: string;
  challanNo: string;
  department: string;
  gatePassType: string;
  note: string;
  purpose: string;
  returnDate: string;
  items: MasterGatePassItem[];
  status: "Draft" | "Pending Approval" | "Approved" | "Returned" | "Rejected";
  createdBy: string;
  createdByDesignation?: string;
  createdAt: string;
  checkedBy?: string;
  checkedByDesignation?: string;
  checkedAt?: string;
  approvalRemarks?: string;
  updatedAt?: string;
}

export const MASTER_GATE_PASS_TYPES = [
  "Material Outward",
  "Returnable Equipment",
  "Sample Dispatch",
  "Repair & Servicing",
  "Inter-Unit Transfer",
  "Sub-Contract Delivery",
];

// ---------------------------------------------------------------------------
// IndexedDB Hybrid Persistence (bypasses 5MB localStorage quota limits)
// ---------------------------------------------------------------------------
const IDB_NAME = "cripton_gate_pass_db";
const IDB_STORE = "kv_store";

function openGatePassDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB not available"));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbGetGatePassKey<T>(key: string): Promise<T | null> {
  try {
    const db = await openGatePassDB();
    return await new Promise<T | null>((resolve) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const store = tx.objectStore(IDB_STORE);
      const getReq = store.get(key);
      getReq.onsuccess = () => resolve((getReq.result as T) ?? null);
      getReq.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function idbSetGatePassKey<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openGatePassDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      const store = tx.objectStore(IDB_STORE);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export const MASTER_GP_STORAGE_KEY = "cripton_master_gate_pass_requisitions_v1";

export function getStoredMasterGatePassRequisitions(): MasterGatePassRequisition[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MASTER_GP_STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setStoredMasterGatePassRequisitions(data: MasterGatePassRequisition[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(MASTER_GP_STORAGE_KEY, JSON.stringify(data));
  } catch {
    try {
      const stripped = data.map((r) => ({
        ...r,
        items: (r.items || []).map((it) => ({ ...it, productImage: undefined })),
      }));
      localStorage.setItem(MASTER_GP_STORAGE_KEY, JSON.stringify(stripped));
    } catch (err) {
      console.warn("localStorage quota exceeded for Master Gate Pass; saved to IndexedDB.", err);
    }
  }
  void idbSetGatePassKey(MASTER_GP_STORAGE_KEY, data);
  window.dispatchEvent(new Event("master_gate_pass_requisitions_updated"));
}

export function generateNextMasterGatePassNo(existing: MasterGatePassRequisition[]): string {
  const year = new Date().getFullYear();
  let maxNum = 0;
  existing.forEach((r) => {
    const match = r.masterGatePassNo.match(/MGP-\d{4}-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return `MGP-${year}-${String(maxNum + 1).padStart(4, "0")}`;
}

// ---------------------------------------------------------------------------
// Returnable Gate Pass Receive Types & LocalStorage Helpers
// ---------------------------------------------------------------------------
export interface ReturnableReceiveItem {
  itemId: string;
  product: string;
  serialNo: string;
  unit: string;
  sentQty: number;
  prevReceivedQty: number;
  receivingNow: number;
  remarks: string;
}

export interface ReturnableAttachment {
  id: string;
  fileName: string;
  title: string;
  note?: string;
  fileSize: string;
  uploadedBy: string;
  uploadTime: string;
  dataUrl?: string;
}

export interface ReturnableGatePassReceive {
  id: string;
  returnReceiveNo: string;
  masterGatePassId: string;
  mainGatePassNo: string;
  returnableGatePassNo: string;
  rcvReturnDate: string;
  approxReturnDate: string;
  note: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  attachments?: ReturnableAttachment[];
  items: ReturnableReceiveItem[];
  totalReturnQty: number;
  totalReceiveQty: number;
  remainingQty: number;
  appStatus: "Draft" | "Pending" | "Approved" | "Returned" | "Rejected";
  createdBy: string;
  createdAt: string;
  checkedBy?: string;
  checkedByDesignation?: string;
  checkedAt?: string;
  approvalRemarks?: string;
  updatedAt?: string;
}

export const RETURNABLE_GP_STORAGE_KEY = "cripton_returnable_gp_receives_v1";

export function getStoredReturnableReceives(): ReturnableGatePassReceive[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RETURNABLE_GP_STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setStoredReturnableReceives(data: ReturnableGatePassReceive[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(RETURNABLE_GP_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // fallback handled by IndexedDB
  }
  void idbSetGatePassKey(RETURNABLE_GP_STORAGE_KEY, data);
  window.dispatchEvent(new Event("returnable_gp_receives_updated"));
}

export function generateNextReturnableReceiveNo(existing: ReturnableGatePassReceive[]): string {
  const year = new Date().getFullYear();
  let maxNum = 0;
  existing.forEach((r) => {
    const match = r.returnReceiveNo.match(/(?:RRV|RGP)-\d{4}-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return `RRV-${year}-${String(maxNum + 1).padStart(4, "0")}`;
}
