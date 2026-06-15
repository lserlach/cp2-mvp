"use client";

import { useEffect, useMemo, useState } from "react";
import type { AIChatMessage, Deal } from "@/types";
import { EMPTY_ARRAY } from "@/lib/store-selectors";
import { useAssistantStore } from "@/stores/assistant-store";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { answerDealQuestion } from "@/lib/ai/simulator";
import { AIChat } from "@/components/assistant/ai-chat";

const QUICK_PROMPTS = [
  "Какая стоимость обсуждалась?",
  "Какие сроки?",
  "Что обещали клиенту?",
  "Когда пинговать?",
  "Какой формат работы?",
];

interface DealAssistantTabProps {
  deal: Deal;
}

export function DealAssistantTab({ deal }: DealAssistantTabProps) {
  const dealChats = useAssistantStore((s) => s.dealChats);
  const messages = useMemo(
    () => dealChats[deal.id] ?? (EMPTY_ARRAY as AIChatMessage[]),
    [dealChats, deal.id]
  );
  const addDealMessage = useAssistantStore((s) => s.addDealMessage);
  const { loading, status, run, cancel } = useAIGeneration();
  const [draftInput, setDraftInput] = useState<string | undefined>();

  useEffect(() => {
    const draft = useAssistantStore.getState().consumeDealDraftInput(deal.id);
    if (draft) setDraftInput(draft);
  }, [deal.id]);

  const handleSend = async (text: string) => {
    addDealMessage(deal.id, { role: "user", content: text });

    await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1200));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const answer = answerDealQuestion(deal.id, text);
      addDealMessage(deal.id, {
        role: "assistant",
        content: answer.text,
        sources: answer.sources,
      });
      return answer;
    }, 1200);
  };

  return (
    <div className="mx-auto flex h-full min-h-0 w-full flex-col">
      <div className="mb-4 text-center">
        <h3 className="font-medium">AI-ассистент по сделке</h3>
        <p className="text-sm text-[var(--text-secondary)]">
          Задавайте вопросы о {deal.projectName}
          {deal.clientName ? ` (${deal.clientName})` : ""}
        </p>
      </div>
      <AIChat
        messages={messages}
        onSend={handleSend}
        loading={loading}
        status={status}
        onCancel={cancel}
        quickPrompts={QUICK_PROMPTS}
        placeholder="Спросите о бюджете, сроках, обещаниях..."
        emptyTitle="Спросите AI о сделке"
        emptyDescription="AI использует переписку, звонки и КП для ответов"
        initialInput={draftInput}
        expanded
        className="min-h-0 flex-1"
      />
    </div>
  );
}
