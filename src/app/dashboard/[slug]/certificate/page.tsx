import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { isPassingQuizAttempt } from "@/lib/lms";
import { requirePaidStudent } from "@/lib/portal";

export default async function CertificatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, profile, user } = await requirePaidStudent();
  const { data: track, error: trackError } = await supabase
    .from("tracks")
    .select("id, slug, title")
    .eq("slug", slug)
    .maybeSingle();
  if (trackError) throw new Error("Unable to load this certificate right now.");
  if (!track) notFound();

  const { data: attempt, error: attemptError } = await supabase
    .from("quiz_attempts")
    .select("score, total, passed, certificate_code, created_at")
    .eq("user_id", user.id)
    .eq("track_id", track.id)
    .eq("passed", true)
    .not("certificate_code", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (attemptError) throw new Error("Unable to verify your certificate right now.");
  if (!attempt || !isPassingQuizAttempt(attempt) || !attempt.certificate_code) notFound();

  const issueDate = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(attempt.created_at));
  const scorePercent = Math.round((attempt.score / attempt.total) * 100);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:px-8 sm:py-12">
      <div className="print-hide mx-auto mb-8 flex max-w-5xl flex-wrap items-center justify-between gap-4">
        <Link href={`/dashboard/${track.slug}`} className="text-sm text-sky-200 hover:text-white">← Back to {track.title}</Link>
        <PrintButton />
      </div>
      <article className="certificate-sheet certificate-shimmer mx-auto grid min-h-[680px] max-w-5xl place-items-center border border-amber-300/50 bg-[radial-gradient(ellipse_at_top,rgba(31,107,255,.2),transparent_48%),linear-gradient(145deg,#0f172a,#111d36_55%,#0f172a)] p-7 text-center shadow-[0_0_80px_rgba(31,107,255,.12)] sm:min-h-[720px] sm:p-14">
        <div className="w-full border border-amber-300/25 px-6 py-12 sm:px-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[.28em] text-sky-300">DE Launchpad</p>
          <div className="mx-auto my-6 h-px max-w-xs bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
          <p className="text-[10px] font-semibold uppercase tracking-[.3em] text-amber-200">Certificate of Completion</p>
          <h1 className="mt-7 font-serif text-4xl font-semibold tracking-tight text-white sm:text-6xl">Awarded to</h1>
          <p className="mt-5 text-3xl font-semibold text-amber-200 sm:text-4xl">{profile.full_name || user.email || "DE Launchpad Student"}</p>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">For successfully completing the learning track and passing the assessment in</p>
          <h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">{track.title}</h2>
          <div className="mx-auto mt-8 grid max-w-xl gap-5 border-y border-white/10 py-6 sm:grid-cols-3">
            <div><p className="text-[9px] uppercase tracking-[.16em] text-slate-500">Assessment score</p><p className="mt-1 text-lg font-semibold text-sky-200">{attempt.score}/{attempt.total} · {scorePercent}%</p></div>
            <div><p className="text-[9px] uppercase tracking-[.16em] text-slate-500">Date issued</p><p className="mt-1 text-sm font-medium text-white">{issueDate}</p></div>
            <div><p className="text-[9px] uppercase tracking-[.16em] text-slate-500">Certificate ID</p><p className="mt-1 break-all font-mono text-xs font-medium text-amber-200">{attempt.certificate_code}</p></div>
          </div>
          <p className="mt-7 text-xs tracking-[.12em] text-slate-500">DATA ENGINEERING · ANALYTICS · SYSTEM DESIGN</p>
        </div>
      </article>
    </main>
  );
}
