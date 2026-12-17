import type { IsoDate } from "./schemas";

const MONTH_LENGTHS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Days since 0001-01-01. The epoch cancels out in a difference. */
function dayNumber(iso: IsoDate): number {
  const [year, month, day] = iso.split("-").map(Number);
  let days = day;
  for (let past = 1; past < year; past += 1) {
    days += isLeapYear(past) ? 366 : 365;
  }
  for (let pastMonth = 1; pastMonth < month; pastMonth += 1) {
    days += MONTH_LENGTHS[pastMonth];
    if (pastMonth === 2 && isLeapYear(year)) days += 1;
  }
  return days;
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return dayNumber(to) - dayNumber(from);
}
