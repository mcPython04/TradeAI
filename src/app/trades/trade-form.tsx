import type { Trade } from "@/db/schema";
import ScreenshotField from "@/components/screenshot-field";
import NumericInput from "@/components/numeric-input";
import DateInput from "@/components/date-input";

function Required() {
  return (
    <span className="text-red-600" aria-hidden="true">
      {" "}
      *
    </span>
  );
}

function trimNumber(value: string | null | undefined) {
  if (!value) return "";
  return value.includes(".") ? value.replace(/\.?0+$/, "") : value;
}

function toDateInputValue(date: Date | null | undefined) {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

export default function TradeForm({
  trade,
  hasScreenshot,
  action,
}: {
  trade?: Trade;
  hasScreenshot?: boolean;
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="flex max-w-lg flex-col gap-4">
      <p className="text-xs text-gray-500">
        <span className="text-red-600">*</span> Required
      </p>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span>
            Ticker
            <Required />
          </span>
          <input
            name="ticker"
            required
            autoCapitalize="characters"
            spellCheck={false}
            defaultValue={trade?.ticker}
            placeholder="AAPL"
            className="rounded border px-3 py-2 uppercase"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            Side
            <Required />
          </span>
          <select
            name="side"
            defaultValue={trade?.side ?? "long"}
            className="rounded border px-3 py-2"
          >
            <option value="long">Long</option>
            <option value="short">Short</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span>
            Quantity
            <Required />
          </span>
          <NumericInput
            name="quantity"
            required
            defaultValue={trimNumber(trade?.quantity)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Entry price
          <NumericInput
            name="entryPrice"
            defaultValue={trimNumber(trade?.entryPrice)}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span>
            Entry date
            <Required />
          </span>
          <DateInput
            name="entryDate"
            required
            defaultValue={toDateInputValue(trade?.entryDate)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Exit price
          <NumericInput
            name="exitPrice"
            defaultValue={trimNumber(trade?.exitPrice)}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        Exit date (optional)
        <DateInput
          name="exitDate"
          defaultValue={toDateInputValue(trade?.exitDate)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span>
          P&amp;L ($)
          <Required />
        </span>
        <NumericInput
          name="pnl"
          required
          allowNegative
          defaultValue={trimNumber(trade?.pnl)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Notes
        <textarea
          name="notes"
          rows={4}
          defaultValue={trade?.notes ?? ""}
          className="rounded border px-3 py-2"
        />
      </label>

      <ScreenshotField
        existingUrl={trade && hasScreenshot ? `/trades/${trade.id}/screenshot` : undefined}
      />

      <button
        type="submit"
        className="rounded bg-gray-900 px-4 py-2 text-white"
      >
        {trade ? "Save changes" : "Add trade"}
      </button>
    </form>
  );
}
