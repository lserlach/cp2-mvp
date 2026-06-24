"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Books, FileText, Gear, SidebarSimple } from "@phosphor-icons/react";
import { branding } from "@/config/branding";
import { mainNavigation } from "@/config/navigation";
import { useAppStore } from "@/stores/app-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MakeDiffLogo } from "@/components/shared/makediff-logo";

const iconMap = {
  FileText,
  Books,
  Gear,
};

export function AppSidebar() {
  const pathname = usePathname();
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const setCollapsed = useAppStore((s) => s.setSidebarCollapsed);

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-[var(--border-custom)] bg-[var(--bg-surface)] transition-all duration-200",
        collapsed ? "w-[72px]" : "w-[240px]"
      )}
    >
      <div
        className={cn(
          "shrink-0 border-b border-[var(--border-custom)] p-3",
          collapsed ? "flex justify-center" : "flex items-center"
        )}
      >
        <Link
          href="/proposals"
          className={cn("flex shrink-0 items-center", collapsed && "justify-center")}
          aria-label="MakeDiff Sales Hub"
        >
          <MakeDiffLogo variant={collapsed ? "mark" : "full"} className={collapsed ? "h-5" : "h-7"} />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {mainNavigation.map((item) => {
          const Icon = iconMap[item.iconName];
          const active = pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium tracking-tight transition-all",
                active
                  ? "bg-[var(--accent-light)] text-[var(--accent-blue)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--accent-light)]/60 hover:text-[var(--text-primary)]"
              )}
            >
              <Icon size={20} weight={active ? "fill" : "regular"} className={active ? "text-[var(--accent-blue)]" : ""} />
              {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border-custom)] p-3">
        <div className={cn("flex items-center gap-3 mb-3", collapsed && "justify-center")}>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-light)] text-sm font-semibold text-[var(--accent-blue)]">
            {branding.user.initials}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)] truncate">{branding.user.name}</p>
              <p className="text-xs text-[var(--text-secondary)]">{branding.user.role}</p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-[var(--text-secondary)]"
          onClick={() => setCollapsed(!collapsed)}
        >
          <SidebarSimple size={18} />
          {!collapsed && "Свернуть"}
        </Button>
      </div>
    </aside>
  );
}
