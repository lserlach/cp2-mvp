"use client";

import { useEffect } from "react";
import { useWizardFields } from "@/hooks/use-wizard-store";
import { useDeal } from "@/hooks/use-deal-store-data";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { generateAnalysisFacts } from "@/lib/ai/simulator";
import { FACT_BADGE_LABELS } from "@/types";
import { AILoader } from "@/components/shared/ai-loader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkle, ArrowsClockwise } from "@phosphor-icons/react";
import { formatDealOptionLabel } from "@/lib/deal-display";

const BADGE_STYLES: Record<string, string> = {
  confirmed: "bg-[var(--success-bg)] text-[var(--success)]",
  from_call: "bg-[var(--accent-light)] text-[var(--accent-blue)]",
  from_message: "bg-[var(--accent-light)] text-[var(--accent-blue)]",
  ai_assumption: "bg-[var(--warning-bg)] text-[var(--warning)]",
  needs_clarification: "bg-[var(--error-bg)] text-[var(--error)]",
};

export function StepAIAnalysis() {
  const { dealId, analysisFacts, setField } = useWizardFields((s) => ({
    dealId: s.dealId,
    analysisFacts: s.analysisFacts,
    setField: s.setField,
  }));
  const deal = useDeal(dealId);
  const { loading, status, run, cancel } = useAIGeneration();

  const runAnalysis = async () => {
    if (!dealId) return;
    await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1800));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const facts = generateAnalysisFacts(dealId);
      setField("analysisFacts", facts);
      return facts;
    }, 1800);
  };

  useEffect(() => {
    if (dealId && analysisFacts.length === 0 && !loading) {
      void runAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealId]);

  if (!dealId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>AI-анализ</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[var(--text-secondary)]">Шаг недоступен без привязки к сделке</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">AI-анализ сделки</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {deal ? formatDealOptionLabel(deal) : "—"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void runAnalysis()} disabled={loading}>
          <ArrowsClockwise className="size-4" />
          Обновить
        </Button>
      </div>

      {loading && <AILoader status={status} onCancel={cancel} />}

      {!loading && analysisFacts.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {analysisFacts.map((fact) => (
            <Card key={fact.id} className="border-[var(--border-custom)]">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">{fact.field}</span>
                  <Badge className={BADGE_STYLES[fact.badge] ?? ""} variant="secondary">
                    {FACT_BADGE_LABELS[fact.badge]}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-[var(--text-primary)]">{fact.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && analysisFacts.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-10">
            <Sparkle className="size-10 text-[var(--accent-blue)]" />
            <p className="mt-3 text-sm text-[var(--text-secondary)]">Запустите анализ для формирования сводки</p>
            <Button className="mt-4" onClick={() => void runAnalysis()}>
              Запустить анализ
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
