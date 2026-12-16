import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { AnalyticsEventName, AnalyticsProperties } from "@/lib/analytics";

export const runtime = "nodejs";

const ALLOWED_EVENTS = new Set<AnalyticsEventName>([
  "landing_viewed",
  "checkout_started",
  "track_opened",
  "resource_clicked",
  "resource_completed",
  "track_quiz_passed",
  "track_quiz_failed",
  "signup_completed",
  "login_completed",
  "chatbot_message_sent",
]);
const MAX_BODY_BYTES = 8_192;

function isProperties(value: unknown): value is AnalyticsProperties {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entries = Object.entries(value as Record<string, unknown>);
  return entries.length <= 30 && entries.every(([key, item]) =>
    key.length <= 64 &&
    (item === null || typeof item === "string" || typeof item === "number" || typeof item === "boolean") &&
    (typeof item !== "string" || item.length <= 500) &&
    (typeof item !== "number" || Number.isFinite(item)),
  );
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== request.nextUrl.origin) {
        return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) return NextResponse.json({ error: "Event payload is too large." }, { status: 413 });
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Expected a JSON event." }, { status: 415 });
  }

  let payload: { eventName?: unknown; properties?: unknown };
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Event payload is too large." }, { status: 413 });
    }
    payload = JSON.parse(raw) as typeof payload;
  } catch {
    return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
  }

  if (typeof payload.eventName !== "string" || !ALLOWED_EVENTS.has(payload.eventName as AnalyticsEventName)) {
    return NextResponse.json({ error: "Unsupported event." }, { status: 400 });
  }
  const properties = payload.properties === undefined ? {} : payload.properties;
  if (!isProperties(properties)) return NextResponse.json({ error: "Invalid event properties." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await createAdminClient().from("analytics_events").insert({
    user_id: user?.id ?? null,
    event_name: payload.eventName,
    properties,
  });

  if (error) return NextResponse.json({ error: "Could not save event." }, { status: 500 });

  return NextResponse.json({ received: true }, { status: 202 });
}
