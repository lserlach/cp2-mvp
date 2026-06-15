"use client";

import { useMemo } from "react";
import { Coins, Handshake, Target, Wallet } from "@phosphor-icons/react";
import type { Deal } from "@/types";
import { branding } from "@/config/branding";
import { calculateAssistantBonus } from "@/lib/assistant-bonus";
import { formatCurrency } from "@/lib/format";
import { StatCard } from "@/components/shared/stat-card";

interface AssistantBonusPanelProps {
  deals: Deal[];
}

const baseBlueStatCardClass =
  "base-blue-card !bg-[var(--base-blue)] border-none shadow-none hover:!border-0";
const bonusTotalCardClass = "bonus-stat-card-total shadow-none hover:!border-0";

export function AssistantBonusPanel({ deals }: AssistantBonusPanelProps) {
  const stats = useMemo(
    () =>
      calculateAssistantBonus(deals, {
        responsible: branding.user.name,
      }),
    [deals]
  );

  return (
    <div className="app-panel overflow-hidden p-4">
      <h3 className="mb-4 text-xl font-semibold text-[var(--text-primary)]">
        Бонусы за {stats.monthLabel}
      </h3>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          className={baseBlueStatCardClass}
          value={stats.qualifiedLeadsCount}
          label="Квал. лиды"
          icon={<Target size={24} />}
        />
        <StatCard
          className={baseBlueStatCardClass}
          value={stats.closedDealsCount}
          label="Закрытые сделки"
          icon={<Handshake size={24} />}
        />
        <StatCard
          className={baseBlueStatCardClass}
          value={formatCurrency(stats.closedDealsBudget)}
          label="Бюджет закрытых сделок"
          icon={<Wallet size={24} />}
        />
        <StatCard
          className={bonusTotalCardClass}
          tone="brand"
          value={formatCurrency(stats.totalBonus)}
          label="Итого бонус"
          icon={<Coins size={24} weight="fill" />}
        />
      </div>
    </div>
  );
}
