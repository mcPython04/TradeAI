import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { formatNumber, pnlTone } from "@/lib/format";
import { getTradeById, tradeHasScreenshot, tradePnl } from "@/lib/trades";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatDate(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : "—";
}

// createdAt/updatedAt are instants, unlike the date-only trade dates, so show
// the server's local day (YYYY-MM-DD) instead of the UTC one.
function formatTimestamp(date: Date) {
  return date.toLocaleDateString("en-CA");
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

export default async function TradeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const trade = await getTradeById(userId, id);
  if (!trade) notFound();

  const hasScreenshot = await tradeHasScreenshot(trade.id);
  const screenshotUrl = `/trades/${trade.id}/screenshot`;
  const pnl = tradePnl(trade);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-2">
          <Link href="/trades" className="text-sm text-muted hover:underline">
            &larr; Back to Trades
          </Link>
          <h1 className="page-title">
            {trade.ticker}{" "}
            <span className="font-sans text-sm font-normal capitalize text-muted">
              {trade.side}
            </span>
          </h1>
        </div>
        <Link
          href={`/trades/${trade.id}/edit`}
          className="btn btn-primary"
        >
          Edit
        </Link>
      </div>

      <div className="card p-5">
        <div className="eyebrow">P&amp;L</div>
        <div className={`mt-1 text-3xl font-semibold tabular-nums ${pnlTone(pnl)}`}>
          {pnl === null ? "open" : pnl.toFixed(2)}
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-4 border-t pt-4 sm:grid-cols-3">
          <Detail label="Quantity" value={formatNumber(trade.quantity)} />
          <Detail
            label="Entry price"
            value={trade.entryPrice ? formatNumber(trade.entryPrice) : "—"}
          />
          <Detail
            label="Exit price"
            value={trade.exitPrice ? formatNumber(trade.exitPrice) : "—"}
          />
          <Detail label="Entry date" value={formatDate(trade.entryDate)} />
          <Detail label="Exit date" value={formatDate(trade.exitDate)} />
        </dl>
      </div>

      <section className="card p-5">
        <h2 className="eyebrow">Notes</h2>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm">
          {trade.notes || "—"}
        </p>
      </section>

      <section className="card p-5">
        <h2 className="eyebrow">Screenshot</h2>
        {hasScreenshot ? (
          <a href={screenshotUrl} target="_blank" rel="noreferrer" className="mt-2 block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={screenshotUrl} alt="Trade screenshot" className="w-full rounded-lg border" />
          </a>
        ) : (
          <p className="mt-2 text-sm text-muted">No screenshot</p>
        )}
      </section>

      <p className="text-xs text-muted">
        Added {formatTimestamp(trade.createdAt)} · Last updated{" "}
        {formatTimestamp(trade.updatedAt)}
      </p>
    </div>
  );
}
