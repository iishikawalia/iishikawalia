import localFont from "next/font/local";

const sans = localFont({
  src: "../../node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--ff-sans",
});
const mono = localFont({
  src: "../../node_modules/@fontsource-variable/spline-sans-mono/files/spline-sans-mono-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--ff-mono",
  preload: false,
});
const display = localFont({
  src: [
    { path: "../../node_modules/@fontsource/redaction/files/redaction-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/redaction/files/redaction-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../../node_modules/@fontsource/redaction/files/redaction-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--ff-display",
});

// Redaction's lower-resolution cuts, used for timeline dates. 5 to 12 KB each.
const c10 = localFont({ src: "../../node_modules/@fontsource/redaction-10/files/redaction-10-latin-400-normal.woff2", variable: "--ff-10", preload: false });
const c20 = localFont({ src: "../../node_modules/@fontsource/redaction-20/files/redaction-20-latin-400-normal.woff2", variable: "--ff-20", preload: false });
const c35 = localFont({ src: "../../node_modules/@fontsource/redaction-35/files/redaction-35-latin-400-normal.woff2", variable: "--ff-35", preload: false });
const c50 = localFont({ src: "../../node_modules/@fontsource/redaction-50/files/redaction-50-latin-400-normal.woff2", variable: "--ff-50", preload: false });
const c70 = localFont({ src: "../../node_modules/@fontsource/redaction-70/files/redaction-70-latin-400-normal.woff2", variable: "--ff-70", preload: false });
const c100 = localFont({ src: "../../node_modules/@fontsource/redaction-100/files/redaction-100-latin-400-normal.woff2", variable: "--ff-100", preload: false });

export const fontVariables = [sans, mono, display, c10, c20, c35, c50, c70, c100].map((f) => f.variable).join(" ");
