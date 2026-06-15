"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { PaperPlaneRight, Robot, User } from "@phosphor-icons/react";
import type { AIChatMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AILoader } from "@/components/shared/ai-loader";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface AIChatProps {
  messages: AIChatMessage[];
  onSend: (text: string) => void | Promise<void>;
  loading?: boolean;
  status?: string | null;
  onCancel?: () => void;
  placeholder?: string;
  quickPrompts?: string[];
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  expanded?: boolean;
  initialInput?: string;
}

export function AIChat({
  messages,
  onSend,
  loading = false,
  status,
  onCancel,
  placeholder = "Задайте вопрос по сделке...",
  quickPrompts = [],
  emptyTitle = "Начните диалог",
  emptyDescription = "Спросите AI о сделке, бюджете, сроках или следующих шагах",
  className,
  expanded = false,
  initialInput,
}: AIChatProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialInput) setInput(initialInput);
  }, [initialInput]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    await onSend(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className={cn("app-panel flex flex-col", className)}>
      <ScrollArea
        className={cn("flex-1 p-4", expanded ? "min-h-0" : "min-h-[320px] max-h-[480px]")}
      >
        {messages.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Robot size={40} className="text-[var(--accent-blue)] mb-3" />
            <p className="font-medium text-[var(--text-primary)]">{emptyTitle}</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-sm">{emptyDescription}</p>
            {quickPrompts.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {quickPrompts.map((prompt) => (
                  <Button
                    key={prompt}
                    variant="outline"
                    onClick={() => void onSend(prompt)}
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "")}
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    msg.role === "user" ? "bg-[var(--accent-light)] text-[var(--accent-blue)]" : "bg-gray-100 text-[var(--text-secondary)]"
                  )}
                >
                  {msg.role === "user" ? <User size={16} /> : <Robot size={16} />}
                </div>
                <div className={cn("flex-1 max-w-[85%]", msg.role === "user" ? "text-right" : "")}>
                  <div
                    className={cn(
                      "inline-block rounded-lg px-3 py-2 text-sm text-left whitespace-pre-wrap",
                      msg.role === "user"
                        ? "bg-[var(--accent-blue)] text-white"
                        : "bg-[var(--accent-light)]/50 text-[var(--text-primary)]"
                    )}
                  >
                    {msg.content}
                  </div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {msg.sources.map((src) => (
                        <Link
                          key={src.href}
                          href={src.href}
                          className="text-xs text-[var(--accent-blue)] hover:underline"
                        >
                          {src.label}
                        </Link>
                      ))}
                    </div>
                  )}
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{formatDateTime(msg.createdAt)}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="py-2">
                <AILoader status={status ?? null} onCancel={onCancel} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </ScrollArea>

      {messages.length > 0 && quickPrompts.length > 0 && !loading && (
        <div className="flex flex-wrap justify-center gap-2 border-t border-[var(--border-custom)] px-4 py-2">
          {quickPrompts.map((prompt) => (
            <Button key={prompt} variant="ghost" onClick={() => void onSend(prompt)}>
              {prompt}
            </Button>
          ))}
        </div>
      )}

      <div className="border-t border-[var(--border-custom)] p-4">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={2}
            disabled={loading}
            className="min-h-[60px] resize-none"
          />
          <Button onClick={() => void handleSend()} disabled={loading || !input.trim()} className="shrink-0 self-end">
            <PaperPlaneRight size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
