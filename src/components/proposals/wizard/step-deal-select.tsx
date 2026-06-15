"use client";

import { useMemo, useState } from "react";
import { useDealsStore } from "@/stores/deals-store";
import { useProposalsStore } from "@/stores/proposals-store";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { formatDealOptionLabel, getDealSearchText } from "@/lib/deal-display";
import { slugify } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function StepDealSelect() {
  const deals = useDealsStore((s) => s.deals);
  const getProposalByDeal = useProposalsStore((s) => s.getProposalByDeal);
  const { dealId, setField } = useWizardFields((s) => ({
    dealId: s.dealId,
    setField: s.setField,
  }));
  const [search, setSearch] = useState("");

  const filteredDeals = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...deals]
      .filter((deal) => !query || getDealSearchText(deal).toLowerCase().includes(query))
      .sort((a, b) => b.lastContactAt.localeCompare(a.lastContactAt));
  }, [deals, search]);

  const selectDeal = (id: string) => {
    const deal = deals.find((d) => d.id === id);
    setField("dealId", id);
    if (deal?.projectName) {
      setField("slug", slugify(deal.projectName));
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-6">
      <div className="shrink-0">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Выбор сделки</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          AI использует звонки и переписку выбранной сделки для генерации КП
        </p>
      </div>

      <Input
        className="shrink-0"
        placeholder="Поиск по названию или клиенту..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
        {filteredDeals.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--text-secondary)]">Сделки не найдены</p>
        ) : (
          filteredDeals.map((deal) => {
            const hasProposal = Boolean(getProposalByDeal(deal.id));
            const isSelected = dealId === deal.id;

            return (
              <button
                key={deal.id}
                type="button"
                onClick={() => selectDeal(deal.id)}
                className={cn(
                  "flex w-full items-start justify-between gap-3 rounded-[var(--radius-control)] border px-4 py-3 text-left transition-colors",
                  isSelected
                    ? "border-[var(--accent-blue)] bg-[var(--accent-light)]"
                    : "border-[var(--border-custom)] bg-white hover:border-[var(--accent-blue)]/40"
                )}
              >
                <div className="min-w-0">
                  <p className="font-medium text-[var(--text-primary)]">{formatDealOptionLabel(deal)}</p>
                  {hasProposal && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">У сделки уже есть КП</p>
                  )}
                </div>
                <span
                  className={cn(
                    "mt-0.5 size-4 shrink-0 rounded-full border-2",
                    isSelected
                      ? "border-[var(--accent-blue)] bg-[var(--accent-blue)]"
                      : "border-[var(--border-custom)]"
                  )}
                />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
