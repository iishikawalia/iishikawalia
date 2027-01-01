import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Figure } from "@/components/Figure";
import { Documents, Fields, Gallery, Links } from "@/components/Record";
import { SmartLink } from "@/components/SmartLink";
import { Stage } from "@/components/Stage";
import { research } from "@/data/research";
import { site } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => research.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = research.find((x) => x.slug === slug);
  return r ? { title: r.title, description: r.abstract } : {};
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-3 border-t border-ink py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:py-12">
      <h2 className="font-display text-h3">{title}</h2>
      <div className="flex max-w-[42rem] flex-col gap-5">{children}</div>
    </section>
  );
}

export default async function ResearchCase({ params }: Props) {
  const { slug } = await params;
  const i = research.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const r = research[i];
  const next = research[(i + 1) % research.length];
  const hasRecord = site.showPlaceholders || r.record.some((f) => f.value);

  return (
    <article>
      <header className="gutter pt-10 pb-12 md:pt-14 md:pb-16">
        <p className="text-meta"><Link href="/research" className="link">Research</Link></p>
        <h1 className="mt-6 max-w-[25ch] font-display text-h1">{r.question}</h1>
        <div className="mt-10 grid gap-x-10 gap-y-7 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Stage stage={r.stage} note={r.stageNote} />
          <div>
            <p className="font-semibold">{r.name}: {r.title}</p>
            <p className="text-muted">{r.category}</p>
          </div>
        </div>
      </header>
      <div className="gutter bg-ink py-10 text-paper md:py-16">
        <Figure name={r.figure} caption={r.figureCaption} className="mx-auto max-w-4xl" />
      </div>
      <div className="gutter py-10 md:py-14">
        <div className="grid gap-x-10 pb-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:pb-14">
          <h2 className="font-display text-h3">Abstract</h2>
          <p className="max-w-[46rem] font-display text-h3 leading-[1.3]">{r.abstract}</p>
        </div>
        <Section title="Problem">{r.problem.map((t) => <p key={t}>{t}</p>)}</Section>
        <Section title="Motivation">{r.motivation.map((t) => <p key={t}>{t}</p>)}</Section>
        <Section title="Research directions">
          <dl className="flex flex-col gap-5">
            {r.directions.map((d) => (
              <div key={d.title}>
                <dt className="font-semibold">{d.title}</dt>
                <dd>{d.text}</dd>
              </div>
            ))}
          </dl>
        </Section>
        {hasRecord && (
          <Section title="Technical record">
            {site.showPlaceholders && r.record.every((f) => !f.value) && <p>The technical account will be written here as it is ready to share.</p>}
            <Fields fields={r.record} />
          </Section>
        )}
        {(r.media.length > 0 || r.documents.length > 0 || r.links.length > 0) && (
          <Section title="Material">
            <Gallery media={r.media} />
            <Documents documents={r.documents} />
            <Links links={r.links} />
          </Section>
        )}
        {r.related.length > 0 && (
          <Section title="Related work by others">
            {r.related.map((l) => (
              <div key={l.href}>
                <SmartLink href={l.href} className="link font-semibold">{l.label}</SmartLink>
                <p className="mt-1">{l.note}</p>
              </div>
            ))}
          </Section>
        )}
      </div>
      <Link href={`/research/${next.slug}`} className="gutter group block bg-paper py-12 md:py-16">
        <span className="text-meta text-muted">Next question</span>
        <span className="mt-2 block max-w-[24ch] font-display text-h2 decoration-2 underline-offset-[0.14em] group-hover:underline">{next.question}</span>
      </Link>
    </article>
  );
}
