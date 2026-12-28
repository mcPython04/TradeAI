import type { Trade } from "@/db/schema";

export function tradePnl(trade: Trade): number | null {
  return trade.pnl === null ? null : Number(trade.pnl);
}
