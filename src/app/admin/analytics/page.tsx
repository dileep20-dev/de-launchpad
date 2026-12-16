import Link from "next/link";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type TopTrack = { track_slug: string; title: string; views: number };
type TopResource = { resource_id: string; title: string; views: number };
type TopCompletedResource = { resource_id: string; title: string; completions: number };
type ConversionFunnel = {
  landing_viewed: number;
  checkout_started: number;
  payment_succeeded: number;
  resource_completed: number;
};
type PipelineAnalytics = {
  conversion_funnel: ConversionFunnel;
  top_completed_resources: TopCompletedResource[];
};
type AnalyticsSummary = {
  total_signups: number;
  paid_conversions: number;
  revenue_inr: number;
  top_tracks: TopTrack[];
  top_resources: TopResource[];
};
type DailyMetric = {
  daily_date: string;
  signups: number;
  paid_conversions: number;
  revenue_inr: number;
};

const panel = "rounded-2xl border border-white/[.08] bg-slate-900 p-5 sm:p-6";

export default async function AdminAnalyticsPage() {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (!configuredEmail || !user.email || user.email.trim().toLowerCase() !== configuredEmail) {
    return <main className="grid min-h-screen place-items-center bg-slate-950 px-5 text-slate-100"><section className={panel}><h1 className="text-xl font-semibold">Analytics access restricted</h1><p className="mt-3 max-w-md text-sm leading-6 text-slate-400">Sign in with the account configured in the server-only ADMIN_EMAIL variable.</p><Link className="mt-5 inline-flex text-sm text-lime-200" href="/">Back to home →</Link></section></main>;
  }

  const admin = createAdminClient();
  const [
    { data: summaryData, error: summaryError },
    { data: dailyData, error: dailyError },
    { data: pipelineData, error: pipelineError },
  ] = await Promise.all([
    admin.rpc("admin_analytics_summary"),
    admin.from("daily_metrics").select("daily_date, signups, paid_conversions, revenue_inr").order("daily_date", { ascending: false }).limit(14),
    admin.rpc("admin_analytics_pipeline_v2"),
  ]);

  if (summaryError || dailyError || pipelineError) throw new Error("Unable to load analytics. Apply the analytics migrations and retry.");
  const summary = summaryData as AnalyticsSummary;
  const dailyMetrics = (dailyData ?? []) as DailyMetric[];
  const pipeline = pipelineData as PipelineAnalytics;
  const conversionRate = summary.total_signups > 0
    ? (summary.paid_conversions / summary.total_signups) * 100
    : 0;
  const amplitudeConfigured = Boolean(process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/[.08] px-5 py-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-sm font-bold tracking-[.13em]"><span className="grid size-9 place-items-center rounded-xl bg-lime-300 text-slate-950">DE</span> LAUNCHPAD <span className="text-[10px] tracking-[.16em] text-lime-300">ANALYTICS</span></Link>
          <nav className="flex items-center gap-4 text-sm"><Link href="/admin" className="text-slate-300 transition hover:text-white">Resource admin</Link><Link href="/dashboard" className="text-slate-300 transition hover:text-white">Student dashboard</Link></nav>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 md:py-14 lg:px-12">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-lime-300">Analytics overview</p>
        <h1 className="text-4xl font-semibold tracking-[-.05em] sm:text-5xl">Launchpad performance</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Business totals are calculated from Supabase records. Track and resource rankings come from recorded engagement events.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi label="Total signups" value={summary.total_signups.toLocaleString("en-IN")} helper="All profiles"/>
          <Kpi label="Paid conversions" value={summary.paid_conversions.toLocaleString("en-IN")} helper={`${conversionRate.toFixed(1)}% of signups`}/>
          <Kpi label="Revenue" value={formatRupees(summary.revenue_inr)} helper="Captured Razorpay payments"/>
          <Kpi label="Amplitude" value={amplitudeConfigured ? "Connected" : "Not configured"} helper={amplitudeConfigured ? "Browser and webhook events enabled" : "Set the public project API key"} accent={amplitudeConfigured}/>
        </div>

        <ConversionFunnel data={pipeline.conversion_funnel} />

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <RankingPanel<TopTrack> title="Top tracks" empty="No track views recorded yet." items={summary.top_tracks ?? []} renderTitle={(item) => item.title} renderMeta={(item) => `/dashboard/${item.track_slug}`} />
          <RankingPanel<TopResource> title="Top resources" empty="No resource clicks recorded yet." items={summary.top_resources ?? []} renderTitle={(item) => item.title} renderMeta={(item) => `${item.views.toLocaleString("en-IN")} views`} />
        </div>

        <CompletionRankingPanel items={pipeline.top_completed_resources ?? []} />

        <section className={`${panel} mt-5`}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-semibold">Daily rollups</h2><p className="mt-1 text-xs text-slate-500">Latest available UTC dates · updated by the scheduled workflow</p></div><code className="rounded-lg bg-slate-950 px-3 py-2 text-[11px] text-lime-200">/api/workflows/daily-rollup</code></div>
          {dailyMetrics.length ? <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-[10px] uppercase tracking-[.13em] text-slate-500"><tr><th className="pb-3 font-medium">UTC date</th><th className="pb-3 font-medium">Signups</th><th className="pb-3 font-medium">Conversions</th><th className="pb-3 font-medium">Revenue</th></tr></thead><tbody className="divide-y divide-white/[.06]">{dailyMetrics.map((row) => <tr key={row.daily_date}><td className="py-3 text-slate-300">{row.daily_date}</td><td className="py-3">{row.signups.toLocaleString("en-IN")}</td><td className="py-3">{row.paid_conversions.toLocaleString("en-IN")}</td><td className="py-3">{formatRupees(row.revenue_inr)}</td></tr>)}</tbody></table></div> : <p className="text-sm text-slate-400">No rollups yet. Trigger the protected daily workflow to populate this table.</p>}
        </section>

        <section className={`${panel} mt-5`}>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[.16em] text-lime-300">Amplitude setup</p><h2 className="text-lg font-semibold">Product analytics events</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Set NEXT_PUBLIC_AMPLITUDE_API_KEY to your Amplitude project key, redeploy, then verify landing_viewed, checkout_started, track_opened, resource_clicked, resource_completed, and payment_succeeded in Amplitude. Supabase also stores events for your own reporting.</p></div>
            <a href="https://amplitude.com/docs/data/amplitude-data" target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-full border border-slate-700 px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:border-lime-300/40 hover:text-lime-200">Amplitude docs ↗</a>
          </div>
          <p className="mt-5 border-t border-white/[.07] pt-4 text-xs leading-5 text-slate-500">The browser key is public by design. Configure CRON_SECRET server-side and schedule a daily GET or POST to the rollup endpoint with an Authorization: Bearer header. Never expose the Supabase service-role key or cron secret.</p>
        </section>
      </section>
    </main>
  );
}

function ConversionFunnel({ data }: { data: ConversionFunnel }) {
  const stages = [
    { name: "Landing viewed", event: "landing_viewed", count: data.landing_viewed },
    { name: "Checkout started", event: "checkout_started", count: data.checkout_started },
    { name: "Payment succeeded", event: "payment_succeeded", count: data.payment_succeeded },
    { name: "Resource completed", event: "resource_completed", count: data.resource_completed },
  ];
  const maximum = Math.max(...stages.map((stage) => stage.count), 0);

  return (
    <section className={`${panel} mt-5`}>
      <div className="mb-5"><h2 className="text-lg font-semibold">Conversion funnel</h2><p className="mt-1 text-xs text-slate-500">Recorded event counts, from landing visit through first learning activity</p></div>
      <ol className="space-y-4">
        {stages.map((stage, index) => {
          const previousCount = index === 0 ? stage.count : stages[index - 1].count;
          const conversion = previousCount > 0 ? (stage.count / previousCount) * 100 : 0;
          const width = maximum > 0 ? (stage.count / maximum) * 100 : 0;
          return (
            <li key={stage.event} className="grid gap-2 sm:grid-cols-[10rem_1fr_auto] sm:items-center sm:gap-4">
              <span className="text-sm text-slate-300">{stage.name}</span>
              <div className="h-3 overflow-hidden rounded-full bg-slate-950">
                <div className="h-full rounded-full bg-lime-300 transition-[width]" style={{ width: `${width}%` }} />
              </div>
              <span className="text-xs tabular-nums text-slate-400">{stage.count.toLocaleString("en-IN")} <span className="text-slate-600">{index === 0 ? "events" : `· ${conversion.toFixed(1)}%`}</span></span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function CompletionRankingPanel({ items }: { items: TopCompletedResource[] }) {
  return (
    <section className={`${panel} mt-5`}>
      <h2 className="text-lg font-semibold">Top completed resources</h2>
      {items.length ? <ol className="mt-4 divide-y divide-white/[.06]">{items.map((item, index) => <li key={item.resource_id} className="flex items-center justify-between gap-4 py-3 first:pt-0"><div className="flex min-w-0 items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-slate-950 text-[11px] text-lime-200">{index + 1}</span><p className="truncate text-sm font-medium text-slate-200">{item.title}</p></div><span className="shrink-0 text-xs text-slate-400">{item.completions.toLocaleString("en-IN")} completions</span></li>)}</ol> : <p className="mt-4 text-sm text-slate-400">No resource completions recorded yet.</p>}
    </section>
  );
}

function Kpi({ label, value, helper, accent = false }: { label: string; value: string; helper: string; accent?: boolean }) {
  return <article className={panel}><p className="text-xs font-medium text-slate-400">{label}</p><p className={`mt-4 text-3xl font-semibold tracking-[-.04em] ${accent ? "text-lime-200" : "text-white"}`}>{value}</p><p className="mt-2 text-[11px] text-slate-500">{helper}</p></article>;
}

function RankingPanel<T extends { views: number }>({
  title,
  empty,
  items,
  renderTitle,
  renderMeta,
}: {
  title: string;
  empty: string;
  items: T[];
  renderTitle: (item: T) => string;
  renderMeta: (item: T) => string;
}) {
  return <section className={panel}><h2 className="text-lg font-semibold">{title}</h2>{items.length ? <ol className="mt-4 divide-y divide-white/[.06]">{items.map((item, index) => <li key={`${renderTitle(item)}-${index}`} className="flex items-center justify-between gap-4 py-3 first:pt-0"><div className="flex min-w-0 items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-slate-950 text-[11px] text-lime-200">{index + 1}</span><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-200">{renderTitle(item)}</p><p className="truncate text-[10px] text-slate-500">{renderMeta(item)}</p></div></div><span className="shrink-0 text-xs text-slate-400">{item.views.toLocaleString("en-IN")} views</span></li>)}</ol> : <p className="mt-4 text-sm text-slate-400">{empty}</p>}</section>;
}

function formatRupees(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}
