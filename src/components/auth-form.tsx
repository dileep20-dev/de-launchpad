"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { identifyUser, trackEvent } from "@/lib/analytics";

type AuthMode = "login" | "signup";

const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/15";

function normalizeIndianPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  const mobile = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }
  return `+91${mobile}`;
}

export function AuthForm({ initialMode }: { initialMode: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setError("");
    setMessage("");
    setPending(true);

    try {
      const supabase = createClient();
      const email = String(formData.get("email") ?? "").trim();
      const password = String(formData.get("password") ?? "");

      if (mode === "login") {
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        const userEmail = data.user.email ?? email;
        const fullName = typeof data.user.user_metadata.full_name === "string" ? data.user.user_metadata.full_name : "";
        identifyUser(data.user.id, userEmail, { name: fullName });
        trackEvent("login_completed", { method: "password" });
        router.push("/dashboard");
        router.refresh();
      } else {
        const fullName = String(formData.get("fullName") ?? "").trim();
        const college = String(formData.get("college") ?? "").trim();
        const semester = String(formData.get("semester") ?? "").trim();
        const phone = normalizeIndianPhone(String(formData.get("phone") ?? "").trim());
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
            data: { full_name: fullName, college, semester, phone },
          },
        });
        if (authError) throw authError;
        if (data.user) {
          identifyUser(data.user.id, data.user.email ?? email, { name: fullName });
        }
        trackEvent("signup_completed", { method: "password" });
        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setMessage("Check your inbox for a confirmation link to finish creating your account.");
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <motion.div layout transition={{ type: "spring", stiffness: 280, damping: 30 }}>
      <Link href="/" className="mb-8 inline-flex text-xs font-medium text-slate-400 transition hover:text-sky-300">← Back to home</Link>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
        >
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-sky-300">{mode === "login" ? "Welcome back" : "Your next chapter starts here"}</p>
          <h2 className="text-4xl font-semibold tracking-[-.05em] text-white sm:text-5xl">{mode === "login" ? "Sign in." : "Join the launchpad."}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">{mode === "login" ? "Pick up right where your learning left off." : "Create your account and start building your future."}</p>
          <form action={handleSubmit} className="mt-8 space-y-4">
            {mode === "signup" && <>
              <label className="block text-xs font-medium text-slate-300">Full name<input name="fullName" autoComplete="name" required maxLength={120} className={inputClass} placeholder="Your name" /></label>
              <label className="block text-xs font-medium text-slate-300">Phone number<input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required pattern="(?:\+?91[ -]?)?[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number, optionally with +91." className={inputClass} placeholder="98765 43210" /></label>
              <label className="block text-xs font-medium text-slate-300">College <span className="font-normal text-slate-500">(optional)</span><input name="college" autoComplete="organization" maxLength={160} className={inputClass} placeholder="Your college or university" /></label>
              <label className="block text-xs font-medium text-slate-300">Semester <span className="font-normal text-slate-500">(optional)</span><input name="semester" maxLength={40} className={inputClass} placeholder="e.g. Semester 4" /></label>
            </>}
            <label className="block text-xs font-medium text-slate-300">Email address<input name="email" type="email" autoComplete="email" required maxLength={254} className={inputClass} placeholder="you@example.com" /></label>
            <label className="block text-xs font-medium text-slate-300">Password<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} className={inputClass} placeholder="At least 8 characters" /></label>
            {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
            {message && <p role="status" className="rounded-xl border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-sm leading-5 text-sky-100">{message}</p>}
            <motion.button type="submit" disabled={pending} whileTap={{ scale: 0.985 }} className="mt-2 flex w-full items-center justify-between rounded-xl bg-[#1F6BFF] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"><span>{pending ? "One moment…" : mode === "login" ? "Sign in to your account" : "Create your account"}</span><span className="grid size-7 place-items-center rounded-full bg-white/15 text-white">↗</span></motion.button>
          </form>
        </motion.div>
      </AnimatePresence>
      <p className="mt-7 text-center text-sm text-slate-400">{mode === "login" ? "New to DE Launchpad?" : "Already have an account?"}{" "}<motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => { setError(""); setMessage(""); setMode(mode === "login" ? "signup" : "login"); }} className="font-semibold text-sky-300 hover:text-white hover:underline">{mode === "login" ? "Create an account" : "Sign in"}</motion.button></p>
    </motion.div>
  );
}
