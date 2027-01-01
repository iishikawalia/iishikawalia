import type { Research } from "@/data/types";

/**
 * Research figures, drawn in the same grain as the timeline.
 * They illustrate each question. They never represent data.
 */
const W = 640;
const H = 360;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const smooth = (a: number, b: number, x: number) => {
  const s = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return s * s * (3 - 2 * s);
};
const path = (f: (x: number) => number, a = 0, b = W, step = 16) => {
  let d = "";
  for (let x = a; x <= b; x += step) d += `${d ? "L" : "M"}${x} ${f(x).toFixed(1)}`;
  return d;
};
/** Push a line away from an ellipse centred at (cx, cy). */
const part = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, side: 1 | -1) => {
  const u = (x - cx) / rx;
  if (Math.abs(u) >= 1) return y;
  const h = ry * Math.pow(1 - u * u, 1.3);
  const d = (y - cy) * side;
  return y + side * (Math.sqrt(d * d + h * h) - d);
};

/** A curved bundle (the scan) and a ruled one (the record) become a single bundle. */
function Fusion() {
  const n = 15;
  return (
    <>
      {range(n).map((i) => {
        const merged = H / 2 + (i - n / 2) * 7.6;
        const scan = (x: number) => 92 + (i - n / 2) * 10 + Math.sin(x / 38 + i * 0.32) * 13;
        return <path key={`s${i}`} d={path((x) => { const s = smooth(230, 470, x); return scan(x) * (1 - s) + merged * s; }, 0, W, 10)} />;
      })}
      {range(n).map((i) => {
        const merged = H / 2 + (i - n / 2 + 0.5) * 7.6;
        const row = 268 + (i - n / 2) * 10;
        return <path key={`r${i}`} strokeDasharray={i % 2 ? undefined : "26 7 9 7"} d={path((x) => { const s = smooth(230, 470, x); return row * (1 - s) + merged * s; }, 0, W, 10)} />;
      })}
      <ellipse cx="560" cy={H / 2} rx="30" ry="30" className="fill-carmine" stroke="none" />
    </>
  );
}

/** One form held constant while the field around it changes character. */
function Domains() {
  const fields = [
    { gap: 9, wave: 0, freq: 30 },
    { gap: 13, wave: 7, freq: 34 },
    { gap: 6.5, wave: 3, freq: 11 },
  ];
  const w = 200;
  return fields.map((f, k) => {
    const x0 = k * (w + 20);
    const cx = x0 + w / 2;
    const n = Math.floor(H / f.gap);
    return (
      <g key={k}>
        {range(n).map((i) => {
          const y0 = (i + 0.5) * (H / n);
          return <path key={i} d={path((x) => part(x, y0 + Math.sin(x / f.freq + i * 0.25) * f.wave, cx, H / 2, 84, 46, y0 < H / 2 ? -1 : 1), x0, x0 + w, 5)} />;
        })}
        <path
          className="fill-carmine"
          stroke="none"
          d={`${path((x) => H / 2 - 38 * Math.pow(Math.max(1 - ((x - cx) / 72) ** 2, 0), 1.3), cx - 72, cx + 72, 4)}${path((x) => H / 2 + 38 * Math.pow(Math.max(1 - ((x - cx) / 72) ** 2, 0), 1.3), cx - 72, cx + 72, 4)}Z`}
        />
      </g>
    );
  });
}

/** Lines of a document. One leaves its row and pulls the rest with it. */
function Injection() {
  const rows = 19;
  const hit = 8;
  const ends = [640, 610, 628, 590, 640, 540, 632, 600, 640, 620, 575, 640, 605, 630, 560, 640, 615, 590, 420];
  const order = [...range(rows).filter((i) => i !== hit), hit]; // the odd line is drawn last, on top
  return order.map((i) => {
    const y = 20 + i * 18;
    if (i === hit)
      return <path key={i} className="stroke-carmine" strokeWidth="6" d={path((x) => y + smooth(210, 430, x) * 118, 0, W, 8)} />;
    const near = i > hit ? Math.max(0, 1 - (i - hit) / 11) : 0;
    return <path key={i} strokeWidth={2.2} d={path((x) => y + smooth(210 + (i - hit) * 7, 440, x) * 118 * near * (i > hit ? 0.94 : 0) + (i > hit ? smooth(210, 440, x) * 7 * near : 0), 0, ends[i], 10)} />;
  });
}

const figures = { fusion: Fusion, domains: Domains, injection: Injection };

export function Figure({ name, caption, className = "" }: { name: Research["figure"]; caption?: string; className?: string }) {
  const Drawing = figures[name];
  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-hidden" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
        <Drawing />
      </svg>
      {caption && <figcaption className="mt-3 text-meta opacity-75">{caption}</figcaption>}
    </figure>
  );
}
