import type { Project } from "./types";

/** Only real projects belong here. `state` says honestly how far along each one is. */
export const projects: Project[] = [
  {
    slug: "npci-hackathon",
    title: null,
    workingTitle: "NPCI Hackathon project",
    description: "Built for the NPCI Hackathon at Techkriti, IIT Kanpur, in March 2026, where it placed third.",
    category: null,
    state: null,
    record: [
      { label: "Problem", value: null },
      { label: "Motivation", value: null },
      { label: "My contribution", value: null },
      { label: "Technical approach", value: null },
      { label: "Tools", value: null },
    ],
    repository: null,
    media: [],
    mediaWanted: ["Screenshot or demo"],
    links: [{ label: "The milestone", href: "/#npci-hackathon" }],
  },
];
