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

Copy an entry in `timeline.ts` and keep the list in date order. Two parts are specific to the design:

- `cut` is how resolved the date looks: `100` is coarsest, then `70`, `50`, `35`, `20`, `10`, and `0` is crisp.
- `score` places it in the homepage calendar. `from` and `to` are decimal years (mid-2026 is `2026.5`), and `label` is its short name.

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

- **The calendar** at the top of the homepage gives each milestone a block covering its dates. Earlier years are compressed so recent months can be read. Ongoing work is filled up to today and outlined beyond it.
- **The dates** use Redaction, a typeface with seven resolutions, which sharpens from 2023 to now. It is open source (SIL OFL), as are Instrument Sans and Spline Sans Mono.
- **Blocks** are black for research and presentations, dark grey for professional work, light grey for education and campus, carmine for achievements, and a dashed outline for what comes next.
- **Research figures** are built from the same squares. They illustrate each question and never represent data.
- Colours and type sizes are defined once, at the top of `src/app/globals.css`.
