import { daysBetween } from "./days";
import type { IsoDate } from "./schemas";

const YEAR_DAYS = 365.25;

export function cagr(invested: number, value: number, days: number): number | null {
  if (days < 365) return null;
  const rate = (value / invested) ** (YEAR_DAYS / days) - 1;
  return Number.isFinite(rate) ? rate : null;
}

export type CashFlow = { readonly date: IsoDate; readonly amount: number };

/**
 * Annual rate that zeroes net present value.
 * Buys are negative; the holding's value on asOf is positive.
 * Year length is 365.25 so a single buy matches {@link cagr}.
 * Newton–Raphson first, then bisection. Null when no root exists.
 */
export function xirr(flows: readonly CashFlow[]): number | null {
  if (flows.length < 2) return null;
  const hasPositive = flows.some((flow) => flow.amount > 0);
  const hasNegative = flows.some((flow) => flow.amount < 0);
  if (!hasPositive || !hasNegative) return null;

  let origin: IsoDate = flows[0].date;
  for (const flow of flows) {
    if (flow.date < origin) origin = flow.date;
  }

  const npv = (rate: number): number => {
    if (rate <= -1) return Number.NaN;
    let total = 0;
    for (const flow of flows) {
      const years = daysBetween(origin, flow.date) / YEAR_DAYS;
      total += flow.amount * (1 + rate) ** -years;
    }
    return total;
  };

  const derivative = (rate: number): number => {
    if (rate <= -1) return Number.NaN;
    let total = 0;
    for (const flow of flows) {
      const years = daysBetween(origin, flow.date) / YEAR_DAYS;
      total += flow.amount * -years * (1 + rate) ** (-years - 1);
    }
    return total;
  };

  const accept = (rate: number | null): number | null => {
    if (rate === null || !Number.isFinite(rate) || rate <= -1) return null;
    return Math.abs(npv(rate)) < 1e-6 ? rate : null;
  };

  for (const start of [0.1, 0.3, -0.3, 1, 0]) {
    const root = accept(newton(start, npv, derivative));
    if (root !== null) return root;
  }

  const span = bracket(npv);
  if (span === null) return null;
  return accept(bisect(span[0], span[1], npv));
}

function newton(
  start: number,
  npv: (rate: number) => number,
  derivative: (rate: number) => number,
): number | null {
  let rate = start;
  for (let step = 0; step < 50; step += 1) {
    const value = npv(rate);
    const slope = derivative(rate);
    if (!Number.isFinite(value) || !Number.isFinite(slope) || slope === 0) return null;
    if (Math.abs(value) < 1e-9) return rate;
    const next = rate - value / slope;
    if (!Number.isFinite(next) || next <= -1) return null;
    if (Math.abs(next - rate) < 1e-12) return next;
    rate = next;
  }
  return Math.abs(npv(rate)) < 1e-7 ? rate : null;
}

function bracket(npv: (rate: number) => number): [number, number] | null {
  const samples = [-0.999999];
  for (let step = 0; step <= 240; step += 1) {
    samples.push(-0.9 + (step / 240) * 10.9);
  }
  samples.push(20, 50, 100);

  let previousRate = samples[0];
  let previousValue = npv(previousRate);
  if (previousValue === 0) return [previousRate, previousRate];

  for (let index = 1; index < samples.length; index += 1) {
    const rate = samples[index];
    const value = npv(rate);
    if (value === 0) return [rate, rate];
    if (
      Number.isFinite(previousValue) &&
      Number.isFinite(value) &&
      previousValue * value < 0
    ) {
      return [previousRate, rate];
    }
    previousRate = rate;
    previousValue = value;
  }
  return null;
}

function bisect(
  low: number,
  high: number,
  npv: (rate: number) => number,
): number | null {
  let lowValue = npv(low);
  if (lowValue === 0) return low;
  const highValue = npv(high);
  if (highValue === 0) return high;
  if (!Number.isFinite(lowValue) || !Number.isFinite(highValue) || lowValue * highValue > 0) {
    return null;
  }

  let lo = low;
  let hi = high;
  for (let step = 0; step < 80; step += 1) {
    const mid = (lo + hi) / 2;
    const midValue = npv(mid);
    if (!Number.isFinite(midValue)) return null;
    if (Math.abs(midValue) < 1e-10 || Math.abs(hi - lo) < 1e-12) return mid;
    if (lowValue * midValue <= 0) {
      hi = mid;
    } else {
      lo = mid;
      lowValue = midValue;
    }
  }
  return (lo + hi) / 2;
}
