import { daysBetween } from "./days";
import { cagr, xirr } from "./returns";
import type { DemoPortfolio, IsoDate, Ticker } from "./schemas";
import { closeOn } from "./series";

export type Growth = {
  readonly invested: number;
  readonly value: number;
  readonly gain: number;
  readonly gainPct: number;
  readonly annualized: number | null; // null when held < 365 days
};

export type BuyView = Growth & {
  readonly id: string;
  readonly ticker: Ticker;
  readonly boughtOn: IsoDate;
  readonly shares: number;
  readonly days: number;
};

export type ChartPoint = {
  readonly date: IsoDate;
  readonly byBuy: Readonly<Record<string, number>>; // value per buy id; 0 before boughtOn
};

export type PortfolioView = {
  readonly name: string;
  readonly asOf: IsoDate;
  readonly total: Growth; // total.annualized = XIRR over all buys
  readonly byTicker: readonly {
    ticker: Ticker;
    growth: Growth;
    buys: readonly BuyView[];
  }[];
  readonly chart: readonly ChartPoint[]; // one point per close date, from first buy to asOf
};

export function valuePortfolio(p: DemoPortfolio): PortfolioView {
  const asOf = p.asOf;
  const buyViews: BuyView[] = p.buys.map((buy) => {
    if (buy.boughtOn > asOf) {
      throw new Error(`Buy ${buy.id} is after ${asOf}`);
    }
    const series = p.closes[buy.ticker];
    if (!series) {
      throw new Error(`No closes for ${buy.ticker}`);
    }
    const shares = buy.amountUsd / closeOn(series, buy.boughtOn);
    const value = shares * closeOn(series, asOf);
    const days = daysBetween(buy.boughtOn, asOf);
    const invested = buy.amountUsd;
    const gain = value - invested;
    return {
      id: buy.id,
      ticker: buy.ticker,
      boughtOn: buy.boughtOn,
      shares,
      days,
      invested,
      value,
      gain,
      gainPct: gain / invested,
      annualized: cagr(invested, value, days),
    };
  });

  const chart = chartPoints(p, buyViews);
  const tickers: Ticker[] = [];
  for (const buy of buyViews) {
    if (!tickers.includes(buy.ticker)) tickers.push(buy.ticker);
  }

  return {
    name: p.name,
    asOf,
    total: growthOf(buyViews, asOf),
    byTicker: tickers.map((ticker) => {
      const buys = buyViews.filter((buy) => buy.ticker === ticker);
      return { ticker, growth: growthOf(buys, asOf), buys };
    }),
    chart,
  };
}

function growthOf(buys: readonly BuyView[], asOf: IsoDate): Growth {
  let invested = 0;
  let value = 0;
  for (const buy of buys) {
    invested += buy.invested;
    value += buy.value;
  }
  const gain = value - invested;
  return {
    invested,
    value,
    gain,
    gainPct: gain / invested,
    annualized: xirr([
      ...buys.map((buy) => ({ date: buy.boughtOn, amount: -buy.invested })),
      { date: asOf, amount: value },
    ]),
  };
}

function chartPoints(p: DemoPortfolio, buys: readonly BuyView[]): ChartPoint[] {
  const firstBuy = buys.reduce(
    (earliest, buy) => (buy.boughtOn < earliest ? buy.boughtOn : earliest),
    buys[0].boughtOn,
  );
  const dates = new Set<IsoDate>();
  for (const series of Object.values(p.closes)) {
    if (!series) continue;
    for (const point of series) {
      if (point.date >= firstBuy && point.date <= p.asOf) dates.add(point.date);
    }
  }
  if (firstBuy <= p.asOf) dates.add(p.asOf);

  return [...dates].sort().map((date) => {
    const byBuy: Record<string, number> = {};
    for (const buy of buys) {
      if (date < buy.boughtOn) {
        byBuy[buy.id] = 0;
      } else if (date === p.asOf) {
        byBuy[buy.id] = buy.value;
      } else {
        const series = p.closes[buy.ticker];
        if (!series) {
          throw new Error(`No closes for ${buy.ticker}`);
        }
        byBuy[buy.id] = buy.shares * closeOn(series, date);
      }
    }
    return { date, byBuy };
  });
}
