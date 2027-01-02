import type { Research } from "@/data/types";

/**
 * Research figures, built from squares and bars.
 * They illustrate each question. They never represent data.
 */
const W = 640;
const H = 360;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Repeatable variation, so the drawing is the same on every build. */
const noise = (a: number, b: number) => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** An ultrasound scan: squares filling the fan shape a probe sees. `unit` is the resolution. */
function Scan({ cx, top, radius, unit, mark }: { cx: number; top: number; radius: number; unit: number; mark?: boolean }) {
  const n = Math.ceil(radius / unit);
  return range(n).flatMap((row) =>
    range(n * 2).map((col) => {
      const x = (col - n + 0.5) * unit;
      const y = (row + 0.5) * unit;
      const r = Math.hypot(x, y);
      if (r > radius || r < radius * 0.14 || Math.abs(x) > y * 0.78 + unit * 0.3) return null;
      const marked = mark && Math.abs(x) < radius * 0.13 && Math.abs(y - radius * 0.62) < radius * 0.13;
      const light = 0.3 + 0.3 * noise(row + unit, col) + 0.35 * Math.max(0, Math.sin(r / (radius * 0.09) + x / (radius * 0.4)));
      return (
        <rect
          key={`${row}-${col}`}
          x={(cx + x - unit / 2).toFixed(1)}
          y={(top + y - unit / 2).toFixed(1)}
          width={unit - 1}
          height={unit - 1}
          className={marked ? "fill-carmine" : undefined}
          opacity={marked ? 1 : light.toFixed(2)}
        />
      );
    }),
  );
}

/** A scan and a table of values lead to one answer. */
function Fusion() {
  return (
    <>
      <Scan cx={130} top={0} radius={204} unit={9} />
      {range(5).map((r) =>
        range(4).map((c) => (
          <rect key={`${r}-${c}`} x={22 + c * 56} y={234 + r * 25} width={c ? 26 + noise(r, c) * 22 : 46} height="11" opacity={c ? 0.55 : 0.95} />
        )),
      )}
      <path d="M270 110H400V180H470M270 290H400V180" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="470" y="130" width="100" height="100" className="fill-carmine" />
    </>
  );
}

/** The same structure, seen by three machines at three resolutions. */
function Domains() {
  return [20, 11, 6].map((unit, i) => <Scan key={unit} cx={104 + i * 216} top={80} radius={166} unit={unit} mark />);
}

/** A page of text in which one line is not like the others. */
function Injection() {
  const line = (row: number) => {
    const words: { x: number; w: number }[] = [];
    const end = row % 5 === 4 ? 330 : 560 - noise(row, 3) * 60;
    for (let x = 70, i = 0; x < end; i++) {
      const w = 22 + noise(row, i) * 58;
      words.push({ x, w });
      x += w + 9;
    }
    return words;
  };
  return range(13).map((row) =>
    row === 7 ? (
      <rect key={row} x="0" y={18 + row * 25 - 5} width={W} height="21" className="fill-carmine" />
    ) : (
      line(row).map((w) => <rect key={`${row}-${w.x}`} x={w.x.toFixed(1)} y={18 + row * 25} width={w.w.toFixed(1)} height="11" opacity="0.8" />)
    ),
  );
}

const figures = { fusion: Fusion, domains: Domains, injection: Injection };

export function Figure({ name, caption, className = "" }: { name: Research["figure"]; caption?: string; className?: string }) {
  const Drawing = figures[name];
  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" fill="currentColor" aria-hidden>
        <Drawing />
      </svg>
      {caption && <figcaption className="mt-3 text-meta opacity-75">{caption}</figcaption>}
    </figure>
  );
}
