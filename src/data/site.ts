export const site = {
  name: "Ishika Walia",
  /** Set NEXT_PUBLIC_SITE_URL when deploying so shared links resolve. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Ishika Walia studies Computer Engineering at Thapar and works on machine learning research: prenatal ultrasound, generalisation across populations, and prompt injection in LLM systems.",

  /**
   * Shows a quiet "to be added" wherever information is missing.
   * On while you work on the site (`npm run dev`), off on the live site, where gaps simply disappear.
   */
  showPlaceholders: process.env.NODE_ENV !== "production",
};

/** Leave a value as `null` until the real destination exists. */
export const contact: { label: string; value: string | null; href: string | null }[] = [
  { label: "Email", value: null, href: null }, // value: "name@example.com", href: "mailto:name@example.com"
  { label: "LinkedIn", value: null, href: null },
  { label: "GitHub", value: null, href: null },
  { label: "Google Scholar", value: null, href: null },
  { label: "CV", value: null, href: null }, // href: "/assets/documents/cv.pdf"
];

export const nav = [
  { label: "Home", href: "/" },
  { label: "Journey", href: "/#journey" },
  { label: "Research", href: "/research" },
  { label: "Projects", href: "/projects" },
  { label: "Experience", href: "/experience" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
