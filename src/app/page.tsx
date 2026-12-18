import Image from "next/image";
import Link from "next/link";
import { EnrollButton } from "@/components/enroll-button";
import { LandingViewTracker } from "@/components/landing-view-tracker";
import { UserIdentifyTracker } from "@/components/user-identify-tracker";
import { createClient } from "@/lib/supabase/server";
import { ArchitectureShowcase } from "@/components/architecture-showcase";
import { AnimatedCounter } from "@/components/motion/animated-counter";
import { AuroraBackground } from "@/components/motion/aurora-background";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";

const curriculum = [
  { number: "01", slug: "sql-data-modeling", title: "SQL & Data Modeling", topics: ["Joins", "Window Functions", "CTEs", "Star Schema", "SCD Type 1 & 2"], description: "Query confidently and design dimensional models that make business data understandable.", image: "/images/track-data-pipelines.png", alt: "SQL data modeling concepts" },
  { number: "02", slug: "python-data-engineering", title: "Python for Data Engineering", topics: ["Python", "Files & APIs", "ETL", "Testing", "Logging"], description: "Build maintainable ingestion and transformation jobs with practical Python patterns.", image: "/images/track-python-pyspark.png", alt: "Python programming for data engineering" },
  { number: "03", slug: "pyspark-distributed", title: "PySpark & Distributed Computing", topics: ["RDDs", "DataFrames", "Joins", "Partitions", "Shuffles"], description: "Process large datasets efficiently and reason about distributed execution.", image: "/images/track-python-pyspark.png", alt: "PySpark distributed data processing" },
  { number: "04", slug: "aws-cloud-de", title: "AWS Cloud Data Engineering", topics: ["S3", "Glue", "EMR", "Redshift", "IAM"], description: "Build secure cloud data lakes, transformations, and warehouse loads on AWS.", image: "/images/de-launchpad-thumbnail.png", alt: "AWS cloud data engineering" },
  { number: "05", slug: "azure-cosmos-db", title: "Azure Cloud & Cosmos DB", topics: ["ADF", "ADLS", "Synapse", "Cosmos DB", "Partition Keys"], description: "Connect Azure orchestration, lake storage, analytical SQL, and operational data.", image: "/images/track-azure-cosmos-db.png", alt: "Azure cloud and Cosmos DB" },
  { number: "06", slug: "databricks-delta-lake", title: "Databricks & Delta Lake", topics: ["Medallion", "Parquet", "Delta", "MERGE", "Z-Order"], description: "Design a governed lakehouse with transactional tables and efficient layouts.", image: "/images/track-data-pipelines.png", alt: "Databricks and Delta Lake lakehouse" },
  { number: "07", slug: "big-data-cicd", title: "Big Data Pipelines, Kafka, Airflow, dbt & CI/CD", topics: ["Kafka", "Airflow", "dbt", "CI/CD", "Data Quality"], description: "Orchestrate dependable batch and streaming pipelines from ingestion through deployment.", image: "/images/track-data-pipelines.png", alt: "Big data pipelines and orchestration" },
  { number: "08", slug: "interview-prep-system-design", title: "DE System Design & Interview Prep", topics: ["Requirements", "Batch & Streaming", "Reliability", "Tradeoffs", "Interview Practice"], description: "Practice designing end-to-end systems and explaining data engineering tradeoffs.", image: "/images/track-interview-prep.png", alt: "Data engineering system design and interview preparation" },
];

const outcomes = [
  { number: "01", title: "Build a useful skill set", copy: "Work through the tools, concepts, and workflows data engineering teams rely on." },
  { number: "02", title: "Create career momentum", copy: "Turn your learning into a stronger portfolio, clearer story, and confident interviews." },
  { number: "03", title: "Explore real opportunities", copy: "Get guidance geared toward students approaching their sixth semester and placement season." },
];

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-slate-100 selection:bg-lime-300 selection:text-slate-950">
      <LandingViewTracker />
      {user?.email && <UserIdentifyTracker userId={user.id} email={user.email} name={user.user_metadata.full_name ?? ""} />}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="DE Launchpad home" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-lime-300 text-sm font-black tracking-tight text-slate-950">DE</span>
          <span className="text-sm font-bold tracking-[.13em]">LAUNCHPAD<span className="text-lime-300">.</span></span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex" aria-label="Main navigation">
          <a className="transition hover:text-lime-200" href="#curriculum">Curriculum</a>
          <a className="transition hover:text-lime-200" href="#opportunities">Opportunities</a>
          <a className="transition hover:text-lime-200" href="#enroll">Enrollment</a>
        </nav>
        <Link href="/login" className="rounded-full border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-lime-300/60 hover:text-lime-200">Sign in <span aria-hidden="true">↗</span></Link>
      </header>

      <section className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-24 pt-12 sm:px-8 md:pb-32 md:pt-20 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-12">
        <AuroraBackground aria-hidden="true" className="pointer-events-none absolute inset-0 !bg-transparent" />
        <div className="pointer-events-none absolute -left-48 top-0 size-[32rem] rounded-full bg-lime-400/[.07] blur-[120px]" />
        <StaggerGroup className="relative z-[1]">
          <StaggerItem variant="down">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-lime-200/20 bg-lime-200/[.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.18em] text-lime-200"><span className="size-1.5 rounded-full bg-lime-300" /> Built for the next generation of data engineers</p>
          </StaggerItem>
          <StaggerItem>
            <h1 className="max-w-3xl text-[clamp(3.35rem,8vw,6.65rem)] font-semibold leading-[.94] tracking-[-.065em]">Make your next move <span className="text-lime-300">in data.</span></h1>
          </StaggerItem>
          <StaggerItem>
            <p className="mt-7 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">A practical Data Engineering launchpad for ambitious students. Learn the tools, build real-world skills, and get ready for the opportunities ahead.</p>
          </StaggerItem>
          <StaggerItem>
            <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <EnrollButton className="group inline-flex items-center gap-5 rounded-full bg-lime-300 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_34px_rgba(190,242,100,.12)] transition hover:bg-lime-200 disabled:cursor-wait disabled:opacity-70" />
              <a href="#curriculum" className="px-2 py-2 text-sm font-medium text-slate-300 transition hover:text-white">Explore the curriculum <span aria-hidden="true">↓</span></a>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-800 pt-6 text-xs text-slate-400">
              <span className="inline-flex items-center gap-2"><span className="text-lime-300">✓</span> AWS + Azure</span>
              <span className="inline-flex items-center gap-2"><span className="text-lime-300">✓</span> SQL + Python</span>
              <span className="inline-flex items-center gap-2"><span className="text-lime-300">✓</span> Interview prep</span>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="mt-7 grid max-w-md grid-cols-3 gap-3" aria-label="Program statistics">
              <div><p className="text-2xl font-semibold tabular-nums text-white"><AnimatedCounter value={8} /></p><p className="mt-1 text-[10px] uppercase tracking-[.14em] text-slate-500">Tracks</p></div>
              <div><p className="text-2xl font-semibold tabular-nums text-white"><AnimatedCounter value={40} /></p><p className="mt-1 text-[10px] uppercase tracking-[.14em] text-slate-500">Modules</p></div>
              <div><p className="text-2xl font-semibold tabular-nums text-white"><AnimatedCounter value={80} /></p><p className="mt-1 text-[10px] uppercase tracking-[.14em] text-slate-500">Questions</p></div>
            </div>
          </StaggerItem>
        </StaggerGroup>
        <div className="relative mx-auto w-full max-w-[580px] lg:mr-0">
          <div className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-lime-300/10 via-sky-400/[.06] to-transparent blur-2xl" />
          <ArchitectureShowcase />
        </div>
      </section>

      <section id="curriculum" className="border-y border-white/[.06] bg-slate-900/70 px-5 py-20 sm:px-8 md:py-28 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-5 md:mb-14 md:flex-row md:items-end">
            <Reveal><div><p className="mb-4 text-[10px] font-semibold uppercase tracking-[.2em] text-lime-300">A complete learning path</p><h2 className="max-w-2xl text-4xl font-semibold leading-[1.02] tracking-[-.05em] sm:text-6xl">From core concepts to <span className="text-slate-400">career-ready.</span></h2></div></Reveal>
            <Reveal variant="fade" delay={0.1}><p className="max-w-sm text-sm leading-6 text-slate-400">A focused curriculum that connects cloud platforms, data fundamentals, engineering practice, and interview skills.</p></Reveal>
          </div>
          <StaggerGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {curriculum.map((track) => (
              <StaggerItem key={track.number} className="h-full">
                <SpotlightCard className="h-full overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(0,0,0,.24)]" contentClassName="h-full">
                  <article className="group h-full overflow-hidden bg-slate-950">
                    <div className="relative aspect-square overflow-hidden bg-slate-900 p-4 sm:p-5"><Image src={track.image} alt={track.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-contain p-3 transition duration-500 group-hover:scale-[1.03]" /><span className="absolute left-3 top-3 rounded-full border border-white/15 bg-slate-950/80 px-2.5 py-1 text-[9px] font-semibold tracking-[.12em] text-lime-100 backdrop-blur">MODULE {track.number}</span></div>
                    <div className="p-5"><h3 className="text-lg font-semibold tracking-tight text-white">{track.title}</h3><p className="mt-2 text-sm leading-5 text-slate-400">{track.description}</p><ul className="mt-4 flex flex-wrap gap-1.5">{track.topics.map((topic) => <li key={topic} className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[10px] font-medium text-slate-300">{topic}</li>)}</ul></div>
                  </article>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
          <div className="mt-7 flex flex-wrap items-center gap-2 rounded-2xl border border-white/[.07] bg-slate-950/70 p-4 sm:gap-3 sm:p-5"><span className="mr-1 text-xs font-semibold text-slate-300">One end-to-end learning path</span>{["Cloud", "Model", "Process", "Stream", "Orchestrate", "Validate", "Design"].map((item) => <span key={item} className="rounded-full bg-white/[.06] px-3 py-1.5 text-[11px] text-slate-300">{item}</span>)}</div>
        </div>
      </section>

      <section id="opportunities" className="relative px-5 py-20 sm:px-8 md:py-28 lg:px-12">
        <div className="pointer-events-none absolute right-0 top-1/4 size-80 rounded-full bg-sky-400/[.06] blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
          <Reveal><div><p className="mb-4 text-[10px] font-semibold uppercase tracking-[.2em] text-lime-300">Built around your next step</p><h2 className="max-w-xl text-4xl font-semibold leading-[1.02] tracking-[-.05em] sm:text-6xl">Sixth semester is a <span className="text-lime-300">starting line.</span></h2><p className="mt-6 max-w-lg text-sm leading-7 text-slate-400 sm:text-base">Getting ready for placements or your first data role? Build practical foundations now, so you can approach upcoming opportunities with a clearer story and stronger skills.</p><div className="mt-8"><EnrollButton className="group inline-flex items-center gap-5 rounded-full bg-lime-300 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-lime-200 disabled:cursor-wait disabled:opacity-70" /></div></div></Reveal>
          <div className="grid gap-3 sm:grid-cols-3">{outcomes.map((item) => <article key={item.number} className="rounded-2xl border border-white/[.08] bg-slate-900/75 p-5 sm:p-6"><span className="text-xs font-semibold tracking-[.14em] text-lime-300">{item.number}</span><h3 className="mt-8 text-base font-semibold leading-5 text-white">{item.title}</h3><p className="mt-3 text-xs leading-5 text-slate-400">{item.copy}</p></article>)}</div>
        </div>
      </section>

      <section id="enroll" className="px-5 pb-20 sm:px-8 md:pb-28 lg:px-12">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-lime-200/20 bg-gradient-to-br from-slate-800 to-slate-900 px-6 py-12 sm:px-10 md:py-16">
          <div className="pointer-events-none absolute -right-20 -top-32 size-96 rounded-full bg-lime-300/[.12] blur-[100px]" />
          <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center"><div><p className="mb-4 text-[10px] font-semibold uppercase tracking-[.2em] text-lime-300">Your next chapter starts here</p><h2 className="text-3xl font-semibold tracking-[-.045em] text-white sm:text-5xl">Invest in your next step.</h2><p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">One enrollment. A focused path through the skills and preparation to move your data career forward.</p></div><div className="shrink-0"><p className="mb-3 text-xs text-slate-400">One-time enrollment</p><p className="mb-5 text-4xl font-semibold tracking-[-.05em] text-white">₹5,000 <span className="text-sm font-normal tracking-normal text-slate-400">INR</span></p><EnrollButton className="group inline-flex items-center gap-5 rounded-full bg-lime-300 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-lime-200 disabled:cursor-wait disabled:opacity-70" /></div></div>
        </div>
      </section>

      <footer className="border-t border-white/[.07] px-5 py-6 sm:px-8 lg:px-12"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-xs text-slate-500 sm:flex-row"><span>© {new Date().getFullYear()} DE Launchpad</span><span>Build your skills. Open new doors.</span></div></footer>
    </main>
  );
}
