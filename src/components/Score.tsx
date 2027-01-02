import type { Milestone } from "@/data/types";
import { axis, blockClass, position } from "@/lib/timeline";

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

/** The homepage calendar: one row per milestone, each block covering its dates. Every row opens its entry below. */
export function Score({ milestones, now }: { milestones: Milestone[]; now: number }) {
  const today = position(now);
  return (
    <nav aria-label="Timeline overview" className="flex flex-1 flex-col border-t border-ink">
      <ol className="relative flex flex-1 flex-col">
        {axis.map((a) => (
          <li key={a.label} aria-hidden className="absolute inset-y-0 border-l border-rule" style={{ left: pct(position(a.at)) }} />
        ))}
        {milestones.map((m) => {
          const from = position(m.score.from);
          const to = Math.min(position(m.score.to), 1);
          const ongoing = m.score.from < now && m.score.to > now;
          const done = ongoing ? (today - from) / (to - from) : 1;
          const before = from > 0.45; // label sits on whichever side has room
          return (
            <li key={m.id} className="relative flex min-h-11 flex-1">
              <a href={`#${m.id}`} className="group absolute inset-0 hover:bg-paper focus-visible:bg-paper focus-visible:-outline-offset-2">
                <span
                  className={`absolute inset-y-0 min-w-3.5 ${ongoing ? "border border-dashed border-ink" : blockClass[m.kind]}`}
                  style={{ left: pct(from), width: pct(to - from) }}
                >
                  {ongoing && <span className={`absolute -inset-y-px -left-px ${blockClass[m.kind]}`} style={{ width: pct(done) }} />}
                </span>
                <span
                  className={`absolute inset-y-0 flex flex-col justify-center text-meta leading-tight lg:flex-row lg:items-center lg:gap-2.5 ${
                    before ? "items-end pr-3 text-right lg:justify-end" : "pl-3 lg:justify-start"
                  }`}
                  style={before ? { right: pct(1 - from), left: 0 } : { left: pct(to), right: 0 }}
                >
                  <span className="bg-stone group-hover:bg-paper group-focus-visible:bg-paper font-semibold decoration-2 underline-offset-4 group-hover:underline lg:text-body">{m.score.label}</span>
                  <span className="bg-stone group-hover:bg-paper group-focus-visible:bg-paper text-muted">{m.date.join(" ")}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      <div aria-hidden className="relative h-9 border-t border-ink font-mono text-meta">
        {axis.map((a) => (
          <span key={a.label} className="absolute top-0 border-l border-ink pt-2 pl-2 leading-none" style={{ left: pct(position(a.at)) }}>
            {a.label}
          </span>
        ))}
      </div>
    </nav>
  );
}
