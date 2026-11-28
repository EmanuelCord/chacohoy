import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/auth";
import { runGremialIngestor } from "@/services/gremial-ingestor";

export const dynamic = "force-dynamic";

async function authorizeCronOrAdmin(req: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }
  if (await isAuthenticatedRequest()) {
    return true;
  }
  // Vercel Cron en Hobby envía cabecera x-vercel-cron cuando corre automáticamente
  if (req.headers.get("x-vercel-cron") === "1") {
    return true;
  }
  return false;
}

export async function GET(req: NextRequest) {
  if (!(await authorizeCronOrAdmin(req))) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const summary = await runGremialIngestor(5);
  return NextResponse.json({ ok: true, ...summary });
}

export async function POST(req: NextRequest) {
  if (!(await authorizeCronOrAdmin(req))) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const summary = await runGremialIngestor(8);
  return NextResponse.json({
    ok: true,
    ...summary,
    message: `Ingesta Gremial finalizada: ${summary.processed} noticias sindicales agregadas.`,
  });
}
