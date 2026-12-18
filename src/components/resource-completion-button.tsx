"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { trackEvent } from "@/lib/analytics";
import { createClient } from "@/lib/supabase/client";

export function ResourceCompletionButton({
  resourceId,
  resourceTitle,
  userId,
  completed: initialCompleted,
}: {
  resourceId: string;
  resourceTitle: string;
  userId: string;
  completed: boolean;
}) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function toggleCompletion() {
    setPending(true);
    setErrorMessage("");

    try {
      const supabase = createClient();
      const result = completed
        ? await supabase.from("resource_completions").delete().eq("user_id", userId).eq("resource_id", resourceId)
        : await supabase.from("resource_completions").insert({ user_id: userId, resource_id: resourceId });

      if (result.error) throw new Error("Unable to update your completion status. Please try again.");
      setCompleted(!completed);
      if (!completed) trackEvent("resource_completed", { resource_id: resourceId, resource_title: resourceTitle });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update your completion status. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-5 border-t border-white/[.07] pt-4">
      <motion.button
        type="button"
        aria-pressed={completed}
        disabled={pending}
        onClick={toggleCompletion}
        whileTap={{ scale: 0.96 }}
        className="rounded-full border border-lime-300/30 px-4 py-2 text-xs font-medium text-lime-200 transition hover:bg-lime-300/10 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Saving…" : completed ? "Completed · click to undo" : "Mark as completed"}
      </motion.button>
      {errorMessage && <p role="alert" className="mt-2 text-xs text-rose-300">{errorMessage}</p>}
    </div>
  );
}
