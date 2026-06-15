"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { addDays, format, isSameDay, parseISO, startOfDay } from "date-fns";
import { ru } from "date-fns/locale";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { Call, TaskType } from "@/types";
import { CALL_TYPE_LABELS } from "@/types";
import { useCallsStore } from "@/stores/calls-store";
import { useDealsStore } from "@/stores/deals-store";
import { TaskTypeIcon } from "@/components/dashboard/task-type-icon";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DEMO_REFERENCE_DATE } from "@/config/demo-date";

const DEMO_TODAY = DEMO_REFERENCE_DATE;
type CalendarView = "day" | "3days";

const WORK_DAY_START_HOUR = 9;
const WORK_DAY_END_HOUR = 20;

interface CalendarEntry {
  id: string;
  dealId: string;
  dealName: string;
  date: string;
  durationMinutes: number;
  href: string;
  taskType: TaskType;
  taskLabel: string;
}

function formatCallTimeRange(dateStr: string, durationMinutes: number): string {
  const start = parseISO(dateStr);
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  return `${format(start, "HH:mm")}–${format(end, "HH:mm")}`;
}

function buildCalendarEntries(
  calls: Call[],
  getDealProjectName: (dealId: string) => string
): CalendarEntry[] {
  return calls
    .map((call) => ({
      id: call.id,
      dealId: call.dealId,
      dealName: getDealProjectName(call.dealId),
      date: call.date,
      durationMinutes: call.durationMinutes,
      href: `/deals/${call.dealId}?tab=calls`,
      taskType: "process_transcript" as const,
      taskLabel: `Звонок: ${CALL_TYPE_LABELS[call.type]}`,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function getTimelineMetrics(compact: boolean) {
  const hourHeight = compact ? 60 : 88;
  const hours = WORK_DAY_END_HOUR - WORK_DAY_START_HOUR;
  return { hourHeight, totalHeight: hours * hourHeight, hours };
}

function getEntryPosition(
  dateStr: string,
  durationMinutes: number,
  hourHeight: number,
  totalHeight: number
) {
  const d = parseISO(dateStr);
  const dayStartMinutes = WORK_DAY_START_HOUR * 60;
  const dayEndMinutes = WORK_DAY_END_HOUR * 60;
  let startMinutes = d.getHours() * 60 + d.getMinutes();
  startMinutes = Math.max(dayStartMinutes, Math.min(startMinutes, dayEndMinutes - durationMinutes));

  const top = ((startMinutes - dayStartMinutes) / 60) * hourHeight;
  const height = (durationMinutes / 60) * hourHeight;
  return { top, height: Math.min(height, totalHeight - top) };
}

function TimeLabelsColumn({
  hourHeight,
  totalHeight,
  hours,
}: {
  hourHeight: number;
  totalHeight: number;
  hours: number;
}) {
  const hourLabels = Array.from({ length: hours + 1 }, (_, i) => WORK_DAY_START_HOUR + i);

  return (
    <div className="relative w-8 shrink-0" style={{ height: totalHeight }}>
      {hourLabels.slice(0, -1).map((hour) => (
        <div
          key={hour}
          className="absolute right-0 text-[9px] leading-none text-[var(--text-secondary)]"
          style={{ top: (hour - WORK_DAY_START_HOUR) * hourHeight - 4 }}
        >
          {String(hour).padStart(2, "0")}:00
        </div>
      ))}
    </div>
  );
}

function DayColumnHeader({ day, className }: { day: Date; className?: string }) {
  const isToday = isSameDay(day, parseISO(DEMO_TODAY));

  return (
    <div className={cn("min-w-0 shrink-0 border-b border-[var(--border-custom)] pb-1.5", className)}>
      <p
        className={cn(
          "text-[10px] font-semibold uppercase tracking-wide",
          isToday ? "text-[var(--accent-blue)]" : "text-[var(--text-primary)]"
        )}
      >
        {format(day, "d MMM", { locale: ru })}
      </p>
      <p className="text-[9px] capitalize text-[var(--text-secondary)]">
        {format(day, "EEEE", { locale: ru })}
      </p>
    </div>
  );
}

function DayEventsColumn({
  day,
  entries,
  compact,
  hourHeight,
  totalHeight,
  hours,
  showDivider,
}: {
  day: Date;
  entries: CalendarEntry[];
  compact?: boolean;
  hourHeight: number;
  totalHeight: number;
  hours: number;
  showDivider?: boolean;
}) {
  const dayEntries = entries.filter((e) => isSameDay(parseISO(e.date), day));
  const hourLabels = Array.from({ length: hours + 1 }, (_, i) => WORK_DAY_START_HOUR + i);

  return (
    <div
      className={cn(
        "relative min-w-0 flex-1 rounded-[var(--radius-control)] bg-[var(--bg-app)]/30",
        showDivider && "border-r border-[var(--border-custom)]/60"
      )}
      style={{ height: totalHeight }}
    >
      {hourLabels.slice(0, -1).map((hour) => (
        <div
          key={hour}
          className="pointer-events-none absolute right-0 left-0 border-t border-[var(--border-custom)]/60"
          style={{ top: (hour - WORK_DAY_START_HOUR) * hourHeight }}
        />
      ))}

      {dayEntries.map((entry) => {
        const { top, height } = getEntryPosition(
          entry.date,
          entry.durationMinutes,
          hourHeight,
          totalHeight
        );
        const timeRange = formatCallTimeRange(entry.date, entry.durationMinutes);
        const isTight = height < 44;

        return (
          <Link
            key={entry.id}
            href={entry.href}
            style={{ top, height }}
            title={`${entry.dealName} · ${timeRange} · ${entry.taskLabel}`}
            className="absolute right-0.5 left-0.5 flex flex-col justify-start overflow-hidden rounded-[var(--radius-control)] bg-white px-1.5 py-0.5"
          >
            {compact ? (
              <>
                <p
                  className={cn(
                    "truncate leading-none text-[var(--accent-blue)]",
                    isTight ? "text-[10px]" : "text-xs"
                  )}
                >
                  {entry.dealName}
                </p>
                <p
                  className={cn(
                    "mt-0.5 flex min-w-0 items-center gap-0.5 truncate leading-none",
                    isTight ? "text-[9px]" : "text-xs"
                  )}
                >
                  <TaskTypeIcon type={entry.taskType} size={isTight ? 9 : 11} />
                  <span className="truncate text-[var(--text-primary)]">{entry.taskLabel}</span>
                </p>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-1">
                  <p
                    className={cn(
                      "min-w-0 flex-1 truncate leading-none text-[var(--accent-blue)]",
                      isTight ? "text-[10px]" : "text-xs"
                    )}
                  >
                    {entry.dealName}
                  </p>
                  <p
                    className={cn(
                      "shrink-0 leading-none text-[var(--text-secondary)]",
                      isTight ? "text-[9px]" : "text-[11px]"
                    )}
                  >
                    {timeRange}
                  </p>
                </div>
                <p
                  className={cn(
                    "mt-0.5 flex min-w-0 items-center gap-0.5 truncate leading-none",
                    isTight ? "text-[9px]" : "text-xs"
                  )}
                >
                  <TaskTypeIcon type={entry.taskType} size={isTight ? 9 : 11} />
                  <span className="truncate text-[var(--text-primary)]">{entry.taskLabel}</span>
                </p>
              </>
            )}
          </Link>
        );
      })}
    </div>
  );
}

function DayTimelineColumn({
  day,
  entries,
  compact,
}: {
  day: Date;
  entries: CalendarEntry[];
  compact?: boolean;
}) {
  const { hourHeight, totalHeight, hours } = getTimelineMetrics(!!compact);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="mb-1.5 shrink-0">
        <DayColumnHeader day={day} />
      </div>

      <div className="flex min-h-0 flex-1 gap-1 overflow-y-auto">
        <TimeLabelsColumn hourHeight={hourHeight} totalHeight={totalHeight} hours={hours} />
        <DayEventsColumn
          day={day}
          entries={entries}
          compact={compact}
          hourHeight={hourHeight}
          totalHeight={totalHeight}
          hours={hours}
        />
      </div>
    </div>
  );
}

function ThreeDayTimeline({
  days,
  entries,
}: {
  days: Date[];
  entries: CalendarEntry[];
}) {
  const { hourHeight, totalHeight, hours } = getTimelineMetrics(true);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <div className="mb-1.5 flex shrink-0 gap-1">
        <div className="w-8 shrink-0" aria-hidden />
        <div className="flex min-w-0 flex-1 gap-1">
          {days.map((day) => (
            <DayColumnHeader key={day.toISOString()} day={day} className="min-w-0 flex-1" />
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-y-auto">
        <TimeLabelsColumn hourHeight={hourHeight} totalHeight={totalHeight} hours={hours} />
        <div className="flex min-w-0 flex-1 gap-0">
          {days.map((day, index) => (
            <DayEventsColumn
              key={day.toISOString()}
              day={day}
              entries={entries}
              compact
              hourHeight={hourHeight}
              totalHeight={totalHeight}
              hours={hours}
              showDivider={index < days.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TasksCallCalendar({ className }: { className?: string }) {
  const calls = useCallsStore((s) => s.calls);
  const getDeal = useDealsStore((s) => s.getDeal);
  const [view, setView] = useState<CalendarView>("day");
  const [anchorDay, setAnchorDay] = useState(() => startOfDay(parseISO(DEMO_TODAY)));

  const calendarEntries = useMemo(
    () => buildCalendarEntries(calls, (dealId) => getDeal(dealId)?.projectName ?? "—"),
    [calls, getDeal]
  );

  const visibleDays = useMemo(() => {
    const count = view === "day" ? 1 : 3;
    return Array.from({ length: count }, (_, i) => addDays(anchorDay, i));
  }, [anchorDay, view]);

  const shiftAnchor = (delta: number) => {
    setAnchorDay((d) => addDays(d, delta * (view === "day" ? 1 : 3)));
  };

  const resetToToday = () => setAnchorDay(startOfDay(parseISO(DEMO_TODAY)));

  const totalCallsInView = useMemo(
    () =>
      visibleDays.reduce(
        (sum, day) =>
          sum + calendarEntries.filter((e) => isSameDay(parseISO(e.date), day)).length,
        0
      ),
    [calendarEntries, visibleDays]
  );


  return (
    <div className={cn("flex min-h-0 min-w-0 flex-col", className)}>
      <div className="shrink-0 px-0.5 pb-2">
        <div className="mb-2.5 h-1 w-10 rounded-full bg-[var(--accent-blue-muted)]" />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
              Календарь звонков
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {totalCallsInView}{" "}
              {totalCallsInView === 1 ? "звонок" : totalCallsInView >= 2 && totalCallsInView <= 4 ? "звонка" : "звонков"}
              {" · "}
              {String(WORK_DAY_START_HOUR).padStart(2, "0")}:00–{WORK_DAY_END_HOUR}:00
            </p>
          </div>
          <div className="flex shrink-0 rounded-full border border-[var(--border-custom)] bg-white/70 p-0.5">
            <button
              type="button"
              onClick={() => setView("day")}
              className={cn(
                "rounded-full px-2 py-1 text-xs font-medium transition-colors",
                view === "day"
                  ? "bg-[var(--accent-blue)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              День
            </button>
            <button
              type="button"
              onClick={() => setView("3days")}
              className={cn(
                "rounded-full px-2 py-1 text-xs font-medium transition-colors",
                view === "3days"
                  ? "bg-[var(--accent-blue)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              3 дня
            </button>
          </div>
        </div>
      </div>

      <div className="mt-2 flex shrink-0 items-center justify-between gap-1">
        <Button variant="ghost" size="icon" className="size-7" onClick={() => shiftAnchor(-1)} aria-label="Назад">
          <CaretLeft size={14} />
        </Button>
        <button
          type="button"
          onClick={resetToToday}
          className="min-w-0 flex-1 truncate text-center text-xs font-medium text-[var(--text-primary)] hover:text-[var(--accent-blue)]"
        >
          {view === "day"
            ? format(anchorDay, "d MMMM yyyy", { locale: ru })
            : `${format(anchorDay, "d MMM", { locale: ru })} – ${format(addDays(anchorDay, 2), "d MMM", { locale: ru })}`}
        </button>
        <Button variant="ghost" size="icon" className="size-7" onClick={() => shiftAnchor(1)} aria-label="Вперёд">
          <CaretRight size={14} />
        </Button>
      </div>

      <div className="mt-2 flex min-h-0 flex-1 overflow-hidden">
        {view === "day" ? (
          visibleDays.map((day) => (
            <DayTimelineColumn key={day.toISOString()} day={day} entries={calendarEntries} />
          ))
        ) : (
          <ThreeDayTimeline days={visibleDays} entries={calendarEntries} />
        )}
      </div>
    </div>
  );
}
