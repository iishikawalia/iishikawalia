import Link from "next/link";
import { research } from "@/data/research";
import { Figure } from "./Figure";
import { Stage } from "./Stage";

/** Research, led by the question each project asks. */
export function ResearchList({ heading: H = "h2" }: { heading?: "h2" | "h3" }) {
  return (
    <ol>
      {research.map((r) => (
        <li key={r.slug} className="group relative grid items-center gap-x-14 gap-y-6 border-t border-current/30 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-14">
          <Figure name={r.figure} />
          <div>
            <p className="text-meta opacity-75">{r.name}</p>
            <H className="mt-2 font-display text-h2">
              <Link href={`/research/${r.slug}`} className="decoration-2 underline-offset-[0.14em] group-hover:underline after:absolute after:inset-0">
                {r.question}
              </Link>
            </H>
            <p className="mt-4 max-w-[38rem]">{r.abstract}</p>
            <div className="mt-7"><Stage stage={r.stage} note={r.stageNote} /></div>
          </div>
        </li>
      ))}
    </ol>
  );
}
