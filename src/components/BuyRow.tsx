import type { BuyView } from "@/core/valuation";
import { formatAnnualized, formatDate, formatPct, formatUsd } from "./format";
import styles from "./portfolio.module.css";

export function BuyRow({ buy }: { buy: BuyView }) {
  const tone = buy.gain >= 0 ? styles.up : styles.down;
  return (
    <p className={styles.row}>
      {formatDate(buy.boughtOn)} · {formatUsd(buy.invested)} → {formatUsd(buy.value)} ·{" "}
      <span className={tone}>{formatPct(buy.gainPct)}</span>
      {" · "}
      <span className={buy.annualized === null ? styles.muted : tone}>
        {formatAnnualized(buy.annualized)}
      </span>
    </p>
  );
}
