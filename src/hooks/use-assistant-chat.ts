"use client";

import { useEffect, useMemo } from "react";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { answerProjectQuestion } from "@/lib/ai/simulator";
import { useAssistantStore } from "@/stores/assistant-store";
import { EMPTY_ARRAY } from "@/lib/store-selectors";
import type { AIChatMessage } from "@/types";

export function useAssistantChat() {
  const chats = useAssistantStore((s) => s.chats);
  const activeChatId = useAssistantStore((s) => s.activeChatId);
  const createChat = useAssistantStore((s) => s.createChat);
  const setActiveChat = useAssistantStore((s) => s.setActiveChat);
  const addChatMessage = useAssistantStore((s) => s.addChatMessage);
  const { loading, status, run, cancel } = useAIGeneration();

  const resolvedChatId = activeChatId ?? chats[0]?.id ?? null;

  useEffect(() => {
    if (!activeChatId && chats[0]) {
      setActiveChat(chats[0].id);
    }
  }, [activeChatId, chats, setActiveChat]);

  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === resolvedChatId),
    [chats, resolvedChatId]
  );

  const messages = activeChat?.messages ?? (EMPTY_ARRAY as AIChatMessage[]);

  const handleSend = async (text: string) => {
    if (!resolvedChatId) {
      const chatId = createChat();
      addChatMessage(chatId, { role: "user", content: text });

      await run(async (signal) => {
        await new Promise((r) => setTimeout(r, 1200));
        if (signal.aborted) throw new DOMException("Aborted", "AbortError");
        const answer = answerProjectQuestion(text, []);
        addChatMessage(chatId, {
          role: "assistant",
          content: answer.text,
          sources: answer.sources,
        });
        return answer;
      }, 1200);
      return;
    }

    const history = [...messages, { role: "user" as const, content: text }];
    addChatMessage(resolvedChatId, { role: "user", content: text });

    await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1200));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const answer = answerProjectQuestion(text, history);
      addChatMessage(resolvedChatId, {
        role: "assistant",
        content: answer.text,
        sources: answer.sources,
      });
      return answer;
    }, 1200);
  };

  return {
    chats,
    activeChatId: resolvedChatId,
    activeChat,
    messages,
    createChat,
    setActiveChat,
    handleSend,
    loading,
    status,
    cancel,
  };
}
