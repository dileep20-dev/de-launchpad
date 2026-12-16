"use client";

import { Identify, identify, init, setUserId, track } from "@amplitude/analytics-browser";

export type AnalyticsEventName =
  | "landing_viewed"
  | "checkout_started"
  | "track_opened"
  | "resource_clicked"
  | "resource_completed"
  | "track_quiz_passed"
  | "track_quiz_failed"
  | "signup_completed"
  | "login_completed"
  | "chatbot_message_sent";

export type AnalyticsProperties = Record<string, string | number | boolean | null>;

let amplitudeInitialization: Promise<void> | null = null;

function initializeAmplitude() {
  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey || typeof window === "undefined") return null;

  if (!amplitudeInitialization) {
    try {
      amplitudeInitialization = init(apiKey, { autocapture: true }).promise;
      void amplitudeInitialization.catch(() => {
        amplitudeInitialization = null;
      });
    } catch {
      amplitudeInitialization = null;
      return null;
    }
  }

  return amplitudeInitialization;
}

export function identifyUser(userId: string, email: string, traits: Record<string, string | number | boolean> = {}) {
  const initialization = initializeAmplitude();
  if (initialization) {
    void initialization
      .then(() => {
        setUserId(email);
        const userTraits = new Identify().set("user_id", userId);
        for (const [key, value] of Object.entries(traits)) {
          userTraits.set(key, value);
        }
        return identify(userTraits).promise;
      })
      .catch(() => undefined);
  }
}

export function trackEvent(eventName: AnalyticsEventName, properties: AnalyticsProperties = {}) {
  if (typeof window === "undefined") return;

  const initialization = initializeAmplitude();
  if (initialization) {
    void initialization
      .then(() => track(eventName, properties).promise)
      .catch(() => undefined);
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
