import { resetSessionCache, startSession, track } from "@/lib/tracking";
import { setupTracking } from "./helpers";

let log: jest.SpyInstance;
beforeEach(() => {
  log = setupTracking();
});

describe("visitor and source", () => {
  it("recognises a first visit, then a return visit", () => {
    const first = startSession("http://localhost/", "");
    expect(first.firstVisit).toBe(true);
    expect(first.visitNumber).toBe(1);
    sessionStorage.clear();
    resetSessionCache();
    const second = startSession("http://localhost/", "");
    expect(second.firstVisit).toBe(false);
    expect(second.visitNumber).toBe(2);
    expect(second.visitorId).toBe(first.visitorId);
  });

  it("captures UTMs and click ids and keeps them across pages", () => {
    startSession("http://localhost/?utm_source=reddit&utm_medium=paid&utm_campaign=spring&rdt_cid=abc123&fbclid=fb9", "");
    resetSessionCache();
    const s = startSession("http://localhost/lp/goals", "");
    expect(s.attribution.source).toBe("reddit");
    expect(s.attribution.medium).toBe("paid");
    expect(s.attribution.campaign).toBe("spring");
    expect(s.attribution.clickIds).toMatchObject({ rdt_cid: "abc123", fbclid: "fb9" });
  });

  it("uses an outside referrer as the source when there are no tags", () => {
    expect(startSession("http://localhost/", "https://www.google.com/search?q=x").attribution.source).toContain("google");
  });

  it("is direct with nothing", () => {
    expect(startSession("http://localhost/", "").attribution.source).toBe("direct");
  });
});

describe("track", () => {
  it("counts each action and target", () => {
    expect(track("click", { target: "a" }).count).toBe(1);
    expect(track("click", { target: "a" }).count).toBe(2);
    expect(track("click", { target: "b" }).count).toBe(1);
  });

  it("drops email keys and values with @", () => {
    const event = track("x", { target: "t", email: "sam@example.com", note: "sam@example.com", ok: "fine" });
    expect(event.props).toEqual({ target: "t", ok: "fine" });
    expect(JSON.stringify(log.mock.calls)).not.toContain("sam@example.com");
  });
});
