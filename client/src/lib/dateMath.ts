/** Date-only helpers: all functions use UTC constructors only to avoid local-timezone date shifts. */
export type CivilDate = { year: number; month: number; day: number };
export type AgeParts = { years: number; months: number; days: number };

const MS_PER_DAY = 86_400_000;

export function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parseISODate(value: string): CivilDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function toDayNumber(date: CivilDate) {
  return Date.UTC(date.year, date.month - 1, date.day) / MS_PER_DAY;
}

export function compareDates(a: CivilDate, b: CivilDate) {
  return toDayNumber(a) - toDayNumber(b);
}

export function addYearsClamped(date: CivilDate, years: number): CivilDate {
  const year = date.year + years;
  return { year, month: date.month, day: Math.min(date.day, daysInMonth(year, date.month)) };
}

export function birthdayInYear(dateOfBirth: CivilDate, year: number): CivilDate {
  return { year, month: dateOfBirth.month, day: Math.min(dateOfBirth.day, daysInMonth(year, dateOfBirth.month)) };
}

export function ageBetween(start: CivilDate, end: CivilDate): AgeParts | null {
  if (compareDates(end, start) < 0) return null;
  let years = end.year - start.year;
  let months = end.month - start.month;
  let days = end.day - start.day;
  if (days < 0) {
    months -= 1;
    const previousMonth = end.month === 1 ? 12 : end.month - 1;
    const previousYear = end.month === 1 ? end.year - 1 : end.year;
    days += daysInMonth(previousYear, previousMonth);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

export function dayDifference(start: CivilDate, end: CivilDate) {
  return toDayNumber(end) - toDayNumber(start);
}

export function localTodayISO() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDate(date: CivilDate, withWeekday = false) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withWeekday ? { weekday: "long" } : {}),
  });
  return formatter.format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
}

export function weekdayName(date: CivilDate) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long" }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
}
