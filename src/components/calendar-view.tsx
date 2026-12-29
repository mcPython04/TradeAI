"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CalendarCell } from "@/lib/calendar";
import { adjacentMonthParam, currentMonthParam } from "@/lib/calendar";
import { formatCalendarPnl, formatTradeCount, formatWinRate } from "@/lib/calendar-format";
import type { DayBucket } from "@/lib/trades";
import DayTradesModal from "./day-trades-modal";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pnlColor(pnl: number) {
  if (pnl === 0) return "text-ink";
  return pnl > 0 ? "text-profit" : "text-loss";
}

function weekPnlColor(pnl: number) {
  if (pnl === 0) return "text-ink";
  return pnl > 0 ? "text-profit" : "text-loss";
}

function DayCell({
  cell,
  bucket,
  onSelect,
}: {
  cell: CalendarCell;
  bucket: DayBucket | undefined;
  onSelect: (date: string) => void;
}) {
  if (!cell.date) {
    return <div className="min-h-27" />;
  }

  if (!bucket) {
    return (
      <div className="min-h-27 rounded-card border bg-subtle p-2.5 text-muted">
        <div className="text-xs">{cell.dayOfMonth}</div>
      </div>
    );
  }

  const isWin = bucket.pnl >= 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(cell.date!)}
      className={`flex min-h-27 cursor-pointer flex-col items-start gap-0.5 rounded-card border p-2.5 text-left transition-colors ${
        isWin
          ? "border-profit-line bg-profit-bg hover:bg-profit-hover"
          : "border-loss-line bg-loss-bg hover:bg-loss-hover"
      }`}
    >
      <div className="text-xs text-muted">{cell.dayOfMonth}</div>
      <div className="text-base font-semibold tabular-nums text-ink">
        {formatCalendarPnl(bucket.pnl)}
      </div>
      <div className="text-xs text-muted">{formatTradeCount(bucket.tradeCount)}</div>
      <div className="text-xs text-muted">{formatWinRate(bucket.winRate)}</div>
    </button>
  );
}

function WeekSummaryCell({
  weekNumber,
  row,
  dayBuckets,
}: {
  weekNumber: number;
  row: CalendarCell[];
  dayBuckets: Record<string, DayBucket>;
}) {
  let pnl = 0;
  let tradeCount = 0;

  for (const cell of row) {
    if (!cell.date) continue;
    const bucket = dayBuckets[cell.date];
    if (!bucket) continue;
    pnl += bucket.pnl;
    tradeCount += bucket.tradeCount;
  }

  return (
    <div className="card min-h-27 p-2.5">
      <div className="text-xs font-medium text-muted">Week {weekNumber}</div>
      <div className={`mt-1 text-base font-semibold tabular-nums ${weekPnlColor(pnl)}`}>
        {formatCalendarPnl(pnl)}
      </div>
      <div className="text-xs text-muted">{formatTradeCount(tradeCount)}</div>
    </div>
  );
}

export default function CalendarView({
  year,
  month,
  monthLabel,
  monthPnl,
  grid,
  dayBuckets,
}: {
  year: number;
  month: number;
  monthLabel: string;
  monthPnl: number;
  grid: CalendarCell[][];
  dayBuckets: Record<string, DayBucket>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  function goToMonth(newMonth: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", newMonth);
    router.push(`${pathname}?${params.toString()}`);
  }

  const selectedBucket = selectedDate ? dayBuckets[selectedDate] : undefined;

  return (
    <div className="overflow-x-auto">
      <div className="flex min-w-[760px] flex-col gap-2.5">
      <div className="mb-2 grid grid-cols-8 items-center gap-2.5">
        <div className="col-span-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => goToMonth(adjacentMonthParam(year, month, -1))}
            className="btn"
            aria-label="Previous month"
          >
            &larr;
          </button>
          <h2 className="font-serif text-xl font-semibold">{monthLabel}</h2>
          <button
            type="button"
            onClick={() => goToMonth(adjacentMonthParam(year, month, 1))}
            className="btn"
            aria-label="Next month"
          >
            &rarr;
          </button>
          <button
            type="button"
            onClick={() => goToMonth(currentMonthParam())}
            className="btn"
          >
            Today
          </button>
        </div>
        <div className="col-span-2 col-start-7 flex items-center justify-start gap-2">
          <span className="text-sm text-muted">Monthly P&L:</span>
          <span className={`text-xl font-semibold tabular-nums ${pnlColor(monthPnl)}`}>
            {formatCalendarPnl(monthPnl)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-8 gap-2.5 text-xs font-semibold text-muted">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label}>{label}</div>
        ))}
        <div>Week</div>
      </div>

      <div className="flex flex-col gap-2.5">
        {grid.map((row, i) => (
          <div key={i} className="grid grid-cols-8 gap-2.5">
            {row.map((cell, j) => (
              <DayCell
                key={j}
                cell={cell}
                bucket={cell.date ? dayBuckets[cell.date] : undefined}
                onSelect={setSelectedDate}
              />
            ))}
            <WeekSummaryCell weekNumber={i + 1} row={row} dayBuckets={dayBuckets} />
          </div>
        ))}
      </div>
      </div>

      {selectedDate && selectedBucket && (
        <DayTradesModal
          date={selectedDate}
          trades={selectedBucket.trades}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </div>
  );
}
