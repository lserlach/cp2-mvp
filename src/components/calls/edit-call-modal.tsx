"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Call, CallType } from "@/types";
import { CALL_TYPE_LABELS } from "@/types";
import { useCallsStore } from "@/stores/calls-store";
import { useTasksStore } from "@/stores/tasks-store";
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

interface EditCallModalProps {
  call: Call | null;
  onOpenChange: (open: boolean) => void;
}

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function EditCallModal({ call, onOpenChange }: EditCallModalProps) {
  const updateCall = useCallsStore((s) => s.updateCall);
  const updateTask = useTasksStore((s) => s.updateTask);
  const getTask = useTasksStore((s) => s.getTask);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState<CallType>("project_discussion");
  const [videoUrl, setVideoUrl] = useState("");
  const [notionUrl, setNotionUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!call) return;
    const linkedTask = call.taskId ? getTask(call.taskId) : undefined;
    setTitle(linkedTask?.title ?? call.title);
    setDate(toDatetimeLocalValue(call.date));
    setType(call.type);
    setVideoUrl(call.videoUrl ?? "");
    setNotionUrl(call.notionUrl ?? "");
  }, [call, getTask]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!call) return;

    setSubmitting(true);
    const nextDate = new Date(date).toISOString();
    const nextTitle = title.trim() || call.title;

    updateCall(call.id, {
      title: nextTitle,
      date: nextDate,
      type,
      videoUrl: videoUrl.trim(),
      notionUrl: notionUrl.trim(),
    });

    if (call.taskId) {
      const linkedTask = getTask(call.taskId);
      if (linkedTask?.type === "call") {
        updateTask(call.taskId, {
          title: nextTitle,
          dueDate: nextDate,
        });
      }
    }

    toast.success("Данные звонка обновлены");
    onOpenChange(false);
    setSubmitting(false);
  };

  return (
    <Dialog open={!!call} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Редактировать звонок</DialogTitle>
        </DialogHeader>
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-call-title">Название</Label>
            <Input
              id="edit-call-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-call-date">Дата и время</Label>
            <Input
              id="edit-call-date"
              type="datetime-local"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Тип звонка</Label>
            <Select value={type} onValueChange={(value) => value && setType(value as CallType)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CALL_TYPE_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-call-video">Ссылка на запись (Google Drive)</Label>
            <Input
              id="edit-call-video"
              type="text"
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              placeholder="https://drive.google.com/... или любой текст для теста"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-call-notion">Ссылка на транскрипт (Notion)</Label>
            <Input
              id="edit-call-notion"
              type="text"
              value={notionUrl}
              onChange={(event) => setNotionUrl(event.target.value)}
              placeholder="https://notion.so/... или любой текст для теста"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Отмена
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Сохранение…" : "Сохранить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
