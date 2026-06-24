"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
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
import type { CustomPaymentRow, PaymentScheduleRow } from "@/lib/proposals/payment-schedule";
import {
  buildPaymentScheduleRows,
  buildStageTimelineSegments,
  isWorkStartDateSelectable,
  normalizeWorkStartDate,
} from "@/lib/proposals/payment-schedule";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { formatCurrency, formatDate, formatDaysUntil, formatPluralCount } from "@/lib/format";
import styles from "./public-payment-schedule.module.css";

type PaymentScheduleView = "table" | "timeline";

const TIMELINE_DAY_WIDTH = 44;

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

interface TimelineStageBar {
  id: string;
  label: string;
  meta: string;
  startOffset: number;
  spanDays: number;
}

interface TimelinePaymentMarker {
  id: string;
  label: string;
  amount: number;
  dateLabel: string;
  offset: number;
}

interface TimelineLane {
  id: string;
  kind: "stage" | "payment";
  stage?: TimelineStageBar;
  payment?: TimelinePaymentMarker;
}

interface PaymentTimelineData {
  totalWidth: number;
  totalStageDays: number;
  columns: TimelineColumn[];
  stageBars: TimelineStageBar[];
  paymentMarkers: TimelinePaymentMarker[];
  lanes: TimelineLane[];
}

function buildAlternatingTimelineLanes(
  stageBars: TimelineStageBar[],
  paymentMarkers: TimelinePaymentMarker[]
): TimelineLane[] {
  const lanes: TimelineLane[] = [];

  for (let index = 0; index < stageBars.length; index += 1) {
    const stage = stageBars[index];
    lanes.push({
      id: `lane-stage-${stage.id}`,
      kind: "stage",
      stage,
    });

    const payment = paymentMarkers[index];
    if (payment) {
      lanes.push({
        id: `lane-payment-${payment.id}`,
        kind: "payment",
        payment,
      });
    }
  }

  for (let index = stageBars.length; index < paymentMarkers.length; index += 1) {
    const payment = paymentMarkers[index];
    lanes.push({
      id: `lane-payment-${payment.id}`,
      kind: "payment",
      payment,
    });
  }

  return lanes;
}

function buildPaymentTimelineData(
  rows: PaymentScheduleRow[],
  stages: ProposalStage[],
  workStartDate: string
): PaymentTimelineData | null {
  const segments = buildStageTimelineSegments(stages, workStartDate);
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

  const stageBars = segments.map((segment) => ({
    id: segment.id,
    label: segment.name,
    meta: formatStageDurationLabel(segment.durationDays),
    startOffset: getOffset(segment.startDate),
    spanDays: getSpan(segment.startDate, segment.endDate),
  }));

  const paymentMarkers = rows.map((row) => ({
    id: row.id,
    label: row.label,
    amount: row.amount,
    dateLabel: formatDate(row.date),
    offset: getOffset(row.date),
  }));

  return {
    totalWidth: days.length * TIMELINE_DAY_WIDTH,
    totalStageDays: segments.reduce((sum, segment) => sum + segment.durationDays, 0),
    columns,
    stageBars,
    paymentMarkers,
    lanes: buildAlternatingTimelineLanes(stageBars, paymentMarkers),
  };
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
  isDisabled: boolean;
  isWeekend: boolean;
  isPast: boolean;
}

function buildWeekAroundDate(
  weekAnchorDate: string,
  selectedDate: string,
  today: Date = startOfDay(new Date())
): WeekDayCell[] {
  const targetDate = startOfDay(parseISO(weekAnchorDate));
  const selected = startOfDay(parseISO(selectedDate));
  const weekStart = startOfWeek(targetDate, { weekStartsOn: 1, locale: ru });

  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(weekStart, index);
    const isWeekend = index >= 5;
    const isPast = day < today;

    return {
      iso: format(day, "yyyy-MM-dd"),
      dayNumber: format(day, "d"),
      weekdayLabel: WEEKDAY_LABELS[index],
      isActive: isSameDay(day, selected),
      isWeekend,
      isPast,
      isDisabled: isWeekend || isPast,
    };
  });
}

function WorkStartWeekCalendar({
  workStartDate,
  weekAnchorDate,
  onSelectDate,
  onShiftWeek,
}: {
  workStartDate: string;
  weekAnchorDate: string;
  onSelectDate: (isoDate: string) => void;
  onShiftWeek: (direction: -1 | 1) => void;
}) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const weekDays = useMemo(
    () => buildWeekAroundDate(weekAnchorDate, workStartDate, today),
    [today, weekAnchorDate, workStartDate]
  );
  const canShiftPrev = useMemo(() => {
    const weekStart = startOfWeek(parseISO(weekAnchorDate), { weekStartsOn: 1, locale: ru });
    return addDays(weekStart, -1) >= today;
  }, [today, weekAnchorDate]);
  const fullDateLabel = formatDate(workStartDate);

  return (
    <div
      className={styles.weekCalendar}
      role="group"
      aria-label={`Дата начала работ: ${fullDateLabel}`}
    >
      <div className={styles.weekCalendarNav}>
        <button
          type="button"
          className={styles.weekCalendarNavButton}
          aria-label="Предыдущая неделя"
          disabled={!canShiftPrev}
          onClick={() => onShiftWeek(-1)}
        >
          <CaretLeft size={16} weight="bold" />
        </button>

        <div className={styles.weekCalendarGrid}>
          {weekDays.map((day) => (
            <div
              key={day.iso}
              className={`${styles.weekCalendarCell} ${
                day.isWeekend ? styles.weekCalendarCellWeekend : ""
              } ${day.isPast ? styles.weekCalendarCellPast : ""}`}
            >
              <span className={styles.weekCalendarWeekday}>{day.weekdayLabel}</span>
              <button
                type="button"
                className={`${styles.weekCalendarDay} ${day.isActive ? styles.weekCalendarDayActive : ""} ${
                  day.isDisabled ? styles.weekCalendarDayDisabled : ""
                }`}
                aria-label={formatDate(day.iso)}
                aria-current={day.isActive ? "date" : undefined}
                aria-pressed={day.isActive}
                disabled={day.isDisabled}
                onClick={() => onSelectDate(day.iso)}
              >
                {day.dayNumber}
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          className={styles.weekCalendarNavButton}
          aria-label="Следующая неделя"
          onClick={() => onShiftWeek(1)}
        >
          <CaretRight size={16} weight="bold" />
        </button>
      </div>
    </div>
  );
}

interface PublicPaymentScheduleProps {
  rows: PaymentScheduleRow[];
  workStartDate: string;
  format: PaymentScheduleFormat;
  stages?: ProposalStage[];
  customRows?: CustomPaymentRow[];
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
          <span>Основание платежа</span>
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
  const totalAmount = rows.reduce((sum, row) => sum + row.amount, 0);
  const timeline = buildPaymentTimelineData(rows, stages, workStartDate);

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

          <div className={styles.hTimelineBoard}>
            {timeline.lanes.map((lane, laneIndex) => (
              <div
                key={lane.id}
                className={`${styles.hTimelineLane} ${
                  lane.kind === "stage" ? styles.hTimelineLaneStage : styles.hTimelineLanePayment
                }`}
                style={{ width: timeline.totalWidth }}
              >
                <TimelineGridLines columns={timeline.columns} dayWidth={TIMELINE_DAY_WIDTH} />

                {lane.kind === "stage" && lane.stage ? (
                  <div
                    className={styles.hTimelineStageBar}
                    style={{
                      left: lane.stage.startOffset * TIMELINE_DAY_WIDTH + 4,
                      width: Math.max(lane.stage.spanDays * TIMELINE_DAY_WIDTH - 8, 72),
                    }}
                    title={`${lane.stage.label}: ${lane.stage.meta}`}
                  >
                    <span className={styles.hTimelineStageBarTitle}>{lane.stage.label}</span>
                    <span className={styles.hTimelineStageBarMeta}>{lane.stage.meta}</span>
                  </div>
                ) : null}

                {lane.kind === "payment" && lane.payment ? (
                  <div
                    className={styles.hTimelinePaymentMarker}
                    style={{
                      left: lane.payment.offset * TIMELINE_DAY_WIDTH + TIMELINE_DAY_WIDTH / 2,
                      animationDelay: `${laneIndex * 70}ms`,
                    }}
                    title={`${lane.payment.dateLabel}: ${formatCurrency(lane.payment.amount)} — ${lane.payment.label}`}
                  >
                    <span className={styles.hTimelinePaymentPin} aria-hidden />
                    <span className={styles.hTimelinePaymentAmount}>
                      {formatCurrency(lane.payment.amount)}
                    </span>
                    <span className={styles.hTimelinePaymentBubble}>{lane.payment.label}</span>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className={styles.timelineTotal}>Итого по графику: {formatCurrency(totalAmount)}</p>
    </div>
  );
}

export function PublicPaymentSchedule({
  rows: initialRows,
  workStartDate: initialWorkStartDate,
  format: scheduleFormat,
  stages = [],
  customRows = [],
}: PublicPaymentScheduleProps) {
  const [view, setView] = useState<PaymentScheduleView>("table");
  const [selectedWorkStartDate, setSelectedWorkStartDate] = useState(() =>
    normalizeWorkStartDate(initialWorkStartDate)
  );
  const [weekAnchorDate, setWeekAnchorDate] = useState(() =>
    normalizeWorkStartDate(initialWorkStartDate)
  );

  useEffect(() => {
    const nextDate = normalizeWorkStartDate(initialWorkStartDate);
    setSelectedWorkStartDate(nextDate);
    setWeekAnchorDate(nextDate);
  }, [initialWorkStartDate]);

  const shiftedCustomRows = useMemo(() => {
    if (scheduleFormat !== "custom" || customRows.length === 0) {
      return customRows;
    }

    const delta = differenceInCalendarDays(
      startOfDay(parseISO(selectedWorkStartDate)),
      startOfDay(parseISO(initialWorkStartDate))
    );

    if (delta === 0) {
      return customRows;
    }

    return customRows.map((row) => ({
      ...row,
      date: format(addDays(parseISO(row.date), delta), "yyyy-MM-dd"),
    }));
  }, [customRows, initialWorkStartDate, scheduleFormat, selectedWorkStartDate]);

  const computedRows = useMemo(
    () =>
      buildPaymentScheduleRows({
        format: scheduleFormat,
        workStartDate: selectedWorkStartDate,
        stages,
        customRows: shiftedCustomRows,
      }),
    [scheduleFormat, selectedWorkStartDate, shiftedCustomRows, stages]
  );

  const displayRows = computedRows.length > 0 ? computedRows : initialRows;
  const daysUntilStart = formatDaysUntil(selectedWorkStartDate);
  const startDateLabel = format(parseISO(selectedWorkStartDate), "d MMMM yyyy", { locale: ru });

  const handleSelectDate = (isoDate: string) => {
    if (!isWorkStartDateSelectable(isoDate)) return;
    setSelectedWorkStartDate(isoDate);
    setWeekAnchorDate(isoDate);
  };

  const handleShiftWeek = (direction: -1 | 1) => {
    if (direction === -1) {
      const weekStart = startOfWeek(parseISO(weekAnchorDate), { weekStartsOn: 1, locale: ru });
      if (addDays(weekStart, -1) < startOfDay(new Date())) return;
    }

    setWeekAnchorDate((current) => format(addDays(parseISO(current), direction * 7), "yyyy-MM-dd"));
  };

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

              <WorkStartWeekCalendar
                workStartDate={selectedWorkStartDate}
                weekAnchorDate={weekAnchorDate}
                onSelectDate={handleSelectDate}
                onShiftWeek={handleShiftWeek}
              />
            </div>
          </div>

          {displayRows.length > 0 ? <PaymentViewToggle view={view} onChange={setView} /> : null}
        </div>
      </div>

      {displayRows.length > 0 ? (
        view === "table" ? (
          <PaymentTableView rows={displayRows} />
        ) : (
          <PaymentTimelineView
            rows={displayRows}
            stages={stages}
            workStartDate={selectedWorkStartDate}
          />
        )
      ) : (
        <div className={`${styles.card} px-6 py-8 cp-text-body text-[var(--cp-text-secondary)]`}>
          График платежей будет уточнён после согласования этапов проекта
        </div>
      )}
    </div>
  );
}
