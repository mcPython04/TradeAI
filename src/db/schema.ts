import {
  pgTable,
  uuid,
  text,
  numeric,
  integer,
  timestamp,
  pgEnum,
  customType,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const tradeSide = pgEnum("trade_side", ["long", "short"]);

export const trades = pgTable("trades", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  ticker: text("ticker").notNull(),
  side: tradeSide("side").notNull().default("long"),
  quantity: numeric("quantity", { precision: 18, scale: 6 }).notNull(),
  entryPrice: numeric("entry_price", { precision: 18, scale: 6 }),
  exitPrice: numeric("exit_price", { precision: 18, scale: 6 }),
  pnl: numeric("pnl", { precision: 18, scale: 2 }),
  entryDate: timestamp("entry_date", { mode: "date" }).notNull(),
  exitDate: timestamp("exit_date", { mode: "date" }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Trade = typeof trades.$inferSelect;
export type NewTrade = typeof trades.$inferInsert;

export const tradeScreenshots = pgTable("trade_screenshots", {
  tradeId: uuid("trade_id")
    .primaryKey()
    .references(() => trades.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull(),
  contentType: text("content_type").notNull(),
  data: bytea("data").notNull(),
  size: integer("size").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
