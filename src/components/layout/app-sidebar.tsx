"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Briefcase,
  FileText,
  Robot,
  Books,
  Gear,
  SidebarSimple,
} from "@phosphor-icons/react";
import { branding } from "@/config/branding";
import { mainNavigation } from "@/config/navigation";
import { useAppStore } from "@/stores/app-store";
import { useTasksStore } from "@/stores/tasks-store";
import { useDealsStore } from "@/stores/deals-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const iconMap = {
  House,
  Briefcase,
  FileText,
  Robot,
  Books,
  Gear,
};

export function AppSidebar() {
  const pathname = usePathname();
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const setCollapsed = useAppStore((s) => s.setSidebarCollapsed);
  const tasks = useTasksStore((s) => s.tasks);
  const deals = useDealsStore((s) => s.deals);
  const pendingTasks = tasks.filter((t) => t.status === "pending" || t.status === "in_progress").length;
  const unreadDeals = deals.filter((d) => d.hasUnreadMessage).length;

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-[var(--border-custom)] bg-[var(--bg-surface)] transition-all duration-200",
        collapsed ? "w-[72px]" : "w-[240px]"
      )}
    >
      <nav className="flex-1 overflow-y-auto p-3 pt-4 space-y-1">
        {mainNavigation.map((item) => {
          const Icon = iconMap[item.iconName];
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const badge =
            item.href === "/deals" ? unreadDeals :
            item.href === "/dashboard" ? pendingTasks : 0;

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
              {!collapsed && badge > 0 && (
                <span className="rounded-full bg-[image:var(--gradient-button)] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {badge}
                </span>
              )}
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
