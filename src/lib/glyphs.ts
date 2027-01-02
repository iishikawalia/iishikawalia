/**
 * A small drawing for each milestone, in a box from -1 to 1 in both directions.
 * To add one: write a function here, then use its name as `glyph` in data/timeline.ts.
 */
type Pen = { ctx: CanvasRenderingContext2D; ink: string; accent: string; ground: string; thin: number };

const line = ({ ctx }: Pen, points: [number, number][], close = false) => {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  if (close) ctx.closePath();
};
const disc = ({ ctx }: Pen, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
};

export const glyphs = {
  /** An open book: the degree begins. */
  book(p: Pen) {
    const { ctx } = p;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -0.38);
      ctx.bezierCurveTo(s * 0.22, -0.62, s * 0.58, -0.62, s * 0.84, -0.5);
      ctx.lineTo(s * 0.84, 0.4);
      ctx.bezierCurveTo(s * 0.58, 0.28, s * 0.22, 0.28, 0, 0.54);
      ctx.closePath();
      if (s === 1) ctx.fill();
      ctx.stroke();
    }
    ctx.lineWidth = p.thin;
    for (const y of [-0.24, -0.02, 0.2]) {
      line(p, [[-0.66, y - 0.06], [-0.18, y]]);
      ctx.stroke();
    }
  },

  /** A full turn around something built: 360, infrastructure. */
  orbit(p: Pen) {
    const { ctx } = p;
    ctx.beginPath();
    ctx.arc(0, 0, 0.8, -0.9, Math.PI * 1.5 - 0.12);
    ctx.stroke();
    line(p, [[-0.14, -1.0], [0.2, -0.8], [-0.14, -0.58]], true);
    ctx.fill();
    line(p, [[0, -0.44], [0.4, -0.22], [0, 0], [-0.4, -0.22]], true);
    ctx.stroke();
    line(p, [[-0.4, -0.22], [0, 0], [0, 0.46], [-0.4, 0.24]], true);
    ctx.fill();
    ctx.stroke();
    line(p, [[0.4, -0.22], [0.4, 0.24], [0, 0.46]]);
    ctx.stroke();
  },

  /** Saturn, for Saturnalia. */
  saturn(p: Pen) {
    const { ctx } = p;
    ctx.rotate(-0.38);
    disc(p, 0, 0, 0.46);
    ctx.fill();
    ctx.lineWidth *= 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.94, 0.26, 0, -0.52, Math.PI + 0.52);
    ctx.strokeStyle = p.ground;
    ctx.lineWidth *= 2.6;
    ctx.stroke();
    ctx.strokeStyle = p.ink;
    ctx.lineWidth /= 2.6;
    ctx.stroke();
  },

  /** A podium with its third step lit. */
  podium(p: Pen) {
    const { ctx } = p;
    ctx.strokeRect(-0.28, -0.3, 0.56, 0.94);
    ctx.strokeRect(-0.84, 0, 0.56, 0.64);
    ctx.fillStyle = p.accent;
    ctx.fillRect(0.28, 0.24, 0.6, 0.44);
    const star: [number, number][] = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 0.13 : 0.31;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      return [0.58 + Math.cos(a) * r, -0.14 + Math.sin(a) * r];
    });
    line(p, star, true);
    ctx.fill();
  },

  /** The summer project. */
  sun(p: Pen) {
    const { ctx } = p;
    disc(p, 0, 0, 0.4);
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const r = i % 2 ? 0.74 : 0.88;
      line(p, [[Math.cos(a) * 0.56, Math.sin(a) * 0.56], [Math.cos(a) * r, Math.sin(a) * r]]);
      ctx.stroke();
    }
  },

  /** The same project, continued around everything else. */
  moon(p: Pen) {
    const { ctx } = p;
    ctx.beginPath();
    ctx.arc(-0.06, 0, 0.66, -0.95, 0.95, true);
    ctx.arc(0.24, 0, 0.55, 1.35, -1.35, false);
    ctx.closePath();
    ctx.fill();
    for (const [x, y, r] of [[0.42, -0.2, 0.2], [0.68, 0.26, 0.13]]) {
      line(p, [[x - r, y], [x + r, y]]);
      ctx.stroke();
      line(p, [[x, y - r], [x, y + r]]);
      ctx.stroke();
    }
  },

  /** A presentation on its stand. */
  board(p: Pen) {
    const { ctx } = p;
    line(p, [[-0.9, -0.62], [0.9, -0.62]]);
    ctx.stroke();
    ctx.strokeRect(-0.76, -0.62, 1.52, 0.94);
    line(p, [[0, 0.32], [0, 0.5], [-0.34, 0.86]]);
    ctx.stroke();
    line(p, [[0, 0.5], [0.34, 0.86]]);
    ctx.stroke();
    for (const [x, h] of [[-0.48, 0.26], [-0.12, 0.44], [0.24, 0.66]]) ctx.fillRect(x, 0.16 - h, 0.24, h);
  },

  /** A paper, accepted. */
  paper(p: Pen) {
    const { ctx } = p;
    line(p, [[-0.58, -0.8], [0.26, -0.8], [0.58, -0.48], [0.58, 0.8], [-0.58, 0.8]], true);
    ctx.stroke();
    line(p, [[0.26, -0.8], [0.26, -0.48], [0.58, -0.48]], true);
    ctx.fill();
    ctx.lineWidth *= 1.9;
    ctx.strokeStyle = p.accent;
    line(p, [[-0.3, 0.22], [-0.06, 0.46], [0.34, -0.06]]);
    ctx.stroke();
    ctx.lineWidth = p.thin;
    ctx.strokeStyle = p.ink;
    line(p, [[-0.34, -0.46], [0.04, -0.46]]);
    ctx.stroke();
    line(p, [[-0.34, -0.22], [0.3, -0.22]]);
    ctx.stroke();
  },

  /** To be continued. */
  dots(p: Pen) {
    for (const x of [-0.5, 0, 0.5]) {
      disc(p, x, 0, 0.15);
      p.ctx.fill();
    }
  },
} satisfies Record<string, (pen: Pen) => void>;

export type Glyph = keyof typeof glyphs;

export function drawGlyph(
  ctx: CanvasRenderingContext2D,
  name: Glyph,
  at: { x: number; y: number; size: number },
  colors: { ink: string; accent: string; ground: string },
) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(at.size, at.size);
  const width = Math.min(Math.max(at.size * 0.05, 1.3), 2.4) / at.size;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = colors.ink;
  ctx.fillStyle = colors.ink;
  glyphs[name]({ ctx, ...colors, thin: width * 0.75 });
  ctx.restore();
}
