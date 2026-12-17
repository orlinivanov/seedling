import type { BuyView, ChartPoint } from "@/core/valuation";
import { formatAxisUsd, formatDate } from "./format";
import styles from "./portfolio.module.css";

const PALETTE: Record<string, readonly string[]> = {
  ACME: ["#0e6b43", "#2f9d68", "#63c48f"],
  GLOBX: ["#1a3f78", "#3c7ec9", "#8eb6e6"],
};
const FALLBACK = ["#6b4f2a", "#c49a52", "#e4d2a8"];

export function GrowthChart({
  chart,
  buys,
}: {
  chart: readonly ChartPoint[];
  buys: readonly BuyView[];
}) {
  if (chart.length === 0 || buys.length === 0) {
    return <p className={styles.caption}>No growth to plot.</p>;
  }

  const ordered = [...buys].sort(
    (a, b) => a.boughtOn.localeCompare(b.boughtOn) || a.id.localeCompare(b.id),
  );
  const colorOf = colorsByBuy(ordered);
  const yMax = niceMax(Math.max(...chart.map((point) => stackTotal(point, ordered))));
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((fraction) => yMax * fraction);

  return (
    <figure className={styles.chart}>
      <div className={styles.plot}>
        <div className={styles.yAxis} aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick}>{formatAxisUsd(tick)}</span>
          ))}
        </div>
        <svg
          className={styles.svg}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          role="img"
          aria-label="Stacked area of each buy's value over time. The oldest buy is the bottom layer."
        >
          <title>Stacked growth by buy</title>
          {ticks.map((tick) => {
            const y = yOf(tick, yMax);
            return (
              <line
                key={tick}
                x1={0}
                x2={100}
                y1={y}
                y2={y}
                stroke="#e4dfd4"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
          {ordered.map((buy, layer) => (
            <path
              key={buy.id}
              d={areaPath(chart, ordered, layer, yMax)}
              fill={colorOf.get(buy.id) ?? FALLBACK[0]}
            />
          ))}
        </svg>
        <div className={styles.xAxis} aria-hidden="true">
          {yearTicks(chart).map((tick) => (
            <span
              key={tick.date}
              className={tick.index === 0 ? `${styles.tick} ${styles.tickStart}` : styles.tick}
              style={{ left: `${xOf(tick.index, chart.length)}%` }}
            >
              {tick.label}
            </span>
          ))}
        </div>
      </div>
      <p className={styles.caption}>Each band is one buy. The oldest sits at the bottom.</p>
      <ul className={styles.legend}>
        {ordered.map((buy) => (
          <li key={buy.id}>
            <span
              className={styles.swatch}
              style={{ background: colorOf.get(buy.id) ?? FALLBACK[0] }}
            />
            {buy.ticker} · {formatDate(buy.boughtOn)}
          </li>
        ))}
      </ul>
    </figure>
  );
}

function colorsByBuy(ordered: readonly BuyView[]): Map<string, string> {
  const seen = new Map<string, number>();
  const colors = new Map<string, string>();
  for (const buy of ordered) {
    const index = seen.get(buy.ticker) ?? 0;
    seen.set(buy.ticker, index + 1);
    const family = PALETTE[buy.ticker] ?? FALLBACK;
    colors.set(buy.id, family[index % family.length]);
  }
  return colors;
}

function stackTotal(point: ChartPoint, ordered: readonly BuyView[]): number {
  return ordered.reduce((sum, buy) => sum + (point.byBuy[buy.id] ?? 0), 0);
}

function niceMax(value: number): number {
  if (value <= 0) return 1;
  const padded = value * 1.06;
  const exponent = 10 ** Math.floor(Math.log10(padded));
  const fraction = padded / exponent;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * exponent;
}

function xOf(index: number, count: number): number {
  if (count <= 1) return 50;
  return (index / (count - 1)) * 100;
}

function yOf(value: number, yMax: number): number {
  return 100 - (value / yMax) * 100;
}

function areaPath(
  chart: readonly ChartPoint[],
  ordered: readonly BuyView[],
  layer: number,
  yMax: number,
): string {
  const upper: string[] = [];
  const lower: string[] = [];
  chart.forEach((point, index) => {
    let below = 0;
    for (let earlier = 0; earlier < layer; earlier += 1) {
      below += point.byBuy[ordered[earlier].id] ?? 0;
    }
    const value = point.byBuy[ordered[layer].id] ?? 0;
    const x = xOf(index, chart.length).toFixed(3);
    upper.push(`${x},${yOf(below + value, yMax).toFixed(3)}`);
    lower.push(`${x},${yOf(below, yMax).toFixed(3)}`);
  });
  return `M${upper.join(" L")} L${[...lower].reverse().join(" L")} Z`;
}

function yearTicks(chart: readonly ChartPoint[]): { date: string; index: number; label: string }[] {
  const ticks: { date: string; index: number; label: string }[] = [];
  chart.forEach((point, index) => {
    const year = Number(point.date.slice(0, 4));
    const isJanuary = point.date.endsWith("-01-01");
    const show = index === 0 || (isJanuary && year % 2 === 0);
    if (!show) return;
    if (ticks.some((tick) => tick.label === String(year))) return;
    ticks.push({ date: point.date, index, label: String(year) });
  });
  return ticks;
}
