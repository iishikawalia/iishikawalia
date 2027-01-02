import { drawGlyph, type Glyph } from "./glyphs";

/**
 * The grain: a field of fine lines running along time.
 * Each milestone is a small drawing. Lines part around it like water around a stone.
 *
 * `t` is distance along time, `c` is distance across the field, both in pixels.
 * Setting `vertical` swaps the axes, so the same drawing serves both layouts.
 */
export type Knot = {
  id: string;
  glyph: Glyph;
  /** Centre along time, and across the field. */
  at: number;
  lane: number;
  /** Radius the drawing and the water around it take up. */
  size: number;
  /** A bold line from one point in time to another: how long it lasted, or an open entry. */
  span?: [number, number];
  /** Drawn in the accent colour. */
  active?: boolean;
  /** Draw a thread from this knot to the next one with this id. */
  continues?: string;
};

export type GrainOptions = {
  length: number;
  breadth: number;
  vertical?: boolean;
  lines: number;
  knots: Knot[];
  /** Past this point the lines are dashed: it has not happened yet. */
  now: number;
  /** Distance over which the field opens out from its starting point. 0 to disable. */
  opening?: number;
  /** Lines from the edge of the field to a knot. */
  leaders?: { id: string; side: "top" | "bottom" }[];
  /** 0 to 1, for the entrance. */
  progress?: number;
  colors: { ground: string; line: string; accent: string; font: string };
};

/** How far a line resting `rest` away from a knot's centre is pushed aside at `along`, like water around a stone. */
function pushed(along: number, rest: number, size: number) {
  const near = 1 - (along / (size * 7)) ** 2;
  if (near <= 0) return 0;
  const d = Math.max(rest, size * 0.16); // keeps lines that meet a stone head-on from turning sharply
  // Flow around a cylinder: y (1 - size^2 / (along^2 + y^2)) = d, found by bisection.
  let low = d;
  let high = (d + Math.sqrt(d * d + 4 * size * size)) / 2;
  let y = high;
  for (let i = 0; i < 14; i++) {
    y = (low + high) / 2;
    if (y * (1 - (size * size) / (along * along + y * y)) < d) low = y;
    else high = y;
  }
  return (y - d) * near * near * Math.exp(-((d / (size * 3.4)) ** 2)); // stones only disturb the water near them
}

/** A stone drifts a little with the flow its neighbours cause, so the lines still wrap it evenly. */
function settle(knots: Knot[]) {
  return knots.map((k) => {
    const shift = knots.reduce((sum, n) => {
      if (n === k || n.lane === k.lane) return sum;
      return sum + (k.lane < n.lane ? -1 : 1) * pushed(k.at - n.at, Math.abs(k.lane - n.lane), n.size);
    }, 0);
    return { ...k, drawn: k.lane + shift };
  });
}

export function drawGrain(ctx: CanvasRenderingContext2D, o: GrainOptions) {
  const { length, breadth, colors, vertical = false, opening = 0, progress = 1 } = o;
  const knots = settle(o.knots);
  const w = vertical ? breadth : length;
  const h = vertical ? length : breadth;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  if (progress < 1) {
    ctx.beginPath();
    ctx.rect(0, 0, vertical ? w : w * progress, vertical ? h * progress : h);
    ctx.clip();
  }

  const to = (t: number, c: number) => (vertical ? ctx.lineTo(c, t) : ctx.lineTo(t, c));
  const step = vertical ? 7 : 6;
  const pad = breadth * (vertical ? 0.11 : 0.075); // room for the outer lines to bend

  const resting = (base: number, seed: number, t: number) => {
    const open = opening ? 0.06 + 0.94 * (1 - Math.pow(1 - Math.min(Math.max(t, 0) / opening, 1), 3)) : 1;
    const drift =
      (Math.sin(t / 170 + seed * 2.1) * 0.011 + Math.sin(t / 71 + seed * 4.7) * 0.004) * Math.min(breadth, 320);
    return breadth / 2 + (base - breadth / 2) * open + drift;
  };

  const across = (base: number, seed: number, t: number) => {
    const c0 = resting(base, seed, t);
    let c = c0;
    for (const k of knots) {
      // A line chooses its side once, at the knot's middle, so it never jumps across.
      const side = resting(base, seed, k.at) < k.lane ? -1 : 1;
      const d = (c0 - k.lane) * side;
      c += side * pushed(t - k.at, d, k.size);
    }
    return c;
  };

  const stroke = (base: number, seed: number, a: number, b: number) => {
    ctx.beginPath();
    for (let t = a; t < b; t += step) to(t, across(base, seed, t));
    to(b, across(base, seed, b));
    ctx.stroke();
  };

  ctx.strokeStyle = colors.line;
  for (let i = 0; i < o.lines; i++) {
    const f = i / (o.lines - 1);
    const base = pad + f * (breadth - pad * 2);
    const heavy = i % 7 === 3;
    ctx.globalAlpha = heavy ? 0.95 : 0.55;
    ctx.lineWidth = heavy ? 1.15 : 0.75;
    ctx.setLineDash([]);
    if (o.now > 0) stroke(base, f, 0, Math.min(o.now, length));
    if (o.now < length) {
      ctx.globalAlpha = heavy ? 0.7 : 0.42;
      ctx.setLineDash([2, 5]);
      stroke(base, f, Math.max(o.now, 0), length);
    }
  }
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  const point = (t: number, c: number): [number, number] => (vertical ? [c, t] : [t, c]);

  // How long each one lasted. Solid up to today, dashed beyond it.
  for (const k of knots) {
    if (!k.span) continue;
    const [from, until] = k.span;
    const bar = (a: number, b: number, dash: number[]) => {
      if (b <= a) return;
      ctx.beginPath();
      to(a, k.drawn);
      to(b, k.drawn);
      ctx.setLineDash(dash);
      ctx.stroke();
    };
    ctx.strokeStyle = k.active ? colors.accent : colors.line;
    ctx.lineWidth = 4;
    bar(from, Math.min(until, o.now), []);
    bar(Math.max(from, o.now), until, [4, 7]);
    ctx.setLineDash([]);
  }

  // Continuity: one thread through both halves of the same piece of work.
  for (const k of knots) {
    const next = k.continues && knots.find((n) => n.id === k.continues);
    if (!next) continue;
    const bend = (k.at + next.at) / 2;
    ctx.beginPath();
    ctx.moveTo(...point(k.at, k.drawn));
    ctx.bezierCurveTo(...point(bend, k.drawn), ...point(bend, next.drawn), ...point(next.at, next.drawn));
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Leaders tie each label at the edge of the field to its knot.
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  for (const { id, side } of o.leaders ?? []) {
    const k = knots.find((n) => n.id === id);
    if (!k) continue;
    ctx.beginPath();
    to(k.at, side === "top" ? 0 : breadth);
    to(k.at, k.drawn);
    ctx.stroke();
  }

  for (const k of knots) {
    const [x, y] = point(k.at, k.drawn);
    ctx.beginPath();
    ctx.arc(x, y, k.size * 0.97, 0, Math.PI * 2);
    ctx.fillStyle = colors.ground;
    ctx.fill();
    drawGlyph(ctx, k.glyph, { x, y, size: k.size * 0.88 }, { ...colors, ink: colors.line });
  }
  ctx.restore();
}

/** Sizes the canvas for the screen, staying inside the limits mobile browsers set. */
export function prepareCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2, 16000 / Math.max(width, height, 1));
  const w = Math.round(width * ratio);
  const h = Math.round(height * ratio);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

export function grainColors(el: Element) {
  const s = getComputedStyle(el);
  const get = (name: string) => s.getPropertyValue(name).trim();
  return { ground: get("--color-stone"), line: get("--color-ink"), accent: get("--color-carmine"), font: `${get("--ff-display")}, Georgia, serif` };
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
