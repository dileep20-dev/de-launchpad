"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const architectures = [
  {
    name: "Batch ETL Pipeline",
    category: "BATCH PROCESSING",
    summary: "Move reliable, scheduled workloads from raw object storage into an analytics warehouse.",
    nodes: ["Amazon S3", "PySpark", "Snowflake"],
  },
  {
    name: "Real-Time Streaming",
    category: "EVENT STREAMING",
    summary: "Process event streams continuously and serve fresh data to operational applications.",
    nodes: ["Apache Kafka", "Spark Streaming", "Cosmos DB"],
  },
  {
    name: "Medallion Lakehouse",
    category: "LAKEHOUSE",
    summary: "Refine data in clear quality layers, from raw Bronze to curated Gold Delta tables.",
    nodes: ["Bronze", "Silver", "Gold · Delta Lake"],
  },
  {
    name: "SCD Type 2 Warehouse",
    category: "DATA MODELING",
    summary: "Track dimension history over time so analytics can answer what was true when.",
    nodes: ["Staging", "History Tracking", "BI"],
  },
] as const;

const walkthroughSteps = [
  { title: "Ingest", description: "Land batch files or stream events from cloud and application sources." },
  { title: "Transform", description: "Clean, validate, and transform data with distributed processing." },
  { title: "Model", description: "Shape trusted datasets into clear dimensions, facts, and lakehouse layers." },
  { title: "Serve", description: "Make reliable, documented data available to analytics and downstream apps." },
];

function DiagramNode({
  x,
  title,
  detail,
  accent,
}: {
  x: number;
  title: string;
  detail: string;
  accent: string;
}) {
  return (
    <g transform={`translate(${x} 116)`}>
      <rect width="126" height="76" rx="14" fill="#0F172A" stroke={accent} strokeOpacity=".62" />
      <rect x="14" y="13" width="7" height="7" rx="3.5" fill={accent} className="architecture-node-dot" />
      <text x="14" y="43" fill="#F8FAFC" fontSize="13" fontWeight="650">{title}</text>
      <text x="14" y="60" fill="#94A3B8" fontSize="9">{detail}</text>
    </g>
  );
}

function ArchitectureDiagram({ index }: { index: number }) {
  const architecture = architectures[index];
  const colors = index === 2 ? ["#CD8A4B", "#94A3B8", "#F5C451"] : ["#38BDF8", "#1F6BFF", "#A3E635"];
  const arrowId = `architecture-arrow-${useId().replace(/:/g, "")}`;

  return (
    <svg className="architecture-diagram h-full w-full" viewBox="0 0 500 300" role="img" aria-label={`${architecture.name}: ${architecture.nodes.join(" to ")}`}>
      <defs>
        <marker id={arrowId} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
          <path d="M0 0 6 3.5 0 7" fill="none" stroke="#64748B" strokeWidth="1.2" />
        </marker>
      </defs>
      <text x="26" y="44" fill="#64748B" fontSize="10" letterSpacing="2.2">{architecture.category}</text>
      <path className="architecture-flow" d="M151 154H180" fill="none" stroke="#64748B" strokeWidth="1.5" markerEnd={`url(#${arrowId})`} />
      <path className="architecture-flow" d="M314 154H343" fill="none" stroke="#64748B" strokeWidth="1.5" markerEnd={`url(#${arrowId})`} />
      <circle className="architecture-beam-packet" cx="0" cy="0" r="3" fill="#38BDF8">
        <animateMotion path="M151 154H180" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;1;0" dur="1.8s" repeatCount="indefinite" />
      </circle>
      <circle className="architecture-beam-packet" cx="0" cy="0" r="3" fill="#38BDF8">
        <animateMotion path="M314 154H343" dur="1.8s" begin="0.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="0.8s" repeatCount="indefinite" />
      </circle>
      <DiagramNode x={24} title={architecture.nodes[0]} detail={index === 0 ? "OBJECT STORAGE" : index === 1 ? "EVENT BROKER" : index === 2 ? "RAW · APPEND-ONLY" : "RAW SOURCE DATA"} accent={colors[0]} />
      <DiagramNode x={187} title={architecture.nodes[1]} detail={index === 0 ? "DISTRIBUTED ETL" : index === 1 ? "LOW-LATENCY COMPUTE" : index === 2 ? "CLEAN · VALIDATED" : "EFFECTIVE-DATED"} accent={colors[1]} />
      <DiagramNode x={350} title={architecture.nodes[2]} detail={index === 0 ? "CLOUD WAREHOUSE" : index === 1 ? "SERVING LAYER" : index === 2 ? "CURATED · DELTA" : "ANALYTICS"} accent={colors[2]} />
      <circle className="architecture-particle architecture-particle-first" cx="151" cy="154" r="4" fill="#BAE6FD" />
      <circle className="architecture-particle architecture-particle-second" cx="314" cy="154" r="4" fill="#BAE6FD" />
      {index === 0 && <g className="architecture-batch-mark" fill="#38BDF8" fillOpacity=".42"><rect x="60" y="207" width="11" height="13" rx="2" /><rect x="75" y="207" width="11" height="13" rx="2" /><rect x="90" y="207" width="11" height="13" rx="2" /><path d="M380 211h52m-52 6h52" stroke="#A3E635" strokeOpacity=".55" /></g>}
      {index === 1 && <g className="architecture-stream-mark"><path d="M41 94h86" stroke="#38BDF8" strokeOpacity=".45" strokeDasharray="3 5" /><rect x="49" y="86" width="9" height="16" rx="2" fill="#38BDF8" fillOpacity=".8" /><rect x="65" y="86" width="9" height="16" rx="2" fill="#1F6BFF" /><rect x="81" y="86" width="9" height="16" rx="2" fill="#38BDF8" fillOpacity=".55" /><path d="M224 97c24-18 50-18 74 0" stroke="#38BDF8" strokeOpacity=".55" strokeDasharray="3 5" /></g>}
      {index === 2 && <g className="architecture-layer-mark" fill="none" strokeOpacity=".75"><path d="M60 211h53v7H60zM66 202h41v7H66zM72 193h29v7H72z" stroke="#CD8A4B" /><path d="M224 211h53v7h-53zM230 202h41v7h-41z" stroke="#94A3B8" /><path d="M387 211h53v7h-53z" stroke="#F5C451" /></g>}
      {index === 3 && <g className="architecture-history-mark"><path d="M250 213v16m0 0h-34m34 0h34" stroke="#38BDF8" strokeOpacity=".65" /><circle cx="216" cy="229" r="4" fill="#38BDF8" /><circle cx="284" cy="229" r="4" fill="#A3E635" /><text x="191" y="250" fill="#64748B" fontSize="8">v1 expired</text><text x="259" y="250" fill="#64748B" fontSize="8">v2 current</text></g>}
      <text x="26" y="278" fill="#475569" fontSize="9">SOURCE</text>
      <text x="203" y="278" fill="#475569" fontSize="9">PROCESS</text>
      <text x="382" y="278" fill="#475569" fontSize="9">DESTINATION</text>
    </svg>
  );
}

export function ArchitectureShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % architectures.length);
    }, 4_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (previewOpen && !dialog.open) dialog.showModal();
  }, [previewOpen]);

  useEffect(() => {
    if (!previewOpen) return;
    const timer = window.setInterval(() => {
      setWalkthroughStep((step) => (step + 1) % walkthroughSteps.length);
    }, 2_500);
    return () => window.clearInterval(timer);
  }, [previewOpen]);

  const architecture = architectures[activeIndex];

  return (
    <>
      <section aria-label="Animated data architecture showcase" className="relative w-full overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/80 shadow-2xl shadow-black/30">
        <div className="absolute -right-20 -top-20 size-64 rounded-full bg-sky-400/[.08] blur-[80px]" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-7">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[.2em] text-lime-300">{architecture.category}</p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">{architecture.name}</h2>
              </div>
              <span className="rounded-full border border-white/[.08] bg-slate-950/80 px-2.5 py-1 text-[10px] tabular-nums text-slate-400">{String(activeIndex + 1).padStart(2, "0")} / 04</span>
            </div>
            <div className="relative mt-2 aspect-[1.55] min-h-[220px] w-full px-1 sm:min-h-[280px] sm:px-3">
              <ArchitectureDiagram index={activeIndex} />
            </div>
            <div className="border-t border-white/[.07] px-5 py-4 sm:px-7">
              <p className="min-h-10 text-xs leading-5 text-slate-400">{architecture.summary}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-1.5" aria-label="Choose architecture">
                  {architectures.map((item, index) => (
                    <button key={item.name} type="button" aria-label={`Show ${item.name}`} aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)} className={`h-1.5 rounded-full transition-all ${index === activeIndex ? "w-7 bg-lime-300" : "w-1.5 bg-slate-600 hover:bg-slate-400"}`} />
                  ))}
                </div>
                <button type="button" onClick={() => { setWalkthroughStep(0); setPreviewOpen(true); }} className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/[.07] px-4 py-2.5 text-xs font-semibold text-sky-100 transition hover:border-sky-300/50 hover:bg-sky-300/[.12]">
                  <span aria-hidden="true">▶</span> Watch Animated Preview
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      <dialog ref={dialogRef} aria-labelledby="pipeline-preview-title" onClose={() => setPreviewOpen(false)} onCancel={(event) => { event.preventDefault(); setPreviewOpen(false); }} onClick={(event) => { if (event.target === event.currentTarget) setPreviewOpen(false); }} className="m-auto max-h-[88vh] w-[min(94vw,760px)] overflow-hidden rounded-3xl border border-white/10 bg-slate-900 p-0 text-white shadow-2xl backdrop:bg-slate-950/85">
        <AnimatePresence
          initial={false}
          onExitComplete={() => {
            if (!previewOpen && dialogRef.current?.open) dialogRef.current.close();
          }}
        >
          {previewOpen && (
            <motion.div
              key="pipeline-preview"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
            >
              <div className="flex items-start justify-between gap-5 border-b border-white/[.08] px-5 py-4 sm:px-7 sm:py-5">
                <div><p className="text-[9px] font-semibold uppercase tracking-[.2em] text-sky-300">Platform walkthrough</p><h2 id="pipeline-preview-title" className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">How a data pipeline moves</h2></div>
                <button type="button" aria-label="Close preview" onClick={() => setPreviewOpen(false)} className="grid size-9 shrink-0 place-items-center rounded-full border border-white/10 text-slate-300 transition hover:border-white/25 hover:text-white">×</button>
              </div>
              <div className="p-5 sm:p-7">
                <div className="aspect-[1.6] min-h-[220px] rounded-2xl border border-white/[.07] bg-slate-950/60 p-2 sm:min-h-[300px] sm:p-4">
                  <ArchitectureDiagram index={walkthroughStep} />
                </div>
                <div className="mt-5 flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-300/10 text-sm font-semibold text-sky-200">0{walkthroughStep + 1}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={walkthroughStep} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
                      <h3 className="text-sm font-semibold text-white">{walkthroughSteps[walkthroughStep].title}</h3>
                      <p className="mt-1 text-xs leading-5 text-slate-400">{walkthroughSteps[walkthroughStep].description}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="mt-5 flex gap-1.5">{walkthroughSteps.map((step, index) => <span key={step.title} className={`h-1 flex-1 rounded-full ${index === walkthroughStep ? "bg-sky-300" : "bg-slate-700"}`} />)}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </dialog>
    </>
  );
}
