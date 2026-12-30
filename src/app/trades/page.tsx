import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import DateRangeFilter from "@/components/date-range-filter";
import { formatNumber, pnlTone } from "@/lib/format";
import { getTrades, tradePnl } from "@/lib/trades";
import { deleteTrade } from "./actions";

export default async function TradesPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { from, to } = await searchParams;
  const trades = await getTrades(userId, { from, to });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Trades</h1>
        <div className="flex items-center gap-3">
          <DateRangeFilter />
          <Link href="/trades/new" className="btn btn-primary">
            Add Trade
          </Link>
        </div>
      </div>

      {trades.length === 0 ? (
        <p className="card p-6 text-sm text-muted">
          No trades in this range yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
        <table className="data-table min-w-[820px]">
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Side</th>
              <th>Qty</th>
              <th>Entry</th>
              <th>Exit</th>
              <th>Entry Date</th>
              <th>P&amp;L</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {trades.map((trade) => {
              const pnl = tradePnl(trade);
              return (
                <tr key={trade.id}>
                  <td className="font-semibold">
                    <Link href={`/trades/${trade.id}`} className="hover:underline">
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
                  <td>
                    {trade.entryDate.toISOString().slice(0, 10)}
                  </td>
                  <td
                    className={`font-semibold ${pnlTone(pnl)}`}
                  >
                    {pnl === null ? "open" : pnl.toFixed(2)}
                  </td>
                  <td>
                    <div className="flex justify-end gap-3.5">
                      <Link
                        href={`/trades/${trade.id}`}
                        className="text-accent hover:underline"
                      >
                        View
                      </Link>
                      <Link
                        href={`/trades/${trade.id}/edit`}
                        className="text-muted hover:underline"
                      >
                        Edit
                      </Link>
                      <form action={deleteTrade}>
                        <input type="hidden" name="id" value={trade.id} />
                        <button
                          type="submit"
                          className="cursor-pointer text-loss hover:underline"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
