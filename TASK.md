# Larch: technical interview exercise

This is a technical interview exercise. Larch is a made-up savings app, and this folder is its marketing website, built with Next.js. `README.md` explains how to run it.

Use any tools you like, AI included, but make sure you understand everything you build. We'll ask you to share your screen, walk us through your work and make a small change live.

## Your goal

Host this website anywhere you like, then make every part of it trackable: every page, button, link and click, so we can follow what each visitor does. Visitors are anonymous, and that's fine. Then add a new page and wire up the ad pixels.

**Tip:** print each tracked action to the browser console (for example with `console.log`) as you go, so you can watch it work while you click around.

If time runs short, work in this order: host it, then Part 1, then Part 2, then tests.

## Part 1: Track everything on the home page

1. **Know each visitor from their first visit.** Give every visitor an anonymous ID the first time they arrive, and recognize them when they come back. Note whether this is their first visit.
2. **Know where they came from.** Ad links carry tags in their address, like `https://your-site/?utm_source=reddit&utm_medium=paid&utm_campaign=spring&rdt_cid=abc123`. Capture the `utm_` tags, the ad platforms' click IDs (such as `fbclid` and `rdt_cid`), and the site that sent the visitor when there are no tags. Keep it for the whole visit, even after they move to another page.
3. **Log every action.** Print every action to the browser console, one clear line each: pages viewed, every button and link clicked, the popup opening and closing, each submit and whether the email was valid, FAQ questions opened, and anything else you think marketing would want to know. Each line should say which visitor did it, where they came from, and how many times this visitor has now done that exact thing.
4. **Tell every button apart.** The home page has three "Join the waitlist" buttons with the same words. Make every button and link identifiable, so the log shows exactly which one was clicked.
5. **Fire a pixel when someone joins.** Install the Meta Pixel and the Reddit Pixel on every page of the site (IDs below). When a visitor joins the waitlist with a valid email, fire an event on both pixels with a **fixed value of $5** (USD).

Never log or send the email address.

Bonus: also send each logged event to an API route in your app that prints it on the server, so visits show up in your host's logs too.

## Part 2: Add a new page

Larch is launching **Goals**: you pick how much you want to save each month, and Larch moves that amount to savings for you. Marketing is about to run Meta and Reddit ads to a new page for it. Build that page from the copy in `GOALS_PAGE_COPY.md`.

1. **The page.** Landing pages are content files in `src/content/landing-pages/` (look at `students.json` and `src/lib/landing-pages.ts`). Add yours there, and extend the template or the content model where the page needs it. Design it however you like.
2. **SEO and GEO.** Make the page easy to find on Google, and easy for AI assistants like ChatGPT, Perplexity and Google's AI answers to understand and quote. Make sure it's in the sitemap, and do whatever else you think matters. Keep it fast, and usable on a phone and with only a keyboard. We'll run Google's PageSpeed Insights on it.
3. **The popup.** The page's main button opens a popup where the visitor types how much they want to save each month, and their email. People type amounts in different ways, like `1,500` or `$75`. Accept what makes sense and turn away what doesn't, with a clear message.
4. **Fire a pixel with the value.** When the visitor saves a valid amount and email, fire an event on both pixels with **the amount they typed** as the value (USD).
5. **Track it like Part 1.** Everything visitors do on this page goes in the same log.

## Pixel IDs

| Platform | Pixel ID |
| --- | --- |
| Meta | `8888888888888888` |
| Reddit | `a2_larchinterview` |

Pick the event names you think fit each platform best, and tell us why.

These IDs don't belong to real ad accounts, so the Meta Pixel Helper and Reddit Pixel Helper browser extensions may warn that the ID itself isn't recognized. That's expected. Your events should still show up in both. Please use exactly these IDs and no others.

## Tests

Jest and React Testing Library are set up, with examples in `__tests__/`. Add tests that prove your work does what it should. For example:

- Joining from the home page fires one event on both pixels, with the fixed $5 value.
- The new page's popup fires one event on both pixels, with the amount the visitor typed as a number.
- Each button is logged with its own name, and repeated actions are counted.
- A first visit is recognized, and where the visitor came from is kept for the visit.
- The new page itself works: its main heading, its SEO tags and structured data, and its button opening the popup.

Passing tests aren't enough on their own: check every pixel in a real browser too.

There is no backend. Don't store or send the email anywhere.

## What to send us

- The link to your GitHub repository
- The live URL of the site
- A short `NOTES.md` in the repository with:
  - your tracking plan: a table of every event you log, when it fires and what it carries
  - the pixel events you picked and why
  - what you did for SEO and GEO
  - what you'd do next with more time

## Ground rules

- Keep the footer note that says Larch is made up.
- Use the pixel IDs above and no others.
- Keep `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` passing.

If anything is unclear, ask us. We'd rather you ask than guess.
