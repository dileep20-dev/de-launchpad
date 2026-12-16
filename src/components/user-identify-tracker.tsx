"use client";

import { useEffect } from "react";
import { identifyUser } from "@/lib/analytics";

export function UserIdentifyTracker({
  userId,
  email,
  name,
}: {
  userId: string;
  email: string;
  name: string;
}) {
  useEffect(() => {
    identifyUser(userId, email, { name });
  }, [email, name, userId]);

  return null;
}
