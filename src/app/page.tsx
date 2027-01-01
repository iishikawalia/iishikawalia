import Link from "next/link";
import { Closing } from "@/components/Closing";
import { ExperienceList } from "@/components/ExperienceList";
import { Exploring } from "@/components/Exploring";
import { hasDetail, MilestonePanel } from "@/components/MilestonePanel";
import { ProjectCase } from "@/components/ProjectCase";
import { ResearchList } from "@/components/ResearchList";
import { Score } from "@/components/Score";
import { Timeline } from "@/components/Timeline";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { timeline } from "@/data/timeline";
import { decimalYear } from "@/lib/now";

export default function Home() {
  const now = decimalYear();
  return (
    <>
      <section className="flex min-h-[calc(100svh-3.5rem)] flex-col lg:max-h-[62rem]">
        <div className="gutter grid items-end gap-x-14 gap-y-6 pt-10 pb-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:pt-9 lg:pb-7">
          <h1 className="-ml-[0.04em] font-display text-name tracking-[-0.035em]">{site.name}</h1>
          <p className="max-w-[31rem] text-lead lg:pb-2">
            Computer Engineering student at Thapar, working towards research in AI and machine learning. Lately: prenatal ultrasound, and language models that read documents they should not trust.
          </p>
        </div>
        <Score milestones={timeline} now={now} />
      </section>

      <section id="journey" className="gutter pt-20 pb-16 md:pt-28 md:pb-24">
        <div className="mb-10 grid gap-x-14 gap-y-5 md:mb-14 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end">
          <h2 className="font-display text-h1">How it has come into focus</h2>
          <p className="max-w-[32rem] text-lead">
            Every milestone parts the grain. The dates sharpen as the direction does, and whatever has not happened yet is still a dashed line.
          </p>
        </div>
        <Timeline
          milestones={timeline}
          now={now}
          panels={Object.fromEntries(timeline.filter(hasDetail).map((m) => [m.id, <MilestonePanel key={m.id} milestone={m} />]))}
        />
      </section>

      <section id="research" className="gutter bg-ink pt-16 pb-10 text-paper md:pt-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 md:mb-14">
          <h2 className="font-display text-h1">Three questions</h2>
          <Link href="/research" className="link font-semibold">All research</Link>
        </div>
        <ResearchList heading="h3" />
      </section>

      <section id="projects" className="gutter pt-16 md:pt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="font-display text-h1">Projects</h2>
          <Link href="/projects" className="link font-semibold">All projects</Link>
        </div>
        {projects.slice(0, 2).map((p) => <ProjectCase key={p.slug} project={p} heading="h3" />)}
      </section>

      <section id="experience" className="gutter pt-10 pb-16 md:pt-14 md:pb-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="font-display text-h1">Experience</h2>
          <Link href="/experience" className="link font-semibold">Full record</Link>
        </div>
        <ExperienceList brief />
      </section>

      <Exploring />
      <Closing />
    </>
  );
}
