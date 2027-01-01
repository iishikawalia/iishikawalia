import { site } from "@/data/site";
import type { Project } from "@/data/types";
import { Fields, Gallery, Links } from "./Record";

export function ProjectCase({ project: p, heading: H = "h2" }: { project: Project; heading?: "h2" | "h3" }) {
  const gap = (label: string) => ({ label, value: null });
  const fields = [
    ...(p.title ? [] : [gap("Project title")]),
    ...p.record,
    p.category ? { label: "Category", value: p.category } : gap("Category"),
    p.state ? { label: "Status", value: p.state } : gap("Status"),
    ...(p.repository ? [] : [gap("Repository")]),
  ];
  const showFields = site.showPlaceholders || fields.some((f) => f.value);
  // With nothing to show on the right yet, the description moves there.
  const sparse = !showFields && !p.media.length;
  const description = (
    <>
      <p className={`max-w-md text-lead ${sparse ? "" : "mt-4"}`}>{p.description}</p>
      <div className="mt-6">
        <Links links={[...(p.repository ? [{ label: "Repository", href: p.repository }] : []), ...p.links]} />
      </div>
    </>
  );
  return (
    <article id={p.slug} className="grid gap-x-10 gap-y-8 border-t border-ink py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-14">
      <div>
        <H className="font-display text-h2">{p.title ?? p.workingTitle}</H>
        {!sparse && description}
      </div>
      {sparse ? (
        <div>{description}</div>
      ) : (
        <div className="flex flex-col gap-7">
          {showFields && <Fields fields={fields} />}
          <Gallery media={p.media} wanted={p.mediaWanted} />
        </div>
      )}
    </article>
  );
}
