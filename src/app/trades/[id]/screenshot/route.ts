import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { tradeScreenshots, trades } from "@/db/schema";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });

  const rows = await db
    .select({ data: tradeScreenshots.data, contentType: tradeScreenshots.contentType })
    .from(tradeScreenshots)
    .innerJoin(trades, eq(trades.id, tradeScreenshots.tradeId))
    .where(and(eq(tradeScreenshots.tradeId, id), eq(trades.userId, userId)));

  const shot = rows[0];
  if (!shot) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(shot.data), {
    headers: {
      "Content-Type": shot.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=0, must-revalidate",
    },
  });
}
