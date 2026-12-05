import { resetSessionCache } from "@/lib/tracking";

export function setupTracking() {
  localStorage.clear();
  sessionStorage.clear();
  resetSessionCache();
  window.fbq = jest.fn();
  window.rdt = jest.fn();
  return jest.spyOn(console, "log").mockImplementation(() => {});
}

export function logLines(spy: jest.SpyInstance): string[] {
  return spy.mock.calls.map((c) => String(c[0])).filter((l) => l.startsWith("[track]"));
}
