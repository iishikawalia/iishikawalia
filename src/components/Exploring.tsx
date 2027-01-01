import Link from "next/link";
import { exploring, exploringUpdated } from "@/data/exploring";

export function Exploring() {
  return (
    <section id="exploring" className="gutter bg-paper py-16 md:py-24">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1">
        <h2 className="text-lead font-semibold">Currently exploring</h2>
        <p className="text-meta text-muted">Updated {exploringUpdated}. Underlined topics lead to the research.</p>
      </div>
      <ul className="flex flex-wrap gap-x-[0.35em] font-display text-h1 leading-[1.16]">
        {exploring.map((e, i) => (
          <li key={e.topic}>
            {e.href ? (
              <Link href={e.href} className="underline decoration-carmine decoration-[3px] underline-offset-[0.12em] hover:text-carmine">{e.topic}</Link>
            ) : (
              <span className="italic">{e.topic}</span>
            )}
            {i < exploring.length - 1 ? "," : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
