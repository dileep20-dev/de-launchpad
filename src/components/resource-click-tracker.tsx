"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

export function ResourceClickTracker({
  resourceId,
  title,
  resourceType,
  children,
}: {
  resourceId: string;
  title: string;
  resourceType: string;
  children: ReactNode;
}) {
  return (
    <div onClick={() => trackEvent("resource_clicked", {
      resource_id: resourceId,
      resource_title: title,
      resource_type: resourceType,
    })}>
      {children}
    </div>
  );
}
