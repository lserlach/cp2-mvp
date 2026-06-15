"use client";

import { useState } from "react";
import { Copy, Sparkle } from "@phosphor-icons/react";
import { REPLY_GOALS } from "@/types";
import { useAIGeneration } from "@/hooks/use-ai-generation";
import { generateClientReply } from "@/lib/ai/simulator";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AILoader } from "@/components/shared/ai-loader";

interface ReplyDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dealId: string;
  messageText?: string;
  clientName?: string;
}

export function ReplyDrawer({ open, onOpenChange, dealId, messageText, clientName }: ReplyDrawerProps) {
  const [goal, setGoal] = useState("answer");
  const [length, setLength] = useState<"short" | "standard" | "detailed">("standard");
  const [context, setContext] = useState(messageText ?? "");
  const [reply, setReply] = useState("");
  const { loading, status, run, cancel } = useAIGeneration();

  const handleGenerate = async () => {
    const result = await run(async (signal) => {
      await new Promise((r) => setTimeout(r, 1500));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      return generateClientReply({
        dealId,
        goal,
        length,
        messageText: context || messageText,
      });
    });
    if (result) setReply(result);
  };

  const handleCopy = () => {
    void navigator.clipboard.writeText(reply);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent className="sm:max-w-lg h-full max-h-screen rounded-none">
        <DrawerHeader>
          <DrawerTitle className="flex items-center gap-2">
            <Sparkle size={20} className="text-[var(--accent-blue)]" />
            Генерация ответа клиенту
          </DrawerTitle>
          <DrawerDescription>
            {clientName ? `Ответ для ${clientName}` : "AI подготовит ответ на основе контекста сделки"}
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4 space-y-4">
          <div className="space-y-2">
            <Label>Цель ответа</Label>
            <Select value={goal} onValueChange={(v) => v && setGoal(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPLY_GOALS.map((g) => (
                  <SelectItem key={g.id} value={g.id}>{g.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Длина</Label>
            <Select value={length} onValueChange={(v) => v && setLength(v as typeof length)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="short">Короткий</SelectItem>
                <SelectItem value="standard">Стандартный</SelectItem>
                <SelectItem value="detailed">Развёрнутый</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Контекст / сообщение клиента</Label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              rows={4}
              placeholder="Вставьте сообщение клиента или дополнительный контекст..."
            />
          </div>

          {loading && <AILoader status={status} onCancel={cancel} />}

          {reply && !loading && (
            <div className="space-y-2">
              <Label>Готовый ответ</Label>
              <Textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={8} />
            </div>
          )}
        </div>

        <DrawerFooter className="flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Закрыть</Button>
          {reply && (
            <Button variant="outline" onClick={handleCopy}>
              <Copy size={16} className="mr-2" />
              Копировать
            </Button>
          )}
          <Button onClick={() => void handleGenerate()} disabled={loading}>
            <Sparkle size={16} className="mr-2" />
            {reply ? "Перегенерировать" : "Сгенерировать"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
