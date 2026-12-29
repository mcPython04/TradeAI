"use client";

import Link from "next/link";
import type { Trade } from "@/db/schema";
import { formatNumber, pnlTone } from "@/lib/format";
import { tradePnl } from "@/lib/trade-math";

export default function DayTradesModal({
  date,
  trades,
  onClose,
}: {
  date: string;
  trades: Trade[];
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
      onClick={onClose}
    >
      <div
        className="card popover max-h-[80vh] w-full max-w-2xl overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">{date}</h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm"
          >
            Close
          </button>
        </div>

        <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Side</th>
              <th>Qty</th>
              <th>Entry</th>
              <th>Exit</th>
              <th>P&amp;L</th>
            </tr>
          </thead>
          <tbody>
            {trades.map((trade) => {
              const pnl = tradePnl(trade);
              return (
                <tr key={trade.id}>
                  <td className="font-semibold">
                    <Link href={`/trades/${trade.id}`} className="text-accent underline">
                      {trade.ticker}
                    </Link>
                  </td>
                  <td className="capitalize text-muted">{trade.side}</td>
                  <td>{formatNumber(trade.quantity)}</td>
                  <td>
                    {trade.entryPrice ? formatNumber(trade.entryPrice) : "—"}
                  </td>
                  <td>
                    {trade.exitPrice ? formatNumber(trade.exitPrice) : "—"}
                  </td>
                  <td
                    className={`font-semibold ${pnlTone(pnl)}`}
                  >
                    {pnl === null ? "open" : pnl.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
