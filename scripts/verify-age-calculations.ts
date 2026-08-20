import { ageBetween, birthdayInYear, dayDifference, parseISODate } from "../client/src/lib/dateMath";

function expectDate(input: string) {
  const date = parseISODate(input);
  if (!date) throw new Error(`Invalid test date: ${input}`);
  return date;
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const standard = ageBetween(expectDate("2000-01-15"), expectDate("2026-08-20"));
assert(standard?.years === 26 && standard.months === 7 && standard.days === 5, "Standard calendar age failed");

const leapSpan = ageBetween(expectDate("2024-02-29"), expectDate("2025-02-28"));
assert(leapSpan?.years === 0 && leapSpan.months === 11 && leapSpan.days === 30, "Leap-year age handling failed");

const leapBirthday = birthdayInYear(expectDate("2024-02-29"), 2025);
assert(leapBirthday.month === 2 && leapBirthday.day === 28, "Leap-year birthday fallback failed");

assert(dayDifference(expectDate("2024-02-28"), expectDate("2024-03-01")) === 2, "Leap-day day difference failed");
assert(ageBetween(expectDate("2026-01-01"), expectDate("2025-12-31")) === null, "Past reference validation failed");

console.log("Age calculation verification passed.");
