import {
  format,
  parseISO,
  isToday,
  isYesterday,
  isBefore,
  startOfDay,
  subDays,
} from "date-fns";

export function formatDate(date: string | Date, pattern = "dd MMM yyyy"): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, pattern);
}

export function toDateString(date: Date = new Date()): string {
  return format(date, "yyyy-MM-dd");
}

export function getTodayString(): string {
  return toDateString(new Date());
}

export function getYesterdayString(): string {
  return toDateString(subDays(new Date(), 1));
}

export function formatDateLabel(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return formatDate(dateStr);
}

export function isOverdue(dateStr: string, status: string): boolean {
  if (status === "completed") return false;
  const date = parseISO(dateStr);
  return isBefore(startOfDay(date), startOfDay(new Date()));
}

export function isDateInRange(
  dateStr: string,
  from?: string,
  to?: string
): boolean {
  if (!from && !to) return true;
  const date = dateStr;
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}
