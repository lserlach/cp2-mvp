"use client";

import { useState } from "react";
import { PaperPlaneRight } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Deal, MessageChannel } from "@/types";
import { branding } from "@/config/branding";
import { useDealsStore } from "@/stores/deals-store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface DealManualMessageComposerProps {
  deal: Deal;
  channel: MessageChannel;
  onSent?: () => void;
}

export function DealManualMessageComposer({
  deal,
  channel,
  onSent,
}: DealManualMessageComposerProps) {
  const addMessage = useDealsStore((s) => s.addMessage);
  const [text, setText] = useState("");

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    addMessage({
      dealId: deal.id,
      author: branding.user.name,
      isClient: false,
      channel,
      text: trimmed,
      createdAt: new Date().toISOString(),
      read: true,
    });

    setText("");
    toast.success("Сообщение отправлено");
    onSent?.();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="shrink-0 border-t border-[var(--border-custom)]/60 bg-[var(--base-blue)] px-3 py-3 md:px-4">
      <div className="flex items-end gap-2">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          placeholder="Напишите сообщение вручную..."
          className="min-h-[44px] max-h-32 flex-1 resize-none"
        />
        <Button
          type="button"
          size="icon"
          className="size-10 shrink-0"
          disabled={!text.trim()}
          aria-label="Отправить сообщение"
          onClick={handleSend}
        >
          <PaperPlaneRight size={18} />
        </Button>
      </div>
    </div>
  );
}
