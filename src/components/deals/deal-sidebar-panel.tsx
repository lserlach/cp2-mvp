"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowSquareOut,
  CaretDoubleLeft,
  CaretDoubleRight,
  ChatCircle,
  FileText,
  Phone,
  Robot,
  Sparkle,
  X,
} from "@phosphor-icons/react";
import type { Deal } from "@/types";
import { DealStatusPicker } from "@/components/deals/deal-status-picker";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DealDetailTab } from "@/components/deals/deal-detail-view";

interface DealSidebarPanelProps {
  deal: Deal;
  activeTab: DealDetailTab;
  onTabChange: (tab: DealDetailTab) => void;
  showBackLink?: boolean;
  onClose?: () => void;
  callsCount?: number;
  unreadCount?: number;
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-2.5">
      <p className="text-xs text-[var(--text-secondary)]">{label}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

const EMPTY_VALUE = "—";

function orDash(value?: string | null): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : EMPTY_VALUE;
}

function InfoText({ value }: { value: string }) {
  const isEmpty = value === EMPTY_VALUE;
  return (
    <p
      className={cn(
        "text-sm font-medium",
        isEmpty ? "text-[var(--text-secondary)]" : "text-[var(--text-primary)]"
      )}
    >
      {value}
    </p>
  );
}

export function DealSidebarPanel({
  deal,
  activeTab,
  onTabChange,
  showBackLink = true,
  onClose,
  callsCount = 0,
  unreadCount = 0,
}: DealSidebarPanelProps) {
  const collapsed = useAppStore((s) => s.dealSidebarCollapsed);
  const setCollapsed = useAppStore((s) => s.setDealSidebarCollapsed);
  const [hoveredTab, setHoveredTab] = useState<DealDetailTab | null>(null);

  const navItems: { id: DealDetailTab; label: string; icon: ReactNode; badge?: number }[] = [
    { id: "messages", label: "Переписка", icon: <ChatCircle size={20} />, badge: unreadCount || undefined },
    { id: "calls", label: "Звонки", icon: <Phone size={20} />, badge: callsCount || undefined },
    { id: "proposal", label: "КП", icon: <FileText size={20} /> },
    { id: "assistant", label: "AI", icon: <Robot size={20} /> },
    { id: "overview", label: "AI-сводка", icon: <Sparkle size={20} /> },
  ];

  const budgetLabel =
    deal.budgetCalculated && deal.budget != null ? formatCurrency(deal.budget) : EMPTY_VALUE;

  const toggleCollapsed = () => setCollapsed(!collapsed);

  return (
    <aside
      className={cn(
        "flex h-full min-h-0 shrink-0 flex-col overflow-hidden rounded-[var(--radius-card)] bg-white transition-[width] duration-200",
        collapsed ? "w-[72px]" : "w-[340px]"
      )}
    >
      <div className={cn("flex shrink-0 items-center border-b border-[var(--border-custom)]/60 p-2", collapsed ? "justify-center" : "justify-between gap-2 px-3")}>
        {!collapsed && showBackLink ? (
          <Link
            href="/deals"
            className="inline-flex min-w-0 items-center gap-1 truncate text-sm text-[var(--text-secondary)] hover:text-[var(--accent-blue)]"
          >
            <ArrowLeft size={16} className="shrink-0" />
            <span className="truncate">Все сделки</span>
          </Link>
        ) : !collapsed && onClose ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="shrink-0"
            onClick={onClose}
            aria-label="Закрыть"
          >
            <X size={18} />
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={cn("shrink-0", collapsed && "size-9")}
          aria-label={collapsed ? "Развернуть панель сделки" : "Свернуть панель сделки"}
          onClick={toggleCollapsed}
        >
          {collapsed ? <CaretDoubleRight size={18} /> : <CaretDoubleLeft size={18} />}
        </Button>
      </div>

      {!collapsed ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-3">
          <div>
            <h1 className="text-lg font-semibold leading-snug text-[var(--text-primary)]">
              {orDash(deal.projectName)}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{orDash(deal.clientName)}</p>
          </div>

          <div className="mt-4 divide-y divide-[var(--border-custom)]/60">
            <InfoRow label="Статус">
              <DealStatusPicker dealId={deal.id} status={deal.status} />
            </InfoRow>
            <InfoRow label="Источник">
              <InfoText value={orDash(deal.source)} />
            </InfoRow>
            <InfoRow label="Бюджет">
              <InfoText value={budgetLabel} />
            </InfoRow>
            <InfoRow label="Сделка">
              {deal.amoUrl?.trim() ? (
                <a
                  href={deal.amoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-blue)] hover:underline"
                >
                  Открыть в AmoCRM
                  <ArrowSquareOut size={14} />
                </a>
              ) : (
                <InfoText value={EMPTY_VALUE} />
              )}
            </InfoRow>
            <InfoRow label="КП">
              {deal.proposalId ? (
                <Link
                  href={`/proposals/${deal.proposalId}/edit`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-blue)] hover:underline"
                >
                  Открыть КП
                  <FileText size={14} />
                </Link>
              ) : (
                <InfoText value={EMPTY_VALUE} />
              )}
            </InfoRow>
          </div>
        </div>
      ) : (
        <div className="min-h-0 flex-1" />
      )}

      <div className="shrink-0 border-t border-[var(--border-custom)]/60 p-2">
        <div className={cn("flex flex-col gap-1", collapsed && "items-center")}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              onClick={() => onTabChange(item.id)}
              onMouseEnter={() => setHoveredTab(item.id)}
              onMouseLeave={() => setHoveredTab(null)}
              className={cn(
                "relative flex w-full items-center rounded-[var(--radius-control)] text-left transition-colors",
                collapsed ? "size-10 justify-center p-0" : "gap-3 px-3 py-2.5 text-base",
                activeTab === item.id
                  ? "bg-[var(--accent-light)] font-medium text-[var(--accent-blue)]"
                  : "text-[var(--text-primary)] hover:bg-[var(--base-blue)]"
              )}
            >
              {item.icon}
              {!collapsed ? <span className="flex-1">{item.label}</span> : null}
              {!collapsed && item.badge !== undefined && item.badge > 0 ? (
                <span className="rounded-full bg-[var(--error)] px-2 py-0.5 text-xs text-white">
                  {item.badge}
                </span>
              ) : null}
              {collapsed && item.badge !== undefined && item.badge > 0 ? (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-[var(--error)]" />
              ) : null}
              {collapsed && hoveredTab === item.id ? (
                <span className="pointer-events-none absolute left-full z-20 ml-2 whitespace-nowrap rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-white px-2 py-1 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-soft)]">
                  {item.label}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
