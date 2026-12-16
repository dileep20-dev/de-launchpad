import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { getPreviousTrack, isPassingQuizAttempt, orderTracksForLms, TRACK_MODULES } from "@/lib/lms";
import { requirePaidStudent } from "@/lib/portal";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function TrackNotesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user, isAdmin } = await requirePaidStudent();
  const { data: track, error: trackError } = await supabase
    .from("tracks")
    .select("id, slug, title")
    .eq("slug", slug)
    .maybeSingle();
  if (trackError) throw new Error("Unable to load these notes right now.");
  if (!track) notFound();

  const { data: tracks, error: tracksError } = await supabase.from("tracks").select("id, slug, sort_order");
  if (tracksError) throw new Error("Unable to verify track access right now.");
  const previousTrack = getPreviousTrack(orderTracksForLms(tracks ?? []), track.slug);
  if (!isAdmin && previousTrack) {
    const { data: attempt, error: attemptError } = await supabase
      .from("quiz_attempts")
      .select("score, total, passed")
      .eq("user_id", user.id)
      .eq("track_id", previousTrack.id)
      .eq("passed", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (attemptError) throw new Error("Unable to verify your track progress right now.");
    if (!attempt || !isPassingQuizAttempt(attempt)) notFound();
  }

  const resourceClient = isAdmin ? createAdminClient() : supabase;
  const { data: resources, error: resourcesError } = await resourceClient
    .from("resources")
    .select("id, title, content_markdown, module_number, sort_order")
    .eq("track_id", track.id)
    .eq("resource_type", "note")
    .order("module_number")
    .order("sort_order");
  if (resourcesError) throw new Error("Unable to load these notes right now.");

  return (
    <main className="print-document min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:px-8 sm:py-12">
      <div className="print-hide mx-auto mb-8 flex max-w-4xl flex-wrap items-center justify-between gap-4">
        <Link href={`/dashboard/${track.slug}`} className="text-sm text-sky-200 hover:text-white">← Back to {track.title}</Link>
        <PrintButton label="Download A–Z Notes (PDF)" />
      </div>
      <article className="mx-auto max-w-4xl">
        <header className="border-b border-sky-300/25 pb-7">
          <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-sky-300">DE Launchpad · A–Z Notes</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">{track.title}</h1>
          <p className="mt-2 text-sm text-slate-400">Five-module study notes</p>
        </header>
        {TRACK_MODULES.map((module) => {
          const moduleNotes = (resources ?? []).filter((resource) => resource.module_number === module.number);
          return (
            <section key={module.number} className="print-module mt-10">
              <h2 className="border-b border-slate-700 pb-3 text-2xl font-semibold text-sky-200">Module {module.number}: {module.title}</h2>
              {moduleNotes.length ? moduleNotes.map((resource) => (
                <section key={resource.id} className="print-resource mt-6">
                  <h3 className="text-lg font-semibold text-white">{resource.title}</h3>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-slate-300 [&_a]:text-sky-300 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-sky-300/50 [&_blockquote]:pl-4 [&_code]:rounded [&_code]:bg-slate-900 [&_code]:px-1 [&_code]:font-mono [&_h2]:mt-5 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-900 [&_pre]:p-4 [&_strong]:text-white">
                    <ReactMarkdown>{resource.content_markdown ?? ""}</ReactMarkdown>
                  </div>
                </section>
              )) : <p className="mt-5 text-sm text-slate-400">No notes have been added to this module yet.</p>}
            </section>
          );
        })}
      </article>
    </main>
  );
}
