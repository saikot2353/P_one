import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

interface MultiSelectDropdownFilterProps {
  label: string;
  icon?: React.ReactNode;
  options: string[];
  selectedValues: string[];
  onChange: (nextValues: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
}

/**
 * Reusable searchable multi-select dropdown filter with Select All and Clear Selection.
 */
export function MultiSelectDropdownFilter({
  label,
  icon,
  options,
  selectedValues,
  onChange,
  placeholder = "All",
  searchPlaceholder = "Search...",
  className = "",
}: MultiSelectDropdownFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, searchText]);

  const handleToggle = (value: string) => {
    onChange(
      selectedValues.includes(value)
        ? selectedValues.filter((v) => v !== value)
        : [...selectedValues, value]
    );
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <label className="font-bold text-[11px] uppercase tracking-wider text-slate-700 block mb-1.5 flex items-center justify-between">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        {selectedValues.length > 0 && (
          <span className="text-[11px] font-semibold text-blue-600">
            {selectedValues.length} Selected
          </span>
        )}
      </label>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 flex items-center justify-between hover:border-blue-500/50 transition shadow-2xs cursor-pointer"
      >
        <span className="truncate pr-2">
          {selectedValues.length === 0
            ? placeholder
            : selectedValues.join(", ")}
        </span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 w-full min-w-[260px] z-50 bg-white rounded-xl border border-slate-200 shadow-xl p-3 animate-in fade-in zoom-in-95">
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-8 pl-8 pr-2 text-xs rounded-lg border border-slate-200 focus:border-blue-600 outline-none"
            />
          </div>

          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[11px]">
            <button
              type="button"
              onClick={() => onChange([...options])}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-slate-500 hover:text-slate-900 hover:underline cursor-pointer"
            >
              Clear Selection
            </button>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1">
            {filteredOptions.length === 0 ? (
              <span className="text-slate-400 text-xs block py-2 text-center">
                No options found
              </span>
            ) : (
              filteredOptions.map((opt) => {
                const isChecked = selectedValues.includes(opt);
                return (
                  <label
                    key={opt}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-xs select-none"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggle(opt)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 size-3.5 cursor-pointer"
                    />
                    <span
                      className={
                        isChecked
                          ? "font-bold text-slate-900"
                          : "text-slate-600"
                      }
                    >
                      {opt}
                    </span>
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
