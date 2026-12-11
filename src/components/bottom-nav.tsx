"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Due today", icon: "📅" },
  { href: "/pipeline", label: "Pipeline", icon: "📊" },
  { href: "/leads", label: "All leads", icon: "👥" },
  { href: "/leads/new", label: "Add lead", icon: "➕" },
];

export function BottomNav() {
  const path = usePathname();
  const active = (href: string) =>
    href === "/" ? path === "/" : href === "/leads" ? path === "/leads" : path.startsWith(href);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={`flex flex-1 flex-col items-center py-2 text-xs font-medium ${
              active(it.href) ? "text-blue-700" : "text-slate-500"
            }`}
          >
            <span className="text-xl">{it.icon}</span>
            {it.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
