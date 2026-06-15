import { format, formatDistanceToNow, isSameDay, parseISO, addHours, startOfDay, subDays, addDays, differenceInCalendarDays } from "date-fns";
import { ru } from "date-fns/locale";
import { DEMO_REFERENCE_DATE } from "@/config/demo-date";

const appToday = startOfDay(parseISO(DEMO_REFERENCE_DATE));
const appYesterday = subDays(appToday, 1);
const appTomorrow = addDays(appToday, 1);

function isAppTomorrow(d: Date): boolean {
  return isSameDay(d, appTomorrow);
}

export function formatRelativeCalendarDate(dateStr: string): string {
  const d = startOfDay(parseISO(dateStr));

  if (isAppToday(d)) return "Сегодня";
  if (isAppTomorrow(d)) return "Завтра";
  if (isSameDay(d, appYesterday)) return "Вчера";

  return format(d, "d MMMM", { locale: ru });
}

function isAppToday(d: Date): boolean {
  return isSameDay(d, appToday);
}

function isBeforeAppToday(d: Date): boolean {
  return startOfDay(d) < appToday;
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "d MMMM yyyy", { locale: ru });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "d MMM yyyy, HH:mm", { locale: ru });
}

export function formatRelative(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: ru });
}

/** "Сегодня", "Завтра" or "через N дней" for upcoming calendar dates */
export function formatDaysUntil(dateStr: string): string | null {
  const target = startOfDay(parseISO(dateStr));
  const today = startOfDay(new Date());
  const days = differenceInCalendarDays(target, today);

  if (days < 0) return null;
  if (days === 0) return "Сегодня";
  if (days === 1) return "Завтра";
  return `через ${formatPluralCount(days, "день", "дня", "дней")}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} ч ${m} мин` : `${h} ч`;
}

export function formatViewTime(seconds: number): string {
  if (seconds < 60) return `${seconds} сек`;
  const m = Math.floor(seconds / 60);
  return `${m} мин`;
}

export function isOverdue(date: string): boolean {
  const d = parseISO(date);
  return isBeforeAppToday(d);
}

export type DealKanbanTaskStatusTone = "none" | "overdue" | "today" | "tomorrow";

export function getDealKanbanTaskStatus(deal: {
  nextStep?: string;
  nextTaskDue?: string;
  hasOverdueTask?: boolean;
}): { label: string; tone: DealKanbanTaskStatusTone } {
  if (!deal.nextStep || !deal.nextTaskDue) {
    return { label: "Нет задач", tone: "none" };
  }

  const dueDay = startOfDay(parseISO(deal.nextTaskDue));

  if (deal.hasOverdueTask || isBeforeAppToday(dueDay)) {
    return { label: "Просрочена задача", tone: "overdue" };
  }
  if (isAppToday(dueDay)) {
    return { label: "Задача на сегодня", tone: "today" };
  }
  if (isAppTomorrow(dueDay)) {
    return { label: "Задача на завтра", tone: "tomorrow" };
  }

  return { label: "Нет задач", tone: "none" };
}

export function formatTaskDueLabel(dateStr: string): { label: string; isOverdue: boolean } {
  const d = parseISO(dateStr);
  const time = format(d, "HH:mm");
  const isAllDay = time === "00:00";
  const endTime = format(addHours(d, 1), "HH:mm");

  if (isAppToday(d)) {
    const label = isAllDay ? "Сегодня, весь день" : `Сегодня ${time} - ${endTime}`;
    return { label, isOverdue: false };
  }

  if (isAppTomorrow(d)) {
    const label = isAllDay ? "Завтра, весь день" : `Завтра ${time} - ${endTime}`;
    return { label, isOverdue: false };
  }

  if (isSameDay(d, appYesterday)) {
    const label = isAllDay ? "Вчера, весь день" : `Вчера ${time}`;
    return { label, isOverdue: true };
  }

  if (isBeforeAppToday(d)) {
    const label = isAllDay
      ? format(d, "d MMM", { locale: ru }) + " Весь день"
      : format(d, "d MMM, HH:mm", { locale: ru });
    return { label, isOverdue: true };
  }

  const label = isAllDay
    ? format(d, "d MMM", { locale: ru }) + " Весь день"
    : format(d, "d MMM, HH:mm", { locale: ru });
  return { label, isOverdue: false };
}

export function pluralTasks(count: number): string {
  return formatPluralCount(count, "задача", "задачи", "задач");
}

export function formatPluralCount(
  count: number,
  one: string,
  few: string,
  many: string
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod100 >= 11 && mod100 <= 14) return `${count} ${many}`;
  if (mod10 === 1) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} ${few}`;
  return `${count} ${many}`;
}

export function pluralBlocks(count: number): string {
  return formatPluralCount(count, "блок", "блока", "блоков");
}

export function pluralStages(count: number): string {
  return formatPluralCount(count, "этап", "этапа", "этапов");
}

export function slugify(text: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
    з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
    ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return text
    .toLowerCase()
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
