"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Milestone } from "@/data/types";
import { drawGrain, grainColors, prefersReducedMotion, prepareCanvas, type Knot } from "@/lib/grain";
import { axis, position } from "@/lib/timeline";

/** Labels sit at a milestone's middle, or near its start when it is still running. */
const labelAt = (m: Milestone) => position(m.score.to - m.score.from > 1 ? m.score.from + 0.07 : (m.score.from + m.score.to) / 2);

/** The homepage drawing: the whole timeline as one field of grain. Each label opens its milestone below. */
export function Score({ milestones, now }: { milestones: Milestone[]; now: number }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const swell = useRef<Record<string, number>>({});
  const progress = useRef(0);
  const [hover, setHover] = useState<string | null>(null);
  const hovered = useRef<string | null>(null);

  const draw = useCallback(() => {
    if (!box.current || !canvas.current) return;
    const { width, height } = box.current.getBoundingClientRect();
    const ctx = prepareCanvas(canvas.current, width, height);
    if (!ctx) return;
    const small = width < 1024;
    const knots: Knot[] = milestones.map((m) => {
      const grown = swell.current[m.id] ?? 0;
      const size = height * m.score.size * (small ? 0.7 : 1) * (1 + grown * 0.16);
      const from = position(m.score.from) * width;
      const until = position(m.score.to) * width;
      return {
        id: m.id,
        glyph: m.glyph,
        // On phones there are no labels to line up with, so keep every drawing whole.
        at: small ? Math.min(Math.max(labelAt(m) * width, size * 0.95), width - size * 0.95) : labelAt(m) * width,
        lane: m.score.lane * height,
        size,
        span: until - from > size * 3.4 ? [from, until] : undefined,
        active: grown > 0.5,
        continues: m.continues,
      };
    });
    drawGrain(ctx, {
      length: width,
      breadth: height,
      lines: small ? 34 : 58,
      knots,
      now: position(now) * width,
      opening: width * 0.2,
      leaders: small ? [] : milestones.map((m) => ({ id: m.id, side: m.score.side })),
      progress: progress.current,
      colors: grainColors(canvas.current),
    });
  }, [milestones, now]);

  useEffect(() => {
    let frame = 0;
    if (prefersReducedMotion()) {
      progress.current = 1;
    } else {
      const start = performance.now();
      const tick = (time: number) => {
        const p = Math.min(Math.max((time - start) / 1500, 0), 1);
        progress.current = 1 - Math.pow(1 - p, 3);
        draw();
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(draw);
    if (box.current) resize.observe(box.current);
    document.fonts.ready.then(draw); // the podium has lettering
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [draw]);

  useEffect(() => {
    hovered.current = hover;
    let frame = 0;
    const tick = () => {
      let moving = false;
      for (const m of milestones) {
        const goal = hovered.current === m.id ? 1 : 0;
        const at = swell.current[m.id] ?? 0;
        const next = prefersReducedMotion() || Math.abs(goal - at) < 0.01 ? goal : at + (goal - at) * 0.2;
        if (next !== at) moving = true;
        swell.current[m.id] = next;
      }
      if (!moving) return;
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hover, milestones, draw]);

  const labels = (side: "top" | "bottom") => (
    <ol className={`relative hidden h-16 lg:block ${side === "top" ? "" : "order-last"}`}>
      {milestones
        .filter((m) => m.score.side === side)
        .map((m) => {
          const x = labelAt(m) * 100;
          const late = x > 92;
          return (
            <li
              key={m.id}
              className={`absolute ${side === "top" ? "bottom-0" : "top-0"} ${late ? "text-right" : ""}`}
              style={late ? { right: `${100 - x}%` } : { left: `${x}%` }}
            >
              <a
                href={`#${m.id}`}
                onMouseEnter={() => setHover(m.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(m.id)}
                onBlur={() => setHover(null)}
                className={`block w-max max-w-[9.5rem] text-meta leading-tight hover:text-carmine focus-visible:text-carmine ${
                  late ? "border-r pr-2" : "border-l pl-2"
                } ${side === "top" ? "pb-3 pt-1" : "pt-3 pb-1"}`}
              >
                <span className="block text-muted">{m.date.join(" ")}</span>
                <span className="block font-semibold">{m.score.label}</span>
              </a>
            </li>
          );
        })}
    </ol>
  );

  return (
    <nav aria-label="Timeline overview" className="flex flex-1 flex-col">
      {labels("top")}
      <div ref={box} className="relative min-h-52 flex-1 lg:min-h-64">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      </div>
      {labels("bottom")}
      <div aria-hidden className="relative h-9 border-t border-ink font-mono text-meta lg:order-last">
        {axis.map((a) => (
          <span key={a.label} className="absolute top-0 border-l border-ink pt-2 pl-2 leading-none" style={{ left: `${position(a.at) * 100}%` }}>
            {a.label}
          </span>
        ))}
      </div>
    </nav>
  );
}
