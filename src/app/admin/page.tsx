import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
import { deleteResource, saveResource } from "@/app/admin/actions";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type AdminPageProps = { searchParams: Promise<{ status?: string }> };

const fieldClass = "mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-lime-300/60";
const labelClass = "block text-xs font-medium text-slate-300";

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const { status } = await searchParams;
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (!configuredEmail) {
    return <AdminMessage title="Admin access is not configured" message="Set ADMIN_EMAIL in the server environment to the email address of the administrator account." />;
  }
  if (!user.email || user.email.trim().toLowerCase() !== configuredEmail) {
    return <AdminMessage title="Access restricted" message="This account is not permitted to manage learning resources." />;
  }

  const admin = createAdminClient();
  const [{ data: tracks, error: trackError }, { data: resources, error: resourceError }] = await Promise.all([
    admin.from("tracks").select("id, slug, title").order("sort_order", { ascending: true }),
    admin.from("resources").select("id, track_id, title, resource_type, content_markdown, external_url, sort_order, module_number").order("track_id").order("module_number").order("sort_order", { ascending: true }),
  ]);

  if (trackError || resourceError) throw new Error("Unable to load admin resources.");
  const trackTitles = new Map((tracks ?? []).map((track) => [track.id, track.title]));

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/[.08] px-5 py-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-sm font-bold tracking-[.13em]"><span className="grid size-9 place-items-center rounded-xl bg-lime-300 text-slate-950">DE</span> LAUNCHPAD <span className="text-[10px] tracking-[.16em] text-lime-300">ADMIN</span></Link>
          <div className="flex items-center gap-5"><Link href="/admin/analytics" className="text-sm text-lime-200 hover:text-white">Analytics</Link><Link href="/dashboard" className="text-sm text-slate-300 hover:text-white">Student dashboard</Link><form action={signOut}><button className="text-sm text-slate-300 hover:text-white">Sign out ↗</button></form></div>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-14">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-lime-300">Resource management</p>
        <h1 className="text-4xl font-semibold tracking-[-.05em] sm:text-5xl">Manage curriculum</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Add and update notes, YouTube resources, and interview questions. Changes are saved directly to Supabase and are visible to enrolled students without a redeploy.</p>
        {status === "saved" && <p role="status" className="mt-6 rounded-xl border border-lime-300/20 bg-lime-300/10 px-4 py-3 text-sm text-lime-200">Resource saved.</p>}
        {status === "deleted" && <p role="status" className="mt-6 rounded-xl border border-lime-300/20 bg-lime-300/10 px-4 py-3 text-sm text-lime-200">Resource deleted.</p>}
        {status === "error" && <p role="alert" className="mt-6 rounded-xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-200">Unable to save that change. Check the fields and try again.</p>}

        <section className="mt-8 rounded-2xl border border-white/[.08] bg-slate-900 p-5 sm:p-7">
          <h2 className="text-lg font-semibold">Add a resource</h2>
          <ResourceForm tracks={tracks ?? []} action={saveResource} submitLabel="Add resource" />
        </section>

        <div className="mb-4 mt-12 flex items-end justify-between"><div><h2 className="text-2xl font-semibold tracking-tight">Existing resources</h2><p className="mt-1 text-sm text-slate-400">{resources?.length ?? 0} resources</p></div></div>
        <div className="space-y-4">
          {(resources ?? []).map((resource) => (
            <article key={resource.id} className="rounded-2xl border border-white/[.08] bg-slate-900 p-5 sm:p-7">
              <div className="mb-4 flex flex-wrap items-center gap-2"><span className="rounded-full bg-lime-300/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-lime-200">{resource.resource_type}</span><span className="text-xs text-slate-500">{trackTitles.get(resource.track_id) ?? "Unknown track"}</span></div>
              <ResourceForm
                tracks={tracks ?? []}
                action={saveResource}
                submitLabel="Save changes"
                resource={{ ...resource, trackTitle: trackTitles.get(resource.track_id) ?? "" }}
              />
              <form action={deleteResource} className="mt-4 border-t border-white/[.07] pt-4"><input type="hidden" name="id" value={resource.id}/><button type="submit" className="text-xs font-medium text-rose-300 transition hover:text-rose-200" formNoValidate>Delete resource</button></form>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function ResourceForm({
  tracks,
  action,
  submitLabel,
  resource,
}: {
  tracks: { id: string; title: string }[];
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
  resource?: { id: string; track_id: string; title: string; resource_type: string; content_markdown: string | null; external_url: string | null; sort_order: number; module_number: number; trackTitle: string };
}) {
  return (
    <form action={action} className="mt-5 grid gap-4 md:grid-cols-2">
      <input type="hidden" name="id" value={resource?.id ?? ""}/>
      <label className={labelClass}>Track<select className={fieldClass} name="track_id" defaultValue={resource?.track_id ?? tracks[0]?.id ?? ""} required>{tracks.map((track) => <option key={track.id} value={track.id}>{track.title}</option>)}</select></label>
      <label className={labelClass}>Resource type<select className={fieldClass} name="resource_type" defaultValue={resource?.resource_type ?? "note"} required><option value="note">Markdown note</option><option value="youtube">YouTube video</option><option value="interview_qa">Interview Q&amp;A</option></select></label>
      <label className={`${labelClass} md:col-span-2`}>Title<input className={fieldClass} name="title" defaultValue={resource?.title ?? ""} maxLength={200} required placeholder="e.g. PySpark DataFrame basics"/></label>
      <label className={labelClass}>Module<select className={fieldClass} name="module_number" defaultValue={resource?.module_number ?? 1} required>{[1, 2, 3, 4, 5].map((module) => <option key={module} value={module}>Module {module}</option>)}</select></label>
      <label className={`${labelClass} md:col-span-2`}>Markdown content or Q&amp;A pairs<textarea className={`${fieldClass} min-h-40 font-mono text-xs leading-5`} name="content_markdown" defaultValue={resource?.content_markdown ?? ""} maxLength={100000} placeholder={'Write Markdown here. For interview Q&A, use:\nQuestion: Your question?\n\nAnswer: Your answer.'}/><span className="mt-1 block font-normal text-slate-500">For Q&amp;A, use repeated “Question:” and “Answer:” sections. Raw HTML is not rendered.</span></label>
      <label className={labelClass}>YouTube URL <span className="font-normal text-slate-500">(video resources)</span><input className={fieldClass} name="external_url" type="url" defaultValue={resource?.external_url ?? ""} placeholder="https://youtu.be/..."/></label>
      <label className={labelClass}>Sort order<input className={fieldClass} name="sort_order" type="number" min="0" max="100000" step="1" defaultValue={resource?.sort_order ?? 0}/></label>
      <div className="md:col-span-2"><button className="rounded-full bg-lime-300 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-lime-200">{submitLabel}</button></div>
    </form>
  );
}

function AdminMessage({ title, message }: { title: string; message: string }) {
  return <main className="grid min-h-screen place-items-center bg-slate-950 px-5 text-slate-100"><section className="max-w-md rounded-2xl border border-white/10 bg-slate-900 p-8 text-center"><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-lime-300">DE Launchpad admin</p><h1 className="mt-4 text-2xl font-semibold">{title}</h1><p className="mt-3 text-sm leading-6 text-slate-400">{message}</p><Link href="/" className="mt-6 inline-flex text-sm font-medium text-lime-200 hover:text-lime-100">Back to home →</Link></section></main>;
}
