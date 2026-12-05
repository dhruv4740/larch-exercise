// Visitor tracking: one anonymous ID per browser, where the visit came from, and a count of every action.
// Each action prints one line to the console and is sent to /api/track. Never log or send an email address.

export const META_PIXEL_ID = "8888888888888888";
export const REDDIT_PIXEL_ID = "a2_larchinterview";

const VISITOR_KEY = "larch_vid";
const VISITS_KEY = "larch_visits";
const COUNTS_KEY = "larch_counts";
const SESSION_KEY = "larch_session";

const CAMPAIGN_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const CLICK_ID_PARAMS = ["fbclid", "rdt_cid", "gclid", "ttclid", "msclkid"] as const;

export type Attribution = {
  source: string;
  medium: string;
  campaign?: string;
  term?: string;
  content?: string;
  clickIds: Partial<Record<(typeof CLICK_ID_PARAMS)[number], string>>;
  referrer?: string;
  landingPage: string;
};

export type Session = {
  visitorId: string;
  firstVisit: boolean;
  visitNumber: number;
  attribution: Attribution;
};

export type TrackProps = Record<string, string | number | boolean | undefined>;

function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Reads utm_ tags, ad click IDs and the referring site from a page address. */
export function readAttribution(href: string, referrer: string): Attribution | null {
  const url = new URL(href);
  const params = url.searchParams;
  const clickIds: Attribution["clickIds"] = {};
  for (const key of CLICK_ID_PARAMS) {
    const value = params.get(key);
    if (value) clickIds[key] = value;
  }
  const hasCampaign = CAMPAIGN_PARAMS.some((key) => params.get(key));
  const hasClickId = Object.keys(clickIds).length > 0;

  let referrerHost: string | undefined;
  try {
    const ref = referrer ? new URL(referrer) : null;
    if (ref && ref.host !== url.host) referrerHost = ref.host;
  } catch {
    referrerHost = undefined;
  }

  // No tags and no outside referrer: nothing new to say about where this visit came from.
  if (!hasCampaign && !hasClickId && !referrerHost) return null;

  const guessedSource = clickIds.fbclid
    ? "facebook"
    : clickIds.rdt_cid
      ? "reddit"
      : clickIds.gclid
        ? "google"
        : referrerHost;

  return {
    source: params.get("utm_source") || guessedSource || "direct",
    medium: params.get("utm_medium") || (hasClickId ? "paid" : "referral"),
    campaign: params.get("utm_campaign") || undefined,
    term: params.get("utm_term") || undefined,
    content: params.get("utm_content") || undefined,
    clickIds,
    referrer: referrerHost,
    landingPage: url.pathname,
  };
}

let session: Session | null = null;

/**
 * Starts or resumes the visit. Call once per page load.
 * The visitor ID lives in localStorage (survives return visits); the visit and its source live in
 * sessionStorage (kept while the tab is open, across pages).
 */
export function startSession(href = window.location.href, referrer = document.referrer): Session {
  const existing = readJson<Session>(sessionStorage, SESSION_KEY);
  const fresh = readAttribution(href, referrer);

  if (existing) {
    // A new ad click in the same tab replaces the source; plain page changes keep it.
    if (fresh && (Object.keys(fresh.clickIds).length > 0 || fresh.campaign || fresh.source !== existing.attribution.source)) {
      existing.attribution = fresh;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(existing));
    }
    session = existing;
    return existing;
  }

  let visitorId = localStorage.getItem(VISITOR_KEY);
  const firstVisit = !visitorId;
  if (!visitorId) {
    visitorId = newId();
    localStorage.setItem(VISITOR_KEY, visitorId);
  }
  const visitNumber = Number(localStorage.getItem(VISITS_KEY) || "0") + 1;
  localStorage.setItem(VISITS_KEY, String(visitNumber));

  session = {
    visitorId,
    firstVisit,
    visitNumber,
    attribution: fresh ?? { source: "direct", medium: "none", clickIds: {}, landingPage: new URL(href).pathname },
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getSession(): Session {
  return session ?? startSession();
}

/** Forgets the in-memory visit. Tests use it to simulate a new page load. */
export function resetSessionCache() {
  session = null;
}

function bumpCount(key: string): number {
  const counts = readJson<Record<string, number>>(localStorage, COUNTS_KEY) ?? {};
  counts[key] = (counts[key] ?? 0) + 1;
  localStorage.setItem(COUNTS_KEY, JSON.stringify(counts));
  return counts[key];
}

/** Drops anything that could be an email address. */
function clean(props: TrackProps): TrackProps {
  const out: TrackProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || /email/i.test(key)) continue;
    if (typeof value === "string" && value.includes("@")) continue;
    out[key] = value;
  }
  return out;
}

export type TrackedEvent = {
  action: string;
  target?: string;
  count: number;
  visitorId: string;
  firstVisit: boolean;
  visitNumber: number;
  source: string;
  medium: string;
  campaign?: string;
  clickIds: Attribution["clickIds"];
  page: string;
  at: string;
  props: TrackProps;
};

/** Logs one action: one console line, plus a copy to /api/track. Returns the event for tests. */
export function track(action: string, props: TrackProps = {}): TrackedEvent {
  const s = getSession();
  const safe = clean(props);
  const target = typeof safe.target === "string" ? safe.target : undefined;
  const count = bumpCount(target ? `${action}:${target}` : action);
  const event: TrackedEvent = {
    action,
    target,
    count,
    visitorId: s.visitorId,
    firstVisit: s.firstVisit,
    visitNumber: s.visitNumber,
    source: s.attribution.source,
    medium: s.attribution.medium,
    campaign: s.attribution.campaign,
    clickIds: s.attribution.clickIds,
    page: window.location.pathname,
    at: new Date().toISOString(),
    props: safe,
  };

  const from = [s.attribution.source, s.attribution.medium, s.attribution.campaign].filter(Boolean).join("/");
  const visitor = `${s.visitorId.slice(0, 8)} (${s.firstVisit ? "first visit" : `visit ${s.visitNumber}`})`;
  console.log(
    `[track] ${action}${target ? ` ${target}` : ""} | visitor ${visitor} | from ${from} | count ${count} | ${event.page}`,
    safe,
  );

  send(event);
  return event;
}

function send(event: TrackedEvent) {
  try {
    const body = JSON.stringify(event);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    } else if (typeof fetch === "function") {
      void fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
    }
  } catch {
    // Tracking must never break the page.
  }
}

// ---------- Ad pixels ----------

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
type Rdt = ((...args: unknown[]) => void) & { sendEvent?: (...a: unknown[]) => void; callQueue?: unknown[] };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
    rdt?: Rdt;
  }
}

function addScript(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** Meta and Reddit's standard base code, run once. Queues calls until their scripts arrive. */
export function loadPixels() {
  if (typeof window === "undefined") return;
  if (!window.fbq) {
    const fbq: Fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue!.push(args);
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
    addScript("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", META_PIXEL_ID);
  }
  if (!window.rdt) {
    const rdt: Rdt = function (...args: unknown[]) {
      if (rdt.sendEvent) rdt.sendEvent(...args);
      else rdt.callQueue!.push(args);
    } as Rdt;
    rdt.callQueue = [];
    window.rdt = rdt;
    addScript("https://www.redditstatic.com/ads/pixel.js");
    rdt("init", REDDIT_PIXEL_ID);
  }
}

/** Page view on both pixels. Called on every route change. */
export function pixelPageView() {
  window.fbq?.("track", "PageView");
  window.rdt?.("track", "PageVisit");
}

/**
 * A signup on both pixels: Meta "Lead" and Reddit "Lead", with value in USD.
 * One shared event ID so a later server-side (Conversions API) copy can be deduplicated.
 */
export function pixelLead(value: number, contentName: string): string {
  const eventId = newId();
  window.fbq?.("track", "Lead", { value, currency: "USD", content_name: contentName }, { eventID: eventId });
  window.rdt?.("track", "Lead", { value, currency: "USD", conversionId: eventId });
  track("pixel_lead", { target: contentName, value, currency: "USD", eventId });
  return eventId;
}
