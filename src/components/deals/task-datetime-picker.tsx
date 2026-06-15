"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ru } from "date-fns/locale";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { Task } from "@/types";
import { formatTaskLabel } from "@/types";
import { DEMO_REFERENCE_DATE } from "@/config/demo-date";
import { useTasksStore } from "@/stores/tasks-store";
import { TaskTypeIcon } from "@/components/dashboard/task-type-icon";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  TASK_SCHEDULE_END_HOUR,
  TASK_SCHEDULE_START_HOUR,
  addMinutesToTimeString,
  buildRangeFromDrag,
  formatScheduleTriggerLabel,
  getTaskDurationMinutes,
  getTaskSchedulePresets,
  getTimelinePosition,
  isTaskAllDay,
  minutesToTimelineY,
  durationToTimelineHeight,
  snapTimelineMinutes,
  timelineYToMinutes,
  timeStringToMinutes,
  type TaskScheduleValue,
} from "@/lib/task-schedule";
import { cn } from "@/lib/utils";

const DEMO_TODAY = parseISO(DEMO_REFERENCE_DATE);
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const HOUR_HEIGHT = 52;

interface TaskDateTimePickerProps {
  value: TaskScheduleValue;
  onChange: (value: TaskScheduleValue) => void;
  /** When set, highlights this task on the timeline instead of a separate selection overlay. */
  editingTaskId?: string;
  trigger?: ReactNode;
  popoverSide?: "top" | "bottom" | "left" | "right";
  popoverAlign?: "start" | "center" | "end";
}

function getEditingTimelinePosition(
  value: TaskScheduleValue,
  dragRange: { start: number; end: number } | null,
  hourHeight: number
) {
  if (dragRange) {
    const start = Math.min(dragRange.start, dragRange.end);
    const duration = Math.max(Math.abs(dragRange.end - dragRange.start), 15);
    return {
      top: minutesToTimelineY(start, hourHeight),
      height: durationToTimelineHeight(duration, hourHeight),
    };
  }

  return {
    top: minutesToTimelineY(timeStringToMinutes(value.time), hourHeight),
    height: durationToTimelineHeight(value.durationMinutes, hourHeight),
  };
}

function DefaultScheduleTrigger({ label }: { label: string }) {
  return (
    <div className="app-field flex h-9 w-full cursor-pointer items-center px-3 text-sm transition-colors hover:bg-[var(--accent-light)]/20">
      <span className="truncate font-medium text-[var(--text-primary)]">{label}</span>
    </div>
  );
}

function TaskBlock({ task, allDay = false, highlighted = false }: { task: Task; allDay?: boolean; highlighted?: boolean }) {
  const label = formatTaskLabel(task.type, task.title);

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-1 truncate rounded-[var(--radius-control)] px-2 py-1 text-[11px]",
        allDay ? "bg-[var(--accent-light)]" : highlighted ? "bg-transparent" : "bg-white"
      )}
    >
      <TaskTypeIcon type={task.type} size={11} isPreliminary={task.isPreliminary} />
      <span className="truncate text-[var(--text-primary)]">{label}</span>
    </div>
  );
}

export function TaskDateTimePicker({
  value,
  onChange,
  editingTaskId,
  trigger,
  popoverSide = "top",
  popoverAlign = "start",
}: TaskDateTimePickerProps) {
  const tasks = useTasksStore((s) => s.tasks);
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(parseISO(value.date)));
  const [dragRange, setDragRange] = useState<{ start: number; end: number } | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    setViewMonth(startOfMonth(parseISO(value.date)));
  }, [value.date]);

  const selectedDay = parseISO(value.date);

  const activeTasks = useMemo(
    () => tasks.filter((task) => task.status === "pending" || task.status === "in_progress"),
    [tasks]
  );

  const daysWithTasks = useMemo(() => {
    const set = new Set<string>();
    activeTasks.forEach((task) => {
      set.add(format(parseISO(task.dueDate), "yyyy-MM-dd"));
    });
    return set;
  }, [activeTasks]);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(viewMonth);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [viewMonth]);

  const dayTasks = useMemo(
    () => activeTasks.filter((task) => isSameDay(parseISO(task.dueDate), selectedDay)),
    [activeTasks, selectedDay]
  );

  const allDayTasks = dayTasks.filter((task) => isTaskAllDay(task.dueDate));
  const timedTasks = dayTasks.filter((task) => !isTaskAllDay(task.dueDate));

  const totalHeight = (TASK_SCHEDULE_END_HOUR - TASK_SCHEDULE_START_HOUR) * HOUR_HEIGHT;
  const hourLabels = Array.from(
    { length: TASK_SCHEDULE_END_HOUR - TASK_SCHEDULE_START_HOUR + 1 },
    (_, index) => TASK_SCHEDULE_START_HOUR + index
  );

  const applyValue = useCallback(
    (next: TaskScheduleValue) => {
      onChange(next);
      setViewMonth(startOfMonth(parseISO(next.date)));
    },
    [onChange]
  );

  const getMinutesFromPointer = useCallback((clientY: number) => {
    const rect = timelineRef.current?.getBoundingClientRect();
    if (!rect) return TASK_SCHEDULE_START_HOUR * 60;
    const y = Math.max(0, Math.min(clientY - rect.top, totalHeight));
    return snapTimelineMinutes(timelineYToMinutes(y, HOUR_HEIGHT));
  }, [totalHeight]);

  const handleDaySelect = (day: Date) => {
    applyValue({
      ...value,
      date: format(day, "yyyy-MM-dd"),
    });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    isDraggingRef.current = true;
    const minutes = getMinutesFromPointer(event.clientY);
    setDragRange({ start: minutes, end: minutes });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !dragRange) return;
    const minutes = getMinutesFromPointer(event.clientY);
    setDragRange((current) => (current ? { ...current, end: minutes } : null));
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !dragRange) return;

    event.currentTarget.releasePointerCapture(event.pointerId);
    isDraggingRef.current = false;

    const { time, durationMinutes } = buildRangeFromDrag(dragRange.start, dragRange.end);

    applyValue({
      date: format(selectedDay, "yyyy-MM-dd"),
      allDay: false,
      time,
      durationMinutes,
    });

    setDragRange(null);
  };

  const selectionPreview = useMemo(() => {
    if (editingTaskId) return null;

    if (dragRange) {
      const start = Math.min(dragRange.start, dragRange.end);
      const duration = Math.max(Math.abs(dragRange.end - dragRange.start), 15);
      return {
        top: minutesToTimelineY(start, HOUR_HEIGHT),
        height: durationToTimelineHeight(duration, HOUR_HEIGHT),
        label: `${formatScheduleTriggerLabel({
          date: value.date,
          allDay: false,
          time: buildRangeFromDrag(dragRange.start, dragRange.end).time,
          durationMinutes: duration,
        }).split(", ").slice(1).join(", ")}`,
      };
    }

    if (!value.allDay && isSameDay(selectedDay, parseISO(value.date))) {
      return {
        top: minutesToTimelineY(timeStringToMinutes(value.time), HOUR_HEIGHT),
        height: durationToTimelineHeight(value.durationMinutes, HOUR_HEIGHT),
        label: `${value.time}–${addMinutesToTimeString(value.time, value.durationMinutes)}`,
      };
    }

    return null;
  }, [dragRange, editingTaskId, selectedDay, value]);

  const isEditingAllDay =
    Boolean(editingTaskId) && value.allDay && isSameDay(selectedDay, parseISO(value.date));

  const triggerLabel = formatScheduleTriggerLabel(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={trigger ? undefined : "w-full"}>
        {trigger ?? <DefaultScheduleTrigger label={triggerLabel} />}
      </PopoverTrigger>
      <PopoverContent
        align={popoverAlign}
        side={popoverSide}
        className="w-[min(760px,calc(100vw-2rem))] max-w-none gap-0 overflow-hidden p-0"
      >
        <div className="flex max-h-[min(460px,75vh)] min-h-[360px]">
          <aside className="w-[148px] shrink-0 overflow-y-auto border-r border-[var(--border-custom)] bg-[var(--bg-main)]">
            {getTaskSchedulePresets().map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyValue(preset.value)}
                className="block w-full border-b border-[var(--border-custom)]/60 px-3 py-2.5 text-left text-xs text-[var(--text-primary)] transition-colors hover:bg-white"
              >
                {preset.label}
              </button>
            ))}
          </aside>

          <section className="w-[248px] shrink-0 border-r border-[var(--border-custom)] p-3">
            <div className="mb-3 flex items-center justify-between">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => setViewMonth((month) => subMonths(month, 1))}
                aria-label="Предыдущий месяц"
              >
                <CaretLeft size={14} />
              </Button>
              <p className="text-sm font-medium capitalize text-[var(--text-primary)]">
                {format(viewMonth, "LLLL yyyy", { locale: ru })}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => setViewMonth((month) => addMonths(month, 1))}
                aria-label="Следующий месяц"
              >
                <CaretRight size={14} />
              </Button>
            </div>

            <div className="mb-1 grid grid-cols-7 gap-1">
              {WEEKDAYS.map((day) => (
                <div key={day} className="text-center text-[10px] text-[var(--text-secondary)]">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day) => {
                const dateKey = format(day, "yyyy-MM-dd");
                const isSelected = isSameDay(day, selectedDay);
                const isToday = isSameDay(day, DEMO_TODAY);
                const inMonth = isSameMonth(day, viewMonth);
                const hasTasks = daysWithTasks.has(dateKey);

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => handleDaySelect(day)}
                    className={cn(
                      "relative flex h-8 flex-col items-center justify-center rounded-full text-xs transition-colors",
                      !inMonth && "text-[var(--text-secondary)]/50",
                      inMonth && !isSelected && !isToday && "text-[var(--text-primary)] hover:bg-[var(--accent-light)]",
                      isToday && !isSelected && "font-semibold text-[var(--accent-blue)]",
                      isSelected && "bg-[var(--text-secondary)] text-white"
                    )}
                  >
                    {format(day, "d")}
                    {hasTasks ? (
                      <span
                        className={cn(
                          "absolute bottom-0.5 size-1 rounded-full",
                          isSelected ? "bg-white" : "bg-[var(--accent-blue)]"
                        )}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-custom)] px-3 py-2">
              <button
                type="button"
                onClick={() =>
                  applyValue({
                    date: format(selectedDay, "yyyy-MM-dd"),
                    allDay: true,
                    time: value.time,
                    durationMinutes: value.durationMinutes,
                  })
                }
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  value.allDay && isSameDay(selectedDay, parseISO(value.date))
                    ? "bg-[var(--accent-blue)] text-white"
                    : "bg-[var(--accent-light)] text-[var(--text-primary)] hover:bg-[var(--accent-light)]/80"
                )}
              >
                Весь день
              </button>
              <p className="text-xs capitalize text-[var(--text-secondary)]">
                {format(selectedDay, "EEEE, d MMM", { locale: ru })}
              </p>
            </div>

            <div className="shrink-0 border-b border-[var(--border-custom)]/60 bg-[var(--bg-main)]/50 px-3 py-2">
              <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                Весь день
              </p>
              {allDayTasks.length > 0 ? (
                <div className="space-y-1">
                  {allDayTasks.map((task) => {
                    const isEditing = task.id === editingTaskId && isEditingAllDay;

                    return (
                      <div
                        key={task.id}
                        className={cn(
                          isEditing &&
                            "rounded-[var(--radius-control)] border-2 border-[var(--accent-blue)] bg-[var(--accent-blue)]/20"
                        )}
                      >
                        <TaskBlock task={task} allDay highlighted={isEditing} />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-[var(--text-secondary)]">Нет задач на весь день</p>
              )}
            </div>

            <div className="flex min-h-0 flex-1 overflow-y-auto p-2">
              <div className="relative w-10 shrink-0" style={{ height: totalHeight }}>
                {hourLabels.slice(0, -1).map((hour) => (
                  <div
                    key={hour}
                    className="absolute right-0 text-[10px] text-[var(--text-secondary)]"
                    style={{ top: (hour - TASK_SCHEDULE_START_HOUR) * HOUR_HEIGHT - 4 }}
                  >
                    {String(hour).padStart(2, "0")}:00
                  </div>
                ))}
              </div>

              <div
                ref={timelineRef}
                className="relative min-w-0 flex-1 touch-none select-none rounded-[var(--radius-control)] bg-[var(--bg-main)]/40"
                style={{ height: totalHeight }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
              >
                {hourLabels.slice(0, -1).map((hour) => (
                  <div
                    key={hour}
                    className="pointer-events-none absolute right-0 left-0 border-t border-[var(--border-custom)]/60"
                    style={{ top: (hour - TASK_SCHEDULE_START_HOUR) * HOUR_HEIGHT }}
                  />
                ))}

                {hourLabels.slice(0, -1).map((hour) =>
                  [15, 30, 45].map((minute) => (
                    <div
                      key={`${hour}-${minute}`}
                      className="pointer-events-none absolute right-0 left-0 border-t border-dashed border-[var(--border-custom)]/30"
                      style={{
                        top: (hour - TASK_SCHEDULE_START_HOUR) * HOUR_HEIGHT + (minute / 60) * HOUR_HEIGHT,
                      }}
                    />
                  ))
                )}

                {timedTasks.map((task) => {
                  const isEditing =
                    task.id === editingTaskId &&
                    !value.allDay &&
                    isSameDay(selectedDay, parseISO(value.date));

                  const { top, height } = isEditing
                    ? getEditingTimelinePosition(value, dragRange, HOUR_HEIGHT)
                    : getTimelinePosition(
                        task.dueDate,
                        getTaskDurationMinutes(task),
                        HOUR_HEIGHT
                      );

                  return (
                    <div
                      key={task.id}
                      className={cn(
                        "pointer-events-none absolute right-1 left-1 overflow-hidden rounded-[var(--radius-control)] px-2 py-1",
                        isEditing
                          ? "border-2 border-[var(--accent-blue)] bg-[var(--accent-blue)]/20"
                          : "border border-[var(--border-custom)]/60 bg-white"
                      )}
                      style={{ top, height: Math.max(height, 24) }}
                    >
                      <TaskBlock task={task} highlighted={isEditing} />
                    </div>
                  );
                })}

                {selectionPreview ? (
                  <div
                    className="pointer-events-none absolute right-1 left-1 rounded-[var(--radius-control)] border-2 border-[var(--accent-blue)] bg-[var(--accent-blue)]/20 px-2 py-1"
                    style={{
                      top: selectionPreview.top,
                      height: Math.max(selectionPreview.height, 20),
                    }}
                  >
                    <p className="text-[11px] font-medium text-[var(--accent-blue)]">{selectionPreview.label}</p>
                  </div>
                ) : null}
              </div>
            </div>

            <p className="shrink-0 border-t border-[var(--border-custom)]/60 px-3 py-2 text-[10px] text-[var(--text-secondary)]">
              Выделите область на шкале времени, чтобы задать длительность задачи
            </p>
          </section>
        </div>
      </PopoverContent>
    </Popover>
  );
}
