import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FileClock,
  Logs,
  Settings,
  TrendingUp,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

type SidebarProps = {
  className?: string;
};

type SidebarItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  exact?: boolean;
};

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", to: "/", icon: BarChart3, exact: true },
  { label: "Trade", to: "/trade", icon: TrendingUp },
  { label: "Orders", to: "/orders", icon: FileClock },
  { label: "Logs", to: "/logs", icon: Logs },
  { label: "Settings", to: "/settings", icon: Settings },
];

export function Sidebar({ className }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-white/10 bg-card/75 px-3 py-4 backdrop-blur-2xl transition-[width,padding] duration-300",
        collapsed ? "w-24" : "w-72",
        className,
      )}
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <div
          className={cn(
            "flex min-w-0 items-center gap-3 overflow-hidden px-2 transition-all duration-300",
            collapsed && "justify-center px-0",
          )}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-primary/[0.14] shadow-[0_12px_40px_rgba(0,255,178,0.12)]">
            <TrendingUp className="h-6 w-6 text-primary transition-transform duration-300 group-hover:scale-110" />
          </div>
          <div
            className={cn(
              "min-w-0 transition-all duration-300",
              collapsed ? "w-0 opacity-0" : "w-auto opacity-100",
            )}
          >
            <p className="truncate text-xs uppercase tracking-[0.32em] text-primary/80">
              Terminal
            </p>
            <h2 className="truncate text-base font-semibold">Futures Panel</h2>
          </div>
        </div>

        <button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-muted-foreground transition hover:border-primary/20 hover:bg-white/[0.08] hover:text-foreground xl:inline-flex"
          onClick={() => setCollapsed((current) => !current)}
          type="button"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4 transition-transform duration-300" />
          ) : (
            <ChevronLeft className="h-4 w-4 transition-transform duration-300" />
          )}
        </button>
      </div>

      <div className="mb-4 h-px bg-white/10" />

      <nav className="flex-1 space-y-2">
        <p
          className={cn(
            "px-3 text-xs uppercase tracking-[0.22em] text-muted-foreground transition-opacity duration-300",
            collapsed && "px-0 text-center opacity-0 xl:hidden",
          )}
        >
          Navigation
        </p>

        {sidebarItems.map((item) => (
          <NavLink
            key={item.label}
            end={item.exact}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3 py-3 text-sm transition-all duration-300",
                collapsed ? "justify-center xl:px-0" : "justify-start",
                isActive
                  ? "border-primary/20 bg-primary/[0.12] text-primary shadow-[0_12px_36px_rgba(0,255,178,0.12)]"
                  : "border-transparent text-muted-foreground hover:border-white/10 hover:bg-white/[0.04] hover:text-foreground",
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "absolute inset-y-2 left-0 w-1 rounded-r-full bg-primary transition-all duration-300",
                    isActive ? "opacity-100" : "opacity-0 group-hover:opacity-60",
                  )}
                />
                <item.icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-all duration-300",
                    isActive
                      ? "scale-110 text-primary"
                      : "text-muted-foreground group-hover:scale-110 group-hover:text-foreground",
                  )}
                />
                <span
                  className={cn(
                    "truncate font-medium transition-all duration-300",
                    collapsed ? "w-0 opacity-0 xl:hidden" : "w-auto opacity-100",
                  )}
                >
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div
        className={cn(
          "mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-4 transition-all duration-300",
          collapsed && "xl:px-3",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p
              className={cn(
                "font-medium transition-all duration-300",
                collapsed && "xl:text-center",
              )}
            >
              Testnet
            </p>
            <p
              className={cn(
                "text-xs text-muted-foreground transition-all duration-300",
                collapsed && "xl:hidden",
              )}
            >
              Mobile responsive workspace
            </p>
          </div>
          <span className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_16px_rgba(34,197,94,0.9)]" />
        </div>
      </div>
    </aside>
  );
}
