import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, has_paid")
    .eq("id", user.id)
    .maybeSingle();
  const name = profile?.full_name ?? user.user_metadata?.full_name ?? "there";

  return (
    <main className="min-h-screen bg-[#f7f8f4]">
      <header className="flex items-center justify-between border-b border-[#e2e7df] px-6 py-5 md:px-12">
        <Link href="/" className="flex items-center gap-3 text-sm font-semibold tracking-wide"><span className="grid size-9 place-items-center rounded-full bg-[#d7f56b] text-[#17231e]">DE</span> LAUNCHPAD</Link>
        <form action={signOut}><button className="text-sm text-[#66736a] transition hover:text-[#17231e]">Sign out ↗</button></form>
      </header>
      <section className="mx-auto max-w-5xl px-6 py-14 md:py-20">
        <p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-[#64806a]">Your launchpad</p>
        <h1 className="display-font text-5xl md:text-7xl">Good to have you,<br/><span className="italic text-[#67916e]">{name}.</span></h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-[#718078]">Your next step is waiting. Explore your learning tracks and keep the momentum going.</p>
        {profile?.has_paid ? (
          <div className="mt-10 rounded-3xl border border-[#dfe5dc] bg-white p-7 md:p-10">
            <div className="mb-6 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[#edf5e8] text-[#42634a]">✓</span><div><h2 className="font-semibold">You’re all set</h2><p className="text-sm text-[#718078]">Your learning resources are unlocked.</p></div></div>
            <p className="text-sm leading-6 text-[#718078]">Your available tracks and resources will appear here as they’re added.</p>
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-[#e2e7df] bg-white p-7 md:p-10">
            <span className="mb-5 inline-flex rounded-full bg-[#f1f3eb] px-3 py-1 text-[10px] font-semibold tracking-[.12em] text-[#617363]">MEMBER ACCESS</span>
            <h2 className="display-font text-3xl md:text-4xl">Your learning path starts here.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-[#718078]">Browse the tracks and get ready to build practical data engineering skills. Members-only resources will be available once your access is active.</p>
            <Link href="/#tracks" className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#1d3328] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#2f704e]">Explore learning tracks <span>↗</span></Link>
          </div>
        )}
      </section>
    </main>
  );
}
