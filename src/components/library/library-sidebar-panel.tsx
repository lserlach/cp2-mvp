"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  CaretDoubleLeft,
  CaretDoubleRight,
  CaretDown,
  CaretRight,
  CreditCard,
  FileText,
  ImageSquare,
  SquaresFour,
  Stack,
  Users,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAppStore } from "@/stores/app-store";
import { cn } from "@/lib/utils";
import {
  CONTENT_BLOCK_NAV_ITEMS,
  isContentBlockLibraryPath,
} from "@/lib/library/content-block-routes";

export type LibrarySectionKey =
  | "employees"
  | "stages"
  | "templates"
  | "payments"
  | "cases"
  | "media";

export const LIBRARY_TAB_LABELS: Record<LibrarySectionKey, string> = {
  employees: "Сотрудники",
  stages: "Этапы",
  templates: "Шаблоны",
  payments: "Графики оплаты",
  cases: "Кейсы",
  media: "Иконки и изображения",
};

const NAV_ITEMS: { id: LibrarySectionKey; href: string; label: string; icon: ReactNode }[] = [
  { id: "employees", href: "/library/employees", label: LIBRARY_TAB_LABELS.employees, icon: <Users size={20} /> },
  { id: "stages", href: "/library/stages", label: LIBRARY_TAB_LABELS.stages, icon: <Stack size={20} /> },
  { id: "templates", href: "/library/templates", label: LIBRARY_TAB_LABELS.templates, icon: <FileText size={20} /> },
  { id: "payments", href: "/library/payments", label: LIBRARY_TAB_LABELS.payments, icon: <CreditCard size={20} /> },
  { id: "cases", href: "/library/cases", label: LIBRARY_TAB_LABELS.cases, icon: <Briefcase size={20} /> },
  { id: "media", href: "/library/media", label: LIBRARY_TAB_LABELS.media, icon: <ImageSquare size={20} /> },
];

function isNavItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const collapsedTooltipClassName =
  "border border-[var(--border-custom)] bg-white px-2 py-1 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-soft)] [&>svg]:hidden";

interface SidebarNavLinkProps {
  href: string;
  label: string;
  active: boolean;
  collapsed: boolean;
  icon: ReactNode;
}

function SidebarNavLink({ href, label, active, collapsed, icon }: SidebarNavLinkProps) {
  const linkClassName = cn(
    "relative flex w-full items-center rounded-[var(--radius-control)] text-left transition-colors",
    collapsed ? "size-10 justify-center p-0" : "gap-3 px-3 py-2.5 text-sm",
    active
      ? "bg-[var(--accent-light)] font-medium text-[var(--accent-blue)]"
      : "text-[var(--text-primary)] hover:bg-[var(--base-blue)]"
  );

  if (!collapsed) {
    return (
      <Link href={href} aria-label={label} aria-current={active ? "page" : undefined} className={linkClassName}>
        {icon}
        <span className="flex-1 leading-snug">{label}</span>
      </Link>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link href={href} aria-label={label} aria-current={active ? "page" : undefined} className={linkClassName} />
        }
      >
        {icon}
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className={collapsedTooltipClassName}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function LibrarySidebarPanel() {
  const pathname = usePathname();
  const collapsed = useAppStore((s) => s.librarySidebarCollapsed);
  const setCollapsed = useAppStore((s) => s.setLibrarySidebarCollapsed);
  const [blocksExpanded, setBlocksExpanded] = useState(false);
  const [blocksFlyoutOpen, setBlocksFlyoutOpen] = useState(false);
  const contentBlocksActive = isContentBlockLibraryPath(pathname);
  const showBlocksExpanded = blocksExpanded || contentBlocksActive;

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
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <SidebarNavLink
                key={item.id}
                href={item.href}
                label={item.label}
                active={active}
                collapsed={collapsed}
                icon={item.icon}
              />
            );
          })}

          <div className={cn("mt-1", collapsed && "flex w-full justify-center")}>
            {collapsed ? (
              <Popover open={blocksFlyoutOpen} onOpenChange={setBlocksFlyoutOpen}>
                <Tooltip>
                  <TooltipTrigger
                    disabled={blocksFlyoutOpen}
                    render={
                      <PopoverTrigger
                        type="button"
                        aria-label="Контент-блоки"
                        aria-expanded={blocksFlyoutOpen}
                        className={cn(
                          "flex size-10 items-center justify-center rounded-[var(--radius-control)] transition-colors",
                          contentBlocksActive
                            ? "bg-[var(--accent-light)] text-[var(--accent-blue)]"
                            : "text-[var(--text-primary)] hover:bg-[var(--base-blue)]"
                        )}
                      />
                    }
                  >
                    <SquaresFour size={20} />
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={8} className={collapsedTooltipClassName}>
                    Контент-блоки
                  </TooltipContent>
                </Tooltip>
                <PopoverContent side="right" align="start" sideOffset={8} className="w-56 gap-0 p-0">
                  <div className="border-b border-[var(--border-custom)] px-3 py-2.5">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">Контент-блоки</p>
                  </div>
                  <div className="flex flex-col gap-0.5 p-1">
                    {CONTENT_BLOCK_NAV_ITEMS.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.type}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setBlocksFlyoutOpen(false)}
                          className={cn(
                            "rounded-[var(--radius-control)] px-2.5 py-2 text-xs leading-snug transition-colors",
                            active
                              ? "bg-[var(--accent-light)] font-medium text-[var(--accent-blue)]"
                              : "text-[var(--text-secondary)] hover:bg-[var(--base-blue)] hover:text-[var(--text-primary)]"
                          )}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            ) : (
              <div className="w-full">
                <button
                  type="button"
                  onClick={() => setBlocksExpanded((value) => !value)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-[var(--radius-control)] px-3 py-2.5 text-sm transition-colors",
                    contentBlocksActive
                      ? "bg-[var(--accent-light)] font-medium text-[var(--accent-blue)]"
                      : "text-[var(--text-primary)] hover:bg-[var(--base-blue)]"
                  )}
                >
                  <SquaresFour size={20} className="shrink-0" />
                  <span className="flex-1 text-left leading-snug">Контент-блоки</span>
                  {showBlocksExpanded ? <CaretDown size={14} className="shrink-0" /> : <CaretRight size={14} className="shrink-0" />}
                </button>

                {showBlocksExpanded ? (
                  <div className="ml-3 mt-1 flex flex-col gap-0.5 border-l border-[var(--border-custom)] pl-2">
                    {CONTENT_BLOCK_NAV_ITEMS.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.type}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "rounded-[var(--radius-control)] px-2.5 py-2 text-xs leading-snug transition-colors",
                            active
                              ? "bg-[var(--accent-light)] font-medium text-[var(--accent-blue)]"
                              : "text-[var(--text-secondary)] hover:bg-[var(--base-blue)] hover:text-[var(--text-primary)]"
                          )}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </nav>
    </aside>
  );
}
