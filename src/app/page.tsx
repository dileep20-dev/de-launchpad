import Image from "next/image";
import Link from "next/link";

const tracks = [
  {
    number: "01",
    title: "Azure & Cosmos DB",
    description: "Build a strong foundation in cloud data and modern NoSQL.",
    image: "/images/track-azure-cosmos-db.png",
    alt: "Azure and Cosmos DB learning track",
    tag: "CLOUD DATA",
  },
  {
    number: "02",
    title: "Data Pipelines",
    description: "Move, shape, and orchestrate data with confidence.",
    image: "/images/track-data-pipelines.png",
    alt: "Data pipelines learning track",
    tag: "CORE SKILL",
  },
  {
    number: "03",
    title: "Python & PySpark",
    description: "Work with data at scale, from first script to distributed jobs.",
    image: "/images/track-python-pyspark.png",
    alt: "Python and PySpark learning track",
    tag: "LANGUAGES",
  },
  {
    number: "04",
    title: "Interview Prep",
    description: "Turn what you know into answers that stand out.",
    image: "/images/track-interview-prep.png",
    alt: "Interview preparation learning track",
    tag: "CAREER READY",
  },
];

export default function Home() {
  return (
    <main className="overflow-hidden">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-6 md:px-12">
        <Link href="/" className="flex items-center gap-3" aria-label="DE Launchpad home">
          <span className="grid size-10 place-items-center rounded-full bg-[#d7f56b] text-sm font-bold tracking-tight">DE</span>
          <span className="text-[15px] font-semibold tracking-[-.04em]">LAUNCHPAD<span className="text-[#7a857e]">.</span></span>
        </Link>
        <nav className="hidden items-center gap-9 text-sm text-[#536158] md:flex" aria-label="Main navigation">
          <a className="transition hover:text-[#17231e]" href="#tracks">Learning tracks</a>
          <a className="transition hover:text-[#17231e]" href="#about">Our approach</a>
        </nav>
        <Link href="/login" className="rounded-full border border-[#d7ded6] px-5 py-2.5 text-sm font-medium transition hover:border-[#2f704e] hover:bg-white">
          Sign in <span aria-hidden="true">↗</span>
        </Link>
      </header>

      <section className="mx-auto grid max-w-[1440px] gap-12 px-6 pb-20 pt-10 md:grid-cols-[1.05fr_.95fr] md:items-center md:px-12 md:pb-28 md:pt-14">
        <div className="relative z-10">
          <p className="mb-7 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.18em] text-[#52715d]"><span className="size-2 rounded-full bg-[#74a474]" /> A clearer path into data engineering</p>
          <h1 className="display-font max-w-[700px] text-[clamp(3.75rem,8vw,7.7rem)] leading-[.91]">Your next<br />chapter starts<br /><span className="italic text-[#67916e]">with data.</span></h1>
          <p className="mt-8 max-w-[450px] text-base leading-7 text-[#657168] md:text-lg">A focused, hands-on path from curious learner to confident data engineer. Learn the tools, build real skills, and make your next move.</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/login?mode=signup" className="group inline-flex items-center gap-5 rounded-full bg-[#1d3328] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#2f704e]">Start your journey <span className="grid size-7 place-items-center rounded-full bg-[#d7f56b] text-[#1d3328] transition group-hover:translate-x-0.5">↗</span></Link>
            <a href="#tracks" className="px-2 py-3 text-sm font-medium text-[#526057] hover:text-[#1d3328]">Explore the tracks <span aria-hidden="true">↓</span></a>
          </div>
          <div className="mt-14 flex items-center gap-4 border-t border-[#e1e6de] pt-5 text-xs text-[#7b867d]"><span className="flex -space-x-2"><i className="size-7 rounded-full border-2 border-[#f7f8f4] bg-[#d7e2cb]"/><i className="size-7 rounded-full border-2 border-[#f7f8f4] bg-[#eccfb8]"/><i className="size-7 rounded-full border-2 border-[#f7f8f4] bg-[#c4d6ce]"/></span><span>Made for the next generation of data builders</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[600px]">
          <div className="grain absolute -right-7 -top-7 size-32 rounded-full opacity-50" />
          <div className="relative aspect-[.98] overflow-hidden rounded-[2rem] bg-[#e8ecdf]">
            <Image src="/images/de-launchpad-thumbnail.png" alt="DE Launchpad — your path into data engineering" fill priority sizes="(max-width: 768px) 100vw, 48vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-5 -left-4 flex items-center gap-3 rounded-2xl border border-[#e7e9e3] bg-white p-4 shadow-[0_12px_40px_rgba(27,52,35,.09)] md:-left-10"><span className="grid size-11 place-items-center rounded-xl bg-[#eff5de] text-xl">✳</span><span><span className="block text-xs text-[#849087]">YOUR LEARNING PATH</span><span className="mt-1 block text-sm font-semibold">One step at a time</span></span></div>
          <span className="absolute right-4 top-4 rounded-full border border-white/60 bg-white/80 px-3 py-1.5 text-[10px] font-semibold tracking-[.14em] text-[#42634a] backdrop-blur">LEARN · BUILD · GROW</span>
        </div>
      </section>

      <section id="tracks" className="bg-[#eef1e9] px-6 py-20 md:px-12 md:py-28">
        <div className="mx-auto max-w-[1296px]">
          <div className="mb-10 flex flex-col justify-between gap-5 md:mb-14 md:flex-row md:items-end">
            <div><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-[#64806a]">The curriculum</p><h2 className="display-font text-5xl leading-[.98] md:text-7xl">Skills for the<br className="hidden md:block"/> work ahead.</h2></div>
            <p className="max-w-[360px] text-sm leading-6 text-[#707c72]">A practical collection of learning tracks, designed to take you from fundamentals to job-ready confidence.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tracks.map((track) => (
              <Link key={track.number} href="/login" className="track-card group overflow-hidden rounded-[1.35rem] border border-[#e1e6de] bg-[#fafbf8] transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(27,52,35,.08)]">
                <div className="relative aspect-[1.45] overflow-hidden bg-[#e1e9df]"><Image src={track.image} alt={track.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="card-image object-cover"/><span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-semibold tracking-[.12em] text-[#526458]">{track.tag}</span></div>
                <div className="p-5"><div className="mb-3 flex items-center justify-between text-[10px] font-medium tracking-[.12em] text-[#96a095]"><span>TRACK {track.number}</span><span className="text-base transition group-hover:translate-x-1 group-hover:text-[#2f704e]">↗</span></div><h3 className="text-[19px] font-semibold tracking-[-.04em]">{track.title}</h3><p className="mt-2 text-sm leading-5 text-[#768078]">{track.description}</p></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto flex max-w-[1440px] flex-col gap-10 px-6 py-20 md:flex-row md:items-center md:justify-between md:px-12 md:py-24">
        <div><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-[#64806a]">Less noise. More momentum.</p><h2 className="display-font max-w-2xl text-4xl leading-[1.04] md:text-6xl">A launchpad is all<br className="hidden md:block"/> about <span className="italic text-[#67916e]">what comes next.</span></h2></div>
        <div className="max-w-sm"><p className="text-sm leading-6 text-[#707c72]">Clear resources and a community-minded approach help you focus on the craft—not the overwhelm. Start where you are and keep moving forward.</p><Link href="/login?mode=signup" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2f704e] hover:gap-3">Get started <span aria-hidden="true">→</span></Link></div>
      </section>

      <footer className="border-t border-[#e2e7df] px-6 py-6 md:px-12"><div className="mx-auto flex max-w-[1296px] flex-col items-start justify-between gap-3 text-xs text-[#849087] sm:flex-row sm:items-center"><span>© {new Date().getFullYear()} DE Launchpad</span><span>Build your skills. Open new doors.</span></div></footer>
    </main>
  );
}
