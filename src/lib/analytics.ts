"use client";

import { Identify, identify, init, setUserId, track } from "@amplitude/analytics-browser";

export type AnalyticsEventName =
  | "landing_viewed"
  | "checkout_started"
  | "track_opened"
  | "resource_clicked"
  | "resource_completed";

export type AnalyticsProperties = Record<string, string | number | boolean | null>;

let amplitudeInitialized = false;

function initializeAmplitude() {
  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey || amplitudeInitialized || typeof window === "undefined") return;

  init(apiKey, { defaultTracking: false });
  amplitudeInitialized = true;
}

export function identifyUser(userId: string, email: string, traits: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;

  initializeAmplitude();
  if (amplitudeInitialized) {
    try {
      setUserId(email);
      const userTraits = new Identify().set("user_id", userId);
      for (const [key, value] of Object.entries(traits)) {
        userTraits.set(key, value);
      }
      void identify(userTraits).promise.catch(() => undefined);
    } catch {
      // Analytics failures must not interrupt the student experience.
    }
  }
}

export function trackEvent(eventName: AnalyticsEventName, properties: AnalyticsProperties = {}) {
  if (typeof window === "undefined") return;

  initializeAmplitude();
  if (amplitudeInitialized) {
    try {
      void track(eventName, properties).promise.catch(() => undefined);
    } catch {
      // Analytics failures must not interrupt the student experience.
    }
  }

  try {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName, properties }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics failures must not interrupt the student experience.
  }
}
