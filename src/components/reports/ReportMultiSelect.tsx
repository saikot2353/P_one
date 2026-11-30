import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Search, X, Check } from "lucide-react";

export interface MultiSelectOptionObject {
  label: string;
  value: string;
  count?: number;
}

export type MultiSelectOption = string | MultiSelectOptionObject;

export interface ReportMultiSelectProps {
  label: string;
  icon?: React.ReactNode;
  options: MultiSelectOption[];
  selectedValues: string[];
  onSelectionChange: (selected: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
  disabled?: boolean;
}

export function ReportMultiSelect({
  label,
  icon,
  options,
  selectedValues,
  onSelectionChange,
  placeholder,
  searchPlaceholder,
  className = "",
  disabled = false,
}: ReportMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Normalize options into { label, value, count? }
  const normalizedOptions: MultiSelectOptionObject[] = useMemo(() => {
    return options.map((opt) => {
      if (typeof opt === "string") {
        return { label: opt, value: opt };
      }
      return opt;
    });
  }, [options]);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Filtered options based on search text
  const filteredOptions = useMemo(() => {
    if (!searchText.trim()) return normalizedOptions;
    const query = searchText.toLowerCase().trim();
    return normalizedOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        opt.value.toLowerCase().includes(query)
    );
  }, [normalizedOptions, searchText]);

  // Toggle single item
  const handleToggle = (value: string) => {
    if (selectedValues.includes(value)) {
      onSelectionChange(selectedValues.filter((v) => v !== value));
    } else {
      onSelectionChange([...selectedValues, value]);
    }
  };

  // Select all currently visible options or all options
  const handleSelectAll = () => {
    const allValues = normalizedOptions.map((o) => o.value);
    onSelectionChange(allValues);
  };

  // Clear all selections
  const handleClear = () => {
    onSelectionChange([]);
  };

  // Display text in button trigger
  const displayTriggerText = useMemo(() => {
    if (selectedValues.length === 0) {
      return placeholder || `All ${label}s (No filter applied)`;
    }
    const labelMap = new Map<string, string>();
    normalizedOptions.forEach((o) => labelMap.set(o.value, o.label));
    const labels = selectedValues.map((v) => labelMap.get(v) || v);
    return labels.join(", ");
  }, [selectedValues, normalizedOptions, placeholder, label]);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Label and Selected Counter */}
      <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center justify-between select-none">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        {selectedValues && selectedValues.length > 0 && (
          <span className="text-[11px] font-semibold text-blue-600">
            {selectedValues.length} Selected
          </span>
        )}
      </label>

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 flex items-center justify-between hover:border-blue-500/50 transition shadow-2xs cursor-pointer ${
          disabled ? "opacity-50 cursor-not-allowed bg-slate-50" : ""
        } ${isOpen ? "ring-2 ring-blue-500/20 border-blue-500" : ""}`}
      >
        <span className="truncate pr-2 text-left">{displayTriggerText}</span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-blue-600" : ""
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 w-full min-w-[260px] z-50 bg-white rounded-xl border border-slate-200 shadow-xl p-3 animate-in fade-in zoom-in-95">
          {/* Search Box */}
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={searchPlaceholder || `Search ${label.toLowerCase()}...`}
              className="w-full h-8 pl-8 pr-2 text-xs rounded-lg border border-slate-200 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none"
              autoFocus
            />
          </div>

          {/* Action Row: Select All / Clear */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[11px]">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="text-slate-500 hover:text-slate-900 hover:underline cursor-pointer"
            >
              Clear Selection
            </button>
          </div>

          {/* Option List */}
          <div className="max-h-52 overflow-y-auto space-y-0.5 pr-1">
            {filteredOptions.length === 0 ? (
              <span className="text-slate-400 text-xs block py-3 text-center">
                No matching {label.toLowerCase()} found
              </span>
            ) : (
              filteredOptions.map((opt) => {
                const isChecked = selectedValues.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer text-xs select-none transition ${
                      isChecked
                        ? "bg-blue-50/60 text-blue-900 font-semibold"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggle(opt.value)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 size-3.5 cursor-pointer shrink-0"
                      />
                      <span className="truncate">{opt.label}</span>
                    </div>
                    {opt.count !== undefined && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 shrink-0 ml-2">
                        {opt.count}
                      </span>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export interface ActiveBadgeGroup {
  label?: string;
  values: string[];
  onRemove: (val: string) => void;
  color?: "blue" | "emerald" | "amber" | "purple" | "indigo" | "rose" | "slate";
}

const BADGE_COLOR_MAP = {
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  purple: "bg-purple-50 text-purple-700 border-purple-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  slate: "bg-slate-50 text-slate-700 border-slate-200",
};

export function ReportActiveFilterBadges({
  groups,
  filters,
  onClearAll,
}: {
  groups?: ActiveBadgeGroup[];
  filters?: ActiveBadgeGroup[];
  onClearAll?: () => void;
}) {
  const activeList = groups || filters || [];
  const safeList = Array.isArray(activeList) ? activeList : [];
  const totalCount = safeList.reduce(
    (acc, g) => acc + (Array.isArray(g?.values) ? g.values.length : 0),
    0
  );

  if (totalCount === 0) return null;

  return (
    <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100">
      <span className="text-[11px] font-bold text-slate-500 mr-1 flex items-center gap-1">
        Active Filters:
      </span>
      {safeList.map((group, gIdx) => {
        const colorClass =
          BADGE_COLOR_MAP[group?.color || "blue"] || BADGE_COLOR_MAP.blue;
        const vals = Array.isArray(group?.values) ? group.values : [];
        return vals.map((val) => (
          <span
            key={`${gIdx}-${val}`}
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClass}`}
          >
            {group?.label ? `${group.label}: ` : ""}
            <span className="truncate max-w-[180px]">{val}</span>
            <button
              type="button"
              onClick={() => group?.onRemove && group.onRemove(val)}
              className="hover:text-red-500 cursor-pointer ml-0.5 p-0.5 rounded-full hover:bg-black/5"
              title={`Remove ${val}`}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ));
      })}
      {onClearAll && totalCount > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer ml-2"
        >
          Clear All
        </button>
      )}
    </div>
  );
}
