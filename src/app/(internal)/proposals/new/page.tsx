"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useWizardStore } from "@/stores/proposal-wizard-store";
import { ProposalWizard } from "@/components/proposals/wizard/proposal-wizard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkle, PencilSimple, Robot, HandPalm } from "@phosphor-icons/react";

function NewProposalContent() {
  const searchParams = useSearchParams();
  const dealId = searchParams.get("dealId");
  const mode = useWizardStore((s) => s.mode);
  const initWizard = useWizardStore((s) => s.initWizard);
  const [started, setStarted] = useState(false);

  const handleStart = (selectedMode: "auto" | "manual") => {
    initWizard(dealId, selectedMode);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Создание КП</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Выберите способ создания коммерческого предложения
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-[var(--border-custom)] transition-colors hover:border-[var(--accent-blue)]">
            <CardHeader>
              <div className="flex size-12 items-center justify-center rounded-full bg-[var(--accent-light)]">
                <Robot className="size-6 text-[var(--accent-blue)]" />
              </div>
              <CardTitle className="mt-3">Автоматически</CardTitle>
              <CardDescription>
                AI проанализирует звонки и переписку, сгенерирует структуру и тексты
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
                <li className="flex items-center gap-2">
                  <Sparkle className="size-4 text-[var(--accent-blue)]" />
                  Анализ источников
                </li>
                <li className="flex items-center gap-2">
                  <Sparkle className="size-4 text-[var(--accent-blue)]" />
                  Генерация этапов и цены
                </li>
              </ul>
              <Button className="mt-4 w-full" onClick={() => handleStart("auto")}>
                Начать с AI
              </Button>
            </CardContent>
          </Card>

          <Card className="border-[var(--border-custom)] transition-colors hover:border-[var(--accent-blue)]">
            <CardHeader>
              <div className="flex size-12 items-center justify-center rounded-full bg-[var(--bg-app)]">
                <HandPalm className="size-6 text-[var(--text-primary)]" />
              </div>
              <CardTitle className="mt-3">Вручную</CardTitle>
              <CardDescription>
                Самостоятельно настройте структуру, этапы и содержание без AI-анализа
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
                <li className="flex items-center gap-2">
                  <PencilSimple className="size-4" />
                  Полный контроль
                </li>
                <li className="flex items-center gap-2">
                  <PencilSimple className="size-4" />
                  Без привязки к сделке
                </li>
              </ul>
              <Button variant="outline" className="mt-4 w-full" onClick={() => handleStart("manual")}>
                Начать вручную
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
      <div className="shrink-0">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Мастер создания КП</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Режим: {mode === "auto" ? "Автоматический" : "Ручной"}
        </p>
      </div>
      <ProposalWizard dealId={dealId} />
    </div>
  );
}

export default function NewProposalPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[var(--text-secondary)]">Загрузка...</div>}>
      <NewProposalContent />
    </Suspense>
  );
}
