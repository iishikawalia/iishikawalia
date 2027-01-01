import type { Metadata } from "next";
import Image from "next/image";
import { Exploring } from "@/components/Exploring";
import { about, portrait } from "@/data/about";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "About", description: "What interests Ishika Walia about AI, research and interdisciplinary problems." };

export default function AboutPage() {
  return (
    <>
      <header className="gutter grid items-end gap-x-14 gap-y-10 pt-14 pb-14 md:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] md:pt-24 md:pb-20">
        <h1 className="max-w-[17ch] font-display text-h1">I like the problems that need two fields to explain them.</h1>
        {portrait ? (
          <Image src={asset(portrait.src)} alt={portrait.alt} width={portrait.width} height={portrait.height} sizes="(min-width: 768px) 30vw, 90vw" priority className="h-auto w-full" />
        ) : (
          <p className="text-lead">I am Ishika, a B.Tech Computer Engineering student at Thapar Institute of Engineering &amp; Technology.</p>
        )}
      </header>
      <div className="gutter pb-14 md:pb-20">
        {about.map((a) => (
          <section key={a.heading} className="grid gap-x-14 gap-y-3 border-t border-ink py-9 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:py-12">
            <h2 className="font-display text-h3">{a.heading}</h2>
            {a.text.map((t) => <p key={t} className="max-w-[40rem] text-lead">{t}</p>)}
          </section>
        ))}
      </div>
      <Exploring />
    </>
  );
}
