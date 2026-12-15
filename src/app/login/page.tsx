import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;

  return (
    <main className="grid min-h-screen bg-[#f7f8f4] lg:grid-cols-[1fr_.85fr]">
      <section className="relative hidden overflow-hidden bg-[#1d3328] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <a href="/" className="flex items-center gap-3 text-sm font-semibold tracking-wide"><span className="grid size-10 place-items-center rounded-full bg-[#d7f56b] text-[#17231e]">DE</span> LAUNCHPAD</a>
        <div className="relative z-10 pb-8"><p className="mb-5 text-[11px] font-semibold uppercase tracking-[.2em] text-[#d7f56b]">Learn · Build · Grow</p><h1 className="display-font max-w-xl text-7xl leading-[.94]">Make room<br/>for your next<br/><span className="italic text-[#b3c998]">big thing.</span></h1><p className="mt-7 max-w-md text-sm leading-6 text-white/65">Your data engineering journey starts with a single step. We’ll help you take it.</p></div>
        <p className="text-xs text-white/45">A practical path into data engineering.</p>
        <div className="grain absolute -bottom-24 -right-20 size-96 rounded-full opacity-20" />
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[410px]">
          <a href="/" className="mb-14 inline-flex items-center gap-3 text-sm font-semibold tracking-wide lg:hidden"><span className="grid size-9 place-items-center rounded-full bg-[#d7f56b] text-[#17231e]">DE</span> LAUNCHPAD</a>
          <Suspense fallback={<div className="text-sm text-[#718078]">Loading…</div>}><AuthForm initialMode={mode === "signup" ? "signup" : "login"} /></Suspense>
        </div>
      </section>
    </main>
  );
}
