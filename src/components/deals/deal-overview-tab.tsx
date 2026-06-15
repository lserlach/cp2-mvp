"use client";

import { useMemo } from "react";
import { ArrowsClockwise, Sparkle, X } from "@phosphor-icons/react";
import type { Deal } from "@/types";
import { useDealsStore } from "@/stores/deals-store";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { analyzeDeal } from "@/lib/ai/simulator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AILoader } from "@/components/shared/ai-loader";
import { formatDate } from "@/lib/format";

interface DealOverviewTabProps {
  deal: Deal;
  compact?: boolean;
}

export function DealOverviewTab({ deal, compact = false }: DealOverviewTabProps) {
  const summaries = useDealsStore((s) => s.summaries);
  const missingInfoItems = useDealsStore((s) => s.missingInfo);
  const summary = useMemo(() => summaries.find((s) => s.dealId === deal.id), [summaries, deal.id]);
  const missingInfo = useMemo(
    () => missingInfoItems.filter((m) => m.dealId === deal.id && !m.hidden),
    [missingInfoItems, deal.id]
  );
  const updateSummary = useDealsStore((s) => s.updateSummary);
  const toggleMissingInfo = useDealsStore((s) => s.toggleMissingInfo);
  const hideMissingInfo = useDealsStore((s) => s.hideMissingInfo);
  const { loading, status, run, cancel } = useAIGeneration();

  const handleAnalyze = async () => {
    await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1800));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const result = analyzeDeal(deal.id);
      updateSummary(deal.id, result);
      return result;
    }, 1800);
  };

  if (!compact) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkle size={18} className="text-[var(--accent-blue)]" />
            AI-сводка по сделке
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => void handleAnalyze()} disabled={loading}>
            <ArrowsClockwise size={16} className="mr-1" />
            Обновить
          </Button>
        </CardHeader>
        <CardContent>
          {loading && <AILoader status={status} onCancel={cancel} />}
          {!loading && summary && (
            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-[var(--text-secondary)]">Что хочет клиент</p>
                <p className="mt-1">{summary.clientWants}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)]">Тип проекта</p>
                <p className="mt-1">{summary.projectType}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)]">Функционал</p>
                <p className="mt-1">{summary.mainFunctionality}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)]">Формат работы</p>
                <p className="mt-1">{summary.workFormat}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)]">Бюджет (ориентир)</p>
                <p className="mt-1">{summary.budgetHint}</p>
              </div>
              <div>
                <p className="text-[var(--text-secondary)]">Сроки</p>
                <p className="mt-1">{summary.timelineHint}</p>
              </div>
              {summary.objections.length > 0 && (
                <div className="sm:col-span-2">
                  <p className="text-[var(--text-secondary)]">Возражения</p>
                  <ul className="mt-1 list-disc pl-4">
                    {summary.objections.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="sm:col-span-2">
                <p className="text-[var(--text-secondary)]">Следующий шаг</p>
                <p className="mt-1 font-medium">{summary.nextStep}</p>
              </div>
              <p className="sm:col-span-2 text-xs text-[var(--text-secondary)]">
                Обновлено: {formatDate(summary.updatedAt)}
              </p>
            </div>
          )}
          {!loading && !summary && (
            <div className="py-6 text-center">
              <p className="mb-3 text-sm text-[var(--text-secondary)]">Сводка ещё не создана</p>
              <Button onClick={() => void handleAnalyze()}>Создать AI-сводку</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {missingInfo.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Недостающая информация</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {missingInfo.map((item) => (
              <div key={item.id} className="flex items-start gap-3 rounded-lg bg-[var(--base-blue)] p-3">
                <Checkbox checked={item.checked} onCheckedChange={() => toggleMissingInfo(item.id)} />
                <span
                  className={`flex-1 text-sm ${item.checked ? "line-through text-[var(--text-secondary)]" : ""}`}
                >
                  {item.text}
                </span>
                <Button variant="ghost" size="icon" onClick={() => hideMissingInfo(item.id)}>
                  <X size={14} />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
