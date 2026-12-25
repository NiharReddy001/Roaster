"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function scrollToHashTarget(hash: string): (() => void) | undefined {
  const rawId = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!rawId) return undefined;

  let id = rawId;
  try {
    id = decodeURIComponent(rawId);
  } catch {
    // Use raw hash string if decoding fails.
  }

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const behavior: ScrollBehavior = prefersReduced ? "auto" : "smooth";

  const scrollNow = () => {
    const el = document.getElementById(id);
    if (!el) return false;
    el.scrollIntoView({ behavior, block: "start" });
    return true;
  };

  let attempts = 0;
  let timerId: number | null = null;
  const rafId = window.requestAnimationFrame(() => {
    if (scrollNow()) return;

    timerId = window.setInterval(() => {
      attempts += 1;
      if (scrollNow() || attempts >= 20) {
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }
    }, 50);
  });

  return () => {
    window.cancelAnimationFrame(rafId);
    if (timerId !== null) {
      window.clearInterval(timerId);
    }
  };
}

export function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash) {
      return scrollToHashTarget(window.location.hash);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    return undefined;
  }, [pathname]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    const handleHashChange = () => {
      cleanup?.();
      if (window.location.hash) {
        cleanup = scrollToHashTarget(window.location.hash);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => {
      cleanup?.();
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return null;
}
