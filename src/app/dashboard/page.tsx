import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/actions";
import { requirePaidStudent } from "@/lib/portal";
import { UserIdentifyTracker } from "@/components/user-identify-tracker";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { PipelineVisual } from "@/components/pipeline-visual";
import { isPassingQuizAttempt, orderTracksForLms } from "@/lib/lms";
import { createAdminClient } from "@/lib/supabase/admin";
import { AnimatedProgressBar } from "@/components/motion/animated-progress-bar";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";

const trackArtwork: Record<string, { image: string; tag: string }> = {
  "sql-data-modeling": { image: "/images/track-data-pipelines.png", tag: "DATA MODELING" },
  "python-data-engineering": { image: "/images/track-python-pyspark.png", tag: "PROGRAMMING" },
  "pyspark-distributed": { image: "/images/track-python-pyspark.png", tag: "DISTRIBUTED COMPUTE" },
  "aws-cloud-de": { image: "/images/de-launchpad-thumbnail.png", tag: "AWS CLOUD" },
  "azure-cosmos-db": { image: "/images/track-azure-cosmos-db.png", tag: "AZURE CLOUD" },
  "databricks-delta-lake": { image: "/images/track-data-pipelines.png", tag: "LAKEHOUSE" },
  "big-data-cicd": { image: "/images/track-data-pipelines.png", tag: "DATA PIPELINES" },
  "interview-prep-system-design": { image: "/images/track-interview-prep.png", tag: "CAREER READY" },
};

export default async function DashboardPage() {
  const { supabase, profile, user, isAdmin } = await requirePaidStudent();
  const { data: tracks, error } = await supabase
    .from("tracks")
    .select("id, slug, title, description, sort_order")
    .order("sort_order", { ascending: true });

  if (error) throw new Error("Unable to load your curriculum right now.");
  const orderedTracks = orderTracksForLms(tracks ?? []);
  const resourceClient = isAdmin ? createAdminClient() : supabase;

  const [
    { data: resources, error: resourcesError },
    { data: completions, error: completionsError },
    { data: attempts, error: attemptsError },
  ] = await Promise.all([
    resourceClient.from("resources").select("id, track_id"),
    supabase.from("resource_completions").select("resource_id").eq("user_id", user.id),
    supabase.from("quiz_attempts").select("track_id, score, total, passed").eq("user_id", user.id),
  ]);
  if (resourcesError || completionsError || attemptsError) throw new Error("Unable to load your learning progress right now.");

  const allResources = resources ?? [];
  const completedResourceIds = new Set((completions ?? []).map((completion) => completion.resource_id));
  const completionCounts = new Map<string, number>();
  const resourceCounts = new Map<string, number>();
  for (const resource of allResources) {
    resourceCounts.set(resource.track_id, (resourceCounts.get(resource.track_id) ?? 0) + 1);
    if (completedResourceIds.has(resource.id)) {
      completionCounts.set(resource.track_id, (completionCounts.get(resource.track_id) ?? 0) + 1);
    }
  }
  const completedCount = [...completionCounts.values()].reduce((total, count) => total + count, 0);
  const overallProgress = allResources.length > 0 ? Math.round((completedCount / allResources.length) * 100) : 0;
  const passedTrackIds = new Set((attempts ?? []).filter(isPassingQuizAttempt).map((attempt) => attempt.track_id));

  return (
    <main className="min-h-screen bg-slate-950 pb-24 text-slate-100 sm:pb-0">
      {user.email && <UserIdentifyTracker userId={user.id} email={user.email} name={profile.full_name} />}
      <header className="border-b border-white/[.08] px-5 py-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-sm font-bold tracking-[.13em]"><span className="grid size-9 place-items-center rounded-xl bg-lime-300 text-slate-950">DE</span> LAUNCHPAD<span className="text-lime-300">.</span></Link>
          <div className="flex items-center gap-5"><Link href="/dashboard" className="hidden text-sm text-slate-300 transition hover:text-lime-200 sm:block">My learning</Link><form action={signOut}><button className="text-sm text-slate-300 transition hover:text-white">Sign out ↗</button></form></div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16 lg:px-12">
        <Reveal>
          <header className="relative isolate overflow-hidden rounded-[2rem] border border-sky-300/15 bg-slate-900/65 px-6 py-9 sm:px-10 sm:py-12">
            <PipelineVisual className="inset-0" includeOptionalVideo />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-slate-950/20" />
            <div className="relative z-10">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[.2em] text-sky-300">Your student dashboard</p>
              <h1 className="text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Welcome back, <span className="text-sky-300">{profile.full_name || "learner"}.</span></h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">Choose a track and keep building your data engineering skills. Pass each track assessment with at least 70% to unlock the next track.</p>
            </div>
          </header>
        </Reveal>
        <Reveal delay={0.08}>
        <section id="progress" className="mt-8 scroll-mt-6 rounded-2xl border border-sky-300/20 bg-gradient-to-br from-sky-300/[.08] to-slate-900 p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-sky-300">Overall progress</p><p className="mt-2 text-2xl font-semibold tracking-tight text-white">{overallProgress}% <span className="text-base font-medium text-slate-400">completed</span></p></div>
            <p className="text-sm text-slate-400">{completedCount} of {allResources.length} resources</p>
          </div>
          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-950/80" role="progressbar" aria-label="Overall curriculum progress" aria-valuenow={overallProgress} aria-valuemin={0} aria-valuemax={100}>
            <AnimatedProgressBar value={overallProgress} className="h-full rounded-full bg-gradient-to-r from-[#1F6BFF] to-[#38BDF8]" />
          </div>
        </section>
        </Reveal>
        <div id="tracks" className="scroll-mt-6" />
        {orderedTracks.length ? <StaggerGroup className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {orderedTracks.map((track, index) => {
            const artwork = trackArtwork[track.slug] ?? { image: "/images/de-launchpad-thumbnail.png", tag: "LEARNING TRACK" };
            const trackTotal = resourceCounts.get(track.id) ?? 0;
            const trackCompleted = completionCounts.get(track.id) ?? 0;
            const progress = trackTotal > 0 ? Math.round((trackCompleted / trackTotal) * 100) : 0;
            const previousTrack = index > 0 ? orderedTracks[index - 1] : null;
            const unlocked = isAdmin || !previousTrack || passedTrackIds.has(previousTrack.id);
            return (
              <StaggerItem key={track.id} className="h-full">
              <Link href={`/dashboard/${track.slug}`} aria-label={`${track.title}${unlocked ? "" : `, locked until ${previousTrack?.title} is passed`}`} className={`group block h-full overflow-hidden rounded-2xl border bg-slate-900/70 shadow-[inset_0_1px_0_rgba(255,255,255,.04)] backdrop-blur-md transition duration-300 ${unlocked ? "border-white/[.09] hover:-translate-y-1 hover:border-sky-300/35 hover:shadow-[0_0_34px_rgba(56,189,248,.12)]" : "border-white/[.05] opacity-75 hover:border-amber-300/20"}`}>
                <div className="relative aspect-[1.8] overflow-hidden bg-slate-800"><Image src={artwork.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105"/><span className="absolute left-4 top-4 rounded-full border border-sky-200/20 bg-slate-950/75 px-3 py-1 text-[9px] font-semibold tracking-[.14em] text-sky-100 backdrop-blur">{artwork.tag}</span></div>
                <div className="p-5"><div className="flex items-start justify-between gap-4"><div><h2 className="text-xl font-semibold tracking-[-.03em] text-white">{track.title}</h2><p className="mt-2 text-sm leading-5 text-slate-400">{track.description}</p></div><span className="grid size-9 shrink-0 place-items-center rounded-full border border-slate-700 text-sm text-sky-200 transition group-hover:border-sky-300/50">↗</span></div>
                  <div className="mt-5 flex items-center justify-between text-xs"><span className="font-medium text-slate-300">% Completed</span><span className="tabular-nums text-sky-200">{progress}% <span className="text-slate-500">({trackCompleted}/{trackTotal})</span></span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-950" role="progressbar" aria-label={`${track.title} completion`} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><AnimatedProgressBar value={progress} className="h-full rounded-full bg-gradient-to-r from-[#1F6BFF] to-[#38BDF8]" /></div>
                  <p className="mt-4 text-xs font-medium text-slate-500">{unlocked ? "Open track" : `Pass ${previousTrack?.title} with 70% to unlock`} <span className={unlocked ? "text-sky-300" : "text-amber-300"}>{unlocked ? "→" : "🔒"}</span></p>
                </div>
              </Link>
              </StaggerItem>
            );
          })}
        </StaggerGroup> : <p className="mt-10 rounded-2xl border border-dashed border-slate-700 p-8 text-sm text-slate-400">Your curriculum is being prepared. Please check back soon.</p>}
      </section>
      <MobileBottomNav isAdmin={isAdmin} />
    </main>
  );
}
