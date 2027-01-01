import { contact, site } from "@/data/site";
import { SmartLink } from "./SmartLink";

export function ContactLinks() {
  const ready = contact.filter((c) => c.href);
  const shown = site.showPlaceholders ? contact : ready;
  if (!shown.length) return <p className="text-lead">Contact details will be posted here soon.</p>;
  return (
    <ul className="border-t border-current/40">
      {shown.map((c) => (
        <li key={c.label} className="border-b border-current/40">
          {c.href ? (
            <SmartLink href={c.href} className="group flex flex-wrap items-baseline justify-between gap-x-6 py-4">
              <span className="font-display text-h3 decoration-2 underline-offset-4 group-hover:underline">{c.label}</span>
              {c.value && <span className="break-all">{c.value}</span>}
            </SmartLink>
          ) : (
            <p className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
              <span className="font-display text-h3">{c.label}</span>
              <span>To be added</span>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
