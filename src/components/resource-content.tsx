"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { isValidElement, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { ResourceClickTracker } from "@/components/resource-click-tracker";
import { ResourceCompletionButton } from "@/components/resource-completion-button";
import { TRACK_MODULES } from "@/lib/lms-constants";

type Resource = {
  id: string;
  title: string;
  resource_type: "note" | "youtube" | "interview_qa";
  content_markdown: string | null;
  external_url: string | null;
  sort_order: number;
  module_number: number;
};

function getYouTubeVideoId(value: string) {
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
    return videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
}

function getCodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getCodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return getCodeText(node.props.children);
  return "";
}

function CodeBlock({ children }: ComponentPropsWithoutRef<"pre">) {
  const [copyLabel, setCopyLabel] = useState("Copy");

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(getCodeText(children));
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Copy failed");
    }
  }

  return (
    <div className="group relative">
      <button type="button" onClick={copyCode} className="absolute right-2 top-2 z-10 rounded-md border border-white/10 bg-slate-800 px-2.5 py-1 text-[10px] font-medium text-slate-300 transition hover:border-lime-300/40 hover:text-lime-200">
        {copyLabel}
      </button>
      <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 pt-11">{children}</pre>
    </div>
  );
}

function Markdown({ content }: { content: string }) {
  return (
    <div className="space-y-3 text-sm leading-7 text-slate-300 [&_a]:text-lime-300 [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:border-lime-300/50 [&_blockquote]:pl-4 [&_blockquote]:text-slate-400 [&_code]:rounded [&_code]:bg-slate-950 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-lime-200 [&_h1]:mt-6 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_pre_code]:rounded-none [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_strong]:text-white">
      <ReactMarkdown components={{ pre: CodeBlock }}>{content}</ReactMarkdown>
    </div>
  );
}

function splitQuestionAnswers(content: string) {
  const matches = [...content.matchAll(/(?:^|\n)Question:\s*(.+?)\s*\n+Answer:\s*([\s\S]*?)(?=\n+Question:|$)/gi)];
  return matches.map((match) => ({ question: match[1].trim(), answer: match[2].trim() }));
}

function InterviewQuestion({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const questionId = useId();
  const answerId = useId();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="border-b border-white/[.07] py-4 last:border-b-0 last:pb-0">
      <button
        id={questionId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={answerId}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-start justify-between gap-4 text-left text-sm font-medium text-slate-100"
      >
        {question}
        <motion.span animate={{ rotate: isOpen ? 45 : 0 }} aria-hidden="true" className="shrink-0 text-lime-300">＋</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={answerId}
            role="region"
            aria-labelledby={questionId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={shouldReduceMotion ? { duration: 0.01 } : { type: "spring", stiffness: 280, damping: 30 }}
            className="overflow-hidden"
          >
            <div className="pt-3"><Markdown content={answer} /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ResourceCard({ resource, userId, completed }: { resource: Resource; userId: string; completed: boolean }) {
  const completionButton = <ResourceCompletionButton resourceId={resource.id} resourceTitle={resource.title} userId={userId} completed={completed} />;
  if (resource.resource_type === "youtube") {
    const videoId = resource.external_url ? getYouTubeVideoId(resource.external_url) : null;
    const embedUrl = videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
    return (
      <ResourceClickTracker resourceId={resource.id} title={resource.title} resourceType={resource.resource_type}><article className="overflow-hidden rounded-2xl border border-white/[.08] bg-slate-900">
        {embedUrl && videoId && <YouTubePreview videoId={videoId} embedUrl={embedUrl} title={resource.title} />}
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
        {pairs.length > 0 ? <div>{pairs.map((pair, index) => <InterviewQuestion key={`${pair.question}-${index}`} question={pair.question} answer={pair.answer} />)}</div> : <Markdown content={resource.content_markdown ?? ""} />}{completionButton}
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

function YouTubePreview({ videoId, embedUrl, title }: { videoId: string; embedUrl: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  return playing ? (
    <div className="aspect-video bg-black"><iframe className="size-full" src={`${embedUrl}?autoplay=1`} title={title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
  ) : (
    <button
      type="button"
      aria-label={`Play ${title}`}
      onClick={() => setPlaying(true)}
      className="group relative block aspect-video w-full bg-cover bg-center text-left"
      style={{ backgroundImage: `url(https://img.youtube.com/vi/${videoId}/hqdefault.jpg)` }}
    >
      <span className="absolute inset-0 bg-slate-950/25 transition group-hover:bg-slate-950/10" />
      <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lime-300 text-xl text-slate-950 shadow-lg transition group-hover:scale-105">▶</span>
    </button>
  );
}

type ResourceFilter = Resource["resource_type"] | "all";

const filters: { value: ResourceFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "note", label: "Notes" },
  { value: "youtube", label: "Videos" },
  { value: "interview_qa", label: "Interview Q&A" },
];

export function ResourceContent({ resources, userId, completedResourceIds }: { resources: Resource[]; userId: string; completedResourceIds: Set<string> }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ResourceFilter>("all");
  const [activeModule, setActiveModule] = useState(1);

  if (resources.length === 0) {
    return <p className="rounded-2xl border border-dashed border-slate-700 p-8 text-sm text-slate-400">No resources have been added to this track yet.</p>;
  }

  const normalizedSearch = search.trim().toLowerCase();
  const moduleResources = resources.filter((resource) => resource.module_number === activeModule);
  const filteredResources = moduleResources.filter((resource) => {
    const matchesType = filter === "all" || resource.resource_type === filter;
    const searchableText = `${resource.title} ${resource.content_markdown ?? ""}`.toLowerCase();
    return matchesType && (!normalizedSearch || searchableText.includes(normalizedSearch));
  });

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-2xl border border-white/[.08] bg-slate-900/70 p-4">
        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Track modules">
          {TRACK_MODULES.map((module) => {
            const moduleResources = resources.filter((resource) => resource.module_number === module.number);
            const completedCount = moduleResources.filter((resource) => completedResourceIds.has(resource.id)).length;
            return (
              <button
                key={module.number}
                type="button"
                role="tab"
                aria-selected={activeModule === module.number}
                onClick={() => setActiveModule(module.number)}
                className={`min-w-max rounded-xl border px-3.5 py-2.5 text-left transition ${activeModule === module.number ? "border-lime-300/40 bg-lime-300/10 text-lime-100" : "border-white/10 text-slate-400 hover:text-white"}`}
              >
                <span className="block text-xs font-semibold">Module {module.number}</span>
                <span className="mt-1 block text-[10px]">{module.title} · {completedCount}/{moduleResources.length}</span>
              </button>
            );
          })}
        </div>
        <label className="block">
          <span className="sr-only">Search resources</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Search resources…" className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-lime-300/50" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter resources by type">
          {filters.map((item) => <button key={item.value} type="button" aria-pressed={filter === item.value} onClick={() => setFilter(item.value)} className={`relative shrink-0 overflow-hidden rounded-full border px-3.5 py-2 text-xs font-medium transition ${filter === item.value ? "border-lime-300/40 text-lime-200" : "border-white/10 text-slate-400 hover:text-white"}`}>
            {filter === item.value && <motion.span layoutId="resource-filter-indicator" transition={{ type: "spring", stiffness: 360, damping: 32 }} className="absolute inset-0 rounded-full bg-lime-300/10" />}
            <span className="relative z-10">{item.label}</span>
          </button>)}
        </div>
      </div>
      <div>
        <p className="mb-4 text-sm font-medium text-slate-300">Module {activeModule}: {TRACK_MODULES[activeModule - 1].title}</p>
      {filteredResources.length ? <div className="space-y-5">{filteredResources.map((resource) => <ResourceCard key={resource.id} resource={resource} userId={userId} completed={completedResourceIds.has(resource.id)} />)}</div> : <p className="rounded-2xl border border-dashed border-slate-700 p-8 text-sm text-slate-400">No resources match your search or filter.</p>}
      </div>
    </div>
  );
}
