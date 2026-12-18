import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { PipelineVisual } from "@/components/pipeline-visual";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;

  return (
    <main className="min-h-screen bg-[#0F172A] text-white lg:grid lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden border-b border-white/[.08] px-6 py-7 sm:px-10 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-14 lg:py-12">
        <PipelineVisual className="inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="auth-data-node floating-glow-orb absolute left-[18%] top-[38%] size-3" />
          <span className="auth-data-node auth-data-node-square floating-glow-orb absolute left-[68%] top-[28%] size-2" style={{ animationDelay: "-2s" }} />
          <span className="auth-data-node floating-glow-orb absolute left-[76%] top-[69%] size-2.5" style={{ animationDelay: "-4s" }} />
          <span className="auth-data-node auth-data-node-square floating-glow-orb absolute left-[34%] top-[78%] size-2" style={{ animationDelay: "-6s" }} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/15 via-transparent to-[#0F172A]/60" />
        <Link href="/" className="relative z-10 inline-flex items-center gap-3 text-xs font-bold tracking-[.18em] text-white">
          <span className="grid size-10 place-items-center rounded-xl bg-[#1F6BFF] text-sm tracking-normal shadow-lg shadow-blue-950/50">DE</span>
          LAUNCHPAD<span className="text-[#38BDF8]">.</span>
        </Link>
        <div className="relative z-10 py-8 lg:py-0">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[.22em] text-[#38BDF8]">Learn · Build · Grow</p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-[1.02] tracking-[-.055em] sm:text-5xl lg:text-7xl">
            Build your future on a stronger <span className="text-[#38BDF8]">pipeline.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-6 text-slate-300/75">A practical path into data engineering, built for the next generation of builders.</p>
        </div>
        <p className="relative z-10 hidden text-[10px] uppercase tracking-[.18em] text-slate-400 sm:block">From first query to cloud-scale data systems</p>
      </section>

      <section className="relative flex min-h-[68vh] items-center justify-center overflow-hidden px-5 py-10 sm:px-8 lg:min-h-screen lg:px-12">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-1/4 size-80 rounded-full bg-[#1F6BFF]/15 blur-[120px]" />
        <div className="relative w-full max-w-[470px] rounded-3xl border border-white/[.12] bg-white/[.045] p-6 shadow-[0_28px_90px_rgba(2,8,23,.4)] backdrop-blur-2xl sm:p-9">
          <div className="mb-7 flex items-center justify-between border-b border-white/[.08] pb-5">
            <div><p className="text-xs font-semibold tracking-wide text-white">DE Launchpad</p><p className="mt-1 text-[10px] text-slate-500">Your data career starts here</p></div>
            <span className="rounded-full border border-sky-300/20 bg-sky-300/[.08] px-3 py-1 text-[9px] font-semibold uppercase tracking-[.15em] text-sky-200">Secure access</span>
          </div>
          <Suspense fallback={<div className="text-sm text-slate-400">Loading…</div>}>
            <AuthForm initialMode={mode === "signup" ? "signup" : "login"} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
