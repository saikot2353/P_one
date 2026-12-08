import { useState, useEffect, useRef } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  FileText,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  RotateCcw,
  FileCheck2,
  UserCheck,
  BarChart3,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  LayoutDashboard,
  Settings,
  LifeBuoy,
  LogOut,
  File,
} from "lucide-react";

export interface GatePassSubItem {
  label: string;
  to?: string;
  icon?: any;
  activeRoutes?: string[];
  comingSoon?: boolean;
}

export interface GatePassNavItem {
  label: string;
  to?: string;
  icon: any;
  subitems?: GatePassSubItem[];
  activeRoutes?: string[];
  comingSoon?: boolean;
}

export const gatePassNav: GatePassNavItem[] = [
  {
    label: "Gate Pass Requisition",
    to: "/gate-pass-requisition",
    icon: FileText,
    activeRoutes: ["/gate-pass-requisition", "/gate-pass-requisition-list"],
  },
  {
    label: "Gate Pass Approval",
    to: "/gate-pass-approval",
    icon: CheckCircle2,
    activeRoutes: ["/gate-pass-approval"],
  },
  {
    label: "Master Gate Pass Requisition",
    to: "/master-gate-pass-requisition",
    icon: ClipboardList,
    activeRoutes: ["/master-gate-pass-requisition"],
  },
  {
    label: "Master Gate Pass Approval",
    to: "/master-gate-pass-approval",
    icon: ShieldCheck,
    activeRoutes: ["/master-gate-pass-approval"],
  },
  {
    label: "Returnable Gate Pass",
    to: "/returnable-gate-pass",
    icon: RotateCcw,
    activeRoutes: ["/returnable-gate-pass"],
  },
  {
    label: "Returnable Gate Pass Approval",
    to: "/returnable-gate-pass-approval",
    icon: FileCheck2,
    activeRoutes: ["/returnable-gate-pass-approval"],
  },
  {
    label: "Security Gate Pass",
    to: "/security-gate-pass",
    icon: UserCheck,
    activeRoutes: ["/security-gate-pass"],
  },
  {
    label: "Reports",
    icon: BarChart3,
    subitems: [
      {
        label: "Gate Pass Reports",
        icon: File,
        comingSoon: true,
      },
    ],
  },
];

export function GatePassSidebar() {
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const scrollRef = useRef<HTMLElement>(null);

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    Reports: false,
  });

  const isNavItemActive = (item: GatePassNavItem) => {
    if (item.activeRoutes?.some((r) => currentPath === r || currentPath.startsWith(r + "/"))) {
      return true;
    }
    if (item.to && currentPath === item.to) return true;
    return false;
  };

  const toggleMenu = (label: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setOpenMenus((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  useEffect(() => {
    if (typeof window !== "undefined" && scrollRef.current) {
      const savedScroll = sessionStorage.getItem("gate_pass_sidebar_scroll");
      if (savedScroll) {
        scrollRef.current.scrollTop = parseInt(savedScroll, 10);
      }
    }
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    sessionStorage.setItem("gate_pass_sidebar_scroll", e.currentTarget.scrollTop.toString());
  };

  if (typeof window !== "undefined" && window.location.search.includes("embed=true")) {
    return null;
  }

  return (
    <aside className="hidden lg:flex w-80 h-screen sticky top-0 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-300">
      <Link
        to="/module-selection"
        className="px-5 py-4 flex items-center gap-2.5 border-b border-sidebar-border/80 group transition-all duration-300 hover:bg-sidebar-accent/30 cursor-pointer relative z-50"
      >
        {/* Switch Module Tooltip */}
        <div className="absolute left-[70px] top-[80%] opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 pointer-events-none z-50">
          <div className="bg-primary text-primary-foreground text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-xl flex items-center gap-1.5 whitespace-nowrap">
            <LayoutDashboard className="size-3" />
            Switch to Another Module
          </div>
        </div>

        {/* 3D Flip Logo */}
        <div className="relative size-8.5 rounded-xl text-sm tracking-tight [perspective:1000px]">
          <div className="relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-orange-600 font-extrabold text-white shadow-[0_4px_12px_rgba(245,158,11,0.25)] flex items-center justify-center rounded-xl [backface-visibility:hidden]">
              C
            </div>
            <div className="absolute inset-0 bg-sidebar-primary text-primary-foreground flex items-center justify-center rounded-xl [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-md border-2 border-primary/20">
              <ArrowLeft className="size-4.5" />
            </div>
          </div>
        </div>

        <div className="leading-tight">
          <div className="font-extrabold tracking-tight text-[13px] text-sidebar-foreground group-hover:text-amber-500 transition-colors duration-300">
            CRIPTON
          </div>
          <div className="text-[9px] uppercase tracking-[0.25em] font-bold text-amber-500">
            Gate Pass
          </div>
        </div>
      </Link>

      <nav
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        {gatePassNav.map((item) => {
          const Icon = item.icon;
          const hasSubitems = Boolean(item.subitems && item.subitems.length > 0);
          const isOpen = openMenus[item.label];
          const isActive = isNavItemActive(item);

          if (!hasSubitems) {
            if (item.comingSoon) {
              return (
                <div
                  key={item.label}
                  className="space-y-0.5 border-b border-sidebar-border/30 last:border-0 pb-1"
                >
                  <button
                    type="button"
                    onClick={() =>
                      toast.info(`${item.label} is reserved for upcoming development.`)
                    }
                    className="w-full group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[12px] text-left transition-all duration-200 font-semibold text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground cursor-pointer"
                  >
                    <Icon className="size-3.5 transition-colors duration-300 group-hover:scale-110 group-hover:text-amber-500 text-sidebar-foreground/60" />
                    <span className="flex-1 truncate" title={item.label}>
                      {item.label}
                    </span>
                  </button>
                </div>
              );
            }

            return (
              <div
                key={item.label}
                className="space-y-0.5 border-b border-sidebar-border/30 last:border-0 pb-1"
              >
                <Link
                  to={item.to as any}
                  className={[
                    "w-full group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[12px] text-left transition-all duration-200 font-semibold",
                    isActive
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-500 font-bold shadow-2xs"
                      : "text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                  ].join(" ")}
                >
                  <Icon
                    className={[
                      "size-3.5 transition-colors duration-300 group-hover:scale-110 group-hover:text-amber-500",
                      isActive ? "text-amber-500 font-black" : "text-sidebar-foreground/60",
                    ].join(" ")}
                  />
                  <span className="flex-1 truncate" title={item.label}>
                    {item.label}
                  </span>
                </Link>
              </div>
            );
          }

          return (
            <div
              key={item.label}
              className="space-y-0.5 border-b border-sidebar-border/30 last:border-0 pb-1"
            >
              <button
                type="button"
                onClick={(e) => toggleMenu(item.label, e)}
                className="w-full group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[12px] text-left transition-all duration-200 font-semibold cursor-pointer text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              >
                <Icon className="size-3.5 transition-colors duration-300 group-hover:scale-110 group-hover:text-amber-500 text-sidebar-foreground/60" />
                <span className="flex-1 truncate" title={item.label}>
                  {item.label}
                </span>
                {isOpen ? (
                  <ChevronDown className="size-3.5 text-sidebar-foreground/45 transition-transform duration-300 rotate-180" />
                ) : (
                  <ChevronRight className="size-3.5 text-sidebar-foreground/45 transition-transform duration-300" />
                )}
              </button>
              <div
                className={[
                  "overflow-hidden transition-all duration-300 space-y-0.5 pl-3.5 bg-sidebar-accent/25 rounded-xl",
                  isOpen ? "max-h-[400px] opacity-100 py-1.5 mt-0.5" : "max-h-0 opacity-0",
                ].join(" ")}
              >
                {item.subitems!.map((sub) => {
                  const LeafIcon = sub.icon || File;
                  return (
                    <button
                      key={sub.label}
                      type="button"
                      onClick={() =>
                        toast.info(`${sub.label} is reserved for upcoming development.`)
                      }
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground transition-all duration-150 text-left cursor-pointer"
                    >
                      <LeafIcon className="size-3 shrink-0 text-sidebar-foreground/45" />
                      <span className="truncate" title={sub.label}>
                        {sub.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border/60 space-y-1 bg-sidebar-accent/15">
        <button
          type="button"
          onClick={() => toast.info("Gate Pass settings will be added in a future phase.")}
          className="w-full group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-semibold text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground transition-all text-left cursor-pointer"
        >
          <Settings className="size-3.5 transition-transform duration-300 group-hover:rotate-45" />{" "}
          Settings
        </button>
        <Link
          to="/gate-pass-requisition"
          className="group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-semibold text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground transition-all"
        >
          <LifeBuoy className="size-3.5 transition-transform duration-300 group-hover:scale-110" />{" "}
          Help &amp; Support
        </Link>
        <button
          onClick={() => {
            if (typeof window !== "undefined") {
              localStorage.removeItem("cripton_logged_in_strict");
              window.location.href = "/login";
            }
          }}
          className="w-full group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-semibold text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground transition-all text-left cursor-pointer"
        >
          <LogOut className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 text-rose-500" />
          <span className="text-rose-500/90 group-hover:text-rose-500 transition-colors">
            Log Out
          </span>
        </button>
        <div className="mt-3 mx-1 p-3 rounded-xl bg-sidebar-accent/50 border border-sidebar-border hover:border-sidebar-border/80 transition-all duration-300">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="size-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 grid place-items-center text-[10px] font-bold text-white shadow-sm">
                RAS
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-success border-2 border-sidebar shadow-[0_0_6px_var(--success)]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-sidebar-foreground truncate">
                Ruhul Amin Saikot
              </div>
              <div className="text-[9px] text-sidebar-foreground/60 truncate font-semibold">
                Gate Pass Coordinator
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
