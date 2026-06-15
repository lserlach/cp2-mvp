"use client";

import { ChatsCircle } from "@phosphor-icons/react";
import { useAssistantChat } from "@/hooks/use-assistant-chat";
import { AIChat } from "@/components/assistant/ai-chat";
import { AssistantChatList } from "@/components/assistant/assistant-chat-list";
import { AssistantProjectContext } from "@/components/assistant/assistant-project-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const QUICK_PROMPTS = [
  "Сколько активных сделок?",
  "Кому нужно ответить?",
  "Какие сделки без контакта больше недели?",
  "Кратко по воронке",
  "Последние звонки",
];

interface AssistantWorkspaceProps {
  className?: string;
}

export function AssistantWorkspace({ className }: AssistantWorkspaceProps) {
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

  return (
    <div className={cn("grid min-h-0 flex-1 gap-4 lg:grid-cols-12", className)}>
      <Card className="flex min-h-0 flex-col border-[var(--border-custom)] lg:col-span-3">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <ChatsCircle size={18} />
            Чаты
          </CardTitle>
        </CardHeader>
        <CardContent className="min-h-0 flex-1">
          <AssistantChatList
            chats={chats}
            activeChatId={activeChatId}
            onSelect={setActiveChat}
            onCreate={createChat}
          />
        </CardContent>
      </Card>

      <div className="flex min-h-0 flex-col lg:col-span-6">
        <div className="mb-3">
          <h3 className="font-medium text-[var(--text-primary)]">{activeChat?.title ?? "Новый чат"}</h3>
          <p className="text-sm text-[var(--text-secondary)]">
            Задавайте любые вопросы — AI использует контекст всего проекта
          </p>
        </div>
        <AIChat
          messages={messages}
          onSend={handleSend}
          loading={loading}
          status={status}
          onCancel={cancel}
          quickPrompts={QUICK_PROMPTS}
          placeholder="Спросите про воронку, сделки, переписки, звонки или КП..."
          emptyTitle="Новый чат"
          emptyDescription="Создайте чат и задайте вопрос. AI помнит историю диалога и видит все данные проекта."
          expanded
          className="min-h-0 flex-1"
        />
      </div>

      <div className="min-h-0 lg:col-span-3">
        <AssistantProjectContext />
      </div>
    </div>
  );
}
