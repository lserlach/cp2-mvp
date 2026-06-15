"use client";

import { useEffect, useState } from "react";
import { PaperPlaneRight, Sparkle, X } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Deal, MessageChannel } from "@/types";
import { branding } from "@/config/branding";
import { useDealsStore } from "@/stores/deals-store";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { generateClientReply, reviseClientReply } from "@/lib/ai/simulator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";

interface DealAIReplyComposerProps {
  deal: Deal;
  replyChannel: MessageChannel;
  clientMessageText: string;
  onSent: () => void;
  onDismiss: () => void;
}

export function DealAIReplyComposer({
  deal,
  replyChannel,
  clientMessageText,
  onSent,
  onDismiss,
}: DealAIReplyComposerProps) {
  const addMessage = useDealsStore((s) => s.addMessage);
  const [text, setText] = useState("");
  const [refinePrompt, setRefinePrompt] = useState("");
  const [initializing, setInitializing] = useState(true);
  const { loading, status, run, cancel } = useAIGeneration();

  useEffect(() => {
    setInitializing(true);
    setText("");
    setRefinePrompt("");

    void run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1500));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      return generateClientReply({
        dealId: deal.id,
        goal: "answer",
        length: "standard",
        messageText: clientMessageText,
      });
    }, 1500).then((result) => {
      if (result) setText(result);
      setInitializing(false);
    });

    return () => {
      cancel();
    };
  }, [cancel, clientMessageText, deal.id, run]);

  const showLoading = initializing || loading;

  const handleRegenerate = async () => {
    const result = await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1500));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      return generateClientReply({
        dealId: deal.id,
        goal: "answer",
        length: "standard",
        messageText: clientMessageText,
      });
    }, 1500);

    if (result) setText(result);
  };

  const handleRefine = async () => {
    const instruction = refinePrompt.trim();
    if (!instruction || !text.trim()) return;

    const result = await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1200));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      return reviseClientReply({
        dealId: deal.id,
        currentText: text,
        instruction,
      });
    }, 1200);

    if (result) {
      setText(result);
      setRefinePrompt("");
    }
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    addMessage({
      dealId: deal.id,
      author: branding.user.name,
      isClient: false,
      channel: replyChannel,
      text: trimmed,
      createdAt: new Date().toISOString(),
      read: true,
    });

    toast.success("Ответ отправлен клиенту");
    onSent();
  };

  const handleRefineKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleRefine();
    }
  };

  return (
    <div className="app-surface-white shrink-0 animate-in border-t border-[var(--border-custom)]/60 bg-[var(--bg-surface)] duration-300 fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-custom)]/40 px-3 py-2 md:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-blue)] text-white">
            <Sparkle size={12} weight="fill" />
          </span>
          <p className="truncate text-sm font-medium text-[var(--text-primary)]">Ответ AI</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 shrink-0 text-[var(--text-secondary)]"
          aria-label="Закрыть"
          disabled={showLoading}
          onClick={onDismiss}
        >
          <X size={16} />
        </Button>
      </div>

      <div className="space-y-3 px-3 py-3 md:px-4">
        {showLoading ? (
          <div className="rounded-[var(--radius-control)] bg-[var(--accent-light)] px-3 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {text ? "Обновляем ответ..." : "Генерируем ответ..."}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--accent-blue)]">
                  {status ?? "Запуск..."}
                </p>
                <Progress className="mt-2 h-1" value={status ? 65 : 25} />
              </div>
              <Button variant="outline" size="sm" onClick={cancel}>
                Отменить
              </Button>
            </div>
          </div>
        ) : null}

        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          disabled={showLoading && !text}
          placeholder="AI подготовит ответ здесь..."
          className="min-h-[112px] resize-none"
        />

        <div className="flex gap-2">
          <Input
            value={refinePrompt}
            onChange={(e) => setRefinePrompt(e.target.value)}
            onKeyDown={handleRefineKeyDown}
            disabled={showLoading || !text.trim()}
            placeholder="Промпт для изменения: сделай короче, добавь про сроки..."
            className="h-9 flex-1"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            disabled={showLoading || !refinePrompt.trim() || !text.trim()}
            onClick={() => void handleRefine()}
          >
            Применить
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={showLoading}
            onClick={() => void handleRegenerate()}
          >
            <Sparkle size={14} className="mr-1.5" />
            Перегенерировать
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!text.trim() || showLoading}
            onClick={handleSend}
          >
            <PaperPlaneRight size={16} className="mr-1.5" />
            Отправить клиенту
          </Button>
        </div>
      </div>
    </div>
  );
}
