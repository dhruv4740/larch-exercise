# Notes

Live site: https://larch-exercise.vercel.app · Repo: https://github.com/dhruv4740/larch-exercise

## How tracking works

All tracking goes through `src/lib/tracking.ts`; `src/components/tracking/TrackingProvider.tsx` starts it on every page.

- **Visitor.** On the first page load a random ID goes into `localStorage` (`larch_vid`). It survives return visits, so the log says `first visit` or `visit N`. No cookies, nothing personal.
- **Source.** The first page of a visit reads `utm_source/medium/campaign/term/content`, the ad click IDs (`fbclid`, `rdt_cid`, `gclid`, `ttclid`, `msclkid`) and the referring site if it's another domain. It's stored in `sessionStorage`, so it holds for the whole visit across pages. A fresh ad click in the same tab replaces it. No tags and no outside referrer means `direct`.
- **Counts.** Each `action + target` pair has a per-visitor counter in `localStorage`, so the log shows `count 3` for the third time this visitor clicked that exact button.
- **Output.** Each action prints one line, e.g. `[track] click hero_join_waitlist | visitor 3f2a91c0 (first visit) | from reddit/paid/spring | count 1 | /`. It's also sent with `navigator.sendBeacon` to `/api/track`, which prints it in the server log (Vercel → Logs).
- **Privacy.** `track()` drops any field whose name contains "email" and any string containing "@". The API route drops email keys again.

## Tracking plan

| Event | When it fires | What it carries (besides visitor, visit number, source, medium, campaign, click IDs, page, count) |
| --- | --- | --- |
| `page_view` | Every page load and client-side route change | `target` = path, `title` |
| `click` | Any link or button click (one listener for the whole page) | `target` = its `data-track` name, `text`, `href`, `section`, `outbound` |
| `section_view` | A section is at least half on screen, once per page view | `target` = section name |
| `scroll_depth` | 25, 50, 75, 100% of the page, once each per page view | `target` = depth |
| `faq_open` / `faq_close` | A question is opened or closed | `target` = question slug, `question` |
| `waitlist_open` | Waitlist popup opens | `target` = which button (`header_join_waitlist`, `hero_join_waitlist`, `final_join_waitlist`) |
| `waitlist_submit` | Save my spot pressed | `target`, `valid`, `reason` when invalid. Never the email |
| `waitlist_close` | Popup closes | `target`, `how` (escape, close button, backdrop, done), `joined` |
| `goal_open` | Goals popup opens | `target` = which button |
| `goal_submit` | Save my goal pressed | `target`, `valid`, `reason` (invalid amount, too low, too high, invalid email), `amount` when valid |
| `goal_close` | Goals popup closes | `target`, `saved` |
| `pixel_lead` | Right after the pixels fire | `target` = `waitlist` or `goals`, `value`, `currency`, `eventId` |

Every link and button has a `data-track` name, so the three identical "Join the waitlist" buttons log as `header_join_waitlist`, `hero_join_waitlist` and `final_join_waitlist`.

## Pixel events and why

Both pixels load on every page (Meta `8888888888888888`, Reddit `a2_larchinterview`) and send a page view on every route change (Meta `PageView`, Reddit `PageVisit`).

| Where | Meta | Reddit | Value |
| --- | --- | --- | --- |
| Home waitlist, valid email | `Lead` | `Lead` | 5 USD, fixed |
| Goals popup, valid amount and email | `Lead` | `Lead` | the amount typed, as a number, USD |

- **Why Lead.** A waitlist signup is someone raising their hand, not a purchase. `Lead` is the standard event both platforms use for that, so the ad platforms can optimise toward it without a custom conversion. `Purchase` would mislabel it and inflate reported revenue. `CompleteRegistration` (Meta) or `SignUp` (Reddit) mean an account was created, which hasn't happened yet.
- **Telling the two apart.** Meta gets `content_name` (`waitlist` or `goals`). In the ad accounts you'd split them by URL or with a custom conversion.
- **Shared event ID.** Both platforms get the same event ID (`eventID` for Meta, `conversionId` for Reddit). If a server-side copy is added later (Meta Conversions API, Reddit Conversions API), the platform counts the signup once, not twice.

## SEO and GEO

SEO here means ranking in classic search. GEO (generative engine optimisation) means being quotable by AI answer engines such as ChatGPT search, Perplexity, Copilot and Google's AI answers. Most of the work serves both.

**On the page (`/lp/goals`, content in `src/content/landing-pages/goals.json`)**

- **Title and description.** "Automatic savings app: set a monthly savings goal · Larch" (57 characters) leads with the words people search for. The description (145 characters) says what happens and gives the $25 to $2,000 range. The H1 and the copy stay exactly as GOALS_PAGE_COPY.md has them; I chose not to rewrite the headline for keywords.
- **One `h1`, ordered headings, a real `<table>`.** The $50 / $200 / $500 examples are an HTML table with a caption, not an image, so crawlers and AI tools can read and quote them.
- **Plain facts near the top.** A short facts list (amounts, how often money moves, what happens in a tight month, how to pause) uses self-contained sentences an AI answer can lift as they are.
- **Answers in the HTML.** FAQ answers are rendered on the server and only hidden, never fetched on click, so a crawler sees all 20 of them.
- **Visible breadcrumb and freshness.** "Home / Goals" at the top, and an "Updated 5 December 2026" `<time>` element. The date comes from the content file's `updated` field, not the build time, so it only changes when the content does.
- **Internal link.** The home footer links to `/lp/goals` ("Monthly savings goals"), so the new page isn't an orphan.

**Structured data (JSON-LD)**

- One linked `@graph` per page: `Organization` (`/#organization`) → `WebSite` (`/#website`) → `WebPage` (`/lp/goals#webpage`) with `BreadcrumbList` and `FAQPage`, joined by `@id` references. Search engines then read it as one entity rather than separate blocks. The home page has `Organization`, `WebSite` and its own `FAQPage`.
- `dateModified` on the `WebPage` uses the same `updated` field.
- Google stopped showing FAQ rich results for all sites on 7 May 2026, so the Rich Results Test now reports only the breadcrumb. I kept `FAQPage` anyway: it costs nothing and gives AI engines clean question and answer pairs.
- I didn't add `Product`, `Review` or `HowTo` markup. Larch is made up, so ratings or a product offer would be false, and `HowTo` rich results are gone.

**Crawlers and AI engines**

- `robots.txt` allows everything except `/api/` and names the AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended), so no blanket rule shuts them out by accident.
- `/llms.txt` is a plain-text summary of the site: what Larch is, a note that it's fictional, the pages, the Goals facts and every FAQ. It's built from the same content files, so it can't drift from the pages.
- `/sitemap.xml` is built from the content folder. `/lp/goals` carries a `lastmod` from its `updated` field; pages with no real date get none rather than a fake one.

**Sharing**

- Each landing page gets its own 1200×630 Open Graph and Twitter image, drawn at build time from the page's headline, plus `og:url`, `og:locale` and `summary_large_image`.

**Search engines**

- **Google Search Console.** The site is verified with an HTML file in `public/`. The sitemap has been submitted; Google read it and found 3 pages. Indexing requests hit the daily quota, so they can be retried tomorrow; the sitemap already queues the pages.
- **Bing Webmaster Tools.** Verified with the `msvalidate.01` meta tag in `layout.tsx`. The sitemap is submitted, and `/` and `/lp/goals` went in through URL Submission. Bing's index also powers ChatGPT search and Copilot, which matters for GEO.
- Vercel only adds `noindex` to preview deployments. The production URL has no `X-Robots-Tag` and no robots meta tag, so it's indexable.

**Speed**

- No new libraries. The pixel scripts load after the page renders, so they don't block the first paint. PageSpeed Insights (mobile) on `/lp/goals` scores above 96 in all four categories.

## Tests

`npm test` runs Jest with React Testing Library. The pixels are mocked as `jest.fn()`, so the tests prove the calls and their values. Whether Meta and Reddit accept them is checked in a real browser with the Pixel Helper extensions.

- `__tests__/tracking.test.ts`: first visit, then visit 2; UTMs and click IDs kept across pages; referrer as source; direct traffic; counts per action and target; an email never shows up in a log line.
- `__tests__/amount.test.ts`: `1,500`, `$75`, ` 200 ` accepted; `abc`, `10`, `5000` rejected with the exact copy messages.
- `__tests__/waitlist-pixels.test.tsx`: a valid join fires Lead once on each pixel with 5 USD and an event ID; an invalid email fires nothing; the header, hero and final buttons log their own names; a repeat logs `count 2`.
- `__tests__/goals-page.test.tsx`: the h1; the button opens the popup; `$1,500` fires Lead on both pixels with the number 1500 and shows the success state; a bad amount shows the error and fires nothing; the title, description and canonical; JSON-LD with FAQPage and BreadcrumbList.
- `__tests__/seo.test.ts`: robots blocks `/api/` and names the AI crawlers; `/llms.txt` has the brand, the Goals page and the FAQ; the home FAQPage; one linked `@graph` on landing pages; the breadcrumb and updated date render; sitemap `lastmod` only where a real date exists; the Open Graph basics.

Not unit tested: the guard that stops React StrictMode in dev from logging the first page view twice. I checked it in the browser.

## What I'd do next with more time

- Server-side copies of the Lead event (Meta CAPI, Reddit CAPI) from the API route, since browser pixels lose events to ad blockers and iOS.
- Consent banner and gating of pixels for EU visitors.
- Send events to a real store (PostHog or BigQuery) instead of logs, and build a funnel: landing → popup open → submit → valid.
- A/B test the Goals headline and the default amount shown in the popup.
- Retry Search Console "Request indexing" for `/` and `/lp/goals` once the daily quota resets, then watch the Pages and AI Performance (Bing) reports.
- Move to a custom domain: a `vercel.app` subdomain carries no brand authority.
- Playwright end-to-end test that checks the real network requests to facebook.com/tr and the Reddit pixel.
