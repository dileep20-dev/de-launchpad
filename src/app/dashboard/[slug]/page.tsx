import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { PipelineVisual } from "@/components/pipeline-visual";
import { ResourceContent } from "@/components/resource-content";
import { TrackOpenTracker } from "@/components/track-open-tracker";
import { TrackQuiz } from "@/components/track-quiz";
import { getPreviousTrack, isPassingQuizAttempt, orderTracksForLms, TRACK_MODULES } from "@/lib/lms";
import { requirePaidStudent } from "@/lib/portal";
import { createAdminClient } from "@/lib/supabase/admin";
import { AnimatedProgressBar } from "@/components/motion/animated-progress-bar";
import { Reveal } from "@/components/motion/reveal";

const trackArtwork: Record<string, string> = {
  "aws-cloud": "/images/de-launchpad-thumbnail.png",
  "azure-cosmos-db": "/images/track-azure-cosmos-db.png",
  "sql-scd": "/images/track-data-pipelines.png",
  "python-pyspark": "/images/track-python-pyspark.png",
  "data-pipelines": "/images/track-data-pipelines.png",
  "interview-prep": "/images/track-interview-prep.png",
};

function parseOptions(value: unknown): string[] | null {
  return Array.isArray(value) && value.length >= 2 && value.every((item) => typeof item === "string")
    ? value
    : null;
}

export default async function TrackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user, isAdmin } = await requirePaidStudent();
  const { data: track, error: trackError } = await supabase
    .from("tracks")
    .select("id, slug, title, description, overview")
    .eq("slug", slug)
    .maybeSingle();

  if (trackError) throw new Error("Unable to load this track right now.");
  if (!track) notFound();

  const { data: allTracks, error: sequenceError } = await supabase
    .from("tracks")
    .select("id, slug, title, sort_order");
  if (sequenceError) throw new Error("Unable to verify track access right now.");

  const orderedTracks = orderTracksForLms(allTracks ?? []);
  const trackIndex = orderedTracks.findIndex((item) => item.slug === track.slug);
  if (trackIndex < 0) notFound();
  const previousTrack = getPreviousTrack(orderedTracks, track.slug);

  if (!isAdmin && previousTrack) {
    const { data: prerequisiteAttempt, error: prerequisiteError } = await supabase
      .from("quiz_attempts")
      .select("score, total, passed")
      .eq("user_id", user.id)
      .eq("track_id", previousTrack.id)
      .eq("passed", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (prerequisiteError) throw new Error("Unable to verify your track progress right now.");
    if (!prerequisiteAttempt || !isPassingQuizAttempt(prerequisiteAttempt)) {
      return (
        <main className="grid min-h-screen place-items-center bg-slate-950 px-5 text-slate-100">
          <section className="max-w-lg rounded-3xl border border-amber-300/15 bg-slate-900 p-8 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-amber-300">Track locked</p>
            <h1 className="mt-4 text-3xl font-semibold">{track.title}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">Pass <strong className="text-slate-200">{previousTrack.title}</strong> with at least 70% to unlock this track.</p>
            <Link href={`/dashboard/${previousTrack.slug}`} className="mt-6 inline-flex rounded-full bg-sky-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-200">Continue previous track</Link>
            <Link href="/dashboard" className="mt-4 block text-sm text-slate-400 hover:text-white">Back to dashboard</Link>
          </section>
        </main>
      );
    }
  }

  const resourceClient = isAdmin ? createAdminClient() : supabase;
  const { data: resources, error: resourceError } = await resourceClient
    .from("resources")
    .select("id, title, resource_type, content_markdown, external_url, sort_order, module_number")
    .eq("track_id", track.id)
    .order("module_number", { ascending: true })
    .order("sort_order", { ascending: true });

  if (resourceError) throw new Error("Unable to load this track’s resources right now.");

  const { data: completions, error: completionError } = await supabase
    .from("resource_completions")
    .select("resource_id")
    .eq("user_id", user.id);
  if (completionError) throw new Error("Unable to load your resource progress right now.");

  const trackResources = resources ?? [];
  const completedResourceIds = new Set((completions ?? []).map((completion) => completion.resource_id));
  const moduleProgress = TRACK_MODULES.map((module) => {
    const moduleResources = trackResources.filter((resource) => resource.module_number === module.number);
    const completed = moduleResources.filter((resource) => completedResourceIds.has(resource.id)).length;
    return { ...module, total: moduleResources.length, completed };
  });
  const completedTrackResourceCount = trackResources.filter((resource) => completedResourceIds.has(resource.id)).length;
  const trackProgress = trackResources.length > 0
    ? Math.round((completedTrackResourceCount / trackResources.length) * 100)
    : 0;
  const allModulesComplete = moduleProgress.every((module) => module.total > 0 && module.completed === module.total);

  const { data: passedAttempt, error: attemptError } = await supabase
    .from("quiz_attempts")
    .select("score, total, passed, certificate_code")
    .eq("user_id", user.id)
    .eq("track_id", track.id)
    .eq("passed", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (attemptError) throw new Error("Unable to load your assessment status right now.");
  const hasPassed = Boolean(passedAttempt && isPassingQuizAttempt(passedAttempt));

  let quizQuestions: { id: string; question: string; options: string[] }[] = [];
  if (!hasPassed && (allModulesComplete || isAdmin)) {
    const questionClient = isAdmin ? createAdminClient() : supabase;
    const { data: questions, error: questionError } = await questionClient
      .from("track_questions")
      .select("id, question, options, sort_order")
      .eq("track_id", track.id)
      .order("sort_order", { ascending: true });
    if (questionError) throw new Error("Unable to load the track assessment right now.");
    quizQuestions = (questions ?? []).flatMap((question) => {
      const options = parseOptions(question.options);
      return options ? [{ id: question.id, question: question.question, options }] : [];
    });
  }

  const overview = track.overview || `${track.description} This technology supports data engineering workflows, data analytics, and trusted business analytics when applied to the right requirements.`;
  const artwork = trackArtwork[track.slug] ?? "/images/de-launchpad-thumbnail.png";

  return (
    <main className="min-h-screen bg-slate-950 pb-20 text-slate-100 sm:pb-0">
      <TrackOpenTracker slug={track.slug} />
      <header className="border-b border-white/[.08] px-5 py-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-sm font-bold tracking-[.13em]"><span className="grid size-9 place-items-center rounded-xl bg-lime-300 text-slate-950">DE</span> LAUNCHPAD<span className="text-lime-300">.</span></Link>
          <Link href="/dashboard" className="text-sm text-slate-300 transition hover:text-lime-200">← All learning tracks</Link>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 md:py-14 lg:px-12">
        <Reveal>
          <header className="relative isolate overflow-hidden rounded-[2rem] border border-sky-300/15 bg-slate-900/65 p-5 sm:p-8">
            <PipelineVisual className="inset-0" includeOptionalVideo />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/25" />
            <div className="relative z-10 grid gap-7 md:grid-cols-[.8fr_1.2fr] md:items-center">
              <div className="relative aspect-[1.7] overflow-hidden rounded-2xl border border-sky-200/15 bg-slate-900/70 shadow-[0_0_30px_rgba(31,107,255,.1)] md:aspect-[1.35]"><Image src={artwork} alt="" fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent"/></div>
              <div><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-sky-300">Learning track · 5 modules</p><h1 className="text-4xl font-semibold tracking-[-.05em] text-white sm:text-6xl">{track.title}</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">{track.description}</p></div>
            </div>
          </header>
        </Reveal>

        <Reveal delay={0.08}>
        <section className="mt-7 rounded-2xl border border-sky-300/20 bg-gradient-to-br from-sky-300/[.08] to-slate-900 p-5 sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-sky-300">Track overview</p>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">{overview}</p>
          <div className="mt-5 max-w-2xl">
            <div className="flex items-center justify-between gap-4 text-xs"><span className="font-medium text-slate-300">Track completion</span><span className="tabular-nums text-sky-200">{trackProgress}% <span className="text-slate-500">({completedTrackResourceCount}/{trackResources.length} resources)</span></span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-950/80" role="progressbar" aria-label={`${track.title} completion`} aria-valuenow={trackProgress} aria-valuemin={0} aria-valuemax={100}>
              <AnimatedProgressBar value={trackProgress} className="h-full rounded-full bg-gradient-to-r from-[#1F6BFF] to-[#38BDF8]" />
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[.06] bg-slate-950/40 p-4"><p className="text-xs font-semibold text-white">Data Engineering</p><p className="mt-1 text-xs leading-5 text-slate-400">Build reliable systems that ingest, transform, and deliver data.</p></div>
            <div className="rounded-xl border border-white/[.06] bg-slate-950/40 p-4"><p className="text-xs font-semibold text-white">Data Analytics</p><p className="mt-1 text-xs leading-5 text-slate-400">Prepare consistent datasets for analysis, trends, and reporting.</p></div>
            <div className="rounded-xl border border-white/[.06] bg-slate-950/40 p-4"><p className="text-xs font-semibold text-white">Business Analytics</p><p className="mt-1 text-xs leading-5 text-slate-400">Connect trusted metrics to operational and strategic decisions.</p></div>
          </div>
        </section>
        </Reveal>

        <div className="mx-auto mt-10 max-w-4xl">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/[.08] pb-4">
            <div><h2 className="text-xl font-semibold tracking-tight">Your learning modules</h2><p className="mt-1 text-xs text-slate-500">Complete every resource in all five modules to unlock the assessment.</p></div>
            <Link href={`/dashboard/${track.slug}/notes`} className="rounded-full border border-sky-300/30 px-4 py-2 text-xs font-medium text-sky-200 transition hover:bg-sky-300/10">Download A–Z Notes (PDF)</Link>
          </div>
          <ResourceContent resources={trackResources} userId={user.id} completedResourceIds={completedResourceIds} />

          <section className="mt-12 rounded-3xl border border-sky-300/15 bg-slate-900/70 p-5 sm:p-7">
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-sky-300">Track assessment</p>
            {hasPassed && passedAttempt ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                <div><h2 className="text-xl font-semibold text-white">Assessment passed</h2><p className="mt-1 text-sm text-slate-400">Score: {passedAttempt.score}/{passedAttempt.total} · Certificate {passedAttempt.certificate_code}</p></div>
                <Link href={`/dashboard/${track.slug}/certificate`} className="rounded-full bg-sky-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-200">View &amp; Download Certificate</Link>
              </div>
            ) : !allModulesComplete && !isAdmin ? (
              <div className="mt-3">
                <h2 className="text-xl font-semibold text-white">Assessment unlocks after Module 1–5</h2>
                <p className="mt-2 text-sm text-slate-400">Complete each resource to unlock the 10-question assessment. All five modules need at least one resource.</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-5">
                  {moduleProgress.map((module) => {
                    const modulePercent = module.total > 0 ? Math.round((module.completed / module.total) * 100) : 0;
                    return <div key={module.number} className="rounded-xl border border-white/[.06] bg-slate-950/50 p-3 text-xs text-slate-300">Module {module.number}<span className="mt-1 block text-slate-500">{module.completed}/{module.total} complete</span><div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-900" role="progressbar" aria-label={`Module ${module.number} completion`} aria-valuenow={modulePercent} aria-valuemin={0} aria-valuemax={100}><AnimatedProgressBar value={modulePercent} className="h-full rounded-full bg-gradient-to-r from-[#1F6BFF] to-[#38BDF8]" /></div></div>;
                  })}
                </div>
              </div>
            ) : quizQuestions.length === 10 ? (
              <>
                <h2 className="mt-3 text-xl font-semibold text-white">Take Track Assessment (10 Questions — 70% to Pass)</h2>
                <p className="mt-2 text-sm text-slate-400">Answer all ten questions. A score of 7/10 or higher earns your certificate and unlocks the next track.</p>
                <TrackQuiz trackSlug={track.slug} questions={quizQuestions} />
              </>
            ) : (
              <div className="mt-3">
                <h2 className="text-xl font-semibold text-white">Assessment is being prepared</h2>
                <p className="mt-2 text-sm text-slate-400">This track needs exactly ten valid questions before its assessment can be started.</p>
              </div>
            )}
          </section>
        </div>
      </section>
      <MobileBottomNav isAdmin={isAdmin} />
    </main>
  );
}
