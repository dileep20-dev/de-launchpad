import "server-only";

export async function sendAmplitudeServerEvent(
  eventType: string,
  userId: string | null,
  eventProperties: Record<string, string | number | boolean | null>,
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
          event_type: eventType,
          ...(userId ? { user_id: userId } : {}),
          event_properties: eventProperties,
          time: Date.now(),
        }],
      }),
      signal: AbortSignal.timeout(3_000),
      cache: "no-store",
    });
  } catch {
    // Remote analytics delivery is best-effort; do not make payment or webhook retries depend on it.
  }
}
