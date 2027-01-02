/**
 * An illustration for each milestone, drawn like a small engraving: outlines, and shading made of fine lines.
 * Everything sits in a box from -1 to 1 in both directions, lit from the upper left.
 * To add one: write a function here, then use its name as `glyph` in data/timeline.ts.
 */
type Point = [number, number];
type Colors = { ink: string; accent: string; ground: string; font: string };

/** Drawing tools. Widths and gaps are in screen pixels, so shading stays crisp at every size. */
class Pen {
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly colors: Colors,
    private readonly size: number,
  ) {}

  /** True when there is room for fine detail. */
  get fine() {
    return this.size > 34;
  }

  stroke(width = 1.4, color = this.colors.ink) {
    this.ctx.lineWidth = (width * Math.min(1.15, Math.max(0.72, this.size / 50))) / this.size;
    this.ctx.strokeStyle = color;
    this.ctx.stroke();
  }
  fill(color = this.colors.ground) {
    this.ctx.fillStyle = color;
    this.ctx.fill();
  }
  line(...points: Point[]) {
    this.ctx.beginPath();
    points.forEach(([x, y]) => this.ctx.lineTo(x, y));
  }
  shape(...points: Point[]) {
    this.line(...points);
    this.ctx.closePath();
  }
  curve(f: (u: number) => Point, a = 0, b = 1, steps = 28) {
    this.line(...Array.from({ length: steps + 1 }, (_, i) => f(a + ((b - a) * i) / steps)));
  }
  circle(x: number, y: number, r: number) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  /** Shade the current path with parallel lines. */
  hatch(angle: number, gap = 3, width = 0.8, color = this.colors.ink) {
    const { ctx } = this;
    ctx.save();
    ctx.clip();
    ctx.rotate(angle);
    const step = gap / this.size;
    ctx.beginPath();
    for (let y = -1.5; y < 1.5; y += step) {
      ctx.moveTo(-1.5, y);
      ctx.lineTo(1.5, y);
    }
    this.stroke(width, color);
    ctx.restore();
  }
  star(x: number, y: number, r: number, color = this.colors.ink) {
    this.shape(...Array.from({ length: 8 }, (_, i): Point => {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const d = i % 2 ? r * 0.24 : r;
      return [x + Math.cos(a) * d, y + Math.sin(a) * d];
    }));
    this.fill(color);
  }
}

export const glyphs = {
  /** An open book with a ribbon: the degree begins. */
  book(p: Pen) {
    const top = (u: number) => -0.3 - 0.24 * Math.sin(Math.PI * Math.pow(u, 0.62)) - 0.04 * u;
    const page = (s: number, u: number, drop: number): Point => [s * u * 0.9, top(u) + drop];
    // Cover, then the stack of pages, then the open spread.
    p.shape([-0.98, -0.28], [0, -0.16], [0.98, -0.28], [0.98, 0.56], [0.1, 0.72], [-0.1, 0.72], [-0.98, 0.56]);
    p.fill(p.colors.ink);
    for (let k = 3; k >= 0; k--)
      for (const s of [-1, 1]) {
        const drop = 0.84 + k * 0.045;
        const edge = Array.from({ length: 25 }, (_, i) => i / 24);
        p.shape(...edge.map((u) => page(s, u, 0)), ...edge.reverse().map((u) => page(s, u, drop)));
        p.fill();
        p.stroke(k ? 0.8 : 1.3);
      }
    // Shadow falling into the spine.
    for (const s of [-1, 1]) {
      p.shape([0, -0.34], [s * 0.15, -0.5], [s * 0.15, 0.36], [0, 0.56]);
      p.hatch(s * -0.5, 2.6, 0.7);
    }
    const rows = p.fine ? 7 : 4;
    for (let r = 0; r < rows; r++) {
      const drop = 0.16 + (r * 0.58) / (rows - 1);
      p.curve((u) => page(-1, u, drop), 0.24, r === rows - 1 ? 0.55 : 0.88);
      p.stroke(0.9);
      if (r > rows / 2) {
        p.curve((u) => page(1, u, drop), 0.24, r === rows - 1 ? 0.6 : 0.88);
        p.stroke(0.9);
      }
    }
    // A small network diagram on the facing page.
    const nodes: Point[] = [[0.32, -0.3], [0.32, -0.1], [0.53, -0.38], [0.53, -0.2], [0.53, -0.02], [0.74, -0.22]];
    nodes.slice(0, 2).forEach((a) => nodes.slice(2, 5).forEach((b) => { p.line(a, b); p.stroke(0.7); }));
    nodes.slice(2, 5).forEach((a) => { p.line(a, nodes[5]); p.stroke(0.7); });
    nodes.forEach(([x, y], i) => { p.circle(x, y, 0.042); p.fill(i === 5 ? p.colors.accent : p.colors.ink); });
    // Ribbon.
    p.shape([-0.04, 0.5], [0.05, 0.5], [0.07, 0.96], [0.015, 0.88], [-0.05, 0.95]);
    p.fill(p.colors.accent);
  },

  /** A city block on a turntable: 360, infrastructure. */
  orbit(p: Pen) {
    const k = 0.3;
    const iso = (x: number, y: number, z: number): Point => [(x - y) * 0.866 * k, (x + y) * 0.5 * k - z * k + 0.24];
    const ring = (r: number, dy = 0) => (a: number): Point => [Math.cos(a) * r, Math.sin(a) * r * 0.5 + 0.24 + dy];
    // Base.
    p.shape(...Array.from({ length: 41 }, (_, i) => ring(0.82, 0.1)((i * Math.PI) / 20)));
    p.fill(p.colors.ink);
    p.shape(...Array.from({ length: 41 }, (_, i) => ring(0.82)((i * Math.PI) / 20)));
    p.fill();
    p.stroke();
    p.curve(ring(0.72), 0, Math.PI * 2, 48);
    p.stroke(0.7);

    const block = (x: number, y: number, w: number, d: number, h: number, floors: number) => {
      p.shape(iso(x, y + d, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x, y + d, h));
      p.fill();
      p.stroke(1.2);
      for (let f = 1; f < floors; f++) {
        const z = (h * f) / floors;
        for (let c = 0; c < 3; c++) {
          const a = x + w * (0.12 + c * 0.29);
          p.line(iso(a, y + d, z), iso(a + w * 0.18, y + d, z));
          p.stroke(p.fine ? 2.2 : 1.3);
        }
      }
      p.shape(iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x + w, y, h));
      p.fill();
      p.hatch(Math.PI / 2, 2.3, 1);
      p.shape(iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x + w, y, h));
      p.stroke(1.2);
      p.shape(iso(x, y, h), iso(x + w, y, h), iso(x + w, y + d, h), iso(x, y + d, h));
      p.fill();
      p.stroke(1.2);
    };
    block(-1.35, -1.35, 1.15, 1.15, 3.1, 9);
    block(0.15, -1.2, 1.05, 1.05, 1.9, 6);
    block(-1.2, 0.15, 1.05, 1.05, 1.3, 4);
    block(0.2, 0.2, 0.95, 0.95, 0.65, 2);
    // The full turn.
    p.curve(ring(0.97), -0.35, Math.PI * 1.12, 48);
    p.stroke(2.4, p.colors.accent);
    const [x, y] = ring(0.97)(Math.PI * 1.12);
    p.shape([x - 0.11, y + 0.05], [x + 0.1, y + 0.09], [x + 0.05, y - 0.16]);
    p.fill(p.colors.accent);
  },

  /** Saturn, for Saturnalia. */
  saturn(p: Pen) {
    const { ctx } = p;
    if (p.fine) p.star(-0.72, -0.62, 0.13);
    p.star(0.66, 0.7, 0.16);
    p.star(-0.46, 0.8, 0.08);
    ctx.save();
    ctx.rotate(-0.36);
    const ring = (r: number) => (a: number): Point => [Math.cos(a) * r, Math.sin(a) * r * 0.28];
    const radii = p.fine ? [1, 0.95, 0.9, 0.79, 0.74, 0.69] : [1, 0.9, 0.74];
    const half = (from: number, to: number) => {
      const arc = (r: number, flip = false) =>
        Array.from({ length: 33 }, (_, i) => ring(r)(flip ? to - ((to - from) * i) / 32 : from + ((to - from) * i) / 32));
      p.shape(...arc(1), ...arc(0.64, true));
      p.fill();
      radii.forEach((r) => { p.curve(ring(r), from, to, 40); p.stroke(r === 1 ? 1.3 : 0.9); });
      p.shape(...arc(0.88), ...arc(0.81, true));
      p.fill(p.colors.ink);
    };
    half(Math.PI, Math.PI * 2);
    p.circle(0, 0, 0.52);
    p.fill();
    // Bands curve with the sphere; the far side falls into shadow.
    ctx.save();
    p.circle(0, 0, 0.52);
    ctx.clip();
    for (let y = -0.46; y < 0.62; y += 3.4 / 50) {
      p.curve((u) => [(u - 0.5) * 1.1, y + 0.1 * (1 - Math.pow((u - 0.5) * 2, 2)) - 0.04]);
      p.stroke(0.7);
    }
    ctx.globalAlpha = 0.9;
    p.curve((u) => [(u - 0.5) * 1.1, -0.2 + 0.1 * (1 - Math.pow((u - 0.5) * 2, 2))]);
    p.stroke(3);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 0.56, 0, Math.PI * 2);
    ctx.arc(-0.2, -0.14, 0.56, 0, Math.PI * 2, true);
    ctx.clip("evenodd");
    p.shape([0, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.4, 0.7]);
    p.hatch(1.1, 2.2, 1);
    ctx.restore();
    p.circle(0, 0, 0.52);
    p.stroke(1.4);
    half(0, Math.PI);
    ctx.restore();
  },

  /** A podium, the trophy on its third step. */
  podium(p: Pen) {
    const { ctx } = p;
    const base = 0.8;
    const dx = 0.13;
    const dy = -0.1;
    const step = (x: number, w: number, h: number, numeral: string, lit = false) => {
      const t = base - h;
      p.shape([x + w, t], [x + w + dx, t + dy], [x + w + dx, base + dy], [x + w, base]);
      p.fill(lit ? p.colors.accent : p.colors.ground);
      p.hatch(Math.PI / 2, 2, 1.1);
      p.shape([x + w, t], [x + w + dx, t + dy], [x + w + dx, base + dy], [x + w, base]);
      p.stroke(1.2);
      p.shape([x, t], [x + dx, t + dy], [x + w + dx, t + dy], [x + w, t]);
      p.fill();
      p.stroke(1.2);
      p.shape([x, t], [x + w, t], [x + w, base], [x, base]);
      p.fill(lit ? p.colors.accent : p.colors.ground);
      if (!lit) p.hatch(0, 4.4, 0.6);
      p.shape([x, t], [x + w, t], [x + w, base], [x, base]);
      p.stroke(1.4);
      ctx.font = `700 ${lit ? 0.46 : 0.42}px ${p.colors.font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (!lit) {
        p.circle(x + w / 2, t + 0.27, 0.19);
        p.fill();
      }
      ctx.fillStyle = lit ? p.colors.ground : p.colors.ink;
      ctx.fillText(numeral, x + w / 2, t + 0.27);
    };
    step(-0.34, 0.6, 1.02, "1");
    step(-0.94, 0.6, 0.74, "2");
    step(0.26, 0.6, 0.5, "3", true);
    // Trophy.
    const cx = 0.6;
    const foot = 0.25;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * 0.2, foot - 0.52, 0.12, 0.13, 0, 0, Math.PI * 2);
      p.stroke(1.8);
    }
    const cup = () => {
      ctx.beginPath();
      ctx.moveTo(cx - 0.23, foot - 0.72);
      ctx.bezierCurveTo(cx - 0.22, foot - 0.34, cx - 0.1, foot - 0.3, cx - 0.04, foot - 0.24);
      ctx.lineTo(cx - 0.04, foot - 0.12);
      ctx.lineTo(cx - 0.15, foot - 0.07);
      ctx.lineTo(cx - 0.15, foot);
      ctx.lineTo(cx + 0.15, foot);
      ctx.lineTo(cx + 0.15, foot - 0.07);
      ctx.lineTo(cx + 0.04, foot - 0.12);
      ctx.lineTo(cx + 0.04, foot - 0.24);
      ctx.bezierCurveTo(cx + 0.1, foot - 0.3, cx + 0.22, foot - 0.34, cx + 0.23, foot - 0.72);
      ctx.closePath();
    };
    cup();
    p.fill();
    ctx.save();
    cup();
    ctx.clip();
    p.shape([cx + 0.03, -1], [cx + 0.4, -1], [cx + 0.4, 0.4], [cx + 0.03, 0.4]);
    p.hatch(Math.PI / 2, 2, 1);
    ctx.restore();
    cup();
    p.stroke(1.4);
    ctx.beginPath();
    ctx.ellipse(cx, foot - 0.72, 0.23, 0.05, 0, 0, Math.PI * 2);
    p.fill();
    p.stroke(1.2);
    p.star(cx, foot - 0.98, 0.14, p.colors.accent);
  },

  /** An engraved sun: the summer project. */
  sun(p: Pen) {
    const at = (a: number, r: number): Point => [Math.cos(a) * r, Math.sin(a) * r];
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * Math.PI * 2) / n;
      // A flame between each pair of straight rays.
      const wave = (side: number) => (u: number) => at(a + Math.sin(u * Math.PI * 1.9) * 0.1 + side * 0.17 * (1 - u), 0.44 + u * 0.46);
      const steps = Array.from({ length: 17 }, (_, k) => k / 16);
      p.shape(...steps.map(wave(-1)), ...[...steps].reverse().map(wave(1)));
      p.fill();
      p.stroke(1.1);
    }
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n;
      p.shape(at(a - 0.2, 0.44), at(a, 1), at(a + 0.2, 0.44));
      p.fill();
      p.stroke(1.1);
      p.shape(at(a, 0.44), at(a, 1), at(a + 0.2, 0.44));
      p.fill(p.colors.ink);
    }
    p.circle(0, 0, 0.47);
    p.fill();
    p.stroke(1.5);
    p.circle(0, 0, 0.4);
    p.fill(p.colors.accent);
    p.circle(0, 0, 0.31);
    p.stroke(0.9, p.colors.ground);
  },

  /** A crescent moon: the same project, after hours. */
  moon(p: Pen) {
    const { ctx } = p;
    const [R, r, ix, iy] = [0.78, 0.64, 0.33, -0.14];
    const d = Math.hypot(ix, iy);
    const along = (R * R - r * r + d * d) / (2 * d);
    const tilt = Math.atan2(iy, ix);
    const outer = Math.acos(along / R);
    const inner = Math.acos((along - d) / r);
    const crescent = () => {
      ctx.beginPath();
      ctx.arc(-0.1, 0.04, R, tilt + outer, tilt - outer + Math.PI * 2);
      ctx.arc(-0.1 + ix, 0.04 + iy, r, tilt - inner, tilt + inner, true);
      ctx.closePath();
    };
    crescent();
    p.fill();
    ctx.save();
    crescent();
    ctx.clip();
    // Shading wraps round the limb, heaviest along the outer edge.
    for (let i = 0; i < 9; i++) {
      p.circle(-0.1 + i * 0.042, 0.04 - i * 0.017, R - i * 0.016);
      p.stroke(2.1 - i * 0.2);
    }
    for (const [x, y, c] of [[-0.56, -0.2, 0.09], [-0.5, 0.3, 0.12], [-0.16, 0.6, 0.08], [-0.68, 0.06, 0.05]]) {
      p.circle(x, y, c);
      p.fill();
      p.stroke(1);
      if (p.fine) {
        ctx.beginPath();
        ctx.arc(x, y, c * 0.66, Math.PI * 0.9, Math.PI * 1.7);
        p.stroke(1);
      }
    }
    ctx.restore();
    crescent();
    p.stroke(1.5);
    p.star(0.4, -0.16, 0.25, p.colors.accent);
    p.star(0.72, 0.28, 0.14);
    p.star(0.2, 0.28, 0.1);
    p.star(0.76, -0.56, 0.1);
  },

  /** Brick arches, after the campus at Ahmedabad, with a speaker in the doorway. */
  arches(p: Pen) {
    const { ctx } = p;
    const [l, r, t, b] = [-0.96, 0.96, -0.72, 0.68];
    p.shape([l, t], [r, t], [r, b], [l, b]);
    p.fill();
    // Brickwork.
    const courses = p.fine ? 13 : 7;
    const h = (b - t) / courses;
    for (let i = 0; i < courses; i++) {
      const y = t + i * h;
      p.line([l, y], [r, y]);
      p.stroke(0.6);
      for (let x = l + (i % 2 ? 0.1 : 0.2); x < r; x += 0.2) {
        p.line([x, y], [x, y + h]);
        p.stroke(0.6);
      }
    }
    const arch = (x: number, w: number, spring: number) => {
      ctx.beginPath();
      ctx.moveTo(x - w, b);
      ctx.lineTo(x - w, spring);
      ctx.arc(x, spring, w, Math.PI, 0);
      ctx.lineTo(x + w, b);
      ctx.closePath();
    };
    const opening = (x: number, w: number, spring: number, ring: number) => {
      // Ring of bricks around the arch.
      ctx.beginPath();
      ctx.arc(x, spring, w + ring, Math.PI, 0);
      ctx.arc(x, spring, w, 0, Math.PI, true);
      ctx.closePath();
      p.fill();
      p.stroke(1);
      const bricks = Math.round(w * 30);
      for (let i = 1; i < bricks; i++) {
        const a = Math.PI + (i * Math.PI) / bricks;
        p.line([x + Math.cos(a) * w, spring + Math.sin(a) * w], [x + Math.cos(a) * (w + ring), spring + Math.sin(a) * (w + ring)]);
        p.stroke(0.8);
      }
      arch(x, w, spring);
      p.fill();
      p.stroke(1.5);
      // Depth of the wall, in shadow.
      ctx.save();
      arch(x, w, spring);
      ctx.clip();
      ctx.beginPath();
      ctx.rect(-1, -1, 2, 2);
      const s = w * 0.26;
      ctx.moveTo(x + w - s * 0.1, b);
      ctx.lineTo(x + w, spring + s * 0.5);
      ctx.arc(x + s, spring + s * 0.5, w, 0, Math.PI, true);
      ctx.lineTo(x - w + s, b);
      ctx.closePath();
      ctx.clip("evenodd");
      p.shape([-1, -1], [1, -1], [1, 1], [-1, 1]);
      p.fill(p.colors.ink);
      ctx.restore();
    };
    opening(0, 0.37, -0.04, 0.13);
    opening(-0.735, 0.12, 0.22, 0.08);
    opening(0.735, 0.12, 0.22, 0.08);
    p.shape([l, t], [r, t], [r, b], [l, b]);
    p.stroke(1.5);
    // Coping and steps.
    p.shape([l - 0.03, t - 0.09], [r + 0.03, t - 0.09], [r + 0.03, t], [l - 0.03, t]);
    p.fill();
    p.stroke(1.3);
    [0, 1].forEach((i) => {
      const w = 0.54 + i * 0.12;
      p.shape([-w, b + i * 0.08], [w, b + i * 0.08], [w, b + 0.08 + i * 0.08], [-w, b + 0.08 + i * 0.08]);
      p.fill();
      p.stroke(1.2);
    });
    // The speaker.
    p.circle(0.06, 0.2, 0.075);
    p.fill(p.colors.accent);
    ctx.beginPath();
    ctx.moveTo(-0.05, b);
    ctx.lineTo(-0.05, 0.4);
    ctx.quadraticCurveTo(-0.05, 0.3, 0.06, 0.3);
    ctx.quadraticCurveTo(0.17, 0.3, 0.17, 0.4);
    ctx.lineTo(0.17, b);
    ctx.closePath();
    p.fill(p.colors.accent);
  },

  /** A paper with a seal: accepted. */
  paper(p: Pen) {
    const { ctx } = p;
    const sheet = (angle: number, dx: number) => {
      ctx.save();
      ctx.translate(dx, 0);
      ctx.rotate(angle);
      p.shape([-0.58, -0.86], [0.58, -0.86], [0.58, 0.78], [-0.58, 0.78]);
      p.fill();
      p.stroke(1.1);
      p.shape([-0.58, -0.86], [0.58, -0.86], [0.58, 0.78], [-0.58, 0.78]);
      p.hatch(Math.PI / 2, 2.6, 0.7);
      ctx.restore();
    };
    sheet(0.15, 0.06);
    sheet(-0.1, -0.05);
    p.shape([-0.6, -0.88], [0.34, -0.88], [0.6, -0.62], [0.6, 0.78], [-0.6, 0.78]);
    p.fill();
    p.stroke(1.5);
    p.shape([0.34, -0.88], [0.34, -0.62], [0.6, -0.62]);
    p.fill();
    p.hatch(0.8, 2, 1);
    p.shape([0.34, -0.88], [0.34, -0.62], [0.6, -0.62]);
    p.stroke(1.2);
    p.line([-0.44, -0.7], [0.18, -0.7]);
    p.stroke(3);
    p.line([-0.44, -0.58], [-0.02, -0.58]);
    p.stroke(1.8);
    // Two columns, with a plotted figure in the second.
    const rows = p.fine ? 12 : 6;
    for (let i = 0; i < rows; i++) {
      const y = -0.4 + (i * 1.04) / (rows - 1);
      p.line([-0.46, y], [i === rows - 1 ? -0.22 : -0.05, y]);
      p.stroke(0.9);
      if (i > rows * 0.52) {
        p.line([0.07, y], [0.46, y]);
        p.stroke(0.9);
      }
    }
    p.shape([0.07, -0.42], [0.46, -0.42], [0.46, 0.06], [0.07, 0.06]);
    p.stroke(0.9);
    p.curve((u) => [0.1 + u * 0.33, 0 - 0.34 * (1 - Math.exp(-3.2 * u))]);
    p.stroke(1.8);
    p.curve((u) => [0.1 + u * 0.33, 0 - 0.2 * u]);
    p.stroke(0.9);
    // Seal.
    const [x, y] = [0.5, 0.58];
    p.shape([x - 0.17, y + 0.1], [x - 0.22, y + 0.44], [x - 0.08, y + 0.35], [x, y + 0.44], [x + 0.08, y + 0.35], [x + 0.22, y + 0.44], [x + 0.17, y + 0.1]);
    p.fill(p.colors.accent);
    p.shape(...Array.from({ length: 36 }, (_, i): Point => {
      const a = (i * Math.PI) / 18;
      const q = i % 2 ? 0.26 : 0.3;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    }));
    p.fill(p.colors.accent);
    p.stroke(1.4, p.colors.ground);
    p.circle(x, y, 0.19);
    p.stroke(0.9, p.colors.ground);
    p.line([x - 0.09, y + 0.01], [x - 0.02, y + 0.08], [x + 0.1, y - 0.07]);
    p.stroke(2, p.colors.ground);
  },

  /** Mountains still in outline: more to come. */
  peaks(p: Pen) {
    const { ctx } = p;
    const dash = [2.6 / 50, 3.4 / 50];
    const ridge = (x: number, y: number, w: number, foot: number) => {
      const left: Point[] = [[x - w, foot], [x - w * 0.55, foot - (foot - y) * 0.5], [x - w * 0.36, foot - (foot - y) * 0.58], [x, y]];
      const right: Point[] = [[x, y], [x + w * 0.3, foot - (foot - y) * 0.66], [x + w * 0.5, foot - (foot - y) * 0.42], [x + w, foot]];
      p.shape(...left, ...right);
      p.fill();
      ctx.setLineDash(dash);
      p.shape([x, y], ...right.slice(1), [x + w * 0.16, foot], [x + w * 0.1, foot - (foot - y) * 0.4], [x - w * 0.04, foot - (foot - y) * 0.66]);
      p.hatch(0.95, 3.4, 0.8);
      p.line(...left, ...right);
      p.stroke(1.4);
      ctx.setLineDash([]);
    };
    ridge(-0.44, -0.16, 0.5, 0.56);
    ridge(0.52, -0.02, 0.44, 0.56);
    ridge(0.06, -0.56, 0.66, 0.56);
    ctx.setLineDash(dash);
    p.line([-1, 0.56], [1, 0.56]);
    p.stroke(1.2);
    ctx.setLineDash([]);
    p.line([0.06, -0.56], [0.06, -0.92]);
    p.stroke(1.4);
    p.shape([0.06, -0.94], [0.36, -0.84], [0.06, -0.72]);
    p.fill(p.colors.accent);
  },
} satisfies Record<string, (pen: Pen) => void>;

export type Glyph = keyof typeof glyphs;

export function drawGlyph(ctx: CanvasRenderingContext2D, name: Glyph, at: { x: number; y: number; size: number }, colors: Colors) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(at.size, at.size);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  glyphs[name](new Pen(ctx, colors, at.size));
  ctx.restore();
}
