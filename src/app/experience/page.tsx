import type { Metadata } from "next";
import { ExperienceList } from "@/components/ExperienceList";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Experience", description: "Research internships at CoE-DSAI, Thapar, and startup experience at Vue360Infra." };

export default function ExperiencePage() {
  return (
    <>
      <PageHeader title="Experience">A startup, then a research centre. The second turned a summer internship into a continuing project.</PageHeader>
      <div className="gutter pb-16 md:pb-24"><ExperienceList /></div>
    </>
  );
}
