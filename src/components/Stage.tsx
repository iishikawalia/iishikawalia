import { researchStages, type ResearchStage } from "@/data/types";

/** Where a piece of research stands. All four stages are always shown so none can be mistaken for another. */
export function Stage({ stage, note }: { stage: ResearchStage; note?: string }) {
  const at = researchStages.indexOf(stage);
  return (
    <div className="max-w-sm text-meta">
      <p className="sr-only">Status: {stage}{note ? `. ${note}` : ""}</p>
      <ol aria-hidden className="grid grid-cols-4">
        {researchStages.map((s, i) => (
          <li key={s} className={`border-t-[3px] pt-1.5 ${i <= at ? "border-current" : "border-current/25"} ${i === at ? "font-semibold" : "opacity-75"}`}>
            {s}
          </li>
        ))}
      </ol>
      {note && <p aria-hidden className="mt-1">{note}</p>}
    </div>
  );
}
