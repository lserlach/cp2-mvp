"use client";

import { Plus, ChatCircle } from "@phosphor-icons/react";
import type { AssistantChat } from "@/types";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

interface AssistantChatListProps {
  chats: AssistantChat[];
  activeChatId: string | null;
  onSelect: (chatId: string) => void;
  onCreate: () => void;
  compact?: boolean;
}

export function AssistantChatList({
  chats,
  activeChatId,
  onSelect,
  onCreate,
  compact = false,
}: AssistantChatListProps) {
  const sortedChats = [...chats].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div className={cn("flex min-h-0 flex-col", compact ? "gap-2" : "h-full")}>
      <Button type="button" size={compact ? "sm" : "default"} className="w-full shrink-0" onClick={onCreate}>
        <Plus size={16} className="mr-2" />
        Новый чат
      </Button>

      <ScrollArea className={cn(compact ? "max-h-40" : "min-h-0 flex-1")}>
        <div className="space-y-1 pr-2">
          {sortedChats.map((chat) => {
            const preview =
              chat.messages[chat.messages.length - 1]?.content ??
              "Пустой чат — задайте любой вопрос по проекту";

            return (
              <button
                key={chat.id}
                type="button"
                onClick={() => onSelect(chat.id)}
                className={cn(
                  "w-full rounded-lg border p-3 text-left transition-colors",
                  activeChatId === chat.id
                    ? "border-[var(--accent-blue)] bg-[var(--accent-light)]"
                    : "border-transparent hover:bg-[var(--accent-light)]/70"
                )}
              >
                <div className="flex items-start gap-2">
                  <ChatCircle
                    size={16}
                    className="mt-0.5 shrink-0 text-[var(--accent-blue)]"
                    weight={activeChatId === chat.id ? "fill" : "regular"}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">{chat.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">{preview}</p>
                    <p className="mt-1 text-[10px] text-[var(--text-secondary)]">
                      {formatRelative(chat.updatedAt)}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
