"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { identifyUser, trackEvent } from "@/lib/analytics";

type AuthMode = "login" | "signup";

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
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
            data: { full_name: fullName, college, semester },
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
    <>
      <Link href="/" className="mb-12 hidden text-sm text-[#738078] transition hover:text-[#17231e] lg:inline-flex">← Back to home</Link>
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[.18em] text-[#64806a]">{mode === "login" ? "Welcome back" : "A good place to begin"}</p>
      <h2 className="display-font text-5xl">{mode === "login" ? "Sign in." : "Join the launchpad."}</h2>
      <p className="mt-3 text-sm text-[#718078]">{mode === "login" ? "Pick up right where your learning left off." : "Create your account and start building your future."}</p>
      <form action={handleSubmit} className="mt-8 space-y-4">
        {mode === "signup" && <>
          <label className="block text-xs font-medium text-[#44534a]">Full name<input name="fullName" autoComplete="name" required maxLength={120} className="mt-2 w-full rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#a0aaa2] focus:border-[#61816a]" placeholder="Your name" /></label>
          <label className="block text-xs font-medium text-[#44534a]">College <span className="font-normal text-[#9aa39c]">(optional)</span><input name="college" autoComplete="organization" maxLength={160} className="mt-2 w-full rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#a0aaa2] focus:border-[#61816a]" placeholder="Your college or university" /></label>
          <label className="block text-xs font-medium text-[#44534a]">Semester <span className="font-normal text-[#9aa39c]">(optional)</span><input name="semester" maxLength={40} className="mt-2 w-full rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#a0aaa2] focus:border-[#61816a]" placeholder="e.g. Semester 4" /></label>
        </>}
        <label className="block text-xs font-medium text-[#44534a]">Email address<input name="email" type="email" autoComplete="email" required maxLength={254} className="mt-2 w-full rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#a0aaa2] focus:border-[#61816a]" placeholder="you@example.com" /></label>
        <label className="block text-xs font-medium text-[#44534a]">Password<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} className="mt-2 w-full rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#a0aaa2] focus:border-[#61816a]" placeholder="At least 8 characters" /></label>
        {error && <p role="alert" className="rounded-xl bg-[#fff0ed] px-4 py-3 text-sm text-[#a54535]">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-[#edf5e8] px-4 py-3 text-sm leading-5 text-[#42634a]">{message}</p>}
        <button type="submit" disabled={pending} className="mt-2 flex w-full items-center justify-between rounded-full bg-[#1d3328] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#2f704e] disabled:cursor-not-allowed disabled:opacity-60"><span>{pending ? "One moment…" : mode === "login" ? "Sign in to your account" : "Create your account"}</span><span className="grid size-7 place-items-center rounded-full bg-[#d7f56b] text-[#1d3328]">↗</span></button>
      </form>
      <p className="mt-7 text-center text-sm text-[#77837a]">{mode === "login" ? "New to DE Launchpad?" : "Already have an account?"}{" "}<button type="button" onClick={() => { setError(""); setMessage(""); setMode(mode === "login" ? "signup" : "login"); }} className="font-semibold text-[#2f704e] hover:underline">{mode === "login" ? "Create an account" : "Sign in"}</button></p>
    </>
  );
}
