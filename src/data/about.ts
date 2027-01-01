import type { Media } from "./types";

/** Set this once there is a photograph: put the file in /public/assets/profile. */
export const portrait = null as Media | null;

export const about: { heading: string; text: string[] }[] = [
  {
    heading: "What draws me to AI",
    text: [
      "I am interested in the point where a model stops being a benchmark and meets something real: a scan, a filing, a population it was not trained on. That is usually where the interesting failures are.",
    ],
  },
  {
    heading: "Why research",
    text: [
      "Research lets me stay with one question for longer than an assignment does. My summer project at CoE-DSAI did not end with the summer. I kept working on it part-time, and I like that the same problem is still there when I come back to it.",
    ],
  },
  {
    heading: "The problems I like",
    text: [
      "I like problems that need more than one field to make sense. Prenatal heart disease asks for computer vision and clinical context. Form 144 asks for language models and a securities rule. In both, understanding the domain is part of the technical work.",
    ],
  },
  {
    heading: "How I learn",
    text: [
      "Mostly by building and testing. I read, implement, look at what breaks, and read again. Competitions and a startup have been useful for the other half of it: working to a deadline, with other people, on something that has to run.",
    ],
  },
  {
    heading: "Where I am heading",
    text: [
      "Towards research and engineering in AI and machine learning. I am also interested in entrepreneurship and product development, in what it takes to turn a method into something people can use. I am still a student, and this site is a record of the work as it happens.",
    ],
  },
];
