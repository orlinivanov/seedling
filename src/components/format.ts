const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const usdAxis = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatUsd(amount: number): string {
  return usd.format(amount);
}

export function formatSignedUsd(amount: number): string {
  if (amount > 0) return `+${usd.format(amount)}`;
  return usd.format(amount);
}

export function formatAxisUsd(amount: number): string {
  return usdAxis.format(amount);
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

export function formatPct(fraction: number): string {
  const rounded = Number((fraction * 100).toFixed(1));
  if (rounded > 0) return `+${rounded.toFixed(1)}%`;
  return `${rounded.toFixed(1)}%`;
}

export function formatAnnualized(rate: number | null): string {
  if (rate === null) return "under a year";
  const rounded = Number((rate * 100).toFixed(1));
  return `${rounded.toFixed(1)}%/yr`;
}
