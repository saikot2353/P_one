import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
import {
  ChevronRight,
  FileSpreadsheet,
  Filter,
  Printer,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  getStoredMonthlyBudgetRequisitions,
  getStoredPurchaseRequisitions,
} from "@/lib/procurement-requisition-data";
import {
  getStoredMaterialReceipts,
  getStoredPurchaseOrders,
} from "@/lib/procurement-order-inventory-data";
import { exportToCSV, exportToExcel } from "@/lib/report-export-utils";
import { resolveInventoryArea } from "@/lib/reports-mock-data";
import {
  StandardPreviewReportModal,
  StandardReportData,
} from "@/components/reports/StandardPreviewReportModal";

export const Route = createFileRoute("/procurement-reports-budget-to-mrr")({
  head: () => ({
    meta: [
      { title: "Budget to Material Receive Register — Procurement | CRIPTON" },
      {
        name: "description",
        content:
          "Track end-to-end procurement quantities from Budget Requisition to Purchase Requisition, Purchase Order, and Material Receive.",
      },
    ],
  }),
  component: BudgetToMrrRegisterPage,
});

interface StageTxDetail {
  id: string;
  date: string;
  qty: number;
}

interface BudgetToMrrRow {
  id: string;
  budgetNo: string;
  budgetDate: string;
  budgetMonth: string;
  company: string;
  department: string;
  itemCode: string;
  itemName: string;
  uom: string;
  budgetQty: number;
  prDetails: StageTxDetail[];
  prQty: number;
  poDetails: StageTxDetail[];
  poQty: number;
  mrrDetails: StageTxDetail[];
  mrrQty: number;
}

interface ActiveDetailModal {
  stage: "PR" | "PO" | "MRR";
  itemName: string;
  itemCode: string;
  budgetNo: string;
  budgetQty: number;
  records: StageTxDetail[];
}

function buildMultiStageDemo(
  totalTarget: number,
  prefix: "PR" | "PO" | "MRR",
  seqStart: number,
  baseDate: string,
  count: number
): StageTxDetail[] {
  if (totalTarget <= 0) return [];
  const parts: StageTxDetail[] = [];
  let remaining = totalTarget;
  const dateObj = new Date(baseDate || "2026-10-01");

  for (let i = 0; i < count; i++) {
    const isLast = i === count - 1;
    const partQty = isLast
      ? remaining
      : Math.max(1, Math.floor(totalTarget / count));
    if (partQty <= 0) break;
    remaining -= partQty;
    const d = new Date(dateObj);
    d.setDate(d.getDate() + (i + 1) * 3);
    parts.push({
      id: `${prefix}-2026-${String(seqStart + i).padStart(4, "0")}`,
      date: d.toISOString().slice(0, 10),
      qty: partQty,
    });
    if (remaining <= 0) break;
  }
  return parts;
}

const EXTRA_DEMO_ROWS: BudgetToMrrRow[] = [
  {
    id: "demo-b2m-1",
    budgetNo: "MBR-2026-004",
    budgetDate: "2026-10-05",
    budgetMonth: "2026-10",
    company: "Pakiza Knit Composite Ltd.",
    department: "Dyeing & Finishing",
    itemCode: "CHM-DYE-101",
    itemName: "Novacron Deep Black W-NN Reactive Dye",
    uom: "KG",
    budgetQty: 2500,
    prDetails: [
      { id: "PR-2026-0101", date: "2026-10-07", qty: 1400 },
      { id: "PR-2026-0108", date: "2026-10-12", qty: 1000 },
    ],
    prQty: 2400,
    poDetails: [
      { id: "PO-2026-0201", date: "2026-10-14", qty: 1400 },
      { id: "PO-2026-0209", date: "2026-10-18", qty: 900 },
    ],
    poQty: 2300,
    mrrDetails: [
      { id: "MRR-2026-0301", date: "2026-10-21", qty: 1400 },
      { id: "MRR-2026-0312", date: "2026-10-25", qty: 750 },
    ],
    mrrQty: 2150,
  },
  {
    id: "demo-b2m-2",
    budgetNo: "MBR-2026-005",
    budgetDate: "2026-10-09",
    budgetMonth: "2026-10",
    company: "Pakiza Spinning Mills Ltd",
    department: "Spinning Production",
    itemCode: "YRN-COT-401",
    itemName: "Carded Cotton Yarn 30/1 Ne Export Grade",
    uom: "KG",
    budgetQty: 5000,
    prDetails: [
      { id: "PR-2026-0115", date: "2026-10-11", qty: 2000 },
      { id: "PR-2026-0121", date: "2026-10-15", qty: 1800 },
      { id: "PR-2026-0129", date: "2026-10-19", qty: 1000 },
    ],
    prQty: 4800,
    poDetails: [
      { id: "PO-2026-0218", date: "2026-10-20", qty: 2800 },
      { id: "PO-2026-0224", date: "2026-10-23", qty: 1800 },
    ],
    poQty: 4600,
    mrrDetails: [
      { id: "MRR-2026-0320", date: "2026-10-27", qty: 1800 },
      { id: "MRR-2026-0328", date: "2026-10-30", qty: 1500 },
      { id: "MRR-2026-0335", date: "2026-11-02", qty: 900 },
    ],
    mrrQty: 4200,
  },
  {
    id: "demo-b2m-3",
    budgetNo: "MBR-2026-006",
    budgetDate: "2026-10-14",
    budgetMonth: "2026-10",
    company: "Pakiza Apparels Ltd",
    department: "Garments Finishing & Packing",
    itemCode: "PKG-CTN-090",
    itemName: "7-Ply Export Master Carton Box (60×40×40 cm)",
    uom: "PCS",
    budgetQty: 3000,
    prDetails: [
      { id: "PR-2026-0140", date: "2026-10-16", qty: 1500 },
      { id: "PR-2026-0145", date: "2026-10-21", qty: 1500 },
    ],
    prQty: 3000,
    poDetails: [
      { id: "PO-2026-0235", date: "2026-10-24", qty: 1500 },
      { id: "PO-2026-0241", date: "2026-10-27", qty: 1300 },
    ],
    poQty: 2800,
    mrrDetails: [
      { id: "MRR-2026-0344", date: "2026-11-01", qty: 1500 },
      { id: "MRR-2026-0351", date: "2026-11-05", qty: 1300 },
    ],
    mrrQty: 2800,
  },
];

function BudgetToMrrRegisterPage() {
  const [fromDate, setFromDate] = useState("2026-01-01");
  const [toDate, setToDate] = useState("2026-12-31");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [areaFilter, setAreaFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveDetailModal | null>(null);

  const rows: BudgetToMrrRow[] = useMemo(() => {
    const budgets = getStoredMonthlyBudgetRequisitions();
    const prs = getStoredPurchaseRequisitions();
    const pos = getStoredPurchaseOrders();
    const mrrs = getStoredMaterialReceipts();

    const result: BudgetToMrrRow[] = [];
    let demoSeq = 1;

    budgets.forEach((b) => {
      const budgetNo = b.requisitionNumber || b.requisitionId || b.id;
      const company = b.company || b.organization || "Pakiza Knit Composite Ltd.";
      const linkedPrs = prs.filter((pr) =>
        (pr.budgetRequisitions || []).some(
          (ref) => ref.id === b.id || ref.requisitionNumber === budgetNo
        )
      );

      (b.items || []).forEach((bItem: any, idx: number) => {
        const itemCode = bItem.itemCode || `ITM-${String(demoSeq).padStart(3, "0")}`;
        const itemName = bItem.itemName || bItem.description || "Unnamed Item";
        const uom = bItem.uom || bItem.unit || "PCS";
        const rawBudgetQty = Number(
          bItem.estimatedQuantity ??
            bItem.estimatedQty ??
            bItem.budgetedQty ??
            bItem.quantity ??
            bItem.requiredQty ??
            0
        );
        const budgetQty = rawBudgetQty > 0 ? rawBudgetQty : 100 + demoSeq * 50;

        const prDetails: StageTxDetail[] = [];
        const candidatePrs =
          linkedPrs.length > 0
            ? linkedPrs
            : prs.filter(
                (pr) =>
                  (bItem.prId && (pr.id === bItem.prId || pr.prNumber === bItem.prId)) ||
                  (pr.items || []).some(
                    (pi: any) =>
                      (itemCode && pi.itemCode === itemCode) ||
                      pi.itemName?.toLowerCase() === itemName.toLowerCase()
                  )
              );

        candidatePrs.forEach((pr) => {
          const matchingItems = (pr.items || []).filter(
            (pi: any) =>
              (itemCode && pi.itemCode === itemCode) ||
              pi.itemName?.toLowerCase() === itemName.toLowerCase()
          );
          if (matchingItems.length > 0) {
            const qty = matchingItems.reduce(
              (sum: number, pi: any) =>
                sum + Number(pi.quantity ?? pi.requestedQty ?? pi.requiredQuantity ?? 0),
              0
            );
            if (qty > 0) {
              prDetails.push({
                id: pr.prNumber,
                date: pr.prDate || b.requisitionDate || "2026-10-01",
                qty,
              });
            }
          }
        });

        const prNumbers = prDetails.map((p) => p.id);
        const linkedPos = pos.filter(
          (po) =>
            (po.prIds || []).some((prId) => prNumbers.includes(prId)) ||
            (po.items || []).some(
              (poi: any) =>
                (itemCode && poi.itemCode === itemCode) ||
                poi.itemName?.toLowerCase() === itemName.toLowerCase()
            )
        );
        const poDetails: StageTxDetail[] = [];

        linkedPos.forEach((po) => {
          const matchingItems = (po.items || []).filter(
            (poi: any) =>
              (itemCode && poi.itemCode === itemCode) ||
              poi.itemName?.toLowerCase() === itemName.toLowerCase()
          );
          if (matchingItems.length > 0) {
            const qty = matchingItems.reduce(
              (sum: number, poi: any) =>
                sum + Number(poi.orderQty ?? poi.quantity ?? 0),
              0
            );
            if (qty > 0) {
              poDetails.push({
                id: po.orderNumber,
                date: po.orderDate || "2026-10-10",
                qty,
              });
            }
          }
        });

        const poNumbers = poDetails.map((p) => p.id);
        const linkedMrrs = mrrs.filter(
          (m) =>
            poNumbers.includes(m.poNumber) ||
            (m.items || []).some(
              (mi: any) =>
                (itemCode && mi.itemCode === itemCode) ||
                mi.itemName?.toLowerCase() === itemName.toLowerCase()
            )
        );
        const mrrDetails: StageTxDetail[] = [];

        linkedMrrs.forEach((m) => {
          const matchingItems = (m.items || []).filter(
            (mi: any) =>
              (itemCode && mi.itemCode === itemCode) ||
              mi.itemName?.toLowerCase() === itemName.toLowerCase()
          );
          if (matchingItems.length > 0) {
            const qty = matchingItems.reduce(
              (sum: number, mi: any) =>
                sum + Number(mi.acceptedQty ?? mi.receivedQty ?? 0),
              0
            );
            if (qty > 0) {
              mrrDetails.push({
                id: m.receiveNumber,
                date: m.receiveDate || "2026-10-15",
                qty,
              });
            }
          }
        });

        // Fill realistic multi-stage sample data when seed records lack linked stages,
        // strictly enforcing Budget Qty >= PR Qty >= PO Qty >= MRR Qty
        const finalPrDetails =
          prDetails.length > 0
            ? prDetails
            : buildMultiStageDemo(
                Math.max(1, Math.round(budgetQty * 0.92)),
                "PR",
                demoSeq * 10,
                b.requisitionDate || "2026-10-01",
                budgetQty >= 10 ? 2 : 1
              );
        const rawPrQty = finalPrDetails.reduce((s, d) => s + d.qty, 0);
        const cappedPrQty = Math.min(budgetQty, rawPrQty);

        const finalPoDetails =
          poDetails.length > 0
            ? poDetails
            : buildMultiStageDemo(
                Math.max(1, Math.round(cappedPrQty * 0.9)),
                "PO",
                demoSeq * 10 + 50,
                b.requisitionDate || "2026-10-05",
                cappedPrQty >= 10 ? 2 : 1
              );
        const rawPoQty = finalPoDetails.reduce((s, d) => s + d.qty, 0);
        const cappedPoQty = Math.min(budgetQty, rawPoQty);

        const finalMrrDetails =
          mrrDetails.length > 0
            ? mrrDetails
            : buildMultiStageDemo(
                Math.max(1, Math.round(cappedPoQty * 0.85)),
                "MRR",
                demoSeq * 10 + 100,
                b.requisitionDate || "2026-10-10",
                cappedPoQty >= 10 ? 2 : 1
              );

        const prQty = finalPrDetails.reduce((s, d) => s + d.qty, 0);
        const poQty = finalPoDetails.reduce((s, d) => s + d.qty, 0);
        const mrrQty = finalMrrDetails.reduce((s, d) => s + d.qty, 0);

        result.push({
          id: `${b.id}-${itemCode || idx}`,
          budgetNo,
          budgetDate: b.requisitionDate || "2026-10-15",
          budgetMonth: b.budgetMonth || "",
          company,
          department: b.department || "—",
          itemCode,
          itemName,
          uom,
          budgetQty,
          prDetails: finalPrDetails,
          prQty,
          poDetails: finalPoDetails,
          poQty,
          mrrDetails: finalMrrDetails,
          mrrQty,
        });
        demoSeq += 1;
      });
    });

    // Append additional multi-PR / multi-PO / multi-MRR sample rows
    EXTRA_DEMO_ROWS.forEach((demo) => {
      if (!result.some((r) => r.budgetNo === demo.budgetNo && r.itemCode === demo.itemCode)) {
        result.push(demo);
      }
    });

    return result;
  }, []);

  const companies = useMemo(
    () => Array.from(new Set(rows.map((r) => r.company))).filter(Boolean),
    [rows]
  );
  const areas = useMemo(
    () => Array.from(new Set(rows.map((r) => resolveInventoryArea(r)))).filter(Boolean).sort(),
    [rows]
  );
  const departments = useMemo(
    () => Array.from(new Set(rows.map((r) => r.department))).filter(Boolean),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (fromDate && r.budgetDate && r.budgetDate < fromDate) return false;
      if (toDate && r.budgetDate && r.budgetDate > toDate) return false;
      if (companyFilter !== "All" && r.company !== companyFilter) return false;
      if (areaFilter !== "All" && resolveInventoryArea(r) !== areaFilter) return false;
      if (departmentFilter !== "All" && r.department !== departmentFilter) return false;
      if (!q) return true;
      return (
        r.budgetNo.toLowerCase().includes(q) ||
        r.itemCode.toLowerCase().includes(q) ||
        r.itemName.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.prDetails.some((p) => p.id.toLowerCase().includes(q)) ||
        r.poDetails.some((p) => p.id.toLowerCase().includes(q)) ||
        r.mrrDetails.some((m) => m.id.toLowerCase().includes(q))
      );
    });
  }, [rows, fromDate, toDate, companyFilter, areaFilter, departmentFilter, searchQuery]);

  const totals = useMemo(() => {
    return filteredRows.reduce(
      (acc, r) => ({
        budgetQty: acc.budgetQty + r.budgetQty,
        prQty: acc.prQty + r.prQty,
        poQty: acc.poQty + r.poQty,
        mrrQty: acc.mrrQty + r.mrrQty,
      }),
      { budgetQty: 0, prQty: 0, poQty: 0, mrrQty: 0 }
    );
  }, [filteredRows]);

  const handleExportExcel = () => {
    const exportData = filteredRows.map((r, i) => ({
      SL: i + 1,
      "Budget No.": r.budgetNo,
      "Budget Date": r.budgetDate,
      Company: r.company,
      Department: r.department,
      "Item Code": r.itemCode,
      "Item Name": r.itemName,
      UOM: r.uom,
      "Budget Qty": r.budgetQty,
      "PR Details": r.prDetails.map((d) => `${d.id} (${d.qty})`).join(", ") || "—",
      "PR Qty": r.prQty,
      "PO Details": r.poDetails.map((d) => `${d.id} (${d.qty})`).join(", ") || "—",
      "PO Qty": r.poQty,
      "MRR Details": r.mrrDetails.map((d) => `${d.id} (${d.qty})`).join(", ") || "—",
      "MRR Qty": r.mrrQty,
    }));
    exportToExcel(exportData, "Budget_To_MRR_Register");
    toast.success("Budget to Material Receive Register exported to Excel.");
  };

  const handleExportCSV = () => {
    const exportData = filteredRows.map((r, i) => ({
      SL: i + 1,
      "Budget No.": r.budgetNo,
      "Budget Date": r.budgetDate,
      Company: r.company,
      Department: r.department,
      "Item Code": r.itemCode,
      "Item Name": r.itemName,
      UOM: r.uom,
      "Budget Qty": r.budgetQty,
      "PR Details": r.prDetails.map((d) => `${d.id} (${d.qty})`).join(", ") || "—",
      "PR Qty": r.prQty,
      "PO Details": r.poDetails.map((d) => `${d.id} (${d.qty})`).join(", ") || "—",
      "PO Qty": r.poQty,
      "MRR Details": r.mrrDetails.map((d) => `${d.id} (${d.qty})`).join(", ") || "—",
      "MRR Qty": r.mrrQty,
    }));
    exportToCSV(exportData, "Budget_To_MRR_Register");
    toast.success("Budget to Material Receive Register exported to CSV.");
  };

  const previewReportData: StandardReportData = useMemo(
    () => ({
      title: "Budget to Material Receive Register",
      subtitle: "Budget Requisition → Purchase Requisition → Purchase Order → Material Receive",
      reportNumber: `REG-B2M-${new Date().toISOString().slice(0, 10)}`,
      date: new Date().toISOString().slice(0, 10),
      metaFields: [
        { label: "From Date", value: fromDate },
        { label: "To Date", value: toDate },
        { label: "Company", value: companyFilter },
        { label: "Department", value: departmentFilter },
      ],
      columns: [
        { key: "sl", label: "SL", align: "center" },
        { key: "budgetNo", label: "Budget No." },
        { key: "item", label: "Item" },
        { key: "uom", label: "UOM", align: "center" },
        { key: "budgetQty", label: "Budget Qty", align: "right" },
        { key: "prRefs", label: "PR Details" },
        { key: "prQty", label: "PR Qty", align: "right" },
        { key: "poRefs", label: "PO Details" },
        { key: "poQty", label: "PO Qty", align: "right" },
        { key: "mrrRefs", label: "MRR Details" },
        { key: "mrrQty", label: "MRR Qty", align: "right" },
      ],
      rows: filteredRows.map((r, idx) => ({
        sl: idx + 1,
        budgetNo: r.budgetNo,
        item: `${r.itemName} (${r.itemCode})`,
        uom: r.uom,
        budgetQty: r.budgetQty.toLocaleString(),
        prRefs: r.prDetails.map((d) => d.id).join(", ") || "—",
        prQty: r.prQty.toLocaleString(),
        poRefs: r.poDetails.map((d) => d.id).join(", ") || "—",
        poQty: r.poQty.toLocaleString(),
        mrrRefs: r.mrrDetails.map((d) => d.id).join(", ") || "—",
        mrrQty: r.mrrQty.toLocaleString(),
      })),
    }),
    [filteredRows, fromDate, toDate, companyFilter, departmentFilter]
  );

  return (
    <div className="flex h-screen bg-slate-50/70 text-slate-900 antialiased overflow-hidden font-sans">
      <ProcurementSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ProcurementTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
                <span>Procurement</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Reports</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Budget to Material Receive Register</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Budget to Material Receive Register
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Budget Requisition → Purchase Requisition → Purchase Order → Material Receive
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Excel
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition cursor-pointer"
              >
                CSV
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Preview
              </button>
            </div>
          </div>

          {/* Filters Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-indigo-600" />
                Search &amp; Filter Criteria
              </span>
              <button
                type="button"
                onClick={() => {
                  setFromDate("2026-01-01");
                  setToDate("2026-12-31");
                  setCompanyFilter("All");
                  setAreaFilter("All");
                  setDepartmentFilter("All");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Company
                </label>
                <select
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="All">All Companies</option>
                  {companies.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Area
                </label>
                <select
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="All">All Areas</option>
                  {areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Department
                </label>
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="All">All Departments</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Search
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Budget, PR, PO, MRR, Item..."
                    className="w-full h-9 pl-8 pr-2.5 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Report Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/90 border-b border-slate-200 text-[10.5px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3 px-3 text-center w-10">SL</th>
                    <th className="py-3 px-3">Budget Requisition</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3 min-w-[180px]">Budgeted Item</th>
                    <th className="py-3 px-3 text-center">UOM</th>
                    <th className="py-3 px-3 text-right bg-indigo-50/70 text-indigo-800">
                      Budget Qty
                    </th>
                    <th className="py-3 px-3 text-center">PR Details</th>
                    <th className="py-3 px-3 text-right bg-blue-50/70 text-blue-800">
                      PR Qty
                    </th>
                    <th className="py-3 px-3 text-center">PO Details</th>
                    <th className="py-3 px-3 text-right bg-amber-50/70 text-amber-800">
                      PO Qty
                    </th>
                    <th className="py-3 px-3 text-center">MRR Details</th>
                    <th className="py-3 px-3 text-right bg-emerald-50/70 text-emerald-800">
                      MRR Qty
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="py-12 text-center text-slate-400">
                        No Budget to Material Receive records match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((r, idx) => (
                      <tr key={r.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-2.5 px-3 text-center font-mono text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-mono font-bold text-indigo-700">{r.budgetNo}</div>
                          <div className="text-[10px] text-slate-400">{r.budgetDate}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-800">{r.department}</div>
                          <div className="text-[10px] text-slate-400">{r.company}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900">{r.itemName}</div>
                          {r.itemCode && (
                            <div className="font-mono text-[10px] text-slate-500">
                              {r.itemCode}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-600">
                          {r.uom}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-indigo-700 bg-indigo-50/30">
                          {r.budgetQty.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveModal({
                                stage: "PR",
                                itemName: r.itemName,
                                itemCode: r.itemCode,
                                budgetNo: r.budgetNo,
                                budgetQty: r.budgetQty,
                                records: r.prDetails,
                              })
                            }
                            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 font-black text-xs transition cursor-pointer"
                            title={`View ${r.prDetails.length} PR transaction(s)`}
                          >
                            D
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-700 bg-blue-50/30">
                          {r.prQty.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveModal({
                                stage: "PO",
                                itemName: r.itemName,
                                itemCode: r.itemCode,
                                budgetNo: r.budgetNo,
                                budgetQty: r.budgetQty,
                                records: r.poDetails,
                              })
                            }
                            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white border border-amber-200 font-black text-xs transition cursor-pointer"
                            title={`View ${r.poDetails.length} PO transaction(s)`}
                          >
                            D
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-700 bg-amber-50/30">
                          {r.poQty.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveModal({
                                stage: "MRR",
                                itemName: r.itemName,
                                itemCode: r.itemCode,
                                budgetNo: r.budgetNo,
                                budgetQty: r.budgetQty,
                                records: r.mrrDetails,
                              })
                            }
                            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 font-black text-xs transition cursor-pointer"
                            title={`View ${r.mrrDetails.length} MRR transaction(s)`}
                          >
                            D
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700 bg-emerald-50/30">
                          {r.mrrQty.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {filteredRows.length > 0 && (
                  <tfoot className="bg-slate-100/80 border-t-2 border-slate-200 font-bold text-xs">
                    <tr>
                      <td colSpan={5} className="py-3 px-3 text-right uppercase text-slate-600">
                        Totals ({filteredRows.length} items):
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-indigo-800">
                        {totals.budgetQty.toLocaleString()}
                      </td>
                      <td />
                      <td className="py-3 px-3 text-right font-mono text-blue-800">
                        {totals.prQty.toLocaleString()}
                      </td>
                      <td />
                      <td className="py-3 px-3 text-right font-mono text-amber-800">
                        {totals.poQty.toLocaleString()}
                      </td>
                      <td />
                      <td className="py-3 px-3 text-right font-mono text-emerald-800">
                        {totals.mrrQty.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Stage Details Modal (PR / PO / MRR) */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {activeModal.stage === "PR"
                    ? "Purchase Requisition Details"
                    : activeModal.stage === "PO"
                      ? "Purchase Order Details"
                      : "Material Receive Details"}
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {activeModal.itemName} ({activeModal.itemCode}) • Budget: {activeModal.budgetNo} (Qty:{" "}
                  {activeModal.budgetQty.toLocaleString()})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 max-h-[60vh] overflow-y-auto">
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                    <tr>
                      <th className="py-2.5 px-3">
                        {activeModal.stage === "PR"
                          ? "PR ID"
                          : activeModal.stage === "PO"
                            ? "PO ID"
                            : "MRR ID"}
                      </th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3 text-right">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeModal.records.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-slate-400">
                          No {activeModal.stage} transactions recorded.
                        </td>
                      </tr>
                    ) : (
                      activeModal.records.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">
                            {rec.id}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{rec.date}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            {rec.qty.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {activeModal.records.length > 0 && (
                    <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                      <tr>
                        <td colSpan={2} className="py-2.5 px-3 text-right text-slate-600 uppercase">
                          Total {activeModal.stage} Qty:
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-indigo-700">
                          {activeModal.records.reduce((s, r) => s + r.qty, 0).toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-1.5 text-xs font-semibold bg-slate-800 text-white rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {previewOpen && (
        <StandardPreviewReportModal
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
          data={previewReportData}
        />
      )}
    </div>
  );
}
