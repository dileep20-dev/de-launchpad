import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function isAuthorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const authorization = request.headers.get("authorization");
  const bearerSecret = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;
  const provided = request.headers.get("x-cron-secret") ?? bearerSecret;
  if (!provided) return false;

  const expectedBuffer = Buffer.from(secret);
  const providedBuffer = Buffer.from(provided);
  return expectedBuffer.length === providedBuffer.length && timingSafeEqual(expectedBuffer, providedBuffer);
}

async function runRollup(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const requestedDate = request.nextUrl.searchParams.get("date");
  if (requestedDate && !/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
    return NextResponse.json({ error: "date must be in YYYY-MM-DD format." }, { status: 400 });
  }
  if (requestedDate) {
    const parsedDate = new Date(`${requestedDate}T00:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== requestedDate) {
      return NextResponse.json({ error: "date must be a valid calendar date." }, { status: 400 });
    }
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc(
    "rollup_daily_metrics",
    requestedDate ? { p_date: requestedDate } : {},
  );

  if (error) {
    return NextResponse.json({ error: "Daily metrics rollup failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true, daily_metrics: data });
}

export async function GET(request: NextRequest) {
  return runRollup(request);
}

export async function POST(request: NextRequest) {
  return runRollup(request);
}
