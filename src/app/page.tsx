import { PortfolioView } from "@/components/PortfolioView";
import { valuePortfolio } from "@/core/valuation";
import { getDemoPortfolio } from "@/data/demo";

export default function Home() {
  const view = valuePortfolio(getDemoPortfolio());
  return <PortfolioView view={view} />;
}
