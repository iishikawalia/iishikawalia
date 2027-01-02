"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Kind, Milestone } from "@/data/types";
import { drawGrain, grainColors, prefersReducedMotion, prepareCanvas, type Knot } from "@/lib/grain";
import { cutClass } from "@/lib/timeline";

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
  const list = useRef<HTMLOListElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const items = useRef<Record<string, HTMLLIElement | null>>({});
  const sizes = useRef<Record<string, number>>({});
  const [open, setOpen] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const state = useRef({ open, active });

  const draw = useCallback(() => {
    const el = canvas.current;
    if (!el || !list.current) return;
    const width = el.clientWidth;
    const height = list.current.offsetHeight;
    const ctx = prepareCanvas(el, width, height);
    if (!ctx) return;
    let now_ = height;
    const knots: Knot[] = milestones.map((m, i) => {
      const li = items.current[m.id]!;
      const head = li.firstElementChild as HTMLElement;
      const isOpen = state.current.open.includes(m.id);
      const top = li.offsetTop;
      const middle = head.offsetTop + Math.min(head.offsetHeight / 2, width * 0.9);
      const size = sizes.current[m.id] ?? width * 0.26;
      if (m.score.from > now && now_ === height) now_ = i ? top : 0;
      return {
        id: m.id,
        glyph: m.glyph,
        at: middle,
        lane: width / 2,
        size,
        span: isOpen ? [middle, Math.max(top + li.offsetHeight - 24, middle)] : undefined,
        active: state.current.active === m.id,
        continues: m.continues,
      };
    });
    drawGrain(ctx, {
      length: height,
      breadth: width,
      vertical: true,
      lines: width < 90 ? 11 : 27,
      knots,
      now: now_,
      opening: 420,
      colors: grainColors(el),
    });
  }, [milestones, now]);

  // Ease each knot towards its size: resting, in view, or open.
  useEffect(() => {
    state.current = { open, active };
    let frame = 0;
    const tick = () => {
      const width = canvas.current?.clientWidth ?? 0;
      let moving = false;
      for (const m of milestones) {
        const narrow = width < 90;
        const goal = width * (narrow ? 0.38 : open.includes(m.id) || active === m.id || m.kind === "Achievement" ? 0.3 : 0.26);
        const at = sizes.current[m.id] ?? goal;
        const next = prefersReducedMotion() || Math.abs(goal - at) < 0.3 ? goal : at + (goal - at) * 0.16;
        if (next !== at) moving = true;
        sizes.current[m.id] = next;
      }
      draw();
      if (moving) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [open, active, milestones, draw]);

  // Panels change the list's height while they animate, so the grain follows every frame.
  useEffect(() => {
    const resize = new ResizeObserver(draw);
    if (list.current) resize.observe(list.current);
    document.fonts.ready.then(draw); // the podium has lettering
    return () => resize.disconnect();
  }, [draw]);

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
    <div className="relative">
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 h-full w-20 md:left-[15rem] md:w-40 xl:left-[19rem] xl:w-56"
      />
      <ol ref={list} className="relative">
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
              className="py-8 md:py-11"
            >
              <h3>
                <Head
                  {...(panel && {
                    type: "button",
                    "aria-expanded": isOpen,
                    "aria-controls": `${m.id}-panel`,
                    onClick: () => toggle(m.id),
                    onKeyDown: (e: KeyboardEvent) => onKey(e, i),
                  })}
                  className="group grid w-full grid-cols-[5rem_minmax(0,1fr)] gap-x-4 text-left md:grid-cols-[15rem_10rem_minmax(0,1fr)] md:gap-x-0 xl:grid-cols-[19rem_14rem_minmax(0,1fr)]"
                >
                  <span
                    className={`col-start-2 mb-3 block transition-colors md:col-start-1 md:row-start-1 md:mb-0 md:pr-5 md:text-right ${
                      isActive ? "text-carmine" : ""
                    }`}
                  >
                    <span className={`block text-[2.5rem] leading-none whitespace-nowrap md:text-[3.25rem] xl:text-[4rem] ${cutClass[m.cut]}`}>{m.date[0]}</span>
                    {m.date[1] && <span className="mt-1.5 block text-body leading-tight">{m.date[1]}</span>}
                  </span>
                  <span
                    className={`col-start-2 block min-w-0 md:col-start-3 md:row-start-1 md:ml-6 ${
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
                  <div className="pl-[6rem] md:pl-[26.5rem] xl:pl-[34.5rem]">{panel}</div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
