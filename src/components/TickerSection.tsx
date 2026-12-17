import type { Ticker } from "@/core/schemas";
import type { BuyView, Growth } from "@/core/valuation";
import { BuyRow } from "./BuyRow";
import { TotalsCard } from "./TotalsCard";
import styles from "./portfolio.module.css";

export function TickerSection({
  ticker,
  growth,
  buys,
}: {
  ticker: Ticker;
  growth: Growth;
  buys: readonly BuyView[];
}) {
  return (
    <section className={styles.ticker} aria-labelledby={`ticker-${ticker}`}>
      <h2 id={`ticker-${ticker}`} className={styles.symbol}>
        {ticker}
      </h2>
      <p className={styles.madeup}>Made-up ticker</p>
      <TotalsCard growth={growth} />
      <ul className={styles.buys}>
        {buys.map((buy) => (
          <li key={buy.id}>
            <BuyRow buy={buy} />
          </li>
        ))}
      </ul>
    </section>
  );
}
