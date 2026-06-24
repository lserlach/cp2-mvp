"use client";

import { useWizardFields } from "@/hooks/use-wizard-store";
import { useDeal, useDealCalls, useDealMessages } from "@/hooks/use-deal-store-data";
import type { Call } from "@/types";
import { CALL_TYPE_LABELS } from "@/types";
import { formatDateTime, formatDuration } from "@/lib/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Phone, ChatsCircle } from "@phosphor-icons/react";

export function StepSources() {
  const { dealId, includedCalls, includedMessages, setField } = useWizardFields((s) => ({
    dealId: s.dealId,
    includedCalls: s.includedCalls,
    includedMessages: s.includedMessages,
    setField: s.setField,
  }));
  const calls = useDealCalls(dealId);
  const messages = useDealMessages(dealId);
  const deal = useDeal(dealId);

  const toggleCall = (callId: string) => {
    const next = includedCalls.includes(callId)
      ? includedCalls.filter((id) => id !== callId)
      : [...includedCalls, callId];
    setField("includedCalls", next);
  };

  if (!dealId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Источники данных</CardTitle>
          <CardDescription>Создание КП без привязки к сделке — шаг пропущен</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Источники для AI</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Выберите материалы по сделке «{deal?.projectName}» для анализа
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Phone className="size-5 text-[var(--accent-blue)]" />
            <CardTitle className="text-base">Звонки</CardTitle>
          </div>
          <CardDescription>Транскрипции и заметки с созвонов</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {calls.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">Нет звонков по этой сделке</p>
          ) : (
            calls.map((call: Call) => (
              <label
                key={call.id}
                className="flex cursor-pointer items-start gap-3 app-item p-3 transition-colors hover:bg-[var(--accent-light)]/50"
              >
                <Checkbox
                  checked={includedCalls.includes(call.id)}
                  onCheckedChange={() => toggleCall(call.id)}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-[var(--text-primary)]">{call.title}</span>
                    <Badge variant="outline" className="text-xs">
                      {CALL_TYPE_LABELS[call.type]}
                    </Badge>
                    {call.analysis && (
                      <Badge className="bg-[var(--success-bg)] text-[var(--success)]">Обработан</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {formatDateTime(call.date)} · {formatDuration(call.durationMinutes)}
                  </p>
                </div>
              </label>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <ChatsCircle className="size-5 text-[var(--accent-blue)]" />
            <CardTitle className="text-base">Переписка</CardTitle>
          </div>
          <CardDescription>Сообщения из мессенджеров ({messages.length})</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Checkbox
              id="include-messages"
              checked={includedMessages}
              onCheckedChange={(v) => setField("includedMessages", Boolean(v))}
            />
            <Label htmlFor="include-messages" className="cursor-pointer text-sm">
              Включить переписку в анализ
            </Label>
          </div>
          {messages.length > 0 && (
            <p className="mt-3 rounded-[var(--radius-control)] bg-[var(--bg-app)] p-3 text-xs text-[var(--text-secondary)]">
              Последнее: {messages[messages.length - 1]?.text.slice(0, 120)}
              {(messages[messages.length - 1]?.text.length ?? 0) > 120 ? "…" : ""}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
