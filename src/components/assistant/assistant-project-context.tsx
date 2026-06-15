"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Briefcase, ChatCircle, FileText, Phone, Sparkle } from "@phosphor-icons/react";
import { useDealsStore } from "@/stores/deals-store";
import { useCallsStore } from "@/stores/calls-store";
import { useProposalsStore } from "@/stores/proposals-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRelative } from "@/lib/format";

export function AssistantProjectContext() {
  const deals = useDealsStore((s) => s.deals);
  const messages = useDealsStore((s) => s.messages);
  const calls = useCallsStore((s) => s.calls);
  const proposals = useProposalsStore((s) => s.proposals);

  const stats = useMemo(() => {
    const activeDeals = deals.filter((deal) => deal.status !== "won" && deal.status !== "lost");
    const unreadDeals = activeDeals.filter((deal) => deal.hasUnreadMessage);

    return {
      activeDeals,
      unreadDeals,
      totalMessages: messages.length,
      totalCalls: calls.length,
      totalProposals: proposals.length,
    };
  }, [deals, messages, calls, proposals]);

  const recentDeals = useMemo(
    () =>
      [...stats.activeDeals]
        .sort((a, b) => b.lastContactAt.localeCompare(a.lastContactAt))
        .slice(0, 4),
    [stats.activeDeals]
  );

  return (
    <Card className="flex h-full flex-col border-[var(--border-custom)]">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkle size={18} className="text-[var(--accent-blue)]" />
          Контекст проекта
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-[var(--accent-light)]/50 px-3 py-2">
            <p className="text-xs text-[var(--text-secondary)]">Активные сделки</p>
            <p className="text-lg font-semibold">{stats.activeDeals.length}</p>
          </div>
          <div className="rounded-lg bg-[var(--accent-light)]/50 px-3 py-2">
            <p className="text-xs text-[var(--text-secondary)]">Ждут ответа</p>
            <p className="text-lg font-semibold">{stats.unreadDeals.length}</p>
          </div>
          <div className="rounded-lg bg-[var(--accent-light)]/50 px-3 py-2">
            <p className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <ChatCircle size={12} />
              Сообщения
            </p>
            <p className="text-lg font-semibold">{stats.totalMessages}</p>
          </div>
          <div className="rounded-lg bg-[var(--accent-light)]/50 px-3 py-2">
            <p className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <Phone size={12} />
              Звонки
            </p>
            <p className="text-lg font-semibold">{stats.totalCalls}</p>
          </div>
        </div>

        <div>
          <p className="mb-2 flex items-center gap-1 text-sm font-medium">
            <Briefcase size={14} />
            Недавние сделки
          </p>
          <div className="space-y-2">
            {recentDeals.map((deal) => (
              <Link
                key={deal.id}
                href={`/deals/${deal.id}?tab=messages`}
                className="block rounded-lg px-2 py-1.5 text-sm hover:bg-[var(--accent-light)]/70"
              >
                <p className="truncate font-medium text-[var(--accent-blue)]">{deal.projectName}</p>
                <p className="truncate text-xs text-[var(--text-secondary)]">
                  {deal.clientName} · {formatRelative(deal.lastContactAt)}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {stats.unreadDeals.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">Нужен ответ</p>
            <div className="space-y-2">
              {stats.unreadDeals.slice(0, 3).map((deal) => (
                <Link
                  key={deal.id}
                  href={`/deals/${deal.id}?tab=messages`}
                  className="block rounded-lg bg-[var(--accent-light)]/40 px-2 py-1.5 text-xs hover:bg-[var(--accent-light)]"
                >
                  <span className="font-medium">{deal.projectName}</span>
                  <span className="text-[var(--text-secondary)]"> — {(deal.lastMessagePreview ?? "Нет сообщения").slice(0, 60)}…</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {stats.totalProposals > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1 text-sm font-medium">
              <FileText size={14} />
              КП в проекте ({stats.totalProposals})
            </p>
            <Link href="/proposals" className="text-sm text-[var(--accent-blue)] hover:underline">
              Открыть все предложения →
            </Link>
          </div>
        )}

        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          AI видит все сделки, переписки, звонки и КП. Можно спрашивать про воронку целиком или уточнять конкретный проект по названию.
        </p>
      </CardContent>
    </Card>
  );
}
