import ReactMarkdown from "react-markdown";
import { ResourceClickTracker } from "@/components/resource-click-tracker";
import { ResourceCompletionButton } from "@/components/resource-completion-button";

type Resource = {
  id: string;
  title: string;
  resource_type: "note" | "youtube" | "interview_qa";
  content_markdown: string | null;
  external_url: string | null;
  sort_order: number;
};

function getYouTubeEmbedUrl(value: string) {
  try {
    const url = new URL(value);
    let videoId: string | null = null;
    if (url.hostname === "youtu.be" || url.hostname === "www.youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
      if (url.pathname === "/watch") videoId = url.searchParams.get("v");
      else if (["/embed/", "/shorts/"].some((prefix) => url.pathname.startsWith(prefix))) {
        videoId = url.pathname.split("/").filter(Boolean)[1] ?? null;
      }
    }
    return videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
}

function Markdown({ content }: { content: string }) {
  return (
    <div className="space-y-3 text-sm leading-7 text-slate-300 [&_a]:text-lime-300 [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:border-lime-300/50 [&_blockquote]:pl-4 [&_blockquote]:text-slate-400 [&_code]:rounded [&_code]:bg-slate-950 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-lime-200 [&_h1]:mt-6 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-slate-950 [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_strong]:text-white">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}

function splitQuestionAnswers(content: string) {
  const matches = [...content.matchAll(/(?:^|\n)Question:\s*(.+?)\s*\n+Answer:\s*([\s\S]*?)(?=\n+Question:|$)/gi)];
  return matches.map((match) => ({ question: match[1].trim(), answer: match[2].trim() }));
}

function ResourceCard({ resource, userId, completed }: { resource: Resource; userId: string; completed: boolean }) {
  const completionButton = <ResourceCompletionButton resourceId={resource.id} resourceTitle={resource.title} userId={userId} completed={completed} />;
  if (resource.resource_type === "youtube") {
    const embedUrl = resource.external_url ? getYouTubeEmbedUrl(resource.external_url) : null;
    return (
      <ResourceClickTracker resourceId={resource.id} title={resource.title} resourceType={resource.resource_type}><article className="overflow-hidden rounded-2xl border border-white/[.08] bg-slate-900">
        {embedUrl && <div className="aspect-video bg-black"><iframe className="size-full" src={embedUrl} title={resource.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>}
        <div className="p-5"><p className="mb-2 text-[10px] font-semibold uppercase tracking-[.15em] text-lime-300">Video lesson</p><h3 className="font-semibold text-white">{resource.title}</h3>{resource.external_url && <a className="mt-3 inline-flex text-sm font-medium text-lime-200 underline underline-offset-4" href={resource.external_url} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>}{completionButton}</div>
      </article></ResourceClickTracker>
    );
  }

  if (resource.resource_type === "interview_qa") {
    const pairs = splitQuestionAnswers(resource.content_markdown ?? "");
    return (
      <ResourceClickTracker resourceId={resource.id} title={resource.title} resourceType={resource.resource_type}><article className="rounded-2xl border border-white/[.08] bg-slate-900 p-5 sm:p-6">
        <p className="mb-4 text-[10px] font-semibold uppercase tracking-[.15em] text-lime-300">Interview prep</p>
        <h3 className="mb-4 text-lg font-semibold text-white">{resource.title}</h3>
        {pairs.length > 0 ? <div className="divide-y divide-white/[.07]">{pairs.map((pair, index) => <details key={`${pair.question}-${index}`} className="group py-4 first:pt-0 last:pb-0"><summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm font-medium text-slate-100 marker:hidden [&::-webkit-details-marker]:hidden">{pair.question}<span className="shrink-0 text-lime-300 transition group-open:rotate-45">＋</span></summary><div className="pt-3"><Markdown content={pair.answer} /></div></details>)}</div> : <Markdown content={resource.content_markdown ?? ""} />}{completionButton}
      </article></ResourceClickTracker>
    );
  }

  return (
    <ResourceClickTracker resourceId={resource.id} title={resource.title} resourceType={resource.resource_type}><article className="rounded-2xl border border-white/[.08] bg-slate-900 p-5 sm:p-7">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.15em] text-lime-300">Study notes</p>
      <h3 className="mb-4 text-lg font-semibold text-white">{resource.title}</h3>
      <Markdown content={resource.content_markdown ?? ""} />{completionButton}
    </article></ResourceClickTracker>
  );
}

export function ResourceContent({ resources, userId, completedResourceIds }: { resources: Resource[]; userId: string; completedResourceIds: Set<string> }) {
  if (resources.length === 0) {
    return <p className="rounded-2xl border border-dashed border-slate-700 p-8 text-sm text-slate-400">No resources have been added to this track yet.</p>;
  }

  return <div className="space-y-5">{resources.map((resource) => <ResourceCard key={resource.id} resource={resource} userId={userId} completed={completedResourceIds.has(resource.id)} />)}</div>;
}
