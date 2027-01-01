import { ContactLinks } from "./ContactLinks";

export function Closing({ heading: H = "h2" }: { heading?: "h1" | "h2" }) {
  return (
    <section id="contact" className="gutter grid flex-1 content-start gap-x-14 gap-y-10 bg-carmine py-16 text-paper md:grid-cols-2 md:py-24">
      <div>
        <H className="max-w-[12ch] font-display text-h1">The record is still being written.</H>
        <p className="mt-6 max-w-md text-lead">
          If you work on multimodal learning, medical imaging or LLM security, or have a problem that sits between two fields, I would like to hear from you.
        </p>
      </div>
      <ContactLinks />
    </section>
  );
}
