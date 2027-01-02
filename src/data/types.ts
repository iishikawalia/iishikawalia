import type { Glyph } from "../lib/glyphs.ts";

/** A fact about an entry. `null` means "not provided yet": it is never guessed. */
export type Field = { label: string; value: string | null };

/** A photograph or screenshot in /public/assets. Width and height are the file's pixel size. */
export type Media = { src: string; alt: string; caption?: string; width: number; height: number };

/**
 * A certificate, letter or paper.
 * - `public`      shown in the document viewer once `src` is set
 * - `on-request`  only ever listed by title. Never put this file in /public.
 */
export type Doc =
  | { title: string; access: "public"; src: string | null }
  | { title: string; access: "on-request" };

export type Link = { label: string; href: string };

export type Kind =
  | "Education"
  | "Research"
  | "Professional experience"
  | "Campus"
  | "Achievement"
  | "Presentation"
  | "Next";

/** Redaction cut for the date: 100 is the coarsest, 0 is fully resolved. */
export type Cut = 0 | 10 | 20 | 35 | 50 | 70 | 100;

export type Milestone = {
  /** Used in the URL: /#id */
  id: string;
  kind: Kind;
  title: string;
  /** Second line, e.g. the event or organisation. */
  context: string | null;
  summary: string;
  /** Large date, then the quieter line under it. */
  date: [string, string?];
  cut: Cut;
  /** Its small drawing. The choices are in src/lib/glyphs.ts. */
  glyph: Glyph;
  /** Place in the homepage drawing. Times are decimal years: April 2026 ends at 2026.33. */
  score: { from: number; to: number; lane: number; size: number; label: string; side: "top" | "bottom" };
  /** id of the milestone this one continues into. */
  continues?: string;
  body?: string[];
  fields: Field[];
  media: Media[];
  /** What photographs would belong here. Shown as placeholders while `media` is empty. */
  mediaWanted: string[];
  documents: Doc[];
  links: Link[];
};

export const researchStages = ["Ongoing", "Submitted", "Accepted", "Published"] as const;
export type ResearchStage = (typeof researchStages)[number];

export type Research = {
  slug: string;
  name: string;
  title: string;
  /** The problem as a single question. */
  question: string;
  category: string;
  stage: ResearchStage;
  stageNote?: string;
  figure: "fusion" | "domains" | "injection";
  figureCaption: string;
  abstract: string;
  problem: string[];
  motivation: string[];
  directions: { title: string; text: string }[];
  /** Methodology, dataset, architecture, experiments, results, collaborators... */
  record: Field[];
  links: Link[];
  related: (Link & { note: string })[];
  documents: Doc[];
  media: Media[];
};

export type ProjectState =
  | "Completed implementation"
  | "Ongoing implementation"
  | "Academic assignment"
  | "Research proposal"
  | "Early-stage concept";

export type Project = {
  slug: string;
  title: string | null;
  workingTitle: string;
  description: string;
  category: string | null;
  /** `null` until confirmed. */
  state: ProjectState | null;
  /** Problem, motivation, contribution, approach, tools. */
  record: Field[];
  repository: string | null;
  media: Media[];
  mediaWanted: string[];
  links: Link[];
};

export type Role = {
  milestone: string;
  title: string;
  dates: string;
  summary: string;
  fields: Field[];
  documents: Doc[];
};

export type Experience = { organisation: string; place?: string; note?: string; roles: Role[] };
