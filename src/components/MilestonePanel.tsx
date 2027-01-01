import type { Milestone } from "@/data/types";
import { site } from "@/data/site";
import { timeline } from "@/data/timeline";
import { Documents, Fields, Gallery, Links } from "./Record";

/** False when there is nothing to open, so the timeline offers no control that leads nowhere. */
export const hasDetail = (m: Milestone) =>
  m.links.length + m.media.length > 0 ||
  Boolean(m.body?.length || m.continues) ||
  m.fields.some((f) => f.value) ||
  m.documents.some((d) => d.access === "on-request" || d.src) ||
  (site.showPlaceholders && m.fields.length + m.mediaWanted.length + m.documents.length > 0);

export function MilestonePanel({ milestone: m }: { milestone: Milestone }) {
  const next = timeline.find((n) => n.id === m.continues);
  const before = timeline.find((n) => n.continues === m.id);
  return (
    <div className="flex max-w-[46rem] flex-col gap-7 pt-8 pb-3">
      {m.kind !== "Achievement" && m.context && <p className="font-semibold">{m.context}</p>}
      {m.body?.map((t) => <p key={t}>{t}</p>)}
      <Fields fields={m.fields} />
      <Gallery media={m.media} wanted={m.mediaWanted} />
      <Documents documents={m.documents} />
      <Links
        links={[
          ...(before ? [{ label: `Continues from ${before.date[0]}`, href: `/#${before.id}` }] : []),
          ...(next ? [{ label: `Continues in ${next.date[0]}`, href: `/#${next.id}` }] : []),
          ...m.links,
        ]}
      />
    </div>
  );
}
