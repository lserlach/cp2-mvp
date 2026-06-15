"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isSameDay,
  max as maxDate,
  min as minDate,
  parseISO,
  startOfDay,
  startOfWeek,
  subDays,
} from "date-fns";
import { ru } from "date-fns/locale";
import type { PaymentScheduleFormat, ProposalStage } from "@/types";
import type { PaymentScheduleRow } from "@/lib/proposals/payment-schedule";
import {
  PAYMENT_SCHEDULE_FORMAT_LABELS,
  buildStageTimelineSegments,
} from "@/lib/proposals/payment-schedule";
import { formatCurrency, formatDate, formatDaysUntil, formatPluralCount } from "@/lib/format";
import styles from "./public-payment-schedule.module.css";

type PaymentScheduleView = "table" | "timeline";

const TIMELINE_DAY_WIDTH = 44;
const PAYMENT_LANE_LABEL_WIDTH = 120;

function formatStageDurationLabel(days: number): string {
  return formatPluralCount(days, "раб. день", "раб. дня", "раб. дней");
}

function formatProjectDurationLabel(totalDays: number): string {
  if (totalDays >= 20) {
    const months = Math.max(1, Math.round(totalDays / 20));
    return formatPluralCount(months, "месяц", "месяца", "месяцев");
  }

  if (totalDays >= 5) {
    const weeks = Math.max(1, Math.round(totalDays / 5));
    return formatPluralCount(weeks, "неделя", "недели", "недель");
  }

  return formatPluralCount(totalDays, "день", "дня", "дней");
}

interface TimelineColumn {
  key: string;
  showLabel: boolean;
  label: string;
  isWeekend: boolean;
}

function TimelineGridLines({
  columns,
  dayWidth,
}: {
  columns: TimelineColumn[];
  dayWidth: number;
}) {
  return (
    <div className={styles.hTimelineGridLines} aria-hidden>
      {columns.map((column) => (
        <span
          key={column.key}
          className={`${styles.hTimelineGridLine} ${column.isWeekend ? styles.hTimelineWeekend : ""}`}
          style={{ width: dayWidth }}
        />
      ))}
    </div>
  );
}

const WEEKDAY_LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] as const;

interface WeekDayCell {
  iso: string;
  dayNumber: string;
  weekdayLabel: string;
  isActive: boolean;
  isWeekend: boolean;
}

function buildWeekAroundDate(dateStr: string): WeekDayCell[] {
  const targetDate = startOfDay(parseISO(dateStr));
  const weekStart = startOfWeek(targetDate, { weekStartsOn: 1, locale: ru });

  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(weekStart, index);

    return {
      iso: format(day, "yyyy-MM-dd"),
      dayNumber: format(day, "d"),
      weekdayLabel: WEEKDAY_LABELS[index],
      isActive: isSameDay(day, targetDate),
      isWeekend: index >= 5,
    };
  });
}

function WorkStartWeekCalendar({ workStartDate }: { workStartDate: string }) {
  const weekDays = useMemo(() => buildWeekAroundDate(workStartDate), [workStartDate]);
  const fullDateLabel = formatDate(workStartDate);

  return (
    <div
      className={styles.weekCalendar}
      role="group"
      aria-label={`Дата начала работ: ${fullDateLabel}`}
    >
      <div className={styles.weekCalendarGrid}>
        {weekDays.map((day) => (
          <div
            key={day.iso}
            className={`${styles.weekCalendarCell} ${day.isWeekend ? styles.weekCalendarCellWeekend : ""}`}
          >
            <span className={styles.weekCalendarWeekday}>{day.weekdayLabel}</span>
            <span
              className={`${styles.weekCalendarDay} ${day.isActive ? styles.weekCalendarDayActive : ""}`}
              aria-current={day.isActive ? "date" : undefined}
            >
              {day.dayNumber}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface PublicPaymentScheduleProps {
  rows: PaymentScheduleRow[];
  workStartDate: string;
  format: PaymentScheduleFormat;
  stages?: ProposalStage[];
}

function PaymentViewToggle({
  view,
  onChange,
}: {
  view: PaymentScheduleView;
  onChange: (view: PaymentScheduleView) => void;
}) {
  return (
    <div className={styles.viewToggle} role="tablist" aria-label="Вид графика оплаты">
      <button
        type="button"
        role="tab"
        aria-selected={view === "table"}
        className={`${styles.viewButton} ${view === "table" ? styles.viewButtonActive : ""}`}
        onClick={() => onChange("table")}
      >
        Таблица
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === "timeline"}
        className={`${styles.viewButton} ${view === "timeline" ? styles.viewButtonActive : ""}`}
        onClick={() => onChange("timeline")}
      >
        Таймлайн
      </button>
    </div>
  );
}

function PaymentTableView({ rows }: { rows: PaymentScheduleRow[] }) {
  const totalAmount = rows.reduce((sum, row) => sum + row.amount, 0);

  return (
    <div className={`${styles.viewPanel} space-y-4`}>
      <div className={styles.table}>
        <div className={styles.tableHeader}>
          <span>Дата</span>
          <span>За что</span>
          <span className="text-right">Сумма</span>
        </div>
        {rows.map((row) => (
          <div key={row.id} className={styles.tableRow}>
            <span className={styles.tableRowDate}>{formatDate(row.date)}</span>
            <span className={styles.tableRowLabel}>{row.label}</span>
            <span className={styles.tableRowAmount}>{formatCurrency(row.amount)}</span>
          </div>
        ))}
      </div>
      <p className={styles.totalRow}>Итого: {formatCurrency(totalAmount)}</p>
    </div>
  );
}

function PaymentTimelineView({
  rows,
  stages,
  workStartDate,
}: {
  rows: PaymentScheduleRow[];
  stages: ProposalStage[];
  workStartDate: string;
}) {
  const segments = buildStageTimelineSegments(stages, workStartDate);
  const totalAmount = rows.reduce((sum, row) => sum + row.amount, 0);

  const timeline = useMemo(() => {
    const parsedDates = [
      workStartDate,
      ...segments.flatMap((segment) => [segment.startDate, segment.endDate]),
      ...rows.map((row) => row.date),
    ]
      .filter(Boolean)
      .map((date) => startOfDay(parseISO(date)));

    if (parsedDates.length === 0) return null;

    const rangeStartDate = subDays(minDate(parsedDates), 2);
    const rangeEndDate = addDays(maxDate(parsedDates), 6);
    const days = eachDayOfInterval({ start: rangeStartDate, end: rangeEndDate });
    const rangeStart = format(rangeStartDate, "yyyy-MM-dd");

    const columns = days.map((day, index) => {
      const weekday = day.getDay();

      return {
        key: format(day, "yyyy-MM-dd"),
        dayIndex: index,
        showLabel: weekday === 1 || index === 0,
        label: format(day, "d MMM", { locale: ru }),
        isWeekend: weekday === 0 || weekday === 6,
        isToday: isSameDay(day, startOfDay(new Date())),
      };
    });

    const getOffset = (date: string) =>
      differenceInCalendarDays(startOfDay(parseISO(date)), rangeStartDate);

    const getSpan = (startDate: string, endDate: string) =>
      differenceInCalendarDays(startOfDay(parseISO(endDate)), startOfDay(parseISO(startDate))) + 1;

    return {
      rangeStart,
      totalDays: days.length,
      totalWidth: days.length * TIMELINE_DAY_WIDTH,
      columns,
      stageBars: segments.map((segment) => ({
        id: segment.id,
        label: segment.name,
        meta: formatStageDurationLabel(segment.durationDays),
        startOffset: getOffset(segment.startDate),
        spanDays: getSpan(segment.startDate, segment.endDate),
      })),
      totalStageDays: segments.reduce((sum, segment) => sum + segment.durationDays, 0),
      paymentMarkers: rows.map((row) => ({
        id: row.id,
        label: row.label,
        amount: row.amount,
        dateLabel: formatDate(row.date),
        offset: getOffset(row.date),
      })),
    };
  }, [rows, segments, workStartDate]);

  if (!timeline) return null;

  const trackStyle = {
    "--timeline-day-width": `${TIMELINE_DAY_WIDTH}px`,
    "--timeline-total-width": `${timeline.totalWidth}px`,
  } as CSSProperties;

  return (
    <div className={styles.viewPanel}>
      <div className={styles.hTimelineViewport} style={trackStyle}>
        <div className={styles.hTimelineSummary}>
          <div className={styles.hTimelineLegend}>
            <span className={styles.hTimelineLegendStage}>Этапы</span>
            {timeline.paymentMarkers.length > 0 ? (
              <span className={styles.hTimelineLegendPayment}>Оплаты</span>
            ) : null}
          </div>

          {timeline.totalStageDays > 0 ? (
            <div className={styles.hTimelineSummaryStat}>
              <span className={styles.hTimelineSummaryLabel}>Общие сроки проекта</span>
              <span className={styles.hTimelineSummaryValue}>
                {formatProjectDurationLabel(timeline.totalStageDays)}
              </span>
            </div>
          ) : null}
        </div>

        <div className={styles.hTimelineScroll} style={{ minWidth: timeline.totalWidth }}>
          <div className={styles.hTimelineDateStrip} style={{ width: timeline.totalWidth }}>
            {timeline.columns.map((column) => (
              <div
                key={column.key}
                className={`${styles.hTimelineDateCell} ${column.isWeekend ? styles.hTimelineWeekend : ""}`}
                style={{ width: TIMELINE_DAY_WIDTH }}
              >
                {column.showLabel ? (
                  <span className={styles.hTimelineDateLabel}>{column.label}</span>
                ) : null}
              </div>
            ))}
          </div>

          <div className={styles.hTimelineStages}>
            {timeline.stageBars.map((bar) => (
              <div key={bar.id} className={styles.hTimelineStageLane} style={{ width: timeline.totalWidth }}>
                <TimelineGridLines columns={timeline.columns} dayWidth={TIMELINE_DAY_WIDTH} />

                <div
                  className={styles.hTimelineStageBar}
                  style={{
                    left: bar.startOffset * TIMELINE_DAY_WIDTH + 4,
                    width: Math.max(bar.spanDays * TIMELINE_DAY_WIDTH - 8, 72),
                  }}
                  title={`${bar.label}: ${bar.meta}`}
                >
                  <span className={styles.hTimelineStageBarTitle}>{bar.label}</span>
                  <span className={styles.hTimelineStageBarMeta}>{bar.meta}</span>
                </div>
              </div>
            ))}
          </div>

          {timeline.paymentMarkers.length > 0 ? (
            <div
              className={styles.hTimelinePaymentLane}
              style={{ width: timeline.totalWidth, minWidth: timeline.totalWidth + PAYMENT_LANE_LABEL_WIDTH }}
            >
              <div className={styles.hTimelinePaymentLaneLabel}>Оплаты</div>

              <div className={styles.hTimelinePaymentTrack} style={{ width: timeline.totalWidth }}>
                <TimelineGridLines columns={timeline.columns} dayWidth={TIMELINE_DAY_WIDTH} />

                {timeline.paymentMarkers.map((marker, index) => (
                  <div
                    key={marker.id}
                    className={styles.hTimelinePaymentMarker}
                    style={{
                      left: marker.offset * TIMELINE_DAY_WIDTH + TIMELINE_DAY_WIDTH / 2,
                      animationDelay: `${index * 70}ms`,
                    }}
                    title={`${marker.dateLabel}: ${formatCurrency(marker.amount)} — ${marker.label}`}
                  >
                    <span className={styles.hTimelinePaymentPin} aria-hidden />
                    <span className={styles.hTimelinePaymentAmount}>
                      {formatCurrency(marker.amount)}
                    </span>
                    <span className={styles.hTimelinePaymentBubble}>{marker.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <p className={styles.timelineTotal}>Итого по графику: {formatCurrency(totalAmount)}</p>
    </div>
  );
}

export function PublicPaymentSchedule({
  rows,
  workStartDate,
  format: scheduleFormat,
  stages = [],
}: PublicPaymentScheduleProps) {
  const [view, setView] = useState<PaymentScheduleView>("table");
  const daysUntilStart = formatDaysUntil(workStartDate);
  const startDateLabel = format(parseISO(workStartDate), "d MMMM yyyy", { locale: ru });

  return (
    <div className="space-y-6">
      <div className={styles.startDateCard}>
        <div className={styles.startDateHeader}>
          <div className={styles.startDateMain}>
            <p className={styles.startDateLabel}>Дата начала работ</p>

            <div className={styles.startDateContent}>
              <div className={styles.startDateSummary}>
                <p className={styles.startDateValue}>{startDateLabel}</p>
                {daysUntilStart ? (
                  <span className={styles.startDateRelative}>{daysUntilStart}</span>
                ) : null}
              </div>

              <WorkStartWeekCalendar workStartDate={workStartDate} />
            </div>

            <p className={styles.formatNote}>{PAYMENT_SCHEDULE_FORMAT_LABELS[scheduleFormat]}</p>
          </div>

          {rows.length > 0 ? <PaymentViewToggle view={view} onChange={setView} /> : null}
        </div>
      </div>

      {rows.length > 0 ? (
        view === "table" ? (
          <PaymentTableView rows={rows} />
        ) : (
          <PaymentTimelineView rows={rows} stages={stages} workStartDate={workStartDate} />
        )
      ) : (
        <div className={`${styles.card} px-6 py-8 cp-text-body text-[var(--cp-text-secondary)]`}>
          График платежей будет уточнён после согласования этапов проекта
        </div>
      )}
    </div>
  );
}
