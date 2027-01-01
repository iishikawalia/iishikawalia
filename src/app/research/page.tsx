import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ResearchList } from "@/components/ResearchList";

export const metadata: Metadata = {
  title: "Research",
  description: "Research on prenatal congenital heart disease detection, fetal ultrasound generalisation, and prompt injection in LLM systems.",
};

export default function ResearchPage() {
  return (
    <>
      <PageHeader title="Research">
        Two projects on prenatal and fetal ultrasound, and one on the security of language models. Each begins with a question, and each shows exactly how far it has got.
      </PageHeader>
      <div className="gutter flex-1 bg-ink pt-8 pb-10 text-paper"><ResearchList /></div>
    </>
  );
}
