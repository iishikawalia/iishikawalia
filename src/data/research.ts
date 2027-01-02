import type { Research } from "./types";

const record = (extra: string[] = []) =>
  ["Methodology", "Dataset", "Model architecture", "Experiments", "Results", "Collaborators and affiliations", ...extra].map(
    (label) => ({ label, value: null as string | null }),
  );

export const research: Research[] = [
  {
    slug: "cardium",
    name: "CARDIUM",
    title: "Prenatal congenital heart disease detection",
    question: "Can a model read a prenatal scan and a clinical record together?",
    category: "Medical AI, multimodal learning",
    stage: "Ongoing",
    stageNote: "Submission project",
    figure: "fusion",
    figureCaption: "A scan and a table of values, leading to one prediction. An illustration of the idea, not a result.",
    abstract:
      "Research on predicting congenital heart disease before birth, using prenatal ultrasound images alongside clinical, tabular information.",
    problem: [
      "An ultrasound image and a clinical record describe the same pregnancy in very different forms: one is a picture, the other is a row of values. The problem is to learn from both for a single prediction, congenital heart disease, when labelled examples are limited.",
    ],
    motivation: [
      "Each source carries information the other lacks. A model that sees only the image ignores the clinical context, and a model that sees only the table never looks at the heart.",
    ],
    directions: [
      { title: "Multimodal learning", text: "Learning jointly from images and tabular information." },
      { title: "Ultrasound image analysis", text: "Working with prenatal ultrasound as the visual input." },
      { title: "Clinical information integration", text: "Bringing clinical variables into the prediction rather than leaving them aside." },
      { title: "Self-supervised and contrastive representation learning", text: "Learning useful representations before relying on labels." },
      { title: "Generalisation under limited labelled data", text: "Asking what still holds when annotated cases are few." },
    ],
    record: record(["Submission venue"]),
    links: [],
    related: [
      {
        label: "CARDIUM: Congenital Anomaly Recognition with Diagnostic Images and Unified Medical records",
        href: "https://arxiv.org/abs/2510.15208",
        note: "Vega et al., 2025. The published dataset of the same name, by other authors.",
      },
    ],
    documents: [],
    media: [],
  },
  {
    slug: "fetal-ultrasound-generalisation",
    name: "Fetal ultrasound",
    title: "Domain generalisation across countries",
    question: "Does a fetal ultrasound model still work in a country it has never seen?",
    category: "Medical AI, domain generalisation",
    stage: "Ongoing",
    stageNote: "Submission project",
    figure: "domains",
    figureCaption: "The same structure in three scans of different quality. An illustration of the idea, not a result.",
    abstract:
      "Research on fetal ultrasound datasets from different geographical domains, and on representations that hold up when the population and the acquisition setting change.",
    problem: [
      "Ultrasound images differ with the place they come from: the machines, the acquisition settings, and the populations being scanned. A model can learn those differences instead of the anatomy, and then fail somewhere new.",
    ],
    motivation: [
      "A medical imaging model is only as useful as the range of places it can be trusted in. Testing across countries makes that question explicit instead of leaving it to be discovered later.",
    ],
    directions: [
      { title: "Domain generalisation", text: "Training for settings that are not available during training." },
      { title: "Cross-country generalisation", text: "Treating geography as the shift that matters." },
      { title: "Robust medical image representations", text: "Looking for features that follow anatomy, not equipment." },
      { title: "Domain-specific bias", text: "Identifying what a model has learned about the source instead of the subject." },
      { title: "Populations and acquisition settings", text: "Separating who is being scanned from how the scan was made." },
    ],
    record: record(["Submission venue"]),
    links: [],
    related: [],
    documents: [],
    media: [],
  },
  {
    slug: "sec-form-144",
    name: "SEC Form 144",
    title: "Prompt injection in LLM-based systems",
    question: "What happens when the document an LLM is reading tries to instruct it?",
    category: "LLM research, security",
    stage: "Accepted",
    stageNote: "Publication expected",
    figure: "injection",
    figureCaption: "One line in a document that is really an instruction. An illustration of the idea, not a result.",
    abstract:
      "Research on prompt injection vulnerabilities, and defensive approaches to them, in LLM-based systems working in the context of SEC Form 144 and Rule 144(e)(1).",
    problem: [
      "Language models take instructions and data through the same channel: text. When a system reads a document, a sentence inside that document can act as an instruction. This work studies that vulnerability, and ways to defend against it, for systems dealing with SEC Form 144.",
    ],
    motivation: [
      "Form 144 is the notice filed for a proposed sale of restricted or control securities, and Rule 144(e)(1) limits how much an affiliate may sell. It is a setting with a definite rule to apply, which makes a manipulated reading of the document matter.",
    ],
    directions: [
      { title: "Prompt injection vulnerabilities", text: "How text inside a document can redirect the system reading it." },
      { title: "Defensive approaches", text: "Ways to keep a system on its task when its input is adversarial." },
      { title: "A regulatory setting", text: "Form 144 and Rule 144(e)(1) as the concrete context for both." },
    ],
    record: record(["Venue", "Publication date"]),
    links: [],
    related: [],
    documents: [],
    media: [],
  },
];
