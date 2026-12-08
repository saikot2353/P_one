import { useState, useEffect, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { VoiceSearchButton, findBestVoiceMatch } from "@/components/ui/VoiceSearchButton";
import {
  Bell,
  Search,
  MessagesSquare,
  Sun,
  Moon,
  FileText,
  ClipboardList,
} from "lucide-react";
import { ModuleLauncher } from "./ModuleLauncher";

interface SearchMenuLink {
  label: string;
  parent: string;
  to: string;
  search?: Record<string, any>;
  description: string;
}

const searchableMenus: SearchMenuLink[] = [
  {
    label: "Gate Pass Requisition",
    parent: "Gate Pass",
    to: "/gate-pass-requisition",
    description: "View, create, edit, and manage Gate Pass Requisitions",
  },
  {
    label: "New Gate Pass Requisition",
    parent: "Gate Pass",
    to: "/gate-pass-requisition",
    search: { action: "create" },
    description: "Create a new Gate Pass Requisition entry",
  },
  {
    label: "Gate Pass Approval",
    parent: "Gate Pass",
    to: "/gate-pass-approval",
    description: "Approve, return, or reject submitted Gate Pass Requisitions",
  },
  {
    label: "Master Gate Pass Requisition",
    parent: "Gate Pass",
    to: "/master-gate-pass-requisition",
    description: "Create and manage Master Gate Pass Requisitions from approved Gate Passes",
  },
  {
    label: "Master Gate Pass Approval",
    parent: "Gate Pass",
    to: "/master-gate-pass-approval",
    description: "Approve, return, or reject submitted Master Gate Pass Requisitions",
  },
  {
    label: "Returnable Gate Pass",
    parent: "Gate Pass",
    to: "/returnable-gate-pass",
    description: "Receive and track returnable items against approved Master Gate Passes",
  },
  {
    label: "Returnable Gate Pass Approval",
    parent: "Gate Pass",
    to: "/returnable-gate-pass-approval",
    description: "Approve, return, or reject submitted Returnable Gate Pass Receive entries",
  },
  {
    label: "Security Gate Pass",
    parent: "Gate Pass",
    to: "/security-gate-pass",
    description: "Verify and process approved Employee Gate Passes at security exit",
  },
];

export function GatePassTopbar() {
  const isEmbed = typeof window !== "undefined" && window.location.search.includes("embed=true");

  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark") ? "dark" : "light";
    }
    return "light";
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const inputEl = document.getElementById("gate-pass-search-input");
        inputEl?.focus();
        setIsSearchOpen(true);
      }
      if (e.key === "Escape") {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return searchableMenus;
    return searchableMenus.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.parent.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleVoiceTranscript = (query: string, isFinal: boolean) => {
    setSearchQuery(query);
    setIsSearchOpen(true);
    if (!isFinal) return;

    const match = findBestVoiceMatch(query, searchableMenus);
    if (match) {
      toast.success(`Opening "${match.label}"...`);
      setIsSearchOpen(false);
      setSearchQuery("");
      window.location.href = match.to;
    }
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("theme", next);
  };

  if (isEmbed) return null;

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-background/85 backdrop-blur-md border-b border-border flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
          <ClipboardList className="size-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-extrabold tracking-tight text-foreground truncate">
            Gate Pass Management
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="relative hidden md:block">
          <div className="relative group">
            <Search className="size-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
            <input
              id="gate-pass-search-input"
              value={searchQuery}
              onFocus={() => setIsSearchOpen(true)}
              onBlur={() => setTimeout(() => setIsSearchOpen(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search gate pass modules..."
              className="w-76 focus:w-88 pl-10 pr-20 h-9.5 rounded-full bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/40 focus:border-amber-500/80 focus:bg-card focus:ring-4 focus:ring-amber-500/10 outline-none text-xs transition-all duration-300 font-sans font-bold"
            />
            <VoiceSearchButton
              onTranscript={handleVoiceTranscript}
              className="absolute right-12 top-1/2 -translate-y-1/2"
            />
            <kbd className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] font-black px-2 py-0.5 rounded bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 shadow-2xs select-none pointer-events-none">
              ⌘K
            </kbd>
          </div>

          {isSearchOpen && (
            <div className="absolute right-0 top-11.5 w-[390px] bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.12)] overflow-hidden z-50">
              <div className="max-h-72 overflow-y-auto p-2 space-y-1">
                {filteredResults.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to as any}
                    search={item.search as any}
                    onClick={() => {
                      setIsSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted text-foreground/80 transition-all text-left"
                  >
                    <div className="size-7 rounded bg-amber-500/10 flex items-center justify-center shrink-0 text-amber-500">
                      <FileText className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{item.label}</div>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={toggleTheme}
          className="size-9 rounded-lg hover:bg-muted text-foreground/80 hover:text-foreground grid place-items-center transition-colors cursor-pointer"
        >
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>

        <button className="size-9 rounded-lg hover:bg-muted text-foreground/80 hover:text-foreground grid place-items-center transition-colors relative cursor-pointer">
          <Bell className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-rose-500" />
        </button>

        <button className="size-9 rounded-lg hover:bg-muted text-foreground/80 hover:text-foreground grid place-items-center transition-colors cursor-pointer">
          <MessagesSquare className="size-4" />
        </button>

        <div className="h-5 w-[1px] bg-border/60" />

        <ModuleLauncher />
      </div>
    </header>
  );
}
