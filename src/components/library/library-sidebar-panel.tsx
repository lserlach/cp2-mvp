"use client";

import { useState, type ReactNode } from "react";
import {
  Briefcase,
  CaretDoubleLeft,
  CaretDoubleRight,
  CreditCard,
  FileText,
  SquaresFour,
  Stack,
  Users,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";
import { cn } from "@/lib/utils";

export type LibraryTabKey =
  | "employees"
  | "stages"
  | "templates"
  | "payments"
  | "cases"
  | "blocks";

export const LIBRARY_TAB_LABELS: Record<LibraryTabKey, string> = {
  employees: "Сотрудники",
  stages: "Этапы",
  templates: "Шаблоны",
  payments: "Графики оплаты",
  cases: "Кейсы",
  blocks: "Контент-блоки",
};

const NAV_ITEMS: { id: LibraryTabKey; label: string; icon: ReactNode }[] = [
  { id: "employees", label: LIBRARY_TAB_LABELS.employees, icon: <Users size={20} /> },
  { id: "stages", label: LIBRARY_TAB_LABELS.stages, icon: <Stack size={20} /> },
  { id: "templates", label: LIBRARY_TAB_LABELS.templates, icon: <FileText size={20} /> },
  { id: "payments", label: LIBRARY_TAB_LABELS.payments, icon: <CreditCard size={20} /> },
  { id: "cases", label: LIBRARY_TAB_LABELS.cases, icon: <Briefcase size={20} /> },
  { id: "blocks", label: LIBRARY_TAB_LABELS.blocks, icon: <SquaresFour size={20} /> },
];

interface LibrarySidebarPanelProps {
  activeTab: LibraryTabKey;
  onTabChange: (tab: LibraryTabKey) => void;
}

export function LibrarySidebarPanel({ activeTab, onTabChange }: LibrarySidebarPanelProps) {
  const collapsed = useAppStore((s) => s.librarySidebarCollapsed);
  const setCollapsed = useAppStore((s) => s.setLibrarySidebarCollapsed);
  const [hoveredTab, setHoveredTab] = useState<LibraryTabKey | null>(null);

  return (
    <aside
      className={cn(
        "flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-r border-[var(--border-custom)]/60 bg-white transition-[width] duration-200",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center border-b border-[var(--border-custom)]/60 p-2",
          collapsed ? "justify-center" : "justify-end px-3"
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={cn("shrink-0", collapsed && "size-9")}
          aria-label={collapsed ? "Развернуть меню библиотеки" : "Свернуть меню библиотеки"}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <CaretDoubleRight size={18} /> : <CaretDoubleLeft size={18} />}
        </Button>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto p-2">
        <div className={cn("flex flex-col gap-1", collapsed && "items-center")}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              aria-current={activeTab === item.id ? "page" : undefined}
              onClick={() => onTabChange(item.id)}
              onMouseEnter={() => setHoveredTab(item.id)}
              onMouseLeave={() => setHoveredTab(null)}
              className={cn(
                "relative flex w-full items-center rounded-[var(--radius-control)] text-left transition-colors",
                collapsed ? "size-10 justify-center p-0" : "gap-3 px-3 py-2.5 text-sm",
                activeTab === item.id
                  ? "bg-[var(--accent-light)] font-medium text-[var(--accent-blue)]"
                  : "text-[var(--text-primary)] hover:bg-[var(--base-blue)]"
              )}
            >
              {item.icon}
              {!collapsed ? <span className="flex-1 leading-snug">{item.label}</span> : null}
              {collapsed && hoveredTab === item.id ? (
                <span className="pointer-events-none absolute left-full z-20 ml-2 whitespace-nowrap rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-white px-2 py-1 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-soft)]">
                  {item.label}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </nav>
    </aside>
  );
}
