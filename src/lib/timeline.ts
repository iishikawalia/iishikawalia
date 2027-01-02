import type { Cut, Kind } from "@/data/types";

/** How each kind of milestone is filled, in the calendar and along the timeline. */
export const blockClass: Record<Kind, string> = {
  Education: "bg-ash",
  Research: "bg-ink",
  "Professional experience": "bg-muted",
  Campus: "bg-ash",
  Achievement: "bg-carmine",
  Presentation: "bg-ink",
  Next: "border border-dashed border-ink",
};

export const cutClass: Record<Cut, string> = {
  0: "font-display",
  10: "font-cut-10",
  20: "font-cut-20",
  35: "font-cut-35",
  50: "font-cut-50",
  70: "font-cut-70",
  100: "font-cut-100",
};

/**
 * Decimal year to position (0 to 1) in the homepage calendar.
 * Quieter early years are compressed so the recent months can be read.
 */
const scale: [number, number][] = [
  [2023.5, 0.0],
  [2025.6, 0.26],
  [2027.0, 0.84],
  [2027.65, 1],
];

export function position(year: number) {
  for (let i = 1; i < scale.length; i++) {
    const [y0, x0] = scale[i - 1];
    const [y1, x1] = scale[i];
    if (year <= y1 || i === scale.length - 1) return x0 + ((year - y0) / (y1 - y0)) * (x1 - x0);
  }
  return 1;
}

export const axis = [
  { at: 2024, label: "2024" },
  { at: 2025, label: "2025" },
  { at: 2026, label: "2026" },
  { at: 2027, label: "2027" },
];
