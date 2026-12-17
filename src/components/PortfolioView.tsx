import type { PortfolioView as PortfolioViewModel } from "@/core/valuation";
import { formatAnnualized, formatDate, formatPct } from "./format";
import { GrowthChart } from "./GrowthChart";
import styles from "./portfolio.module.css";
import { TickerSection } from "./TickerSection";
import { TotalsCard } from "./TotalsCard";

export function PortfolioView({ view }: { view: PortfolioViewModel }) {
  const buys = view.byTicker.flatMap((group) => group.buys);
  return (
    <div className={styles.page}>
      <p className={styles.banner} role="note">
        Example data, not real prices
      </p>
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.kicker}>Seedling</p>
          <h1>{view.name}</h1>
          <p className={styles.asOf}>As of {formatDate(view.asOf)}</p>
          <p className={styles.lede}>
            Two invented stocks, a handful of cash buys, and made-up monthly closes.
          </p>
          <p className={styles.compound}>
            Total compounding <strong>{formatPct(view.total.gainPct)}</strong>
            {" · "}
            <strong>{formatAnnualized(view.total.annualized)}</strong>
          </p>
        </header>
        <TotalsCard growth={view.total} />
        <section className={styles.block} aria-labelledby="growth-heading">
          <h2 id="growth-heading" className={styles.sectionTitle}>
            Growth
          </h2>
          <GrowthChart chart={view.chart} buys={buys} />
        </section>
        {view.byTicker.map((group) => (
          <TickerSection
            key={group.ticker}
            ticker={group.ticker}
            growth={group.growth}
            buys={group.buys}
          />
        ))}
        <footer className={styles.footer}>
          <p>Example data, not real prices</p>
        </footer>
      </main>
    </div>
  );
}
