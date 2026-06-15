import {
  addDays,
  addHours,
  addMinutes,
  addMonths,
  addWeeks,
  addYears,
  endOfWeek,
  format,
  parseISO,
  startOfDay,
} from "date-fns";
import { DEMO_REFERENCE_DATE } from "@/config/demo-date";
import type { Task } from "@/types";
import { formatRelativeCalendarDate } from "@/lib/format";

export const TASK_SCHEDULE_START_HOUR = 8;
export const TASK_SCHEDULE_END_HOUR = 20;
export const TASK_DEFAULT_DURATION_MINUTES = 60;
export const TASK_MIN_DURATION_MINUTES = 15;
export const TASK_TIMELINE_SNAP_MINUTES = 15;

export interface TaskScheduleValue {
  date: string;
  allDay: boolean;
  time: string;
  durationMinutes: number;
}

const DEMO_NOW = parseISO(`${DEMO_REFERENCE_DATE}T10:00:00`);

export function buildScheduleIso(value: TaskScheduleValue): string {
  if (value.allDay) {
    return parseISO(`${value.date}T00:00:00`).toISOString();
  }
  return parseISO(`${value.date}T${value.time}:00`).toISOString();
}

export function parseScheduleFromIso(iso: string, durationMinutes = TASK_DEFAULT_DURATION_MINUTES): TaskScheduleValue {
  const parsed = parseISO(iso);
  const time = format(parsed, "HH:mm");
  const allDay = isTaskAllDay(iso);

  return {
    date: format(parsed, "yyyy-MM-dd"),
    allDay,
    time: allDay ? "10:00" : time,
    durationMinutes,
  };
}

export function defaultTaskScheduleValue(): TaskScheduleValue {
  return {
    date: format(addDays(parseISO(DEMO_REFERENCE_DATE), 1), "yyyy-MM-dd"),
    allDay: true,
    time: "10:00",
    durationMinutes: TASK_DEFAULT_DURATION_MINUTES,
  };
}

export interface TaskSchedulePreset {
  label: string;
  value: TaskScheduleValue;
}

export function getTaskSchedulePresets(): TaskSchedulePreset[] {
  const today = startOfDay(parseISO(DEMO_REFERENCE_DATE));
  const tomorrow = addDays(today, 1);
  const in15 = addMinutes(DEMO_NOW, 15);
  const in30 = addMinutes(DEMO_NOW, 30);
  const in1h = addHours(DEMO_NOW, 1);

  return [
    {
      label: "Через 15 минут",
      value: {
        date: format(in15, "yyyy-MM-dd"),
        allDay: false,
        time: format(in15, "HH:mm"),
        durationMinutes: 15,
      },
    },
    {
      label: "Через 30 минут",
      value: {
        date: format(in30, "yyyy-MM-dd"),
        allDay: false,
        time: format(in30, "HH:mm"),
        durationMinutes: 30,
      },
    },
    {
      label: "Через час",
      value: {
        date: format(in1h, "yyyy-MM-dd"),
        allDay: false,
        time: format(in1h, "HH:mm"),
        durationMinutes: 60,
      },
    },
    {
      label: "Сегодня",
      value: { date: format(today, "yyyy-MM-dd"), allDay: true, time: "10:00", durationMinutes: TASK_DEFAULT_DURATION_MINUTES },
    },
    {
      label: "Завтра",
      value: { date: format(tomorrow, "yyyy-MM-dd"), allDay: true, time: "10:00", durationMinutes: TASK_DEFAULT_DURATION_MINUTES },
    },
    {
      label: "До конца недели",
      value: {
        date: format(endOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd"),
        allDay: true,
        time: "10:00",
        durationMinutes: TASK_DEFAULT_DURATION_MINUTES,
      },
    },
    {
      label: "Через неделю",
      value: {
        date: format(addWeeks(today, 1), "yyyy-MM-dd"),
        allDay: true,
        time: "10:00",
        durationMinutes: TASK_DEFAULT_DURATION_MINUTES,
      },
    },
    {
      label: "Через месяц",
      value: {
        date: format(addMonths(today, 1), "yyyy-MM-dd"),
        allDay: true,
        time: "10:00",
        durationMinutes: TASK_DEFAULT_DURATION_MINUTES,
      },
    },
    {
      label: "Через год",
      value: {
        date: format(addYears(today, 1), "yyyy-MM-dd"),
        allDay: true,
        time: "10:00",
        durationMinutes: TASK_DEFAULT_DURATION_MINUTES,
      },
    },
  ];
}

export function isTaskAllDay(dueDate: string): boolean {
  if (/T00:00(?::00)?(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})?$/.test(dueDate)) {
    return true;
  }

  const parsed = parseISO(dueDate);
  return parsed.getHours() === 0 && parsed.getMinutes() === 0 && parsed.getSeconds() === 0;
}

export function getTaskDurationMinutes(task: Task): number {
  if (task.durationMinutes) return task.durationMinutes;
  if (task.type === "call") return 30;
  if (isTaskAllDay(task.dueDate)) return 0;
  return TASK_DEFAULT_DURATION_MINUTES;
}

export function getTimelinePosition(
  dateStr: string,
  durationMinutes: number,
  hourHeight: number
): { top: number; height: number } {
  const parsed = parseISO(dateStr);
  const dayStartMinutes = TASK_SCHEDULE_START_HOUR * 60;
  const dayEndMinutes = TASK_SCHEDULE_END_HOUR * 60;
  const totalHeight = (TASK_SCHEDULE_END_HOUR - TASK_SCHEDULE_START_HOUR) * hourHeight;

  let startMinutes = parsed.getHours() * 60 + parsed.getMinutes();
  startMinutes = Math.max(dayStartMinutes, Math.min(startMinutes, dayEndMinutes - durationMinutes));

  const top = ((startMinutes - dayStartMinutes) / 60) * hourHeight;
  const height = (durationMinutes / 60) * hourHeight;

  return { top, height: Math.min(height, totalHeight - top) };
}

export function minutesToTimeString(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function timeStringToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function addMinutesToTimeString(time: string, minutesToAdd: number): string {
  return minutesToTimeString(timeStringToMinutes(time) + minutesToAdd);
}

export function snapTimelineMinutes(rawMinutes: number): number {
  const dayStart = TASK_SCHEDULE_START_HOUR * 60;
  const dayEnd = TASK_SCHEDULE_END_HOUR * 60;
  const snapped = Math.round(rawMinutes / TASK_TIMELINE_SNAP_MINUTES) * TASK_TIMELINE_SNAP_MINUTES;
  return Math.max(dayStart, Math.min(snapped, dayEnd - TASK_MIN_DURATION_MINUTES));
}

export function timelineYToMinutes(y: number, hourHeight: number): number {
  return TASK_SCHEDULE_START_HOUR * 60 + (y / hourHeight) * 60;
}

export function minutesToTimelineY(minutes: number, hourHeight: number): number {
  return ((minutes - TASK_SCHEDULE_START_HOUR * 60) / 60) * hourHeight;
}

export function durationToTimelineHeight(durationMinutes: number, hourHeight: number): number {
  return (durationMinutes / 60) * hourHeight;
}

export function formatScheduleTriggerLabel(value: TaskScheduleValue): string {
  const dateLabel = formatRelativeCalendarDate(value.date);

  if (value.allDay) {
    return `${dateLabel}, весь день`;
  }

  const endTime = addMinutesToTimeString(value.time, value.durationMinutes);
  return `${dateLabel}, ${value.time}–${endTime}`;
}

export function formatScheduleDetailLabel(value: TaskScheduleValue): string {
  if (value.allDay) {
    return `${formatRelativeCalendarDate(value.date)}, весь день`;
  }

  const endTime = addMinutesToTimeString(value.time, value.durationMinutes);
  return `${formatRelativeCalendarDate(value.date)}, ${value.time}–${endTime}`;
}

export function formatTaskScheduleLabel(task: Task): string {
  const schedule = parseScheduleFromIso(task.dueDate, getTaskDurationMinutes(task));
  return formatScheduleDetailLabel(schedule);
}

export function buildRangeFromDrag(startMinutes: number, endMinutes: number): {
  time: string;
  durationMinutes: number;
} {
  const start = Math.min(startMinutes, endMinutes);
  const end = Math.max(startMinutes, endMinutes);
  const rawDuration = end - start;

  if (rawDuration < TASK_MIN_DURATION_MINUTES) {
    return {
      time: minutesToTimeString(start),
      durationMinutes: TASK_MIN_DURATION_MINUTES,
    };
  }

  return {
    time: minutesToTimeString(start),
    durationMinutes: rawDuration,
  };
}
