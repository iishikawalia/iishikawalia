import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ProjectCase } from "@/components/ProjectCase";
import { projects } from "@/data/projects";
import { research } from "@/data/research";

export const metadata: Metadata = { title: "Projects", description: "Technical projects by Ishika Walia, organised by the problem each one addresses." };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projects">
        Things I have built, each described by the problem it addresses and by how finished it actually is. A concept is called a concept.
      </PageHeader>
      <div className="gutter pb-12">{projects.map((p) => <ProjectCase key={p.slug} project={p} />)}</div>
      <section className="gutter flex-1 bg-paper py-14 md:py-20">
        <h2 className="font-display text-h2">Problems I am working on as research</h2>
        <ul className="mt-8">
          {research.map((r) => (
            <li key={r.slug} className="border-t border-rule last:border-b">
              <Link href={`/research/${r.slug}`} className="group grid gap-x-10 gap-y-1 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-baseline">
                <span className="text-lead decoration-2 underline-offset-4 group-hover:underline">{r.question}</span>
                <span className="text-muted">{r.stage}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
