import React, { useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  Columns3,
  Check,
  Minus,
  Search,
  RotateCcw,
  Save,
  User,
  Layers,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";

export const Route = createFileRoute("/field-column-permission-setup")({
  component: FieldColumnPermissionSetupPage,
});

interface EmployeeOption {
  empId: string;
  name: string;
  role: string;
  department: string;
}

type ActionOptionKey = "view" | "edit" | "delete" | "sync";

const ACTION_OPTION_LABELS: Record<ActionOptionKey, string> = {
  view: "View",
  edit: "Edit",
  delete: "Delete",
  sync: "Sync",
};

interface PageSchema {
  id: string;
  name: string;
  route: string;
  module: "HRIS" | "Payroll" | "Welfare & Support" | "Inventory";
  fields: Array<{ id: string; label: string; group: string }>;
  columns: Array<{
    id: string;
    label: string;
    sensitive?: boolean;
    actions?: ActionOptionKey[];
  }>;
}

interface FieldPermission {
  visible: boolean;
  editable: boolean;
}

interface ActionSubPermission {
  visible: boolean;
  editable: boolean;
}

interface ColumnPermission {
  visible: boolean;
  editable?: boolean;
  actions?: Partial<Record<ActionOptionKey, ActionSubPermission>>;
}

interface EmployeePagePermission {
  fields: Record<string, FieldPermission>;
  columns: Record<string, ColumnPermission>;
}

const EMPLOYEES: EmployeeOption[] = [
  { empId: "2019016666", name: "Shanewas Hossen", role: "Employee", department: "Accounts & Finance" },
  { empId: "2024050708", name: "Suman Mazumder", role: "Employee", department: "Marketing & Merchandising" },
  { empId: "2023045044", name: "Sultan Ahmed", role: "Employee", department: "Business Analysis" },
  { empId: "2014001017", name: "Md. Jamshed Alam", role: "HOD", department: "Management" },
  { empId: "2021028128", name: "Md. Tuhin Hosen", role: "Employee", department: "Finish Fabric Store (MCD)" },
  { empId: "2018012755", name: "Md. Shameem", role: "HOD", department: "RMG Operations - Embroidery" },
];

const PAGE_SCHEMAS: PageSchema[] = [
  {
    id: "advance_salary_process",
    name: "Advance Salary Process",
    route: "/payroll-advance-salary-process",
    module: "Payroll",
    fields: [
      { id: "salaryBased", label: "Salary Based", group: "Filter" },
      { id: "salaryPercent", label: "Salary(%)", group: "Filter" },
      { id: "year", label: "Year", group: "Filter" },
      { id: "month", label: "Month", group: "Filter" },
      { id: "employeeType", label: "Employee Type", group: "Filter" },
      { id: "department", label: "Department", group: "Filter" },
      { id: "section", label: "Section", group: "Filter" },
      { id: "empId", label: "EmpId", group: "Filter" },
      { id: "idMode", label: "System / Office Toggle", group: "Filter" },
    ],
    columns: [
      { id: "sl", label: "#" },
      { id: "empId", label: "Emp ID" },
      { id: "empIdOff", label: "Emp ID(Off)" },
      { id: "empName", label: "Emp Name" },
      { id: "department", label: "Department" },
      { id: "section", label: "Section" },
      { id: "designation", label: "Designation" },
      { id: "joiningDate", label: "Joining Date" },
      { id: "basic", label: "Basic", sensitive: true },
      { id: "gross", label: "Grosss", sensitive: true },
      { id: "percent", label: "%" },
      { id: "payment", label: "Payment", sensitive: true },
      { id: "bank", label: "Bank", sensitive: true },
      { id: "cash", label: "Cash", sensitive: true },
    ],
  },
  {
    id: "advance_salary_submit",
    name: "Advance Salary Submit",
    route: "/payroll-advance-salary-submit",
    module: "Payroll",
    fields: [
      { id: "year", label: "Year", group: "Filter" },
      { id: "month", label: "Month", group: "Filter" },
      { id: "employeeType", label: "Employee Type", group: "Filter" },
      { id: "department", label: "Department", group: "Filter" },
      { id: "section", label: "Section", group: "Filter" },
      { id: "empId", label: "EmpId", group: "Filter" },
      { id: "idMode", label: "System / Office Toggle", group: "Filter" },
    ],
    columns: [
      { id: "sl", label: "SL" },
      { id: "action", label: "Action", actions: ["view", "edit", "delete", "sync"] },
      { id: "feedback", label: "Feedback" },
      { id: "empId", label: "Emp Id" },
      { id: "name", label: "Name" },
      { id: "department", label: "Department" },
      { id: "designation", label: "Designation" },
      { id: "totalPay", label: "Total Pay", sensitive: true },
      { id: "bankPay", label: "Bank Pay", sensitive: true },
      { id: "cashPay", label: "Cash Pay", sensitive: true },
    ],
  },
  {
    id: "advance_salary_check",
    name: "Advance Salary Check",
    route: "/payroll-advance-salary-check",
    module: "Payroll",
    fields: [
      { id: "year", label: "Year", group: "Filter" },
      { id: "month", label: "Month", group: "Filter" },
      { id: "employeeType", label: "Employee Type", group: "Filter" },
      { id: "department", label: "Department", group: "Filter" },
      { id: "section", label: "Section", group: "Filter" },
      { id: "status", label: "Status", group: "Filter" },
      { id: "empId", label: "EmpId", group: "Filter" },
    ],
    columns: [
      { id: "sl", label: "SL" },
      { id: "action", label: "Action", actions: ["view", "edit", "delete", "sync"] },
      { id: "feedback", label: "Feedback" },
      { id: "empId", label: "Emp Id" },
      { id: "name", label: "Name" },
      { id: "department", label: "Department" },
      { id: "designation", label: "Designation" },
      { id: "totalPay", label: "Total Pay", sensitive: true },
      { id: "bankPay", label: "Bank Pay", sensitive: true },
      { id: "cashPay", label: "Cash Pay", sensitive: true },
      { id: "status", label: "Status" },
    ],
  },
  {
    id: "dept_wise_ot_request",
    name: "Department wise OT Request",
    route: "/department-wise-ot-request",
    module: "HRIS",
    fields: [
      { id: "department", label: "Department", group: "Filter" },
      { id: "section", label: "Section", group: "Filter" },
      { id: "addBtn", label: "Add Button", group: "Action" },
    ],
    columns: [
      { id: "sl", label: "SL" },
      { id: "department", label: "Department" },
      { id: "section", label: "Section" },
      { id: "existingMan", label: "Existing Man (Worker)" },
      { id: "proposedOct", label: "Proposed OT Budget Oct-26 (TK)", sensitive: true },
      { id: "achieveOct", label: "Achieve OT Amount Oct-26 (TK)", sensitive: true },
      { id: "proposedNov", label: "Proposed OT Budget Nov-26 (TK)", sensitive: true },
      { id: "prodTargetOct", label: "Production Target Oct-26" },
      { id: "achieveProdOct", label: "Achieve Production Oct-26" },
      { id: "prodTargetNov", label: "Production Target Nov-26" },
    ],
  },
  {
    id: "material_issue_entry",
    name: "Material Issue Entry",
    route: "/inv-issue-regular",
    module: "Inventory",
    fields: [
      { id: "issueType", label: "Issue Type", group: "Header" },
      { id: "mrId", label: "Material Requisition ID", group: "Header" },
      { id: "department", label: "Department", group: "Header" },
      { id: "issueTo", label: "Issue To", group: "Header" },
      { id: "issueDate", label: "Issue Date", group: "Header" },
      { id: "issueStore", label: "Issue Store", group: "Header" },
      { id: "isReturnable", label: "Is Returnable Item?", group: "Header" },
      { id: "remarks", label: "Remarks / Dispatch Notes", group: "Header" },
    ],
    columns: [
      { id: "sl", label: "SL" },
      { id: "itemCode", label: "Item Code" },
      { id: "itemName", label: "Item Name" },
      { id: "uom", label: "UOM" },
      { id: "availableStock", label: "Available Stock" },
      { id: "issueQty", label: "Issue Qty" },
      { id: "unitPrice", label: "Unit Price", sensitive: true },
      { id: "totalPrice", label: "Total Price", sensitive: true },
    ],
  },
  {
    id: "zakat_and_financial_aid",
    name: "Zakat and Financial Aid",
    route: "/zakat-and-financial-aid",
    module: "Welfare & Support",
    fields: [
      { id: "year", label: "Year", group: "Header" },
      { id: "month", label: "Month", group: "Header" },
      { id: "search", label: "Search Input", group: "Filter" },
      { id: "channel", label: "Channel Filter", group: "Filter" },
      { id: "mode", label: "Mode Filter", group: "Filter" },
      { id: "status", label: "Status Filter", group: "Filter" },
      { id: "purpose", label: "Purpose Filter", group: "Filter" },
    ],
    columns: [
      { id: "sl", label: "SL" },
      { id: "actions", label: "Actions", actions: ["view", "edit", "delete", "sync"] },
      { id: "fundTypeId", label: "Fund Type & ID" },
      { id: "handoverDate", label: "Handover Date" },
      { id: "beneficiary", label: "Beneficiary / Recipient" },
      { id: "channel", label: "Channel" },
      { id: "modeAsset", label: "Mode & Asset Item" },
      { id: "purpose", label: "Purpose" },
      { id: "asnaf", label: "Asnaf Category" },
      { id: "proposedAmount", label: "Proposed Amount", sensitive: true },
      { id: "approvedAmount", label: "Approved Amount", sensitive: true },
      { id: "status", label: "Status" },
    ],
  },
  {
    id: "zakat_report",
    name: "Zakat Report",
    route: "/zakat-report",
    module: "Welfare & Support",
    fields: [
      { id: "year", label: "Year", group: "Filter" },
      { id: "fromMonth", label: "From Month", group: "Filter" },
      { id: "toMonth", label: "To Month", group: "Filter" },
      { id: "channel", label: "Channel", group: "Filter" },
      { id: "aidMode", label: "Aid Mode", group: "Filter" },
    ],
    columns: [
      { id: "sl", label: "SL" },
      { id: "hierarchy", label: "Company / Area / Beneficiary" },
      { id: "totalBeneficiary", label: "Total Beneficiary" },
      { id: "totalAmount", label: "Total Amount (৳)", sensitive: true },
    ],
  },
];

const STORAGE_KEY = "cripton_field_column_permissions_v1";

function buildDefaultPagePermission(schema: PageSchema): EmployeePagePermission {
  const fields: Record<string, FieldPermission> = {};
  schema.fields.forEach((f) => {
    fields[f.id] = { visible: true, editable: true };
  });
  const columns: Record<string, ColumnPermission> = {};
  schema.columns.forEach((c) => {
    const actionMap: Partial<Record<ActionOptionKey, ActionSubPermission>> = {};
    (c.actions ?? []).forEach((a) => {
      actionMap[a] = { visible: true, editable: true };
    });
    columns[c.id] = {
      visible: true,
      editable: true,
      actions: c.actions ? actionMap : undefined,
    };
  });
  return { fields, columns };
}

function TriCheckbox({
  checked,
  indeterminate = false,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 text-xs select-none group cursor-pointer"
    >
      <span
        className={`size-4 rounded-[4px] border flex items-center justify-center transition-colors ${
          checked || indeterminate
            ? "border-emerald-600 bg-white dark:bg-slate-900 text-emerald-600"
            : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 group-hover:border-slate-400"
        }`}
      >
        {indeterminate ? (
          <Minus className="size-3 stroke-[3]" />
        ) : checked ? (
          <Check className="size-3 stroke-[3]" />
        ) : null}
      </span>
      {label && <span className="text-[11.5px] font-medium text-foreground/85">{label}</span>}
    </button>
  );
}

type ScopeTab = "ALL" | "FIELDS" | "COLUMNS";

function FieldColumnPermissionSetupPage() {
  const [selectedEmpId, setSelectedEmpId] = useState<string>(EMPLOYEES[0].empId);
  const [selectedModule, setSelectedModule] = useState<string>("ALL");
  const [selectedPageId, setSelectedPageId] = useState<string>(PAGE_SCHEMAS[0].id);
  const [scopeTab, setScopeTab] = useState<ScopeTab>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedActionRows, setExpandedActionRows] = useState<Record<string, boolean>>({
    action: true,
    actions: true,
  });

  const [permStore, setPermStore] = useState<
    Record<string, Record<string, EmployeePagePermission>>
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const filteredPages = useMemo(() => {
    if (selectedModule === "ALL") return PAGE_SCHEMAS;
    return PAGE_SCHEMAS.filter((p) => p.module === selectedModule);
  }, [selectedModule]);

  const activeSchema = useMemo(() => {
    return (
      filteredPages.find((p) => p.id === selectedPageId) ||
      filteredPages[0] ||
      PAGE_SCHEMAS[0]
    );
  }, [filteredPages, selectedPageId]);

  const activeEmployee = useMemo(
    () => EMPLOYEES.find((e) => e.empId === selectedEmpId) || EMPLOYEES[0],
    [selectedEmpId]
  );

  const activePermission: EmployeePagePermission = useMemo(() => {
    const empMap = permStore[selectedEmpId];
    if (empMap && empMap[activeSchema.id]) {
      return empMap[activeSchema.id];
    }
    return buildDefaultPagePermission(activeSchema);
  }, [permStore, selectedEmpId, activeSchema]);

  const updateActivePermission = (
    updater: (prev: EmployeePagePermission) => EmployeePagePermission
  ) => {
    setPermStore((prev) => {
      const empMap = prev[selectedEmpId] ?? {};
      const current = empMap[activeSchema.id] ?? buildDefaultPagePermission(activeSchema);
      return {
        ...prev,
        [selectedEmpId]: {
          ...empMap,
          [activeSchema.id]: updater(current),
        },
      };
    });
  };

  const toggleFieldPerm = (fieldId: string, key: keyof FieldPermission, val: boolean) => {
    updateActivePermission((prev) => ({
      ...prev,
      fields: {
        ...prev.fields,
        [fieldId]: {
          ...(prev.fields[fieldId] ?? { visible: true, editable: true }),
          [key]: val,
        },
      },
    }));
  };

  const toggleColumnPerm = (colId: string, key: "visible" | "editable", val: boolean) => {
    updateActivePermission((prev) => {
      const currentCol = prev.columns[colId] ?? { visible: true, editable: true };
      const colSchema = activeSchema.columns.find((c) => c.id === colId);
      const nextActions = { ...(currentCol.actions ?? {}) };
      if (colSchema?.actions) {
        colSchema.actions.forEach((actKey) => {
          nextActions[actKey] = {
            ...(nextActions[actKey] ?? { visible: true, editable: true }),
            [key]: val,
          };
        });
      }
      return {
        ...prev,
        columns: {
          ...prev.columns,
          [colId]: {
            ...currentCol,
            [key]: val,
            actions: colSchema?.actions ? nextActions : currentCol.actions,
          },
        },
      };
    });
  };

  const toggleColumnActionPerm = (
    colId: string,
    actionKey: ActionOptionKey,
    key: "visible" | "editable",
    val: boolean
  ) => {
    updateActivePermission((prev) => {
      const currentCol = prev.columns[colId] ?? { visible: true, editable: true };
      const colSchema = activeSchema.columns.find((c) => c.id === colId);
      const nextActions: Partial<Record<ActionOptionKey, ActionSubPermission>> = {
        ...(currentCol.actions ?? {}),
        [actionKey]: {
          ...(currentCol.actions?.[actionKey] ?? { visible: true, editable: true }),
          [key]: val,
        },
      };
      const allActionsTrue =
        colSchema?.actions &&
        colSchema.actions.every((a) => nextActions[a]?.[key] ?? true);
      return {
        ...prev,
        columns: {
          ...prev.columns,
          [colId]: {
            ...currentCol,
            [key]: Boolean(allActionsTrue),
            actions: nextActions,
          },
        },
      };
    });
  };

  const toggleAllVisible = (val: boolean) => {
    updateActivePermission((prev) => {
      const nextFields = { ...prev.fields };
      const nextCols = { ...prev.columns };
      if (scopeTab !== "COLUMNS") {
        activeSchema.fields.forEach((f) => {
          nextFields[f.id] = {
            ...(nextFields[f.id] ?? { visible: true, editable: true }),
            visible: val,
          };
        });
      }
      if (scopeTab !== "FIELDS") {
        activeSchema.columns.forEach((c) => {
          const nextActions = { ...(nextCols[c.id]?.actions ?? {}) };
          c.actions?.forEach((a) => {
            nextActions[a] = { ...(nextActions[a] ?? { visible: true, editable: true }), visible: val };
          });
          nextCols[c.id] = {
            ...(nextCols[c.id] ?? { visible: true, editable: true }),
            visible: val,
            actions: c.actions ? nextActions : undefined,
          };
        });
      }
      return { fields: nextFields, columns: nextCols };
    });
  };

  const toggleAllEditable = (val: boolean) => {
    updateActivePermission((prev) => {
      const nextFields = { ...prev.fields };
      const nextCols = { ...prev.columns };
      activeSchema.fields.forEach((f) => {
        nextFields[f.id] = {
          ...(nextFields[f.id] ?? { visible: true, editable: true }),
          editable: val,
        };
      });
      activeSchema.columns.forEach((c) => {
        if (c.actions) {
          const nextActions = { ...(nextCols[c.id]?.actions ?? {}) };
          c.actions.forEach((a) => {
            nextActions[a] = { ...(nextActions[a] ?? { visible: true, editable: true }), editable: val };
          });
          nextCols[c.id] = {
            ...(nextCols[c.id] ?? { visible: true, editable: true }),
            editable: val,
            actions: nextActions,
          };
        }
      });
      return { fields: nextFields, columns: nextCols };
    });
  };

  const handleReset = () => {
    updateActivePermission(() => buildDefaultPagePermission(activeSchema));
    toast.info(`Reset field & column permissions for ${activeSchema.name}`);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(permStore));
    } catch {
      // ignore storage errors
    }
    toast.success(
      `Saved ${activeSchema.name} field & column permissions for ${activeEmployee.name}`
    );
  };

  // Unified rows combining Fields & Columns based on scopeTab & searchQuery
  const matrixRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: Array<
      | {
          kind: "field";
          id: string;
          label: string;
          tag: string;
          sensitive?: boolean;
          actions?: ActionOptionKey[];
        }
      | {
          kind: "column";
          id: string;
          label: string;
          tag: string;
          sensitive?: boolean;
          actions?: ActionOptionKey[];
        }
    > = [];

    if (scopeTab === "ALL" || scopeTab === "FIELDS") {
      activeSchema.fields.forEach((f) => {
        if (!q || f.label.toLowerCase().includes(q) || f.group.toLowerCase().includes(q)) {
          list.push({ kind: "field", id: f.id, label: f.label, tag: f.group });
        }
      });
    }

    if (scopeTab === "ALL" || scopeTab === "COLUMNS") {
      activeSchema.columns.forEach((c) => {
        if (!q || c.label.toLowerCase().includes(q)) {
          list.push({
            kind: "column",
            id: c.id,
            label: c.label,
            tag: "Table Column",
            sensitive: c.sensitive,
            actions: c.actions,
          });
        }
      });
    }

    return list;
  }, [activeSchema, scopeTab, searchQuery]);

  const visibleFieldCount = activeSchema.fields.filter(
    (f) => activePermission.fields[f.id]?.visible ?? true
  ).length;
  const visibleColCount = activeSchema.columns.filter(
    (c) => activePermission.columns[c.id]?.visible ?? true
  ).length;

  const allVisibleChecked =
    matrixRows.length > 0 &&
    matrixRows.every((r) =>
      r.kind === "field"
        ? (activePermission.fields[r.id]?.visible ?? true)
        : (activePermission.columns[r.id]?.visible ?? true)
    );
  const someVisibleChecked =
    !allVisibleChecked &&
    matrixRows.some((r) =>
      r.kind === "field"
        ? (activePermission.fields[r.id]?.visible ?? true)
        : (activePermission.columns[r.id]?.visible ?? true)
    );

  const allEditableChecked =
    activeSchema.fields.length > 0 &&
    activeSchema.fields.every((f) => activePermission.fields[f.id]?.editable ?? true);
  const someEditableChecked =
    !allEditableChecked &&
    activeSchema.fields.some((f) => activePermission.fields[f.id]?.editable ?? true);

  return (
    <div className="h-screen flex bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <Topbar />

        <div className="flex-1 overflow-auto flex flex-col px-6 py-4 gap-3 bg-[#f4f6fa] dark:bg-[#090d16]">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground shrink-0">
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="size-3 text-muted-foreground/60" />
            <span>User Management</span>
            <ChevronRight className="size-3 text-muted-foreground/60" />
            <span className="text-foreground font-semibold">
              Field &amp; Colum Permission setup
            </span>
          </div>

          {/* Unified Permission Matrix Card */}
          <div className="flex-1 bg-card border border-border rounded-2xl shadow-xs flex flex-col overflow-hidden">
            {/* Top Selector Bar */}
            <div className="px-6 py-4 border-b border-border/70 grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
              {/* SELECT EMPLOYEE */}
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  <User className="size-3.5 text-primary" />
                  <span>SELECT EMPLOYEE</span>
                </label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full h-9 px-3 text-xs font-medium bg-background border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
                >
                  {EMPLOYEES.map((emp) => (
                    <option key={emp.empId} value={emp.empId}>
                      {emp.empId} - {emp.name} ({emp.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* MODULE */}
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  <Layers className="size-3.5 text-primary" />
                  <span>MODULE</span>
                </label>
                <select
                  value={selectedModule}
                  onChange={(e) => {
                    const nextMod = e.target.value;
                    setSelectedModule(nextMod);
                    const firstMatch =
                      nextMod === "ALL"
                        ? PAGE_SCHEMAS[0]
                        : PAGE_SCHEMAS.find((p) => p.module === nextMod);
                    if (firstMatch) setSelectedPageId(firstMatch.id);
                  }}
                  className="w-full h-9 px-3 text-xs font-medium bg-background border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
                >
                  <option value="ALL">All Modules</option>
                  <option value="HRIS">HRIS</option>
                  <option value="Payroll">Payroll</option>
                  <option value="Welfare & Support">Welfare &amp; Support</option>
                  <option value="Inventory">Inventory</option>
                </select>
              </div>

              {/* PAGE / SCREEN */}
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  <FileText className="size-3.5 text-primary" />
                  <span>PAGE / SCREEN</span>
                </label>
                <select
                  value={activeSchema.id}
                  onChange={(e) => setSelectedPageId(e.target.value)}
                  className="w-full h-9 px-3 text-xs font-medium bg-background border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
                >
                  {filteredPages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Scope Tabs + Search Strip */}
            <div className="px-6 py-3 border-b border-border/60 bg-muted/20 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  {
                    id: "ALL",
                    label: `All (${activeSchema.fields.length + activeSchema.columns.length})`,
                    icon: ShieldCheck,
                  },
                  {
                    id: "FIELDS",
                    label: `Form & Filter Fields (${visibleFieldCount}/${activeSchema.fields.length})`,
                    icon: SlidersHorizontal,
                  },
                  {
                    id: "COLUMNS",
                    label: `Table Columns (${visibleColCount}/${activeSchema.columns.length})`,
                    icon: Columns3,
                  },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = scopeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setScopeTab(t.id as ScopeTab)}
                      className={`h-8 px-3.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                        active
                          ? "bg-primary text-white border-primary shadow-2xs"
                          : "bg-background text-muted-foreground border-border hover:bg-muted"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-64">
                <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search field or column name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8.5 pl-8 pr-3 rounded-xl border border-border bg-background text-xs outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Matrix Table */}
            <div className="flex-1 flex flex-col min-h-0 px-6 pt-4 pb-3 overflow-hidden">
              <div className="flex items-center justify-between mb-2.5 shrink-0">
                <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  FIELD &amp; COLUMN PERMISSION MATRIX
                </h2>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {activeEmployee.name} &bull; {activeSchema.name} ({activeSchema.route})
                </span>
              </div>

              <div className="flex-1 border border-border rounded-xl overflow-auto min-h-0">
                <table className="w-full text-left border-collapse whitespace-nowrap min-w-[820px]">
                  <thead className="bg-[#f8fafc] dark:bg-[#0f172a] border-b border-border text-[10px] font-bold uppercase tracking-wider text-foreground/80 sticky top-0 z-10">
                    <tr>
                      <th className="px-4 py-3 w-[60px] text-center">SL</th>
                      <th className="px-4 py-3 w-[120px]">TYPE</th>
                      <th className="px-4 py-3 min-w-[240px]">FIELD / COLUMN NAME</th>
                      <th className="px-4 py-3 w-[160px]">
                        <div className="flex items-center gap-2">
                          <TriCheckbox
                            checked={allVisibleChecked}
                            indeterminate={someVisibleChecked}
                            onChange={toggleAllVisible}
                          />
                          <span>SHOW / VISIBLE</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 w-[150px]">
                        <div className="flex items-center gap-2">
                          <TriCheckbox
                            checked={allEditableChecked}
                            indeterminate={someEditableChecked}
                            onChange={toggleAllEditable}
                          />
                          <span>EDITABLE</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50 text-xs">
                    {matrixRows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-xs text-muted-foreground">
                          No matching fields or columns found.
                        </td>
                      </tr>
                    ) : (
                      matrixRows.map((row, idx) => {
                        const isField = row.kind === "field";
                        const hasActions = !isField && Boolean(row.actions && row.actions.length > 0);
                        const isExpanded = Boolean(expandedActionRows[row.id]);
                        const fieldPerm = activePermission.fields[row.id] ?? {
                          visible: true,
                          editable: true,
                        };
                        const colPerm = activePermission.columns[row.id] ?? {
                          visible: true,
                          editable: true,
                        };
                        const isVisible = isField ? fieldPerm.visible : colPerm.visible;

                        const actionVisibleIndeterminate =
                          hasActions &&
                          (() => {
                            const acts = row.actions!;
                            const cnt = acts.filter(
                              (a) => colPerm.actions?.[a]?.visible ?? true
                            ).length;
                            return cnt > 0 && cnt < acts.length;
                          })();

                        const actionEditableIndeterminate =
                          hasActions &&
                          (() => {
                            const acts = row.actions!;
                            const cnt = acts.filter(
                              (a) => colPerm.actions?.[a]?.editable ?? true
                            ).length;
                            return cnt > 0 && cnt < acts.length;
                          })();

                        return (
                          <React.Fragment key={`${row.kind}::${row.id}`}>
                            <tr className="hover:bg-muted/30 transition-colors">
                              <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                                {idx + 1}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                    isField
                                      ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800"
                                      : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                                  }`}
                                >
                                  {isField ? "Field" : "Column"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  {hasActions && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedActionRows((prev) => ({
                                          ...prev,
                                          [row.id]: !prev[row.id],
                                        }))
                                      }
                                      className="size-5 rounded-full border border-border flex items-center justify-center hover:bg-muted cursor-pointer shrink-0"
                                      title="Expand / Collapse Action Options"
                                    >
                                      {isExpanded ? (
                                        <ChevronDown className="size-3" />
                                      ) : (
                                        <ChevronRight className="size-3" />
                                      )}
                                    </button>
                                  )}
                                  <span className="font-semibold text-foreground">{row.label}</span>
                                  <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">
                                    {row.tag}
                                  </span>
                                  {row.sensitive && (
                                    <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                                      Sensitive
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <TriCheckbox
                                  checked={isVisible}
                                  indeterminate={Boolean(actionVisibleIndeterminate)}
                                  onChange={(val) =>
                                    isField
                                      ? toggleFieldPerm(row.id, "visible", val)
                                      : toggleColumnPerm(row.id, "visible", val)
                                  }
                                  label={isVisible ? "Visible" : "Hidden"}
                                />
                              </td>
                              <td className="px-4 py-3">
                                {isField ? (
                                  <TriCheckbox
                                    checked={fieldPerm.editable}
                                    onChange={(val) => toggleFieldPerm(row.id, "editable", val)}
                                    label={fieldPerm.editable ? "Editable" : "Read Only"}
                                  />
                                ) : hasActions ? (
                                  <TriCheckbox
                                    checked={colPerm.editable ?? true}
                                    indeterminate={Boolean(actionEditableIndeterminate)}
                                    onChange={(val) => toggleColumnPerm(row.id, "editable", val)}
                                    label={(colPerm.editable ?? true) ? "Editable" : "Read Only"}
                                  />
                                ) : (
                                  <span className="text-muted-foreground/40">—</span>
                                )}
                              </td>
                            </tr>

                            {/* Action Sub-Tree Rows (View, Edit, Delete, Sync) */}
                            {hasActions &&
                              isExpanded &&
                              row.actions!.map((actKey) => {
                                const actPerm = colPerm.actions?.[actKey] ?? {
                                  visible: true,
                                  editable: true,
                                };
                                return (
                                  <tr
                                    key={`${row.id}::${actKey}`}
                                    className="bg-muted/15 hover:bg-muted/30 transition-colors"
                                  >
                                    <td className="px-4 py-2.5 text-center text-muted-foreground/50">
                                      —
                                    </td>
                                    <td className="px-4 py-2.5">
                                      <span className="inline-block px-2 py-0.5 rounded-full text-[9.5px] font-semibold bg-muted text-muted-foreground border border-border">
                                        Action Item
                                      </span>
                                    </td>
                                    <td className="px-4 py-2.5 pl-12 font-medium text-foreground/90">
                                      {ACTION_OPTION_LABELS[actKey]}
                                    </td>
                                    <td className="px-4 py-2.5">
                                      <TriCheckbox
                                        checked={actPerm.visible}
                                        onChange={(val) =>
                                          toggleColumnActionPerm(row.id, actKey, "visible", val)
                                        }
                                        label={actPerm.visible ? "Visible" : "Hidden"}
                                      />
                                    </td>
                                    <td className="px-4 py-2.5">
                                      <TriCheckbox
                                        checked={actPerm.editable}
                                        onChange={(val) =>
                                          toggleColumnActionPerm(row.id, actKey, "editable", val)
                                        }
                                        label={actPerm.editable ? "Editable" : "Read Only"}
                                      />
                                    </td>
                                  </tr>
                                );
                              })}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Actions Footer */}
            <div className="px-6 py-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-card">
              <div className="text-xs text-muted-foreground">
                Showing <strong className="text-foreground">{matrixRows.length}</strong> items for{" "}
                <strong className="text-foreground">{activeEmployee.name}</strong>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-9 px-4 text-xs font-bold uppercase tracking-wider rounded-lg border border-border bg-background hover:bg-muted text-foreground flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  <span>RESET</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="h-9 px-5 text-xs font-bold uppercase tracking-wider rounded-lg bg-primary hover:bg-primary/90 text-white flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                >
                  <Save className="size-3.5" />
                  <span>SAVE PERMISSIONS</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
