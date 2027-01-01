import type { Experience } from "./types";

const fields = ["Position", "Responsibilities", "Contributions", "Skills developed"].map((label) => ({
  label,
  value: null as string | null,
}));

export const experience: (Experience & { id: string })[] = [
  {
    id: "coe-dsai",
    organisation: "CoE-DSAI, Thapar",
    place: "Centre of Excellence in Data Science and Artificial Intelligence",
    note: "One research project, across two internships.",
    roles: [
      {
        milestone: "summer-research",
        title: "Summer Research Internship",
        dates: "June to July 2026",
        summary: "Worked on a research project that continued beyond the summer.",
        fields: fields.slice(1),
        documents: [{ title: "Internship certificate", access: "public", src: null }],
      },
      {
        milestone: "part-time-research",
        title: "Part-Time Research Internship",
        dates: "August 2026 onwards",
        summary: "Continued the project begun in the summer.",
        fields: [...fields.slice(1), { label: "End date", value: null }],
        documents: [],
      },
    ],
  },
  {
    id: "vue360infra",
    organisation: "Vue360Infra",
    place: "Startup",
    roles: [
      {
        milestone: "vue360infra",
        title: "Startup experience",
        dates: "November 2025 to April 2026",
        summary: "Worked with Vue360Infra for six months alongside my degree.",
        fields,
        documents: [{ title: "Recommendation letter", access: "public", src: null }],
      },
    ],
  },
];
