import type { Growth } from "@/core/valuation";
import { formatAnnualized, formatPct, formatSignedUsd, formatUsd } from "./format";
import styles from "./portfolio.module.css";

export function TotalsCard({ growth }: { growth: Growth }) {
  const tone = growth.gain >= 0 ? styles.up : styles.down;
  return (
    <dl className={styles.totals}>
      <div className={styles.stat}>
        <dt>Invested</dt>
        <dd>{formatUsd(growth.invested)}</dd>
      </div>
      <div className={styles.stat}>
        <dt>Value</dt>
        <dd>{formatUsd(growth.value)}</dd>
      </div>
      <div className={styles.stat}>
        <dt>Gain</dt>
        <dd className={tone}>{formatSignedUsd(growth.gain)}</dd>
      </div>
      <div className={styles.stat}>
        <dt>Gain %</dt>
        <dd className={tone}>{formatPct(growth.gainPct)}</dd>
      </div>
      <div className={styles.stat}>
        <dt>Annualized</dt>
        <dd className={growth.annualized === null ? styles.muted : tone}>
          {formatAnnualized(growth.annualized)}
        </dd>
      </div>
    </dl>
  );
}
