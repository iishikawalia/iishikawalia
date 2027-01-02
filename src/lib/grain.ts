/**
 * The grain: a field of fine lines running along time.
 * Each milestone is a knot. Lines part around it and close again behind it.
 *
 * `t` is distance along time, `c` is distance across the field, both in pixels.
 * Setting `vertical` swaps the axes, so the same drawing serves both layouts.
 */
export type KnotStyle = "solid" | "ink" | "ring" | "open" | "dashed";

export type Knot = {
  id: string;
  /** Start and end along time. */
  from: number;
  to: number;
  /** Centre across the field. */
  lane: number;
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

/** Half thickness of a knot at `t`: pointed ends, flat middle. */
function halfThickness(t: number, k: Knot) {
  const edge = Math.min(t - k.from, k.to - t);
  if (edge <= 0) return 0;
  const taper = Math.min((k.to - k.from) / 2, k.size * 3.4);
  const s = Math.min(edge / taper, 1);
  return k.size * s * s * (3 - 2 * s);
}

export function drawGrain(ctx: CanvasRenderingContext2D, o: GrainOptions) {
  const { length, breadth, knots, colors, vertical = false, opening = 0, progress = 1 } = o;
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
      const half = halfThickness(t, k);
      if (!half) continue;
      // A line chooses its side once, at the knot's middle, so it never jumps across.
      const side = resting(base, seed, (k.from + k.to) / 2) < k.lane ? -1 : 1;
      const d = (c0 - k.lane) * side;
      c += side * (Math.sqrt(d * d + half * half) - d);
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

  const lens = (k: Knot, scale = 1) => {
    ctx.beginPath();
    for (let t = k.from; t <= k.to; t += 3) to(t, k.lane - halfThickness(t, k) * scale);
    for (let t = k.to; t >= k.from; t -= 3) to(t, k.lane + halfThickness(t, k) * scale);
    ctx.closePath();
  };

  for (const k of knots) {
    lens(k, 0.94);
    ctx.fillStyle = (k.active && k.style !== "dashed") || k.style === "solid" ? colors.accent : k.style === "ink" ? colors.line : colors.ground;
    ctx.fill();
    ctx.strokeStyle = k.active || k.style === "solid" ? colors.accent : colors.line;
    ctx.lineWidth = 1.25;
    ctx.setLineDash(k.style === "dashed" ? [3, 4] : []);
    ctx.stroke();
    ctx.setLineDash([]);
    if (k.style === "ring") {
      lens(k, 0.42);
      ctx.fillStyle = k.active ? colors.ground : colors.line;
      ctx.save();
      ctx.clip();
      const end = k.ongoing ? o.now : length;
      if (vertical) ctx.fillRect(0, 0, breadth, end);
      else ctx.fillRect(0, 0, end, breadth);
      ctx.restore();
    }
  }

  // Leaders tie each label at the edge of the field to its knot.
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  for (const { id, at, side } of o.leaders ?? []) {
    const k = knots.find((n) => n.id === id);
    if (!k) continue;
    ctx.beginPath();
    to(at, side === "top" ? 0 : breadth);
    to(at, k.lane + (side === "top" ? -1 : 1) * halfThickness(at, k) * 0.94);
    ctx.stroke();
  }

  // Continuity: one thread through both halves of the same piece of work.
  for (const k of knots) {
    const next = k.continues && knots.find((n) => n.id === k.continues);
    if (!next) continue;
    ctx.beginPath();
    to((k.from + k.to) / 2, k.lane);
    to(next.from + Math.min((next.to - next.from) / 2, 60), next.lane);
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
