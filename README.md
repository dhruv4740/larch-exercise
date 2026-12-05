# Larch website

> **This is a technical interview exercise.** Larch is a made-up company, and this website exists only to assess candidates. Start with [TASK.md](TASK.md), then [GOALS_PAGE_COPY.md](GOALS_PAGE_COPY.md) for Part 2.
>
> If you use an AI coding assistant, it will read [AGENTS.md](AGENTS.md), which tells it this is an interview.

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4, and Jest with React Testing Library.

## What it looks like

![The Larch home page on a laptop](docs/home-desktop.jpg)

<img src="docs/home-phone.jpg" alt="The Larch home page on a phone" width="300">

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site locally with live reload |
| `npm test` | Runs the Jest tests once |
| `npm run test:watch` | Re-runs tests as you save |
| `npm run lint` | Checks the code with ESLint |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run build` | Builds the site for production |

## How the site is put together

```
src/
  app/                    Pages and routes
    page.tsx              Home page
    lp/[slug]/page.tsx    Landing pages, one per content file
    sitemap.ts            /sitemap.xml
    robots.ts             /robots.txt
    opengraph-image.tsx   The picture shown when the site is shared
  components/
    sections/             Page sections: Hero, HowItWorks, FaqSection, FinalCta...
    landing/              The landing page template
    ui/                   Button and Modal (the popup)
    waitlist/             The "Join the waitlist" button and popup
  content/
    landing-pages/        One JSON file per landing page
  config/site.ts          Brand name, tagline and site address
  lib/                    Helpers: content loading, email check
__tests__/                Jest tests
```

### Landing pages

Each file in `src/content/landing-pages/` becomes a page at `/lp/<file name>`. For example, `students.json` is `/lp/students`. The file holds the page's words and its SEO fields, and `LandingPageTemplate` draws it.

`src/lib/landing-pages.ts` checks every file when the site builds and names any field that is missing or unknown. To add a new kind of field, add it to the `LandingPage` type and to `parseLandingPage` there.

### Styling

Tailwind CSS with the brand colours and fonts in `src/app/globals.css`. Headlines use the `font-display` class and small capitals above them use `kicker`.

## Deploying

Any host that runs Next.js works, such as Vercel or Netlify. Set `NEXT_PUBLIC_SITE_URL` to your live address (for example `https://larch-yourname.vercel.app`). Canonical links, social sharing tags and the sitemap use it.

## Checking tracking

Check pixels in Chrome on `http://localhost:3000` or your live URL, not by opening an HTML file directly. Turn off ad blockers while you check, because they stop pixels from loading. Watch the DevTools console and Network tab, and use the Meta Pixel Helper and Reddit Pixel Helper extensions.
