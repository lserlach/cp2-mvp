"use client";

import { useMemo, useState, type ReactElement, type ReactNode } from "react";
import {
  formatScheduleTriggerLabel,
  getTaskSchedulePresets,
  TASK_DEFAULT_DURATION_MINUTES,
  TASK_MIN_DURATION_MINUTES,
  type TaskScheduleValue,
} from "@/lib/task-schedule";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface TaskDateTimePickerProps {
  value: TaskScheduleValue;
  onChange: (next: TaskScheduleValue) => void;
  editingTaskId?: string;
  popoverSide?: "top" | "right" | "bottom" | "left";
  popoverAlign?: "start" | "center" | "end";
  trigger?: ReactNode;
}

export function TaskDateTimePicker({
  value,
  onChange,
  editingTaskId,
  popoverSide = "bottom",
  popoverAlign = "start",
  trigger,
}: TaskDateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const presets = useMemo(() => getTaskSchedulePresets(), []);

  const update = (patch: Partial<TaskScheduleValue>) => {
    onChange({ ...value, ...patch });
  };

  const applyPreset = (preset: TaskScheduleValue) => {
    onChange(preset);
    setOpen(false);
  };

  const defaultTrigger = (
    <button
      type="button"
      className="flex h-9 w-full items-center rounded-[var(--radius-control)] border border-[var(--border-custom)] bg-white px-3 text-left text-sm text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]/40"
    >
      {formatScheduleTriggerLabel(value)}
    </button>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        nativeButton={false}
        aria-label="Выбрать срок задачи"
        data-task-id={editingTaskId}
        render={(trigger ? trigger : defaultTrigger) as ReactElement}
      />
      <PopoverContent side={popoverSide} align={popoverAlign} className="w-80 gap-3 p-3">
        <div className="space-y-1.5">
          <Label htmlFor={editingTaskId ? `task-date-${editingTaskId}` : "task-date"}>Дата</Label>
          <Input
            id={editingTaskId ? `task-date-${editingTaskId}` : "task-date"}
            type="date"
            value={value.date}
            onChange={(event) => update({ date: event.target.value })}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2">
          <Checkbox
            checked={value.allDay}
            onCheckedChange={(checked) => update({ allDay: checked === true })}
          />
          <span className="text-sm text-[var(--text-primary)]">Весь день</span>
        </label>

        {!value.allDay ? (
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor={editingTaskId ? `task-time-${editingTaskId}` : "task-time"}>Время</Label>
              <Input
                id={editingTaskId ? `task-time-${editingTaskId}` : "task-time"}
                type="time"
                value={value.time}
                onChange={(event) => update({ time: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={editingTaskId ? `task-duration-${editingTaskId}` : "task-duration"}>
                Длительность, мин
              </Label>
              <Input
                id={editingTaskId ? `task-duration-${editingTaskId}` : "task-duration"}
                type="number"
                min={TASK_MIN_DURATION_MINUTES}
                step={15}
                value={value.durationMinutes}
                onChange={(event) =>
                  update({
                    durationMinutes: Math.max(
                      TASK_MIN_DURATION_MINUTES,
                      Number(event.target.value) || TASK_DEFAULT_DURATION_MINUTES
                    ),
                  })
                }
              />
            </div>
          </div>
        ) : null}

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">Быстрый выбор</p>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                variant="ghost"
                size="sm"
                className={cn("h-7 px-2 text-xs")}
                onClick={() => applyPreset(preset.value)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
