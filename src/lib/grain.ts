/**
 * The grain: a field of fine lines running along time.
 * Each milestone is a knot. Lines part around it and close again behind it.
 *
 * `t` is distance along time, `c` is distance across the field, both in pixels.
 * Setting `vertical` swaps the axes, so the same drawing serves both layouts.
 */
export type KnotStyle = "solid" | "ink" | "open" | "dashed";

export type Knot = {
  id: string;
  /** Start and end along time. */
  from: number;
  to: number;
  /** Centre across the field. */
  lane: number;
  /** Where it is drawn, once its neighbours are taken into account. Set by drawGrain. */
  drawn?: number;
  /** Half thickness at its widest. */
  size: number;
  style: KnotStyle;
  active?: boolean;
  /** Still running: filled up to today, open beyond it. */
  ongoing?: boolean;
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
  leaders?: { id: string; at: number; side: "top" | "bottom" }[];
  /** 0 to 1, for the entrance. */
  progress?: number;
  colors: { ground: string; line: string; accent: string };
};

/** Ends of a knot: a circle, or a pill when it lasts longer than it is thick. */
function ends(k: Knot) {
  const middle = (k.from + k.to) / 2;
  const half = Math.max((k.to - k.from) / 2, k.size);
  return { start: middle - half, end: middle + half };
}

/** How far a line resting `d` away from a knot's centre is pushed aside at `t`, like water around a stone. */
function pushed(t: number, rest: number, start: number, end: number, size: number) {
  const d = Math.max(rest, size * 0.16); // keeps lines that meet a stone head-on from turning sharply
  const along = Math.max(start + size - t, t - (end - size), 0);
  let y = (d + Math.sqrt(d * d + 4 * size * size)) / 2;
  if (along) {
    // Flow around a cylinder: y (1 - size^2 / (along^2 + y^2)) = d, found by bisection.
    let low = Math.max(d, 0);
    let high = y;
    for (let i = 0; i < 14; i++) {
      y = (low + high) / 2;
      if (y * (1 - (size * size) / (along * along + y * y)) < d) low = y;
      else high = y;
    }
  }
  return (y - d) * Math.exp(-((d / (size * 3.4)) ** 2)); // stones only disturb the water near them
}

/** A stone drifts a little with the flow its neighbours cause, so the lines still wrap it evenly. */
function settle(all: Knot[]): Knot[] {
  // Work that continues starts where the stone before it ends, and sits level with it.
  const earlier = (k: Knot) => all.find((n) => n.continues === k.id);
  const knots = all.map((k) => {
    const before = earlier(k);
    return before ? { ...k, from: Math.max(k.from, ends(before).end) } : k;
  });
  const settled = knots.map((k) => {
    const t = (k.from + k.to) / 2;
    const shift = knots.reduce((sum, n) => {
      if (n === k || n.lane === k.lane) return sum;
      const { start, end } = ends(n);
      const side = k.lane < n.lane ? -1 : 1;
      return sum + side * pushed(t, Math.abs(k.lane - n.lane), start, end, n.size);
    }, 0);
    return { ...k, drawn: k.lane + shift };
  });
  return settled.map((k) => {
    const before = settled.find((n) => n.id === earlier(k)?.id);
    return before ? { ...k, drawn: before.drawn } : k;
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
  const pad = breadth * (vertical ? 0.1 : 0.055);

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
      const { start, end } = ends(k);
      // A line chooses its side once, at the knot's middle, so it never jumps across.
      const side = resting(base, seed, (start + end) / 2) < k.lane ? -1 : 1;
      const d = (c0 - k.lane) * side;
      c += side * pushed(t, d, start, end, k.size);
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

  const stone = (k: Knot) => {
    const { start, end } = ends(k);
    const r = k.size * 0.9;
    const a = start + k.size - r;
    const b = end - k.size + r;
    ctx.beginPath();
    if (vertical) ctx.roundRect((k.drawn ?? k.lane) - r, a, r * 2, b - a, r);
    else ctx.roundRect(a, (k.drawn ?? k.lane) - r, b - a, r * 2, r);
  };

  for (const k of knots) {
    stone(k);
    const fill = (k.active && k.style !== "dashed") || k.style === "solid" ? colors.accent : k.style === "ink" ? colors.line : colors.ground;
    ctx.fillStyle = k.ongoing ? colors.ground : fill;
    ctx.fill();
    if (k.ongoing) {
      // Ongoing work is filled up to today and left open beyond it.
      ctx.save();
      ctx.clip();
      ctx.fillStyle = fill;
      if (vertical) ctx.fillRect(0, 0, breadth, o.now);
      else ctx.fillRect(0, 0, o.now, breadth);
      ctx.restore();
    }
    ctx.strokeStyle = k.active || k.style === "solid" ? colors.accent : colors.line;
    ctx.lineWidth = 1.25;
    ctx.setLineDash(k.style === "dashed" ? [3, 4] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Leaders tie each label at the edge of the field to its knot.
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  for (const { id, at, side } of o.leaders ?? []) {
    const k = knots.find((n) => n.id === id);
    if (!k) continue;
    ctx.beginPath();
    to(at, side === "top" ? 0 : breadth);
    to(at, (k.drawn ?? k.lane) + (side === "top" ? -1 : 1) * k.size * 0.9);
    ctx.stroke();
  }

  // Continuity: one thread through both halves of the same piece of work.
  for (const k of knots) {
    const next = k.continues && knots.find((n) => n.id === k.continues);
    if (!next) continue;
    ctx.beginPath();
    to((k.from + k.to) / 2, (k.drawn ?? k.lane));
    to(next.from + Math.min((next.to - next.from) / 2, 60), (next.drawn ?? next.lane));
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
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
  return { ground: get("--color-stone"), line: get("--color-ink"), accent: get("--color-carmine") };
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
