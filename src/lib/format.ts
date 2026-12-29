export function formatNumber(value: string) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 4 });
}

/** Text color for a trade's P&L in tables and on the detail page. */
export function pnlTone(pnl: number | null) {
  if (pnl === null) return "text-muted";
  return pnl >= 0 ? "text-profit" : "text-loss";
}
