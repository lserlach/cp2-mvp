"use client";

import { useMemo, useState } from "react";
import { Plus } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Deal, TaskCategory } from "@/types";
import {
  TASK_CATEGORIES,
  TASK_CATEGORY_LABELS,
  TASK_CATEGORY_QUICK_TAGS,
  formatTaskLabel,
  isScheduledCallTask,
  taskCategoryToType,
} from "@/types";
import { branding } from "@/config/branding";
import { useTasksStore } from "@/stores/tasks-store";
import { TaskTypeIcon } from "@/components/dashboard/task-type-icon";
import { TaskDateTimePicker } from "@/components/deals/task-datetime-picker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildScheduleIso,
  defaultTaskScheduleValue,
  formatScheduleDetailLabel,
  type TaskScheduleValue,
} from "@/lib/task-schedule";

interface DealCreateTaskFormProps {
  deal: Deal;
  onCreated?: () => void;
  defaultCategory?: TaskCategory;
}

export function DealCreateTaskForm({
  deal,
  onCreated,
  defaultCategory = "contact",
}: DealCreateTaskFormProps) {
  const createTask = useTasksStore((s) => s.createTask);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>(defaultCategory);
  const [isPreliminary, setIsPreliminary] = useState(defaultCategory === "call");
  const [schedule, setSchedule] = useState<TaskScheduleValue>(defaultTaskScheduleValue);

  const taskType = taskCategoryToType(category);
  const isCallTask = isScheduledCallTask(taskType);
  const canSubmit = title.trim().length > 0 && schedule.date;
  const previewLabel = title.trim()
    ? formatTaskLabel(taskType, title.trim(), { isPreliminary: isCallTask ? isPreliminary : undefined })
    : null;
  const quickTags = useMemo(() => TASK_CATEGORY_QUICK_TAGS[category], [category]);
  const scheduleLabel = formatScheduleDetailLabel(schedule);

  const resetForm = () => {
    setTitle("");
    setCategory(defaultCategory);
    setIsPreliminary(defaultCategory === "call");
    setSchedule(defaultTaskScheduleValue());
  };

  const handleCategoryChange = (value: TaskCategory) => {
    setCategory(value);
    setIsPreliminary(value === "call");
  };

  const handleSubmit = () => {
    if (!canSubmit) return;

    createTask({
      dealId: deal.id,
      type: taskType,
      clientName: deal.clientName,
      projectName: deal.projectName,
      title: title.trim(),
      dueDate: buildScheduleIso(schedule),
      durationMinutes: schedule.allDay ? undefined : schedule.durationMinutes,
      isPreliminary: isCallTask ? isPreliminary : undefined,
      responsible: branding.user.name,
      priority: "medium",
      status: "pending",
    });

    resetForm();
    setOpen(false);
    toast.success("Задача создана");
    onCreated?.();
  };

  if (!open) {
    return (
      <Button type="button" size="sm" className="w-full" onClick={() => setOpen(true)}>
        <Plus size={16} className="mr-2" />
        Создать задачу
      </Button>
    );
  }

  return (
    <div className="space-y-2">
      {previewLabel ? (
        <article className="rounded-[var(--radius-control)] border border-[var(--border-custom)]/60 bg-[var(--base-blue)]/35 px-3 py-2.5">
          <div className="flex items-start gap-2">
            <TaskTypeIcon type={taskType} size={16} isPreliminary={isCallTask ? isPreliminary : undefined} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug text-[var(--text-primary)]">{previewLabel}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{scheduleLabel}</p>
            </div>
          </div>
        </article>
      ) : null}

      <div className="space-y-3 app-surface-tinted rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-[var(--accent-light)]/25 p-3">
        <div className="space-y-1.5">
          <Label>Тип задачи</Label>
          <Select value={category} onValueChange={(value) => value && handleCategoryChange(value as TaskCategory)}>
            <SelectTrigger className="w-full">
              <span className="flex items-center gap-2">
                <TaskTypeIcon type={taskType} size={16} isPreliminary={isCallTask ? isPreliminary : undefined} />
                <SelectValue>{TASK_CATEGORY_LABELS[category]}</SelectValue>
              </span>
            </SelectTrigger>
            <SelectContent>
              {TASK_CATEGORIES.map((item) => (
                <SelectItem key={item} value={item}>
                  <span className="flex items-center gap-2">
                    <TaskTypeIcon type={taskCategoryToType(item)} size={16} />
                    {TASK_CATEGORY_LABELS[item]}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isCallTask ? (
          <label className="flex cursor-pointer items-center gap-2">
            <Checkbox
              checked={isPreliminary}
              onCheckedChange={(checked) => setIsPreliminary(checked === true)}
            />
            <span className="text-sm text-[var(--text-primary)]">Предварительно</span>
          </label>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor={`task-title-${deal.id}`}>Название</Label>
          <Input
            id={`task-title-${deal.id}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Введите название задачи"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {quickTags.map((item) => (
            <Button key={item} type="button" variant="ghost" size="sm" onClick={() => setTitle(item)}>
              {item}
            </Button>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label>Срок</Label>
          <TaskDateTimePicker value={schedule} onChange={setSchedule} />
        </div>

        <div className="flex gap-2">
          <Button type="button" className="flex-1" disabled={!canSubmit} onClick={handleSubmit}>
            Создать
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetForm();
              setOpen(false);
            }}
          >
            Отмена
          </Button>
        </div>
      </div>
    </div>
  );
}
