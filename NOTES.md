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

Goals page (`/lp/goals`, content in `src/content/landing-pages/goals.json`):

- **Title and description.** "Automatic savings app: set a monthly savings goal · Larch" (57 characters) leads with the words people search for. The description is under 160 characters and says what happens and the $25 to $2,000 range.
- **Canonical, Open Graph, sitemap.** Come from the existing landing page route, so the new page gets them without extra code. The sitemap is built from the content folder, so `/lp/goals` appears automatically.
- **Structured data.** JSON-LD `WebPage`, `BreadcrumbList` (Home → Goals) and `FAQPage` with every question and answer. Rich results for search, and a clean question/answer source for AI answer engines (the GEO part).
- **Answers in the HTML.** The FAQ answers are rendered on the server, not loaded on click, so crawlers and AI tools read them even when collapsed.
- **Plain facts near the top.** A short facts list (amounts, how often money moves, how to pause) states the key numbers in sentences an AI tool can quote directly.
- **Examples table.** The $50 / $200 / $500 examples are a real `<table>` with a caption, not a picture, so they can be read and quoted.
- **One `h1`, ordered headings, labelled fields.** The popup fields have visible labels and the errors are announced (`role="alert"`). It can be used with the keyboard (Escape closes it, focus moves into it).
- **Speed.** No new libraries. The pixel scripts load async after the page renders, so they don't block the first paint.

## Tests

`npm test` runs Jest with React Testing Library. The pixels are mocked as `jest.fn()`, so the tests prove the calls and their values. Whether Meta and Reddit accept them is checked in a real browser with the Pixel Helper extensions.

- `__tests__/tracking.test.ts`: first visit, then visit 2; UTMs and click IDs kept across pages; referrer as source; direct traffic; counts per action and target; an email never shows up in a log line.
- `__tests__/amount.test.ts`: `1,500`, `$75`, ` 200 ` accepted; `abc`, `10`, `5000` rejected with the exact copy messages.
- `__tests__/waitlist-pixels.test.tsx`: a valid join fires Lead once on each pixel with 5 USD and an event ID; an invalid email fires nothing; the header, hero and final buttons log their own names; a repeat logs `count 2`.
- `__tests__/goals-page.test.tsx`: the h1; the button opens the popup; `$1,500` fires Lead on both pixels with the number 1500 and shows the success state; a bad amount shows the error and fires nothing; the title, description and canonical; JSON-LD with FAQPage and BreadcrumbList.

Not unit tested: the guard that stops React StrictMode in dev from logging the first page view twice. I checked it in the browser.

## What I'd do next with more time

- Server-side copies of the Lead event (Meta CAPI, Reddit CAPI) from the API route, since browser pixels lose events to ad blockers and iOS.
- Consent banner and gating of pixels for EU visitors.
- Send events to a real store (PostHog or BigQuery) instead of logs, and build a funnel: landing → popup open → submit → valid.
- A/B test the Goals headline and the default amount shown in the popup.
- Playwright end-to-end test that checks the real network requests to facebook.com/tr and the Reddit pixel.
