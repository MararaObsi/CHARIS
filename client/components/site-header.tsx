"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  ["Home", "#home"],
  ["About", "#about"],
  ["Leaders", "#leaders"],
  ["Kaayyoo", "#purpose"],
  ["Testimonials", "#testimonials"],
  ["Contact", "#contact"],
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="charis-site-header fixed inset-x-0 top-0 z-30 w-full bg-[linear-gradient(90deg,#172544_0%,#172544_42%,#11536C_100%)] shadow-none">
        <div className="mx-auto flex w-full items-center justify-between gap-3 bg-[linear-gradient(90deg,#172544_0%,#172544_42%,#11536C_100%)] px-3 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button type="button" aria-label="Open navigation menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-sm transition hover:border-cyan-200/60 hover:bg-cyan-300/15 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3" aria-label="CHARIS home">
              <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-white shadow-lg sm:h-11 sm:w-11">
                <Image src="https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548137/charis/migrated/100cmx100cm-blue.png" alt="FOCUS JIT logo" fill sizes="48px" loading="eager" className="object-contain p-0.5" />
              </span>
              <span className="min-w-0 max-w-[10rem] truncate sm:max-w-none"><span className="block text-sm font-black tracking-[0.12em] text-white sm:text-lg">CHARIS</span><span className="block truncate text-[0.6rem] font-medium tracking-[0.12em] text-cyan-100/70 sm:text-xs">FOCUS JIT</span></span>
            </Link>
          </div>

          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
            {links.map(([label, href]) => (
              <Link key={href} href={href} className="whitespace-nowrap px-1 py-2.5 text-sm font-semibold text-white/75 transition duration-200 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-cyan-200">{label}</Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle showLabel={false} className="text-white" />
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <button type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm" />
          <aside role="dialog" aria-modal="true" aria-labelledby="site-menu-title" className="charis-drawer-in absolute left-0 top-0 flex h-dvh w-[min(23rem,90vw)] flex-col border-r border-white/10 bg-[#0b1725] p-5 text-white shadow-2xl" style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))", paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">FOCUS JIT</p><h2 id="site-menu-title" className="mt-1 text-2xl font-black">CHARIS</h2></div>
              <button type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>
            <nav aria-label="Mobile navigation" className="mt-8 flex-1 space-y-2">
              {links.map(([label, href], index) => (
                <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="charis-menu-item flex min-h-14 items-center rounded-2xl border border-white/5 px-4 text-lg font-semibold text-white/80 transition hover:border-blue-300/30 hover:bg-white/10 hover:text-white" style={{ animationDelay: `${index * 45}ms` }}>{label}</Link>
              ))}
            </nav>
            <div className="space-y-4 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3"><span className="text-sm font-semibold text-white/75">Appearance</span><ThemeToggle showLabel={false} /></div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
