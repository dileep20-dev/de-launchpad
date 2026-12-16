import "server-only";

export async function sendAmplitudeServerEvent(
  eventName: string,
  userId: string | null,
  properties: Record<string, string | number | boolean | null>,
  userEmail?: string | null,
) {
  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey) return;

  try {
    await fetch("https://api2.amplitude.com/2/httpapi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        events: [{
          ...(userEmail || userId ? { user_id: userEmail || userId } : {}),
          event_type: eventName,
          event_properties: properties,
        }],
      }),
      signal: AbortSignal.timeout(3_000),
      cache: "no-store",
    });
  } catch {
    // Remote analytics delivery is best-effort; do not make payment or webhook retries depend on it.
  }
}
