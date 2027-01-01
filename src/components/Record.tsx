import Image from "next/image";
import { site } from "@/data/site";
import type { Doc, Field, Link as LinkType, Media } from "@/data/types";
import { asset } from "@/lib/asset";
import { DocumentViewer } from "./DocumentViewer";
import { SmartLink } from "./SmartLink";

/** Facts about an entry. Known values come first; gaps follow, or vanish when placeholders are off. */
export function Fields({ fields }: { fields: Field[] }) {
  const known = fields.filter((f) => f.value);
  const gaps = site.showPlaceholders ? fields.filter((f) => !f.value) : [];
  if (!known.length && !gaps.length) return null;
  return (
    <dl className="border-t border-current/30">
      {known.map((f) => (
        <div key={f.label} className="grid gap-x-6 border-b border-current/30 py-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
          <dt className="text-meta leading-[1.7rem] opacity-75">{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
      {gaps.length > 0 && (
        <div className="grid gap-x-6 border-b border-dashed border-current/40 py-3 sm:grid-cols-[13rem_minmax(0,1fr)]">
          <dt className="text-meta leading-[1.7rem] opacity-75">To be added</dt>
          <dd className="opacity-75">{gaps.map((f, i) => (i ? f.label.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()) : f.label)).join(", ")}</dd>
        </div>
      )}
    </dl>
  );
}

export function Gallery({ media, wanted = [] }: { media: Media[]; wanted?: string[] }) {
  if (media.length)
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {media.map((m) => (
          <figure key={m.src} className={m.width > m.height * 1.7 ? "sm:col-span-2" : ""}>
            <Image src={asset(m.src)} alt={m.alt} width={m.width} height={m.height} sizes="(min-width: 768px) 40vw, 90vw" className="h-auto w-full" />
            {m.caption && <figcaption className="mt-2 text-meta opacity-75">{m.caption}</figcaption>}
          </figure>
        ))}
      </div>
    );
  if (!site.showPlaceholders || !wanted.length) return null;
  return (
    <ul className="flex flex-wrap gap-3">
      {wanted.map((label) => (
        <li key={label} className="flex aspect-[4/3] w-40 flex-col justify-end border border-dashed border-current/45 p-3 text-meta leading-snug">
          {label}
          <span className="opacity-75">Image to be added</span>
        </li>
      ))}
    </ul>
  );
}

export function Documents({ documents }: { documents: Doc[] }) {
  const shown = documents.filter((d) => site.showPlaceholders || d.access === "on-request" || d.src);
  if (!shown.length) return null;
  return (
    <ul className="flex flex-col gap-1">
      {shown.map((d) => (
        <li key={d.title}>
          {d.access === "on-request" ? (
            <span>{d.title}, available on request</span>
          ) : d.src ? (
            <DocumentViewer title={d.title} src={asset(d.src)} />
          ) : (
            <span className="opacity-75">{d.title}, to be added</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Links({ links }: { links: LinkType[] }) {
  if (!links.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-7 gap-y-2 font-semibold">
      {links.map((l) => (
        <li key={l.href}>
          <SmartLink href={l.href} className="link inline-block py-1">{l.label}</SmartLink>
        </li>
      ))}
    </ul>
  );
}
