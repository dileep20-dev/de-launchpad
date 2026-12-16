import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePaidStudent } from "@/lib/portal";
import { ResourceContent } from "@/components/resource-content";
import { TrackOpenTracker } from "@/components/track-open-tracker";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { PipelineVisual } from "@/components/pipeline-visual";

const trackArtwork: Record<string, string> = {
  "aws-cloud": "/images/de-launchpad-thumbnail.png",
  "azure-cosmos-db": "/images/track-azure-cosmos-db.png",
  "sql-scd": "/images/track-data-pipelines.png",
  "python-pyspark": "/images/track-python-pyspark.png",
  "data-pipelines": "/images/track-data-pipelines.png",
  "interview-prep": "/images/track-interview-prep.png",
};

export default async function TrackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user } = await requirePaidStudent();
  const { data: track, error: trackError } = await supabase
    .from("tracks")
    .select("id, slug, title, description")
    .eq("slug", slug)
    .maybeSingle();

  if (trackError) throw new Error("Unable to load this track right now.");
  if (!track) notFound();

  const { data: resources, error: resourceError } = await supabase
    .from("resources")
    .select("id, title, resource_type, content_markdown, external_url, sort_order")
    .eq("track_id", track.id)
    .order("sort_order", { ascending: true });

  if (resourceError) throw new Error("Unable to load this track’s resources right now.");

  const { data: completions, error: completionError } = await supabase
    .from("resource_completions")
    .select("resource_id")
    .eq("user_id", user.id);
  if (completionError) throw new Error("Unable to load your resource progress right now.");

  const completedResourceIds = new Set((completions ?? []).map((completion) => completion.resource_id));
  const isAdmin = Boolean(user.email && process.env.ADMIN_EMAIL?.trim().toLowerCase() === user.email.trim().toLowerCase());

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
        <header className="relative isolate overflow-hidden rounded-[2rem] border border-sky-300/15 bg-slate-900/65 p-5 sm:p-8">
          <PipelineVisual className="inset-0" includeOptionalVideo />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/25" />
          <div className="relative z-10 grid gap-7 md:grid-cols-[.8fr_1.2fr] md:items-center">
            <div className="relative aspect-[1.7] overflow-hidden rounded-2xl border border-sky-200/15 bg-slate-900/70 shadow-[0_0_30px_rgba(31,107,255,.1)] md:aspect-[1.35]"><Image src={trackArtwork[track.slug] ?? "/images/de-launchpad-thumbnail.png"} alt="" fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent"/></div>
            <div><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-sky-300">Learning track</p><h1 className="text-4xl font-semibold tracking-[-.05em] text-white sm:text-6xl">{track.title}</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">{track.description}</p></div>
          </div>
        </header>
        <div className="mx-auto mt-10 max-w-4xl"><div className="mb-5 flex items-center justify-between border-b border-white/[.08] pb-4"><h2 className="text-xl font-semibold tracking-tight">Your resources</h2><span className="text-xs text-slate-500">{resources?.length ?? 0} items</span></div><ResourceContent resources={resources ?? []} userId={user.id} completedResourceIds={completedResourceIds} /></div>
      </section>
      <MobileBottomNav isAdmin={isAdmin} />
    </main>
  );
}
