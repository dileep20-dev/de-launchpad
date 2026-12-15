"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export function TrackOpenTracker({ slug }: { slug: string }) {
  useEffect(() => {
    trackEvent("track_opened", { track_slug: slug });
  }, [slug]);

  return null;
}
