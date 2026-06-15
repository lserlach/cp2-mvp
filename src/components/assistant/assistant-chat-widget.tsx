"use client";

import { useEffect, useState } from "react";
import { ArrowsIn, ArrowsOut, Plus, Robot, X } from "@phosphor-icons/react";
import { useAssistantChat } from "@/hooks/use-assistant-chat";
import { useAssistantStore } from "@/stores/assistant-store";
import { AIChat } from "@/components/assistant/ai-chat";
import { AssistantWorkspace } from "@/components/assistant/assistant-workspace";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const QUICK_PROMPTS = [
  "Сколько активных сделок?",
  "Кому нужно ответить?",
  "Кратко по воронке",
];

export function AssistantChatWidget() {
  const widgetOpen = useAssistantStore((s) => s.widgetOpen);
  const setWidgetOpen = useAssistantStore((s) => s.setWidgetOpen);
  const [fullscreen, setFullscreen] = useState(false);
  const [draftInput, setDraftInput] = useState<string | undefined>();
  const {
    chats,
    activeChatId,
    activeChat,
    messages,
    createChat,
    setActiveChat,
    handleSend,
    loading,
    status,
    cancel,
  } = useAssistantChat();

  useEffect(() => {
    if (!widgetOpen) return;
    const draft = useAssistantStore.getState().consumeWidgetDraftInput();
    if (draft) setDraftInput(draft);
  }, [widgetOpen]);

  const closeAssistant = () => {
    setWidgetOpen(false);
    setFullscreen(false);
    setDraftInput(undefined);
  };

  const openAssistant = () => {
    setWidgetOpen(true);
  };

  const toggleFullscreen = () => {
    setFullscreen((value) => !value);
    setWidgetOpen(true);
  };

  return (
    <>
      {fullscreen && widgetOpen ? (
        <div className="fixed inset-0 z-[60] flex flex-col bg-[var(--bg-main)]">
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--border-custom)] bg-white px-6 py-4 shadow-[var(--shadow-header)]">
            <div className="flex items-center gap-3">
              <Robot size={24} weight="fill" className="text-[var(--accent-blue)]" />
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">AI-ассистент</h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Чаты с доступом ко всему контексту проекта
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
                onClick={() => setFullscreen(false)}
                aria-label="Свернуть в виджет"
              >
                <ArrowsIn size={18} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
                onClick={closeAssistant}
                aria-label="Закрыть"
              >
                <X size={18} />
              </Button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden p-4 md:p-6">
            <AssistantWorkspace className="h-full" />
          </div>
        </div>
      ) : null}

      {widgetOpen && !fullscreen ? (
        <div className="fixed bottom-24 right-6 z-50 flex w-[min(400px,calc(100vw-3rem))] flex-col overflow-hidden rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-white shadow-[var(--shadow-button)]">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-custom)] bg-[var(--accent-light)]/40 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Robot size={22} weight="fill" className="shrink-0 text-[var(--accent-blue)]" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {activeChat?.title ?? "AI-ассистент"}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">Контекст всего проекта</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={createChat}
                aria-label="Новый чат"
              >
                <Plus size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={toggleFullscreen}
                aria-label="Открыть на весь экран"
              >
                <ArrowsOut size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={closeAssistant}
                aria-label="Закрыть"
              >
                <X size={16} />
              </Button>
            </div>
          </div>

          {chats.length > 1 ? (
            <div className="border-b border-[var(--border-custom)] px-4 py-2">
              <Select value={activeChatId ?? ""} onValueChange={(value) => value && setActiveChat(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Выберите чат" />
                </SelectTrigger>
                <SelectContent>
                  {chats.map((chat) => (
                    <SelectItem key={chat.id} value={chat.id}>
                      {chat.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <AIChat
            messages={messages}
            onSend={handleSend}
            loading={loading}
            status={status}
            onCancel={cancel}
            quickPrompts={QUICK_PROMPTS}
            placeholder="Спросите про воронку, сделки, переписки или КП..."
            emptyTitle="Новый чат"
            emptyDescription="AI видит все сделки, переписки, звонки и КП проекта"
            initialInput={draftInput}
            className="border-0 shadow-none"
          />
        </div>
      ) : null}

      {!fullscreen ? (
        <button
          type="button"
          onClick={() => (widgetOpen ? closeAssistant() : openAssistant())}
          className={cn(
            "fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-[var(--accent-blue)] text-white shadow-[var(--shadow-button)] transition-transform hover:scale-105 hover:bg-[var(--accent-blue-hover)]",
            widgetOpen && "ring-2 ring-[var(--accent-blue)]/30"
          )}
          aria-label={widgetOpen ? "Свернуть AI-ассистент" : "Открыть AI-ассистент"}
        >
          {widgetOpen ? <X size={24} weight="bold" /> : <Robot size={26} weight="fill" />}
        </button>
      ) : null}
    </>
  );
}
