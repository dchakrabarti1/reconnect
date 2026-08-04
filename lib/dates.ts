export function daysSince(date: Date): number {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export function daysUntil(date: Date): number {
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.floor((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function overdueScore(
  lastContactDate: Date,
  checkInFrequencyDays: number
): number {
  return daysSince(lastContactDate) - checkInFrequencyDays;
}

export function isUpcomingSoon(
  upcomingDate: Date | null | undefined,
  withinDays: number
): boolean {
  if (!upcomingDate) return false;
  const until = daysUntil(upcomingDate);
  return until >= 0 && until <= withinDays;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Parse an HTML date input value (YYYY-MM-DD) as a local calendar date. */
export function parseDateInput(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Format a Date for an HTML date input (YYYY-MM-DD) in local time. */
export function toDateInputValue(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
