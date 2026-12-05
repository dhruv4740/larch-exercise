"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { loadPixels, pixelPageView, startSession, track } from "@/lib/tracking";

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);

function sectionName(el: Element | null): string | undefined {
  if (!el) return undefined;
  const h = el.querySelector("h1, h2");
  return el.id || (el as HTMLElement).dataset.section || (h?.textContent ? slug(h.textContent) : undefined) || undefined;
}

/** Starts the session, loads pixels and logs page views, clicks, scroll depth and section views. */
export function TrackingProvider() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    startSession();
    loadPixels();
  }, []);

  // Clicks: one listener for the whole document. Never reads input values.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const start = event.target instanceof Element ? event.target : null;
      const el = start?.closest<HTMLElement>("a, button, [data-track]");
      if (!el) return;
      const tag = el.tagName.toLowerCase();
      const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 60);
      const href = el instanceof HTMLAnchorElement ? el.href : undefined;
      let outbound: boolean | undefined;
      if (href) {
        try {
          outbound = new URL(href).host !== window.location.host || undefined;
        } catch {
          outbound = undefined;
        }
      }
      track("click", {
        target: el.dataset.track || `${tag}_${slug(text || el.getAttribute("aria-label") || "")}`,
        text,
        href,
        section: sectionName(el.closest("section")) ,
        outbound,
      });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Per page view: page_view, scroll depth, section views.
  useEffect(() => {
    // StrictMode runs effects twice in dev: log each path change once.
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      track("page_view", { target: pathname, title: document.title });
      pixelPageView();
    }

    const fired = new Set<number>();
    function onScroll() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max <= 0 ? 100 : (window.scrollY / max) * 100;
      for (const mark of [25, 50, 75, 100]) {
        if (pct >= mark - 0.5 && !fired.has(mark)) {
          fired.add(mark);
          track("scroll_depth", { target: String(mark) });
        }
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      const seen = new Set<Element>();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting || seen.has(entry.target)) continue;
            seen.add(entry.target);
            observer?.unobserve(entry.target);
            const name = sectionName(entry.target);
            if (name) track("section_view", { target: name });
          }
        },
        { threshold: 0.5 },
      );
      // Wait a frame so the new page's sections are in the DOM.
      const raf = requestAnimationFrame(() => {
        document.querySelectorAll("main section").forEach((s) => observer?.observe(s));
      });
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("scroll", onScroll);
        observer?.disconnect();
      };
    }
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return null;
}
