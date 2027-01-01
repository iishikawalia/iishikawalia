"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { nav, site } from "@/data/site";

export function SiteNav() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const current = (href: string) => (href === "/" ? path === "/" : !href.includes("#") && path.startsWith(href));

  return (
    <header className="sticky top-0 z-40 bg-stone">
      <nav aria-label="Main" className="gutter flex h-14 items-center justify-between border-b border-rule">
        <Link href="/" className="font-display text-[1.3125rem] leading-none">{site.name}</Link>
        <ul className="hidden gap-7 text-[0.9375rem] lg:flex">
          {nav.map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={current(n.href) ? "page" : undefined}
                className="block py-2 underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors hover:decoration-ink aria-[current=page]:decoration-carmine"
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <button type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()} className="-mr-3 px-3 py-2.5 font-semibold lg:hidden">
          Menu
        </button>
      </nav>
      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-screen max-w-none bg-carmine text-paper lg:hidden">
        <div className="gutter flex h-full flex-col pb-8">
          <div className="flex h-14 shrink-0 items-center justify-between">
            <span className="font-display text-[1.3125rem]">{site.name}</span>
            <button type="button" onClick={() => menu.current?.close()} className="-mr-3 px-3 py-2.5 font-semibold">Close</button>
          </div>
          <ul className="my-auto">
            {nav.map((n) => (
              <li key={n.href} className="border-t border-paper/35 last:border-b">
                <Link
                  href={n.href}
                  onClick={() => menu.current?.close()}
                  aria-current={current(n.href) ? "page" : undefined}
                  className="block py-3 font-display text-[clamp(1.75rem,6.4dvh,2.75rem)] leading-none aria-[current=page]:italic"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </header>
  );
}
