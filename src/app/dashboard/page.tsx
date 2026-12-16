import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/actions";
import { requirePaidStudent } from "@/lib/portal";
import { UserIdentifyTracker } from "@/components/user-identify-tracker";

const trackArtwork: Record<string, { image: string; tag: string }> = {
  "aws-cloud": { image: "/images/de-launchpad-thumbnail.png", tag: "CLOUD PLATFORM" },
  "azure-cosmos-db": { image: "/images/track-azure-cosmos-db.png", tag: "CLOUD DATA" },
  "sql-scd": { image: "/images/track-data-pipelines.png", tag: "DATA MODELING" },
  "python-pyspark": { image: "/images/track-python-pyspark.png", tag: "PROGRAMMING" },
  "data-pipelines": { image: "/images/track-data-pipelines.png", tag: "CORE SKILL" },
  "interview-prep": { image: "/images/track-interview-prep.png", tag: "CAREER READY" },
};

export default async function DashboardPage() {
  const { supabase, profile, user } = await requirePaidStudent();
  const { data: tracks, error } = await supabase
    .from("tracks")
    .select("id, slug, title, description, sort_order")
    .order("sort_order", { ascending: true });

  if (error) throw new Error("Unable to load your curriculum right now.");

  const [{ data: resources, error: resourcesError }, { data: completions, error: completionsError }] = await Promise.all([
    supabase.from("resources").select("id, track_id"),
    supabase.from("resource_completions").select("resource_id").eq("user_id", user.id),
  ]);
  if (resourcesError || completionsError) throw new Error("Unable to load your learning progress right now.");

  const completedResourceIds = new Set((completions ?? []).map((completion) => completion.resource_id));
  const completionCounts = new Map<string, number>();
  for (const resource of resources ?? []) {
    if (completedResourceIds.has(resource.id)) {
      completionCounts.set(resource.track_id, (completionCounts.get(resource.track_id) ?? 0) + 1);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {user.email && <UserIdentifyTracker userId={user.id} email={user.email} name={profile.full_name} />}
      <header className="border-b border-white/[.08] px-5 py-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-sm font-bold tracking-[.13em]"><span className="grid size-9 place-items-center rounded-xl bg-lime-300 text-slate-950">DE</span> LAUNCHPAD<span className="text-lime-300">.</span></Link>
          <div className="flex items-center gap-5"><Link href="/dashboard" className="hidden text-sm text-slate-300 transition hover:text-lime-200 sm:block">My learning</Link><form action={signOut}><button className="text-sm text-slate-300 transition hover:text-white">Sign out ↗</button></form></div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16 lg:px-12">
        <p className="mb-4 text-[10px] font-semibold uppercase tracking-[.2em] text-lime-300">Your student dashboard</p>
        <h1 className="text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Welcome back, <span className="text-lime-300">{profile.full_name || "learner"}.</span></h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">Choose a track and keep building your data engineering skills. Your enrollment is active and all curriculum resources are unlocked.</p>
        {tracks?.length ? <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tracks.map((track) => {
            const artwork = trackArtwork[track.slug] ?? { image: "/images/de-launchpad-thumbnail.png", tag: "LEARNING TRACK" };
            return (
              <Link key={track.id} href={`/dashboard/${track.slug}`} className="group overflow-hidden rounded-2xl border border-white/[.08] bg-slate-900 transition hover:-translate-y-1 hover:border-lime-300/30 hover:shadow-xl hover:shadow-black/20">
                <div className="relative aspect-[1.8] overflow-hidden bg-slate-800"><Image src={artwork.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105"/><span className="absolute left-4 top-4 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1 text-[9px] font-semibold tracking-[.14em] text-lime-100 backdrop-blur">{artwork.tag}</span></div>
                <div className="p-5"><div className="flex items-start justify-between gap-4"><div><h2 className="text-xl font-semibold tracking-tight text-white">{track.title}</h2><p className="mt-2 text-sm leading-5 text-slate-400">{track.description}</p></div><span className="grid size-9 shrink-0 place-items-center rounded-full border border-slate-700 text-sm text-lime-200 transition group-hover:border-lime-300/50">↗</span></div><p className="mt-4 text-xs font-medium text-lime-200">{completionCounts.get(track.id) ?? 0} completed</p><p className="mt-2 text-xs font-medium text-slate-500">Open track <span className="text-lime-300">→</span></p></div>
              </Link>
            );
          })}
        </div> : <p className="mt-10 rounded-2xl border border-dashed border-slate-700 p-8 text-sm text-slate-400">Your curriculum is being prepared. Please check back soon.</p>}
      </section>
    </main>
  );
}
