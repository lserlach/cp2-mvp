"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { CallType } from "@/types";
import { CALL_TYPE_LABELS } from "@/types";
import { useCallsStore } from "@/stores/calls-store";
import { useDeal } from "@/hooks/use-deal-store-data";
import { processCallTranscript } from "@/lib/calls/process-call";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AddCallModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dealId: string;
  defaultTitle?: string;
  onAdded?: (callId: string) => void;
}

export function AddCallModal({ open, onOpenChange, dealId, defaultTitle, onAdded }: AddCallModalProps) {
  const addCall = useCallsStore((s) => s.addCall);
  const deal = useDeal(dealId);
  const [title, setTitle] = useState(defaultTitle ? `Звонок: ${defaultTitle}` : "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [type, setType] = useState<CallType>("project_discussion");
  const [videoUrl, setVideoUrl] = useState("");
  const [notionUrl, setNotionUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setTitle(defaultTitle ? `Звонок: ${defaultTitle}` : "");
    setVideoUrl("");
    setNotionUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitting(true);

    const callId = addCall({
      dealId,
      title: title || "Новый звонок",
      date: new Date(date).toISOString(),
      participants: [deal?.responsible ?? "Менеджер"],
      durationMinutes: 30,
      type,
      videoUrl: videoUrl.trim(),
      notionUrl: notionUrl.trim(),
    });

    onOpenChange(false);
    resetForm();
    onAdded?.(callId);

    const toastId = toast.loading("Загружаем транскрипт и анализируем звонок…");
    try {
      await processCallTranscript(callId);
      toast.success("Звонок добавлен. Повестка сгенерирована — отправьте клиенту, когда будете готовы.", { id: toastId });
    } catch {
      toast.error("Не удалось обработать транскрипт", { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Добавить звонок</DialogTitle>
        </DialogHeader>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="call-title">Название</Label>
            <Input id="call-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="call-date">Дата и время</Label>
            <Input id="call-date" type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>Тип звонка</Label>
            <Select value={type} onValueChange={(v) => v && setType(v as CallType)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CALL_TYPE_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="call-video">Ссылка на запись (Google Drive)</Label>
            <Input
              id="call-video"
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://drive.google.com/... или любой текст для теста"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="call-notion">Ссылка на транскрипт (Notion)</Label>
            <Input
              id="call-notion"
              type="text"
              value={notionUrl}
              onChange={(e) => setNotionUrl(e.target.value)}
              placeholder="https://notion.so/... или любой текст для теста"
            />
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            После сохранения сервис загрузит транскрипт из Notion и извлечёт ключевую информацию. Повестку для клиента можно будет отправить в чат вручную.
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Отмена
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Обработка…" : "Добавить и обработать"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
