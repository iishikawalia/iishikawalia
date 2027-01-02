"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Kind, Milestone } from "@/data/types";
import { blockClass, cutClass } from "@/lib/timeline";

/** Each kind of milestone has its own typographic voice, so the kinds read apart without colour coding. */
const titleClass: Record<Kind, string> = {
  Education: "font-display text-h3",
  Research: "font-display italic text-h2",
  "Professional experience": "font-semibold tracking-tight text-h2",
  Campus: "font-medium text-h3",
  Achievement: "font-display font-bold text-[clamp(3.25rem,8.4vw,8rem)] leading-[0.9] tracking-tight",
  Presentation: "font-display text-h2",
  Next: "font-cut-50 text-h2",
};

type Props = { milestones: Milestone[]; now: number; panels: Record<string, ReactNode> };

export function Timeline({ milestones, now, panels }: Props) {
  const items = useRef<Record<string, HTMLLIElement | null>>({});
  const [open, setOpen] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-42% 0px -57% 0px" },
    );
    Object.values(items.current).forEach((li) => li && seen.observe(li));
    return () => seen.disconnect();
  }, []);

  // Links such as /#npci-hackathon open their milestone.
  useEffect(() => {
    const reveal = (id: string) => {
      if (panels[id]) setOpen((o) => (o.includes(id) ? o : [...o, id]));
    };
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      reveal(id);
      items.current[id]?.scrollIntoView({ behavior: "instant" });
    };
    // In-app links change the address without a hashchange event, so clicks are read directly.
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element).closest?.("a")?.getAttribute("href");
      if (href?.includes("#")) reveal(href.split("#")[1]);
    };
    if (window.location.hash) requestAnimationFrame(fromHash);
    const onHash = () => reveal(window.location.hash.slice(1));
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, [panels]);

  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  const onKey = (e: KeyboardEvent, i: number) => {
    const steps = milestones.filter((m) => panels[m.id]);
    const at = steps.indexOf(milestones[i]);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: steps.length - 1 }[e.key];
    if (to === undefined || !steps[to]) return;
    e.preventDefault();
    items.current[steps[to].id]?.querySelector("button")?.focus();
  };

  return (
      <ol>
        {milestones.map((m, i) => {
          const panel = panels[m.id];
          const Head = panel ? "button" : "div";
          const isOpen = open.includes(m.id);
          const isActive = active === m.id;
          const big = m.kind === "Achievement";
          return (
            <li
              key={m.id}
              id={m.id}
              ref={(el) => {
                items.current[m.id] = el;
              }}
              className="relative py-8 md:py-11"
            >
              {/* The line, and a block that grows to the length of the entry when it is open. */}
              <span aria-hidden className={`absolute inset-y-0 left-[0.5625rem] border-l md:left-[17.5rem] xl:left-[21.5rem] ${m.score.from > now ? "border-dashed border-ink" : "border-ink"}`} />
              {m.continues && <span aria-hidden className="absolute top-12 -bottom-12 z-[1] left-2 w-[3px] bg-carmine md:left-[17.4375rem] xl:left-[21.4375rem]" />}
              <span
                aria-hidden
                className={`absolute top-10 left-0 z-[2] w-[1.1875rem] transition-[height,background-color] duration-[420ms] md:top-14 md:left-[16.9375rem] xl:left-[20.9375rem] ${
                  isOpen ? "h-[calc(100%-4.5rem)] md:h-[calc(100%-6rem)]" : "h-[1.1875rem]"
                } ${m.kind === "Next" ? `bg-stone ${blockClass.Next}` : isActive ? "bg-carmine" : blockClass[m.kind]}`}
              />
              <h3>
                <Head
                  {...(panel && {
                    type: "button",
                    "aria-expanded": isOpen,
                    "aria-controls": `${m.id}-panel`,
                    onClick: () => toggle(m.id),
                    onKeyDown: (e: KeyboardEvent) => onKey(e, i),
                  })}
                  className="group grid w-full grid-cols-[1.25rem_minmax(0,1fr)] gap-x-5 text-left md:grid-cols-[15rem_5rem_minmax(0,1fr)] md:gap-x-0 xl:grid-cols-[19rem_5rem_minmax(0,1fr)]"
                >
                  <span
                    className={`col-start-2 mb-3 block transition-colors md:col-start-1 md:row-start-1 md:mb-0 md:text-right ${
                      isActive ? "text-carmine" : ""
                    }`}
                  >
                    <span className={`block text-[2.5rem] leading-none whitespace-nowrap md:text-[3.25rem] xl:text-[4rem] ${cutClass[m.cut]}`}>{m.date[0]}</span>
                    {m.date[1] && <span className="mt-1.5 block text-body leading-tight">{m.date[1]}</span>}
                  </span>
                  <span
                    className={`col-start-2 block min-w-0 md:col-start-3 md:row-start-1 ${
                      big ? "-mr-(--gutter) bg-carmine px-5 py-7 text-paper md:px-9 md:py-10" : ""
                    }`}
                  >
                    <span className={`block text-meta ${big ? "text-blush" : "text-muted"}`}>{m.kind}</span>
                    <span className={`mt-1.5 block text-balance ${titleClass[m.kind]}`}>{m.title}</span>
                    {big && <span className="mt-4 block text-lead">{m.context}</span>}
                    {!big && <span className="mt-2.5 block max-w-[36rem] text-body text-pretty">{m.summary}</span>}
                    {panel && (
                      <span className="mt-4 inline-block text-meta font-semibold underline decoration-1 underline-offset-4 group-hover:decoration-[3px]">
                        {isOpen ? "Close" : "Open this milestone"}
                      </span>
                    )}
                  </span>
                </Head>
              </h3>
              {panel && (
                <div id={`${m.id}-panel`} className="panel" data-open={isOpen} inert={!isOpen}>
                  <div className="pl-10 md:pl-[20rem] xl:pl-[24rem]">{panel}</div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
  );
}
