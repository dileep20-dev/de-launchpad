import Link from "next/link";

export function MobileBottomNav({ isAdmin }: { isAdmin: boolean }) {
  const items = [
    { href: "/dashboard#tracks", label: "Tracks", icon: "▦" },
    { href: "/dashboard#progress", label: "Progress", icon: "◔" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: "⚙" }] : []),
  ];

  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[.08] bg-slate-950/95 px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] shadow-[0_-8px_24px_rgba(0,0,0,.25)] backdrop-blur-xl sm:hidden">
      <ul className="mx-auto flex max-w-md items-center justify-around">
        {items.map((item) => (
          <li key={item.label}>
            <Link href={item.href} className="flex min-w-20 flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-[10px] font-medium text-slate-300 transition hover:text-lime-200">
              <span aria-hidden="true" className="text-lg leading-5 text-lime-300">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
