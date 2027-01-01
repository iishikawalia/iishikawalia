/**
 * Checks the content files and lists what is still missing.
 *   npm run check:content
 * Exits with an error if something is broken: a missing file, a bad link or a duplicate id.
 */
import { existsSync } from "node:fs";
import { about, portrait } from "../src/data/about.ts";
import { experience } from "../src/data/experience.ts";
import { exploring } from "../src/data/exploring.ts";
import { projects } from "../src/data/projects.ts";
import { research } from "../src/data/research.ts";
import { contact, nav } from "../src/data/site.ts";
import { timeline } from "../src/data/timeline.ts";
import type { Doc, Field, Media } from "../src/data/types.ts";

const errors: string[] = [];
const missing: string[] = [];

const file = (where: string, src: string) => {
  if (!src.startsWith("/assets/") || !existsSync(`public${src}`)) errors.push(`${where}: no file at public${src}`);
};
const entry = (where: string, e: { fields?: Field[]; media?: Media[]; mediaWanted?: string[]; documents?: Doc[] }) => {
  const gaps = (e.fields ?? []).filter((f) => !f.value).map((f) => f.label);
  e.media?.forEach((m) => file(where, m.src));
  if (!e.media?.length) gaps.push(...(e.mediaWanted ?? []).map((m) => `photo (${m})`));
  e.documents?.forEach((d) => {
    if (d.access !== "public") return;
    if (d.src) file(where, d.src);
    else gaps.push(d.title);
  });
  if (gaps.length) missing.push(`${where}: ${gaps.join(", ")}`);
};

const routes = new Set(["/", "/research", "/projects", "/experience", "/about", "/contact", ...research.map((r) => `/research/${r.slug}`)]);
const anchors = new Set([
  "/#journey",
  ...timeline.map((m) => `/#${m.id}`),
  ...projects.map((p) => `/projects#${p.slug}`),
  ...experience.map((e) => `/experience#${e.id}`),
]);
const link = (where: string, href: string) => {
  if (/^(https?:|mailto:)/.test(href)) return;
  if (href.startsWith("/assets/")) return file(where, href);
  if (!routes.has(href) && !anchors.has(href)) errors.push(`${where}: link to ${href} goes nowhere`);
};

const ids = timeline.map((m) => m.id);
ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => errors.push(`timeline: duplicate id "${id}"`));

nav.forEach((n) => link("nav", n.href));
exploring.forEach((e) => e.href && link(`exploring/${e.topic}`, e.href));
timeline.forEach((m) => {
  entry(`timeline/${m.id}`, m);
  m.links.forEach((l) => link(`timeline/${m.id}`, l.href));
  if (m.continues && !ids.includes(m.continues)) errors.push(`timeline/${m.id}: continues into unknown "${m.continues}"`);
});
research.forEach((r) => {
  entry(`research/${r.slug}`, { ...r, fields: r.record });
  r.links.forEach((l) => link(`research/${r.slug}`, l.href));
});
projects.forEach((p) => {
  entry(`projects/${p.slug}`, { ...p, fields: [{ label: "title", value: p.title }, { label: "state", value: p.state }, { label: "category", value: p.category }, { label: "repository", value: p.repository }, ...p.record] });
  p.links.forEach((l) => link(`projects/${p.slug}`, l.href));
});
experience.forEach((e) =>
  e.roles.forEach((r) => {
    entry(`experience/${e.id}/${r.title}`, r);
    if (!ids.includes(r.milestone)) errors.push(`experience/${e.id}: unknown milestone "${r.milestone}"`);
  }),
);
contact.forEach((c) => (c.href ? link(`contact/${c.label}`, c.href) : missing.push(`contact: ${c.label}`)));
if (portrait) file("about", portrait.src);
else missing.push("about: portrait");
if (!about.length) missing.push("about: text");

console.log(`Still to provide (${missing.length})`);
missing.forEach((m) => console.log(`  ${m}`));
if (errors.length) {
  console.error(`\nBroken (${errors.length})`);
  errors.forEach((e) => console.error(`  ${e}`));
  process.exit(1);
}
console.log("\nNo broken files or links.");
