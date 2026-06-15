"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChatCircle, PaperPlaneTilt, Sparkle, User, WhatsappLogo } from "@phosphor-icons/react";
import type { Deal, MessageChannel } from "@/types";
import { useDealsStore } from "@/stores/deals-store";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { TaskTypeIcon } from "@/components/dashboard/task-type-icon";
import { DealAIReplyComposer } from "@/components/deals/deal-ai-reply-composer";
import { DealManualMessageComposer } from "@/components/deals/deal-manual-message-composer";
import { DealTasksPanel } from "@/components/deals/deal-tasks-panel";
import { resolveCompletedMessageTaskPreliminary, resolveCompletedMessageTaskType } from "@/lib/deal-tasks";
import { generateId } from "@/lib/store-utils";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const CHANNEL_LABELS: Record<MessageChannel, string> = {
  telegram: "Telegram",
  max: "MAX",
  whatsapp: "WhatsApp",
};

interface ActiveReplyDraft {
  id: string;
  clientMessageText: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function MessageAvatar({ author, isClient }: { author: string; isClient: boolean }) {
  const initials = getInitials(author);

  return (
    <div
      className={cn(
        "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full",
        isClient
          ? "bg-[color-mix(in_srgb,var(--accent-blue-muted)_45%,white)] text-[var(--accent-blue)]"
          : "bg-[var(--accent-blue)] text-white"
      )}
      aria-hidden
    >
      {initials ? (
        <span className="text-xs font-semibold">{initials}</span>
      ) : (
        <User size={18} weight={isClient ? "regular" : "fill"} />
      )}
    </div>
  );
}

function ChannelIcon({ channel }: { channel: MessageChannel }) {
  const className = "size-3";
  switch (channel) {
    case "telegram":
      return <PaperPlaneTilt className={className} weight="fill" aria-hidden />;
    case "whatsapp":
      return <WhatsappLogo className={className} weight="fill" aria-hidden />;
    case "max":
      return <ChatCircle className={className} weight="fill" aria-hidden />;
  }
}

function MessageAvatarStack({
  author,
  isClient,
  channel,
}: {
  author: string;
  isClient: boolean;
  channel: MessageChannel;
}) {
  return (
    <div className="relative shrink-0 self-start" title={CHANNEL_LABELS[channel]}>
      <MessageAvatar author={author} isClient={isClient} />
      <span
        className="absolute -bottom-0.5 -right-0.5 flex size-[18px] items-center justify-center rounded-full bg-white text-[var(--accent-blue)] shadow-[var(--shadow-header)]"
        aria-label={CHANNEL_LABELS[channel]}
      >
        <ChannelIcon channel={channel} />
      </span>
    </div>
  );
}

interface DealMessagesTabProps {
  deal: Deal;
  embedded?: boolean;
}

export function DealMessagesTab({ deal, embedded = false }: DealMessagesTabProps) {
  const allMessages = useDealsStore((s) => s.messages);
  const messages = useMemo(
    () =>
      allMessages
        .filter((m) => m.dealId === deal.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [allMessages, deal.id]
  );
  const markMessageRead = useDealsStore((s) => s.markMessageRead);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [activeReply, setActiveReply] = useState<ActiveReplyDraft | null>(null);

  const lastClientMessage = useMemo(
    () => [...messages].reverse().find((m) => m.isClient),
    [messages]
  );

  const replyChannel = lastClientMessage?.channel ?? "telegram";

  useEffect(() => {
    setActiveReply(null);
  }, [deal.id]);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }, []);

  const openReplyDraft = useCallback(
    (messageText: string, messageId?: string, read?: boolean) => {
      if (messageId && !read) markMessageRead(messageId);
      setActiveReply({
        id: generateId("reply"),
        clientMessageText: messageText,
      });
      scrollToBottom();
    },
    [markMessageRead, scrollToBottom]
  );

  const prevMessageCountRef = useRef(messages.length);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (
      messages.length > prevMessageCountRef.current &&
      lastMessage?.kind === "task_completed"
    ) {
      scrollToBottom();
    }
    prevMessageCountRef.current = messages.length;
  }, [messages, scrollToBottom]);

  const chatColumn = (
    <div className={cn("flex min-h-0 flex-1 flex-col", embedded && "min-h-0")}>
      <div className={cn(embedded ? "min-h-0 flex-1 overflow-y-auto px-3 py-4 md:px-4" : "")}>
        {messages.length === 0 ? (
            <EmptyState
              icon={<ChatCircle size={40} />}
              title="Нет сообщений"
              description="Переписка с клиентом появится здесь"
            />
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                if (msg.kind === "task_completed") {
                  const taskType = resolveCompletedMessageTaskType(deal.id, msg);
                  const taskIsPreliminary = resolveCompletedMessageTaskPreliminary(deal.id, msg);

                  return (
                    <div key={msg.id} className="flex justify-center px-2">
                      <div className="flex max-w-full items-center gap-2 rounded-[8px] bg-[color-mix(in_srgb,var(--text-primary)_4%,white)] px-4 py-2.5">
                        {taskType ? (
                          <span className="flex shrink-0 items-center justify-center">
                            <TaskTypeIcon
                              type={taskType}
                              size={14}
                              isPreliminary={taskType === "call" ? taskIsPreliminary : undefined}
                            />
                          </span>
                        ) : null}
                        <p className="truncate text-xs text-[var(--text-secondary)]">
                          {msg.text}
                          {" · "}
                          {formatDateTime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                }

                return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex w-full items-start gap-2.5",
                    msg.isClient ? "justify-start" : "justify-end"
                  )}
                >
                  {msg.isClient && (
                    <MessageAvatarStack author={msg.author} isClient={msg.isClient} channel={msg.channel} />
                  )}
                  <div
                    className={cn(
                      "min-w-0 max-w-[min(560px,78%)] rounded-[var(--radius-card)] p-4",
                      msg.isClient ? "bg-[var(--base-blue)]" : "bg-[var(--accent-light)]"
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm font-medium">{msg.author}</span>
                        {!msg.read && msg.isClient && (
                          <span className="rounded-full bg-[var(--accent-blue)] px-1.5 py-0.5 text-[10px] text-white">
                            Новое
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                        {formatDateTime(msg.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    {msg.isClient && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2"
                        onClick={() => openReplyDraft(msg.text, msg.id, msg.read)}
                      >
                        <Sparkle size={14} className="mr-1" />
                        Ответить
                      </Button>
                    )}
                  </div>
                  {!msg.isClient && (
                    <MessageAvatarStack author={msg.author} isClient={msg.isClient} channel={msg.channel} />
                  )}
                </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {activeReply ? (
          <DealAIReplyComposer
            key={activeReply.id}
            deal={deal}
            replyChannel={replyChannel}
            clientMessageText={activeReply.clientMessageText}
            onSent={() => {
              setActiveReply(null);
              scrollToBottom();
            }}
            onDismiss={() => setActiveReply(null)}
          />
        ) : null}

        <DealManualMessageComposer deal={deal} channel={replyChannel} onSent={scrollToBottom} />
    </div>
  );

  return (
    <div className={cn("flex flex-col", embedded ? "h-full min-h-0" : "space-y-4")}>
      {embedded ? (
        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">{chatColumn}</div>
          <aside className="flex w-[min(300px,32%)] shrink-0 flex-col border-l border-[var(--border-custom)]/60 p-4">
            <DealTasksPanel deal={deal} variant="chat" className="h-full" />
          </aside>
        </div>
      ) : (
        chatColumn
      )}
    </div>
  );
}
