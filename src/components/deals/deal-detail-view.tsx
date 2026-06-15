"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useDealsStore } from "@/stores/deals-store";
import { useCallsStore } from "@/stores/calls-store";
import { EmptyState } from "@/components/shared/empty-state";
import { DealSidebarPanel } from "@/components/deals/deal-sidebar-panel";
import { DealOverviewTab } from "@/components/deals/deal-overview-tab";
import { DealMessagesTab } from "@/components/deals/deal-messages-tab";
import { DealCallsTab } from "@/components/deals/deal-calls-tab";
import { DealProposalTab } from "@/components/deals/deal-proposal-tab";
import { DealAssistantTab } from "@/components/deals/deal-assistant-tab";
import { cn } from "@/lib/utils";

export const DEAL_DETAIL_TABS = ["overview", "messages", "calls", "proposal", "assistant"] as const;
export type DealDetailTab = (typeof DEAL_DETAIL_TABS)[number];

interface DealDetailViewProps {
  dealId: string;
  activeTab: DealDetailTab;
  onTabChange: (tab: DealDetailTab) => void;
  variant?: "page" | "overlay";
  showBackLink?: boolean;
  onClose?: () => void;
}

export function DealDetailView({
  dealId,
  activeTab,
  onTabChange,
  variant = "page",
  showBackLink = variant === "page",
  onClose,
}: DealDetailViewProps) {
  const deals = useDealsStore((s) => s.deals);
  const allCalls = useCallsStore((s) => s.calls);
  const allMessages = useDealsStore((s) => s.messages);

  const deal = useMemo(() => deals.find((d) => d.id === dealId), [deals, dealId]);
  const calls = useMemo(
    () => allCalls.filter((c) => c.dealId === dealId).sort((a, b) => b.date.localeCompare(a.date)),
    [allCalls, dealId]
  );
  const messages = useMemo(
    () =>
      allMessages
        .filter((m) => m.dealId === dealId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [allMessages, dealId]
  );

  const unreadCount = useMemo(() => messages.filter((m) => !m.read && m.isClient).length, [messages]);

  if (!deal) {
    return (
      <div className={cn(variant === "page" && "deal-detail-page")}>
        <EmptyState
          title="Сделка не найдена"
          description="Проверьте ссылку или вернитесь к списку сделок"
          action={
            variant === "page" ? (
              <Link href="/deals" className="text-[var(--accent-blue)] hover:underline">
                ← Все сделки
              </Link>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "deal-detail-page flex h-full min-h-0 gap-4",
        variant === "overlay" && "flex-1"
      )}
    >
      <DealSidebarPanel
        deal={deal}
        activeTab={activeTab}
        onTabChange={onTabChange}
        showBackLink={showBackLink}
        onClose={onClose}
        callsCount={calls.length}
        unreadCount={unreadCount}
      />

      <div className="app-surface-white flex min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-card)] bg-white">
        {activeTab === "messages" && <DealMessagesTab deal={deal} embedded />}
        {activeTab === "calls" ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-2 py-4 md:px-3 md:py-5">
            <DealCallsTab deal={deal} />
          </div>
        ) : activeTab === "assistant" ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-2 py-4 md:px-3 md:py-5">
            <DealAssistantTab deal={deal} />
          </div>
        ) : activeTab !== "messages" ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-2 py-4 md:px-3 md:py-5">
            {activeTab === "overview" && <DealOverviewTab deal={deal} compact />}
            {activeTab === "proposal" && <DealProposalTab deal={deal} />}
          </div>
        ) : null}
      </div>
    </div>
  );
}
