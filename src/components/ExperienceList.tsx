import { experience } from "@/data/experience";
import { Documents, Fields } from "./Record";
import { SmartLink } from "./SmartLink";

/** `brief` is the homepage version: organisation, title and dates only. */
export function ExperienceList({ brief = false }: { brief?: boolean }) {
  const Title = brief ? "h3" : "h2";
  const Sub = brief ? "h4" : "h3";
  return (
    <ul>
      {experience.map((e) => (
        <li key={e.id} id={brief ? undefined : e.id} className={`grid gap-x-10 gap-y-6 border-t border-ink md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] ${brief ? "py-8" : "py-12"}`}>
          <div>
            <Title className={brief ? "text-h3 font-semibold tracking-tight" : "text-h2 font-semibold tracking-tight"}>{e.organisation}</Title>
            {e.place && <p className="mt-2 max-w-sm text-muted">{e.place}</p>}
            {e.note && <p className="mt-4 font-display text-lead italic">{e.note}</p>}
          </div>
          <ol className={e.roles.length > 1 ? "border-l-[3px] border-carmine pl-6 md:pl-8" : ""}>
            {e.roles.map((r) => (
              <li key={r.milestone} className={`${brief ? "pb-6" : "pb-12"} last:pb-0`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                  <Sub className={brief ? "text-lead font-semibold" : "text-h3 font-display"}>{r.title}</Sub>
                  <p className="text-muted">{r.dates}</p>
                </div>
                <p className="mt-1.5 max-w-[36rem]">{r.summary}</p>
                {!brief && (
                  <div className="mt-6 flex flex-col gap-5">
                    <Fields fields={r.fields} />
                    <Documents documents={r.documents} />
                    <p><SmartLink href={`/#${r.milestone}`} className="link font-semibold">Find it on the timeline</SmartLink></p>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  );
}
