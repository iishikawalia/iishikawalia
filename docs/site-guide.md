# Site guide

Next.js, React, TypeScript and Tailwind CSS. Every page is static.

```bash
npm install
```
```bash
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run check:content` | Lists what is still missing, and fails on missing files or dead links |

## Updating content

All content is in `src/data`. You should not need to touch a component.

| File | Holds |
|---|---|
| `timeline.ts` | Every milestone |
| `research.ts` | Research case studies and their status |
| `projects.ts` | Projects |
| `experience.ts` | Organisations and roles |
| `exploring.ts` | Currently exploring, and its "updated" date |
| `about.ts` | About page text and portrait |
| `site.ts` | Contact links, navigation, the placeholder switch |

**Missing information is `null`.** It appears as "To be added" while you work, and is hidden on the live site. Replace `null` with text in quotes and it becomes a normal entry:

```ts
{ label: "Supervisor", value: null }
{ label: "Supervisor", value: "Dr. Name" }
```

**Research status** is one of `Ongoing`, `Submitted`, `Accepted`, `Published`.

**Project state** is one of `Completed implementation`, `Ongoing implementation`, `Academic assignment`, `Research proposal`, `Early-stage concept`.

### Adding a milestone

Copy an entry in `timeline.ts` and keep the list in date order. Three parts are specific to the drawing:

- `cut` is how resolved the date looks: `100` is coarsest, then `70`, `50`, `35`, `20`, `10`, and `0` is crisp.
- `glyph` is its illustration: `book`, `orbit`, `saturn`, `podium`, `sun`, `moon`, `arches`, `paper` or `peaks`.
- `score` places it in the homepage drawing. `from` and `to` are decimal years (mid-2026 is `2026.5`), `lane` is its height from 0 to 1, `size` its thickness, and `side` puts its label above or below.

If time moves past mid-2027, extend `scale` and `axis` in `src/lib/timeline.ts`. The line between past and future is set to the date of the build, so publishing again moves it.

## Adding photographs and documents

Put files in the matching folder under `public/assets`: `profile`, `college`, `certificates`, `competitions`, `research`, `projects`, `documents`, `videos`. Paths in the data start at `/assets`.

```ts
media: [
  { src: "/assets/competitions/team.jpg", alt: "The team at Techkriti", caption: "Techkriti, March 2026", width: 2400, height: 1600 },
],
documents: [
  { title: "Third place certificate", access: "public", src: "/assets/certificates/npci.pdf" },
],
```

`width` and `height` are the image's size in pixels. Documents can be PDFs or images and open in the viewer. For a video, add a link to it under `links`.

### Private documents

**Anything in `public` can be downloaded by anyone who has or guesses its address.** Keep recommendation letters in `private-documents`, which is never served or committed, and list them like this:

```ts
{ title: "Recommendation letter", access: "on-request" }
```

Use `access: "public"` only when the person who wrote the letter has agreed to it being online.

## Publishing

Every push to `main` checks, builds and publishes the site to https://iishikawalia.github.io/iishikawalia/ (see `.github/workflows/deploy.yml`). If a check fails, the live site stays as it was, and the **Actions** tab on GitHub says why.

You can edit files directly on GitHub: open one in `src/data`, press the pencil, and commit.

"To be added" notes show only in `npm run dev`. On the live site, missing information is left out. To change that, edit `showPlaceholders` in `src/data/site.ts`.

This repository is public, so everything in it can be read by anyone, including older versions of a file.

## Design notes

- **The grain** (`src/lib/grain.ts`) draws time as a field of lines. Lines part around each milestone; the future is dashed. The homepage drawing and the timeline use the same code.
- **The dates** use Redaction, a typeface with seven resolutions, which sharpens from 2023 to now. It is open source (SIL OFL), as are Instrument Sans and Spline Sans Mono.
- **The illustrations** in `src/lib/glyphs.ts` stand for the milestones, drawn like small engravings: an open book for starting the degree, a city block on a turntable for Vue360Infra, Saturn for Saturnalia, a podium with a trophy on its third step, a sun for the summer project and a moon for its part-time continuation, brick arches for IIMA (after its campus), a sealed paper for AISC, and a peak still in dashed outline for what comes next. A bold line shows how long something lasted.
- Colours and type sizes are defined once, at the top of `src/app/globals.css`.
