import { existsSync } from "node:fs";
import { join } from "node:path";

export function PipelineVisual({
  className = "",
  includeOptionalVideo = false,
}: {
  className?: string;
  includeOptionalVideo?: boolean;
}) {
  const videoPath = join(process.cwd(), "public", "videos", "hero-pipeline.mp4");
  const hasVideo = includeOptionalVideo && existsSync(videoPath);

  return (
    <div aria-hidden="true" className={`pipeline-visual pointer-events-none absolute overflow-hidden ${className}`}>
      {hasVideo && <video className="absolute inset-0 size-full object-cover opacity-25" src="/videos/hero-pipeline.mp4" autoPlay muted loop playsInline />}
      <svg className="absolute inset-0 size-full" viewBox="0 0 800 600" fill="none" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pipeline-line-gradient" x1="84" y1="500" x2="680" y2="125" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1F6BFF" stopOpacity=".1" />
            <stop offset=".52" stopColor="#38BDF8" stopOpacity=".8" />
            <stop offset="1" stopColor="#1F6BFF" stopOpacity=".15" />
          </linearGradient>
          <radialGradient id="pipeline-node-gradient">
            <stop stopColor="#fff" />
            <stop offset=".35" stopColor="#38BDF8" />
            <stop offset="1" stopColor="#1F6BFF" stopOpacity=".15" />
          </radialGradient>
        </defs>
        <path className="pipeline-base-line" d="M56 438h155c58 0 58-112 116-112h114c60 0 62-124 122-124h180" />
        <path className="pipeline-base-line" d="M103 521h146c49 0 51-95 101-95h133c52 0 53-89 105-89h102" />
        <path className="pipeline-flow-line" d="M56 438h155c58 0 58-112 116-112h114c60 0 62-124 122-124h180" stroke="url(#pipeline-line-gradient)" />
        <path className="pipeline-flow-line pipeline-flow-line-delayed" d="M103 521h146c49 0 51-95 101-95h133c52 0 53-89 105-89h102" stroke="url(#pipeline-line-gradient)" />
        <path className="pipeline-cloud" d="M407 267h-9a31 31 0 0 1-2-62 45 45 0 0 1 86-9 34 34 0 0 1 3 68h-78Z" />
        <path className="pipeline-cloud-detail" d="M418 239h53m-53 13h34" />
        <circle className="pipeline-node" cx="211" cy="438" r="13" fill="url(#pipeline-node-gradient)" />
        <circle className="pipeline-node pipeline-node-delayed" cx="327" cy="326" r="11" fill="url(#pipeline-node-gradient)" />
        <circle className="pipeline-node pipeline-node-delayed" cx="563" cy="202" r="14" fill="url(#pipeline-node-gradient)" />
        <circle className="pipeline-node" cx="249" cy="521" r="9" fill="url(#pipeline-node-gradient)" />
        <circle className="pipeline-node pipeline-node-delayed" cx="483" cy="426" r="11" fill="url(#pipeline-node-gradient)" />
      </svg>
    </div>
  );
}
