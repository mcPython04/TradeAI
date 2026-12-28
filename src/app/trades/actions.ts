"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { trades, tradeScreenshots } from "@/db/schema";

const NUMBER_RE = /^-?(\d+\.?\d*|\.\d+)$/;

const numeric = z
  .string()
  .trim()
  .regex(NUMBER_RE, "Must be a number")
  .transform(Number);

const tradeSchema = z.object({
  ticker: z.string().trim().min(1).max(20).toUpperCase(),
  side: z.enum(["long", "short"]),
  quantity: numeric.pipe(z.number().positive()),
  entryPrice: numeric.pipe(z.number().positive()).optional(),
  exitPrice: numeric.pipe(z.number().positive()).optional(),
  pnl: numeric,
  entryDate: z.coerce.date(),
  exitDate: z.coerce
    .date()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  notes: z.string().trim().max(2000).optional(),
});

function parseTradeForm(formData: FormData) {
  return tradeSchema.parse({
    ticker: formData.get("ticker"),
    side: formData.get("side"),
    quantity: formData.get("quantity"),
    entryPrice: formData.get("entryPrice") || undefined,
    exitPrice: formData.get("exitPrice") || undefined,
    pnl: formData.get("pnl"),
    entryDate: formData.get("entryDate"),
    exitDate: formData.get("exitDate") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

const MAX_SCREENSHOT_BYTES = 3 * 1024 * 1024;

function detectImageType(bytes: Buffer): string | null {
  if (bytes.length > 8 && bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) {
    return "image/png";
  }
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length > 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

async function saveScreenshot(userId: string, tradeId: string, formData: FormData) {
  const file = formData.get("screenshot");
  if (!(file instanceof File) || file.size === 0) return;
  if (file.size > MAX_SCREENSHOT_BYTES) {
    throw new Error("Screenshot is too large (max 3MB).");
  }

  const data = Buffer.from(await file.arrayBuffer());
  const contentType = detectImageType(data);
  if (!contentType) {
    throw new Error("Screenshot must be a PNG, JPEG, or WebP image.");
  }

  await db
    .insert(tradeScreenshots)
    .values({ tradeId, userId, contentType, data, size: data.length })
    .onConflictDoUpdate({
      target: tradeScreenshots.tradeId,
      set: { contentType, data, size: data.length, createdAt: new Date() },
    });
}

export async function createTrade(formData: FormData) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = parseTradeForm(formData);

  const [created] = await db
    .insert(trades)
    .values({
      userId,
      ticker: data.ticker,
      side: data.side,
      quantity: String(data.quantity),
      entryPrice: data.entryPrice !== undefined ? String(data.entryPrice) : null,
      exitPrice: data.exitPrice !== undefined ? String(data.exitPrice) : null,
      pnl: String(data.pnl),
      entryDate: data.entryDate,
      exitDate: data.exitDate ?? null,
      notes: data.notes ?? null,
    })
    .returning({ id: trades.id });

  await saveScreenshot(userId, created.id, formData);

  revalidatePath("/trades");
  revalidatePath("/dashboard");
  redirect("/trades");
}

export async function updateTrade(id: string, formData: FormData) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = parseTradeForm(formData);

  const updated = await db
    .update(trades)
    .set({
      ticker: data.ticker,
      side: data.side,
      quantity: String(data.quantity),
      entryPrice: data.entryPrice !== undefined ? String(data.entryPrice) : null,
      exitPrice: data.exitPrice !== undefined ? String(data.exitPrice) : null,
      pnl: String(data.pnl),
      entryDate: data.entryDate,
      exitDate: data.exitDate ?? null,
      notes: data.notes ?? null,
      updatedAt: new Date(),
    })
    .where(and(eq(trades.id, id), eq(trades.userId, userId)))
    .returning({ id: trades.id });

  if (updated.length > 0) {
    const file = formData.get("screenshot");
    if (file instanceof File && file.size > 0) {
      await saveScreenshot(userId, id, formData);
    } else if (formData.get("removeScreenshot") === "1") {
      await db.delete(tradeScreenshots).where(eq(tradeScreenshots.tradeId, id));
    }
  }

  revalidatePath("/trades");
  revalidatePath("/dashboard");
  redirect("/trades");
}

export async function deleteTrade(formData: FormData) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const id = formData.get("id");
  if (typeof id !== "string") return;

  await db
    .delete(trades)
    .where(and(eq(trades.id, id), eq(trades.userId, userId)));

  revalidatePath("/trades");
  revalidatePath("/dashboard");
}
