import React, { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  ChevronDown,
  Search,
  Layers,
  ChevronsUpDown,
  X,
  Check,
  Minus,
  Filter,
  LayoutGrid,
} from "lucide-react";
import { toast } from "sonner";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  getFullComponentCatalog,
  DashboardComponentDefinition,
} from "@/components/dashboard-maker/dashboard-maker-types";

export type DynamicDashboardPermissionMode = "user" | "role";

type PermissionField = "read" | "write" | "full" | "sync" | "prevDate";

interface CardChildPermission {
  id: string;
  label: string;
  read: boolean;
  write: boolean;
  full: boolean;
  sync: boolean;
  prevDate: boolean;
}

interface CardMatrixRow {
  cardId: string;
  cardName: string;
  module: DashboardComponentDefinition["module"];
  moduleLabel: string;
  dashboardSection?: string;
  allowedFilters?: string[];
  read: boolean;
  write: boolean;
  full: boolean;
  sync: boolean;
  prevDate: boolean;
  children: CardChildPermission[];
}

const DASHBOARD_SECTION_OPTIONS = [
  "Daily Quick Stats",
  "Today's Presence & Overtime",
  "Historical Overview",
  "Operations & Recruitment",
  "Executive Summary",
];

const DASHBOARD_FILTER_OPTIONS = [
  "Company",
  "Area",
  "Department",
  "Section",
  "From Date",
  "To Date",
  "Buyer",
  "Warehouse",
  "Employee Category",
];

interface RoleOption {
  id: string;
  name: string;
}

interface UserOption {
  id: string;
  name: string;
  empId: string;
  role: string;
  department: string;
}

const MODULE_OPTIONS: Array<{
  value: DashboardComponentDefinition["module"] | "all";
  label: string;
}> = [
  { value: "hris", label: "HRIS" },
  { value: "merchandising", label: "Merchandising" },
  { value: "inventory", label: "Inventory" },
  { value: "accounts", label: "Accounts" },
  { value: "procurement", label: "Procurement" },
  { value: "all", label: "All Modules" },
];

const SEED_ROLES: RoleOption[] = [
  { id: "General User", name: "General User" },
  { id: "Admin", name: "Admin" },
  { id: "HOD", name: "HOD" },
  { id: "HR Manager", name: "HR Manager" },
  { id: "Merchandiser", name: "Merchandiser" },
  { id: "employee", name: "Employee" },
];

const SEED_USERS: UserOption[] = [
  {
    id: "2019016666",
    name: "Shanewas Hossen",
    empId: "2019016666",
    role: "employee",
    department: "Accounts & Finance",
  },
  {
    id: "2024050708",
    name: "Suman Mazumder",
    empId: "2024050708",
    role: "employee",
    department: "Marketing & Merchandising",
  },
  {
    id: "2023045044",
    name: "Sultan Ahmed",
    empId: "2023045044",
    role: "employee",
    department: "Business Analysis",
  },
  {
    id: "2014001017",
    name: "Md. Jamshed Alam",
    empId: "2014001017",
    role: "HOD",
    department: "Management",
  },
  {
    id: "2021028128",
    name: "Md. Tuhin Hosen",
    empId: "2021028128",
    role: "employee",
    department: "Finish Fabric Store (MCD)",
  },
  {
    id: "2018012755",
    name: "Md. Shameem",
    empId: "2018012755",
    role: "HOD",
    department: "RMG Operations - Embroidery",
  },
];

function buildInitialRows(
  catalog: DashboardComponentDefinition[],
  cardIds: string[],
  defaults: Partial<Record<PermissionField, boolean>> = { read: true }
): CardMatrixRow[] {
  return cardIds
    .map((id) => catalog.find((c) => c.id === id))
    .filter((c): c is DashboardComponentDefinition => Boolean(c))
    .map((card) => ({
      cardId: card.id,
      cardName: card.name,
      module: card.module,
      moduleLabel: card.moduleLabel,
      read: Boolean(defaults.read),
      write: Boolean(defaults.write),
      full: Boolean(defaults.full),
      sync: Boolean(defaults.sync),
      prevDate: Boolean(defaults.prevDate),
      children: (card.availableChips ?? []).map((chip) => ({
        id: chip.id,
        label: chip.label,
        read: Boolean(defaults.read),
        write: Boolean(defaults.write),
        full: Boolean(defaults.full),
        sync: Boolean(defaults.sync),
        prevDate: Boolean(defaults.prevDate),
      })),
    }));
}

function TriStateCheckbox({
  checked,
  indeterminate = false,
  onChange,
  label,
  title,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 text-xs text-foreground/90 select-none group cursor-pointer"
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

export function DynamicDashboardPermissionMatrix({
  mode,
}: {
  mode: DynamicDashboardPermissionMode;
}) {
  const catalog = useMemo(() => getFullComponentCatalog(), []);

  const storageKey =
    mode === "role"
      ? "cripton_dynamic_dashboard_role_permissions_v1"
      : "cripton_dynamic_dashboard_user_permissions_v1";

  const [selectedSubject, setSelectedSubject] = useState<string>(
    mode === "role" ? SEED_ROLES[0].id : SEED_USERS[0].id
  );
  const [selectedModule, setSelectedModule] =
    useState<DashboardComponentDefinition["module"] | "all">("hris");

  // Main Menu tree dropdown state
  const [menuDropdownOpen, setMenuDropdownOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [expandedDropdownCards, setExpandedDropdownCards] = useState<Record<string, boolean>>({});
  const [selectedCardIds, setSelectedCardIds] = useState<Record<string, boolean>>({});
  const [selectedChipKeys, setSelectedChipKeys] = useState<Record<string, boolean>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Matrix expanded rows state
  const [expandedMatrixRows, setExpandedMatrixRows] = useState<Record<string, boolean>>({});
  const [openCardFilterId, setOpenCardFilterId] = useState<string | null>(null);

  const userFiltersStorageKey = "cripton_dynamic_dashboard_user_filters_v1";
  const [userFiltersBySubject, setUserFiltersBySubject] = useState<Record<string, string[]>>(() => {
    try {
      const saved = localStorage.getItem(userFiltersStorageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    const init: Record<string, string[]> = {};
    SEED_USERS.forEach((u) => {
      init[u.id] = ["Company", "Area", "From Date", "To Date"];
    });
    return init;
  });

  // Saved permissions map keyed by subject id (role id or user empId)
  const defaultMatrixMap = useMemo(() => {
    const initial: Record<string, CardMatrixRow[]> = {};
    if (mode === "role") {
      initial["General User"] = buildInitialRows(
        catalog,
        ["hr_quick_stats", "hr_workforce_info", "hr_ot_budget_comparison", "hr_attendance_pie"],
        { read: true, write: true }
      );
      initial["Admin"] = buildInitialRows(
        catalog,
        catalog.slice(0, 6).map((c) => c.id),
        { read: true, write: true, full: true }
      );
      initial["HOD"] = buildInitialRows(
        catalog,
        ["hr_quick_stats", "hr_workforce_info", "hr_ot_requisition_vs_consumption"],
        { read: true, write: true }
      );
    } else {
      initial[SEED_USERS[0].id] = buildInitialRows(
        catalog,
        ["hr_quick_stats", "hr_workforce_info", "hr_ot_budget_comparison"],
        { read: true, write: true }
      );
    }
    return initial;
  }, [catalog, mode]);

  const [matrixBySubject, setMatrixBySubject] = useState<Record<string, CardMatrixRow[]>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return defaultMatrixMap;
  });

  // Close Main Menu dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Cards strictly filtered by selected module
  const moduleCards = useMemo(() => {
    if (selectedModule === "all") return catalog;
    return catalog.filter((c) => c.module === selectedModule);
  }, [catalog, selectedModule]);

  // Filtered cards & chips by search query inside Main Menu dropdown
  const filteredDropdownCards = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return moduleCards;
    return moduleCards.filter((card) => {
      const cardMatch = card.name.toLowerCase().includes(q);
      const chipMatch = (card.availableChips ?? []).some((ch) =>
        ch.label.toLowerCase().includes(q)
      );
      return cardMatch || chipMatch;
    });
  }, [moduleCards, menuSearch]);

  // Reset Main Menu selections when module changes
  const handleModuleChange = (nextMod: DashboardComponentDefinition["module"] | "all") => {
    setSelectedModule(nextMod);
    setSelectedCardIds({});
    setSelectedChipKeys({});
    setMenuSearch("");
  };

  // All toggle state in Main Menu dropdown
  const allDropdownSelected =
    filteredDropdownCards.length > 0 &&
    filteredDropdownCards.every((c) => Boolean(selectedCardIds[c.id]));
  const someDropdownSelected =
    !allDropdownSelected &&
    filteredDropdownCards.some(
      (c) =>
        Boolean(selectedCardIds[c.id]) ||
        (c.availableChips ?? []).some((ch) => Boolean(selectedChipKeys[`${c.id}::${ch.id}`]))
    );

  const toggleAllDropdown = () => {
    const nextVal = !allDropdownSelected;
    const nextCards: Record<string, boolean> = { ...selectedCardIds };
    const nextChips: Record<string, boolean> = { ...selectedChipKeys };
    filteredDropdownCards.forEach((card) => {
      nextCards[card.id] = nextVal;
      (card.availableChips ?? []).forEach((ch) => {
        nextChips[`${card.id}::${ch.id}`] = nextVal;
      });
    });
    setSelectedCardIds(nextCards);
    setSelectedChipKeys(nextChips);
  };

  const toggleDropdownCard = (card: DashboardComponentDefinition) => {
    const isChecked = Boolean(selectedCardIds[card.id]);
    const nextVal = !isChecked;
    setSelectedCardIds((prev) => ({ ...prev, [card.id]: nextVal }));
    if (card.availableChips && card.availableChips.length > 0) {
      setSelectedChipKeys((prev) => {
        const copy = { ...prev };
        card.availableChips!.forEach((ch) => {
          copy[`${card.id}::${ch.id}`] = nextVal;
        });
        return copy;
      });
    }
  };

  const toggleDropdownChip = (card: DashboardComponentDefinition, chipId: string) => {
    const key = `${card.id}::${chipId}`;
    const nextVal = !selectedChipKeys[key];
    setSelectedChipKeys((prev) => {
      const updated = { ...prev, [key]: nextVal };
      const chips = card.availableChips ?? [];
      const allChecked = chips.length > 0 && chips.every((ch) => Boolean(updated[`${card.id}::${ch.id}`]));
      setSelectedCardIds((cPrev) => ({ ...cPrev, [card.id]: allChecked }));
      return updated;
    });
  };

  const toggleExpandAllDropdown = () => {
    const cardsWithChips = filteredDropdownCards.filter(
      (c) => c.availableChips && c.availableChips.length > 0
    );
    const anyExpanded = cardsWithChips.some((c) => expandedDropdownCards[c.id]);
    const next: Record<string, boolean> = {};
    cardsWithChips.forEach((c) => {
      next[c.id] = !anyExpanded;
    });
    setExpandedDropdownCards(next);
  };

  const selectedCountInDropdown = useMemo(() => {
    return moduleCards.filter(
      (c) =>
        selectedCardIds[c.id] ||
        (c.availableChips ?? []).some((ch) => selectedChipKeys[`${c.id}::${ch.id}`])
    ).length;
  }, [moduleCards, selectedCardIds, selectedChipKeys]);

  const activeRows = matrixBySubject[selectedSubject] ?? [];

  const handleAddSelectedCards = () => {
    const cardsToAdd = moduleCards.filter(
      (c) =>
        selectedCardIds[c.id] ||
        (c.availableChips ?? []).some((ch) => selectedChipKeys[`${c.id}::${ch.id}`])
    );

    if (cardsToAdd.length === 0) {
      toast.error("Please select at least one dashboard card from Main Menu");
      return;
    }

    const existingMap = new Map(activeRows.map((r) => [r.cardId, r]));
    let addedCount = 0;

    const updatedRows = [...activeRows];
    cardsToAdd.forEach((card) => {
      const chips = card.availableChips ?? [];
      const anySpecificChip = chips.some((ch) => selectedChipKeys[`${card.id}::${ch.id}`]);
      const chosenChips =
        selectedCardIds[card.id] || !anySpecificChip
          ? chips
          : chips.filter((ch) => selectedChipKeys[`${card.id}::${ch.id}`]);

      if (!existingMap.has(card.id)) {
        updatedRows.push({
          cardId: card.id,
          cardName: card.name,
          module: card.module,
          moduleLabel: card.moduleLabel,
          dashboardSection: DASHBOARD_SECTION_OPTIONS[0],
          allowedFilters: ["Company", "Area", "From Date", "To Date"],
          read: true,
          write: false,
          full: false,
          sync: false,
          prevDate: false,
          children: chosenChips.map((ch) => ({
            id: ch.id,
            label: ch.label,
            read: true,
            write: false,
            full: false,
            sync: false,
            prevDate: false,
          })),
        });
        addedCount += 1;
      }
    });

    if (addedCount === 0) {
      toast.info("Selected dashboard card(s) are already in the matrix");
      return;
    }

    setMatrixBySubject((prev) => ({ ...prev, [selectedSubject]: updatedRows }));
    setSelectedCardIds({});
    setSelectedChipKeys({});
    setMenuDropdownOpen(false);
    toast.success(`Added ${addedCount} dashboard card${addedCount > 1 ? "s" : ""} to matrix`);
  };

  const updateSubjectRows = (updater: (rows: CardMatrixRow[]) => CardMatrixRow[]) => {
    setMatrixBySubject((prev) => ({
      ...prev,
      [selectedSubject]: updater(prev[selectedSubject] ?? []),
    }));
  };

  const handleToggleColumnAll = (field: PermissionField, nextVal: boolean) => {
    updateSubjectRows((rows) =>
      rows.map((r) => ({
        ...r,
        [field]: nextVal,
        children: r.children.map((ch) => ({ ...ch, [field]: nextVal })),
      }))
    );
  };

  const handleToggleRowField = (cardId: string, field: PermissionField, nextVal: boolean) => {
    updateSubjectRows((rows) =>
      rows.map((r) => {
        if (r.cardId !== cardId) return r;
        return {
          ...r,
          [field]: nextVal,
          children: r.children.map((ch) => ({ ...ch, [field]: nextVal })),
        };
      })
    );
  };

  const handleToggleChildField = (
    cardId: string,
    childId: string,
    field: PermissionField,
    nextVal: boolean
  ) => {
    updateSubjectRows((rows) =>
      rows.map((r) => {
        if (r.cardId !== cardId) return r;
        const nextChildren = r.children.map((ch) =>
          ch.id === childId ? { ...ch, [field]: nextVal } : ch
        );
        const allTrue = nextChildren.length > 0 && nextChildren.every((ch) => ch[field]);
        return { ...r, [field]: allTrue, children: nextChildren };
      })
    );
  };

  const handleRemoveRow = (cardId: string) => {
    updateSubjectRows((rows) => rows.filter((r) => r.cardId !== cardId));
    toast.success("Removed card from permission matrix");
  };

  const handleReset = () => {
    setMatrixBySubject((prev) => ({
      ...prev,
      [selectedSubject]: defaultMatrixMap[selectedSubject] ?? [],
    }));
    toast.info("Permissions reset to defaults");
  };

  const activeUserFilters =
    userFiltersBySubject[selectedSubject] ?? ["Company", "Area", "From Date", "To Date"];

  const toggleUserGlobalFilter = (filterName: string) => {
    setUserFiltersBySubject((prev) => {
      const current = prev[selectedSubject] ?? ["Company", "Area", "From Date", "To Date"];
      const exists = current.includes(filterName);
      const next = exists
        ? current.filter((f) => f !== filterName)
        : [...current, filterName];
      return { ...prev, [selectedSubject]: next };
    });
  };

  const handleSetAllUserFilters = (selectAll: boolean) => {
    setUserFiltersBySubject((prev) => ({
      ...prev,
      [selectedSubject]: selectAll ? [...DASHBOARD_FILTER_OPTIONS] : [],
    }));
  };

  const handleCardSectionChange = (cardId: string, sectionName: string) => {
    updateSubjectRows((rows) =>
      rows.map((r) => (r.cardId === cardId ? { ...r, dashboardSection: sectionName } : r))
    );
  };

  const handleToggleCardFilter = (cardId: string, filterName: string) => {
    updateSubjectRows((rows) =>
      rows.map((r) => {
        if (r.cardId !== cardId) return r;
        const current = r.allowedFilters ?? ["Company", "Area", "From Date", "To Date"];
        const exists = current.includes(filterName);
        const next = exists
          ? current.filter((f) => f !== filterName)
          : [...current, filterName];
        return { ...r, allowedFilters: next };
      })
    );
  };

  const handleSavePermissions = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(matrixBySubject));
      if (mode === "user") {
        localStorage.setItem(userFiltersStorageKey, JSON.stringify(userFiltersBySubject));
      }
    } catch {
      // ignore storage errors
    }
    toast.success(
      `Saved ${activeRows.length} dashboard card permissions for ${
        mode === "role" ? `role "${selectedSubject}"` : `user ${selectedSubject}`
      }`
    );
  };

  const isRowIndeterminate = (row: CardMatrixRow, field: PermissionField) => {
    if (row.children.length === 0) return false;
    const count = row.children.filter((c) => c[field]).length;
    return count > 0 && count < row.children.length;
  };

  const isColumnAllChecked = (field: PermissionField) =>
    activeRows.length > 0 && activeRows.every((r) => r[field]);

  const isColumnIndeterminate = (field: PermissionField) => {
    if (activeRows.length === 0) return false;
    const allTrue = activeRows.every((r) => r[field]);
    const anyTrue = activeRows.some(
      (r) => r[field] || r.children.some((c) => c[field])
    );
    return !allTrue && anyTrue;
  };

  const toggleExpandAllMatrix = () => {
    const expandable = activeRows.filter((r) => r.children.length > 0);
    const anyOpen = expandable.some((r) => expandedMatrixRows[r.cardId]);
    const next: Record<string, boolean> = {};
    expandable.forEach((r) => {
      next[r.cardId] = !anyOpen;
    });
    setExpandedMatrixRows(next);
  };

  const pageTitle = mode === "user" ? "User wise Permission" : "Role wise Permission";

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
            <span>Dynamic Dashboard Setup</span>
            <ChevronRight className="size-3 text-muted-foreground/60" />
            <span className="text-foreground font-semibold">{pageTitle}</span>
          </div>

          {/* Main Card */}
          <div className="flex-1 bg-card border border-border rounded-2xl shadow-xs flex flex-col overflow-hidden">
            {/* Top Filter / Selector Bar */}
            <div className="px-6 py-4 border-b border-border/70 flex flex-wrap items-end gap-4 shrink-0">
              {/* SELECT ROLE or SELECT USER */}
              <div className="flex-1 min-w-[220px]">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  {mode === "role" ? "SELECT ROLE" : "SELECT USER"}
                </label>
                <div className="relative">
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full h-9 px-3 pr-8 text-xs font-medium bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary appearance-none cursor-pointer"
                  >
                    {mode === "role"
                      ? SEED_ROLES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))
                      : SEED_USERS.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.empId} - {u.name} ({u.role})
                          </option>
                        ))}
                  </select>
                  <ChevronsUpDown className="size-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* MODULE */}
              <div className="flex-1 min-w-[200px]">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  MODULE
                </label>
                <div className="relative">
                  <select
                    value={selectedModule}
                    onChange={(e) =>
                      handleModuleChange(
                        e.target.value as DashboardComponentDefinition["module"] | "all"
                      )
                    }
                    className="w-full h-9 px-3 pr-8 text-xs font-medium bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary appearance-none cursor-pointer"
                  >
                    {MODULE_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <ChevronsUpDown className="size-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* MAIN MENU (Image 2 Tree Multi-Select Dropdown of Dashboard Cards) */}
              <div className="flex-1 min-w-[260px] relative" ref={dropdownRef}>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  MAIN MENU
                </label>
                <button
                  type="button"
                  onClick={() => setMenuDropdownOpen((prev) => !prev)}
                  className={`w-full h-9 px-3 text-xs flex items-center justify-between rounded-lg border bg-background transition cursor-pointer ${
                    menuDropdownOpen
                      ? "border-primary ring-2 ring-primary/20 text-foreground"
                      : "border-border text-muted-foreground hover:border-slate-300"
                  }`}
                >
                  <span className={selectedCountInDropdown > 0 ? "text-foreground font-medium" : ""}>
                    {selectedCountInDropdown > 0
                      ? `${selectedCountInDropdown} card${selectedCountInDropdown > 1 ? "s" : ""} selected`
                      : "Select Main Menu"}
                  </span>
                  {menuDropdownOpen ? (
                    <ChevronDown className="size-4 rotate-180 transition-transform text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-4 transition-transform text-muted-foreground" />
                  )}
                </button>

                {menuDropdownOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] bg-popover border border-border rounded-xl shadow-xl z-50 overflow-hidden">
                    {/* Search Input Bar */}
                    <div className="p-2 border-b border-border/60 flex items-center gap-2 bg-background">
                      <div className="relative flex-1">
                        <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={menuSearch}
                          onChange={(e) => setMenuSearch(e.target.value)}
                          placeholder="Search dashboard cards..."
                          className="w-full h-8 pl-8 pr-3 text-xs bg-background border border-primary/60 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/25"
                          autoFocus
                        />
                      </div>
                      <button
                        type="button"
                        onClick={toggleExpandAllDropdown}
                        title="Expand / Collapse All"
                        className="size-8 flex items-center justify-center rounded-lg border border-border/60 hover:bg-muted text-muted-foreground transition cursor-pointer"
                      >
                        <ChevronsUpDown className="size-3.5" />
                      </button>
                    </div>

                    {/* Tree List */}
                    <div className="max-h-72 overflow-y-auto py-1.5 px-2 space-y-0.5">
                      {/* All Option */}
                      <div
                        onClick={toggleAllDropdown}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted/60 cursor-pointer select-none"
                      >
                        <span
                          className={`size-4 rounded-[4px] border flex items-center justify-center transition ${
                            allDropdownSelected || someDropdownSelected
                              ? "border-primary bg-primary text-white"
                              : "border-slate-300 dark:border-slate-600 bg-background"
                          }`}
                        >
                          {someDropdownSelected ? (
                            <Minus className="size-3 stroke-[3]" />
                          ) : allDropdownSelected ? (
                            <Check className="size-3 stroke-[3]" />
                          ) : null}
                        </span>
                        <Layers className="size-3.5 text-primary" />
                        <span className="text-xs font-semibold text-foreground">All</span>
                      </div>

                      {filteredDropdownCards.length === 0 ? (
                        <div className="py-6 text-center text-xs text-muted-foreground">
                          No dashboard cards found for this module.
                        </div>
                      ) : (
                        filteredDropdownCards.map((card) => {
                          const chips = card.availableChips ?? [];
                          const hasChips = chips.length > 0;
                          const isExpanded = Boolean(expandedDropdownCards[card.id]);
                          const isCardChecked = Boolean(selectedCardIds[card.id]);
                          const checkedChipCount = chips.filter(
                            (ch) => selectedChipKeys[`${card.id}::${ch.id}`]
                          ).length;
                          const isIndeterminate =
                            hasChips && checkedChipCount > 0 && checkedChipCount < chips.length;

                          return (
                            <div key={card.id}>
                              <div className="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-muted/60 group">
                                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                  {hasChips ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedDropdownCards((prev) => ({
                                          ...prev,
                                          [card.id]: !prev[card.id],
                                        }))
                                      }
                                      className="size-4 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                                    >
                                      {isExpanded ? (
                                        <ChevronDown className="size-3.5" />
                                      ) : (
                                        <ChevronRight className="size-3.5" />
                                      )}
                                    </button>
                                  ) : (
                                    <span className="w-4 shrink-0" />
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => toggleDropdownCard(card)}
                                    className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                                  >
                                    <span
                                      className={`size-4 rounded-[4px] border flex items-center justify-center shrink-0 transition ${
                                        isCardChecked || isIndeterminate
                                          ? "border-primary bg-primary text-white"
                                          : "border-slate-300 dark:border-slate-600 bg-background"
                                      }`}
                                    >
                                      {isIndeterminate ? (
                                        <Minus className="size-3 stroke-[3]" />
                                      ) : isCardChecked ? (
                                        <Check className="size-3 stroke-[3]" />
                                      ) : null}
                                    </span>
                                    <span className="text-xs text-foreground/90 truncate">
                                      {card.name}
                                    </span>
                                  </button>
                                </div>

                                {hasChips && (
                                  <span className="ml-2 px-1.5 py-0.5 text-[10px] font-medium rounded bg-muted text-muted-foreground shrink-0">
                                    {chips.length}
                                  </span>
                                )}
                              </div>

                              {/* Nested Chips */}
                              {hasChips && isExpanded && (
                                <div className="ml-6 pl-3 border-l border-border/70 space-y-0.5 my-0.5">
                                  {chips.map((chip) => {
                                    const chipChecked = Boolean(
                                      selectedChipKeys[`${card.id}::${chip.id}`]
                                    );
                                    return (
                                      <button
                                        key={chip.id}
                                        type="button"
                                        onClick={() => toggleDropdownChip(card, chip.id)}
                                        className="w-full flex items-center gap-2 px-2 py-1 rounded-md hover:bg-muted/60 text-left cursor-pointer"
                                      >
                                        <span
                                          className={`size-3.5 rounded-[3px] border flex items-center justify-center shrink-0 transition ${
                                            chipChecked
                                              ? "border-primary bg-primary text-white"
                                              : "border-slate-300 dark:border-slate-600 bg-background"
                                          }`}
                                        >
                                          {chipChecked && <Check className="size-2.5 stroke-[3]" />}
                                        </span>
                                        <span className="text-[11.5px] text-foreground/80 truncate">
                                          {chip.label}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* ADD Button */}
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={handleAddSelectedCards}
                  className="h-9 px-5 bg-primary hover:bg-primary/90 text-white font-semibold text-xs uppercase tracking-wider rounded-lg transition shadow-xs cursor-pointer"
                >
                  ADD
                </button>
              </div>
            </div>

            {/* Employee Visible Dashboard Filters Bar (User Mode) */}
            {mode === "user" && (
              <div className="px-6 py-3 border-b border-border/70 bg-muted/20 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
                    <Filter className="size-3.5 text-primary" />
                    Visible Dashboard Filters:
                  </span>
                  {DASHBOARD_FILTER_OPTIONS.map((fName) => {
                    const active = activeUserFilters.includes(fName);
                    return (
                      <button
                        key={fName}
                        type="button"
                        onClick={() => toggleUserGlobalFilter(fName)}
                        className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 transition cursor-pointer ${
                          active
                            ? "bg-primary/10 text-primary border-primary/30"
                            : "bg-background text-muted-foreground border-border hover:bg-muted"
                        }`}
                      >
                        <span
                          className={`size-3.5 rounded-[3px] border flex items-center justify-center ${
                            active
                              ? "bg-primary border-primary text-white"
                              : "border-slate-300 dark:border-slate-600"
                          }`}
                        >
                          {active && <Check className="size-2.5 stroke-[3]" />}
                        </span>
                        <span>{fName}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSetAllUserFilters(true)}
                    className="text-primary hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <span className="text-border">|</span>
                  <button
                    type="button"
                    onClick={() => handleSetAllUserFilters(false)}
                    className="text-muted-foreground hover:text-foreground hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {/* Matrix Section */}
            <div className="flex-1 flex flex-col min-h-0 px-6 pt-4 pb-3 overflow-hidden">
              {/* Matrix Header */}
              <div className="flex items-center justify-between mb-3 shrink-0">
                <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  PERMISSION MATRIX
                </h2>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {activeRows.length} card{activeRows.length === 1 ? "" : "s"} configured
                </span>
              </div>

              {/* Matrix Table */}
              <div className="flex-1 border border-border rounded-xl overflow-auto min-h-0">
                <table className="w-full text-left border-collapse whitespace-nowrap min-w-[920px]">
                  <thead className="bg-[#f8fafc] dark:bg-[#0f172a] border-b border-border text-[10px] font-bold uppercase tracking-wider text-foreground/80 sticky top-0 z-10">
                    <tr>
                      <th className="px-4 py-3 min-w-[260px]">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={toggleExpandAllMatrix}
                            className="size-5 rounded-full border border-border flex items-center justify-center hover:bg-muted cursor-pointer"
                            title="Expand / Collapse All"
                          >
                            <ChevronRight className="size-3" />
                          </button>
                          <span>MENU</span>
                        </div>
                      </th>
                      {mode === "user" && (
                        <>
                          <th className="px-4 py-3 min-w-[210px]">
                            <div className="flex items-center gap-1.5">
                              <LayoutGrid className="size-3.5 text-primary" />
                              <span>DASHBOARD SECTION</span>
                            </div>
                          </th>
                          <th className="px-4 py-3 min-w-[190px]">
                            <div className="flex items-center gap-1.5">
                              <Filter className="size-3.5 text-primary" />
                              <span>CARD FILTERS</span>
                            </div>
                          </th>
                        </>
                      )}
                      <th className="px-4 py-3 w-[135px]">
                        <div className="flex items-center gap-2">
                          <TriStateCheckbox
                            checked={isColumnAllChecked("read")}
                            indeterminate={isColumnIndeterminate("read")}
                            onChange={(val) => handleToggleColumnAll("read", val)}
                          />
                          <span>READ ONLY</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 w-[135px]">
                        <div className="flex items-center gap-2">
                          <TriStateCheckbox
                            checked={isColumnAllChecked("write")}
                            indeterminate={isColumnIndeterminate("write")}
                            onChange={(val) => handleToggleColumnAll("write", val)}
                          />
                          <span>WRITE ACCESS</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 w-[135px]">
                        <div className="flex items-center gap-2">
                          <TriStateCheckbox
                            checked={isColumnAllChecked("full")}
                            indeterminate={isColumnIndeterminate("full")}
                            onChange={(val) => handleToggleColumnAll("full", val)}
                          />
                          <span>FULL CONTROL</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 w-[125px]">
                        <div className="flex items-center gap-2">
                          <TriStateCheckbox
                            checked={isColumnAllChecked("sync")}
                            indeterminate={isColumnIndeterminate("sync")}
                            onChange={(val) => handleToggleColumnAll("sync", val)}
                          />
                          <span>SYNC LOG</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 w-[125px]">
                        <div className="flex items-center gap-2">
                          <TriStateCheckbox
                            checked={isColumnAllChecked("prevDate")}
                            indeterminate={isColumnIndeterminate("prevDate")}
                            onChange={(val) => handleToggleColumnAll("prevDate", val)}
                          />
                          <span>BACK DATE</span>
                        </div>
                      </th>
                      <th className="px-4 py-3 w-[90px] text-center">REMOVE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50 text-xs">
                    {activeRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={mode === "user" ? 9 : 7}
                          className="py-14 text-center text-xs text-muted-foreground"
                        >
                          No dashboard cards configured. Select a Module and Dashboard Card(s) above, then click ADD.
                        </td>
                      </tr>
                    ) : (
                      activeRows.map((row) => {
                        const hasChildren = row.children.length > 0;
                        const isExpanded = Boolean(expandedMatrixRows[row.cardId]);
                        return (
                          <React.Fragment key={row.cardId}>
                            <tr className="hover:bg-muted/30 transition-colors">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  {hasChildren ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedMatrixRows((prev) => ({
                                          ...prev,
                                          [row.cardId]: !prev[row.cardId],
                                        }))
                                      }
                                      className="size-5 rounded-full border border-border flex items-center justify-center hover:bg-muted cursor-pointer shrink-0"
                                    >
                                      {isExpanded ? (
                                        <ChevronDown className="size-3" />
                                      ) : (
                                        <ChevronRight className="size-3" />
                                      )}
                                    </button>
                                  ) : (
                                    <span className="w-5 shrink-0" />
                                  )}
                                  <span className="font-medium text-foreground">
                                    {row.cardName}
                                  </span>
                                </div>
                              </td>
                              {mode === "user" && (
                                <>
                                  <td className="px-4 py-2.5">
                                    <select
                                      value={row.dashboardSection || DASHBOARD_SECTION_OPTIONS[0]}
                                      onChange={(e) =>
                                        handleCardSectionChange(row.cardId, e.target.value)
                                      }
                                      className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-xs font-medium text-foreground outline-none focus:border-primary cursor-pointer"
                                    >
                                      {DASHBOARD_SECTION_OPTIONS.map((sec) => (
                                        <option key={sec} value={sec}>
                                          {sec}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="px-4 py-2.5 relative">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setOpenCardFilterId((prev) =>
                                          prev === row.cardId ? null : row.cardId
                                        )
                                      }
                                      className="w-full h-8 px-2.5 rounded-lg border border-border bg-background hover:bg-muted/50 text-xs font-medium text-foreground flex items-center justify-between gap-2 cursor-pointer"
                                    >
                                      <span className="truncate">
                                        {(row.allowedFilters ?? ["Company", "Area", "From Date", "To Date"]).length > 0
                                          ? `${(row.allowedFilters ?? ["Company", "Area", "From Date", "To Date"]).length} filter(s)`
                                          : "No filters"}
                                      </span>
                                      <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                                    </button>
                                    {openCardFilterId === row.cardId && (
                                      <div className="absolute left-4 top-[calc(100%-4px)] w-52 bg-popover border border-border rounded-xl shadow-xl p-2 z-50 space-y-1">
                                        {DASHBOARD_FILTER_OPTIONS.map((fName) => {
                                          const checked = (
                                            row.allowedFilters ?? [
                                              "Company",
                                              "Area",
                                              "From Date",
                                              "To Date",
                                            ]
                                          ).includes(fName);
                                          return (
                                            <button
                                              key={fName}
                                              type="button"
                                              onClick={() =>
                                                handleToggleCardFilter(row.cardId, fName)
                                              }
                                              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted/60 text-left text-xs cursor-pointer"
                                            >
                                              <span
                                                className={`size-3.5 rounded-[3px] border flex items-center justify-center shrink-0 ${
                                                  checked
                                                    ? "bg-primary border-primary text-white"
                                                    : "border-slate-300 dark:border-slate-600"
                                                }`}
                                              >
                                                {checked && <Check className="size-2.5 stroke-[3]" />}
                                              </span>
                                              <span>{fName}</span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </td>
                                </>
                              )}
                              <td className="px-4 py-3">
                                <TriStateCheckbox
                                  checked={row.read}
                                  indeterminate={isRowIndeterminate(row, "read")}
                                  onChange={(val) => handleToggleRowField(row.cardId, "read", val)}
                                  label="Read Only"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <TriStateCheckbox
                                  checked={row.write}
                                  indeterminate={isRowIndeterminate(row, "write")}
                                  onChange={(val) => handleToggleRowField(row.cardId, "write", val)}
                                  label="Write Access"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <TriStateCheckbox
                                  checked={row.full}
                                  indeterminate={isRowIndeterminate(row, "full")}
                                  onChange={(val) => handleToggleRowField(row.cardId, "full", val)}
                                  label="Full Control"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <TriStateCheckbox
                                  checked={row.sync}
                                  indeterminate={isRowIndeterminate(row, "sync")}
                                  onChange={(val) => handleToggleRowField(row.cardId, "sync", val)}
                                  label="Sync Log"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <TriStateCheckbox
                                  checked={row.prevDate}
                                  indeterminate={isRowIndeterminate(row, "prevDate")}
                                  onChange={(val) =>
                                    handleToggleRowField(row.cardId, "prevDate", val)
                                  }
                                  label="Back Date"
                                />
                              </td>
                              <td className="px-4 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRow(row.cardId)}
                                  className="text-rose-500 hover:text-rose-600 transition cursor-pointer"
                                  title="Remove card"
                                >
                                  <X className="size-4 mx-auto" />
                                </button>
                              </td>
                            </tr>

                            {hasChildren &&
                              isExpanded &&
                              row.children.map((child) => (
                                <tr
                                  key={`${row.cardId}::${child.id}`}
                                  className="bg-muted/15 hover:bg-muted/30 transition-colors"
                                >
                                  <td className="pl-12 pr-4 py-2.5 text-muted-foreground font-medium">
                                    {child.label}
                                  </td>
                                  {mode === "user" && (
                                    <>
                                      <td className="px-4 py-2.5 text-muted-foreground/40">—</td>
                                      <td className="px-4 py-2.5 text-muted-foreground/40">—</td>
                                    </>
                                  )}
                                  <td className="px-4 py-2.5">
                                    <TriStateCheckbox
                                      checked={child.read}
                                      onChange={(val) =>
                                        handleToggleChildField(row.cardId, child.id, "read", val)
                                      }
                                      label="Read Only"
                                    />
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <TriStateCheckbox
                                      checked={child.write}
                                      onChange={(val) =>
                                        handleToggleChildField(row.cardId, child.id, "write", val)
                                      }
                                      label="Write Access"
                                    />
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <TriStateCheckbox
                                      checked={child.full}
                                      onChange={(val) =>
                                        handleToggleChildField(row.cardId, child.id, "full", val)
                                      }
                                      label="Full Control"
                                    />
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <TriStateCheckbox
                                      checked={child.sync}
                                      onChange={(val) =>
                                        handleToggleChildField(row.cardId, child.id, "sync", val)
                                      }
                                      label="Sync Log"
                                    />
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <TriStateCheckbox
                                      checked={child.prevDate}
                                      onChange={(val) =>
                                        handleToggleChildField(
                                          row.cardId,
                                          child.id,
                                          "prevDate",
                                          val
                                        )
                                      }
                                      label="Back Date"
                                    />
                                  </td>
                                  <td className="px-4 py-2.5 text-center text-muted-foreground/40">
                                    —
                                  </td>
                                </tr>
                              ))}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="px-6 py-4 border-t border-border/60 flex items-center justify-end gap-3 shrink-0 bg-card">
              <button
                type="button"
                onClick={handleReset}
                className="h-9 px-4 text-xs font-bold uppercase tracking-wider rounded-lg border border-border bg-background hover:bg-muted text-foreground transition cursor-pointer"
              >
                RESET
              </button>
              <button
                type="button"
                onClick={handleSavePermissions}
                className="h-9 px-5 text-xs font-bold uppercase tracking-wider rounded-lg bg-primary hover:bg-primary/90 text-white transition shadow-xs cursor-pointer"
              >
                SAVE PERMISSIONS
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
