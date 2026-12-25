"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export interface ReportJumpBarProps {
  hasRewrites: boolean;
  hasExtractedData: boolean;
}

interface JumpLinkItem {
  id: string;
  label: string;
}

export function ReportJumpBar({
  hasRewrites,
  hasExtractedData,
}: ReportJumpBarProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState<number>(74);
  const [stickyOffset, setStickyOffset] = useState<number>(114);
  const [activeId, setActiveId] = useState<string>("verdict");

  const links = useMemo<JumpLinkItem[]>(() => {
    const items: JumpLinkItem[] = [{ id: "verdict", label: "Verdict" }];
    if (hasRewrites) {
      items.push({ id: "rewrites", label: "Hero rewrites" });
    }
    items.push({ id: "pillars", label: "Pillars" });
    if (hasExtractedData) {
      items.push({ id: "data", label: "Extracted data" });
    }
    return items;
  }, [hasRewrites, hasExtractedData]);

  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector("header");
    const bar = navRef.current;

    const updateOffsets = () => {
      const nextHeaderHeight = header
        ? Math.ceil(header.getBoundingClientRect().height)
        : 74;
      const nextBarHeight = bar
        ? Math.ceil(bar.getBoundingClientRect().height)
        : 40;
      const nextStickyOffset = nextHeaderHeight + nextBarHeight;

      setHeaderHeight(nextHeaderHeight);
      setStickyOffset(nextStickyOffset);
      root.style.setProperty("--report-header-h", `${nextHeaderHeight}px`);
      root.style.setProperty("--report-sticky-offset", `${nextStickyOffset}px`);
    };

    updateOffsets();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateOffsets)
        : null;

    if (resizeObserver) {
      if (header) resizeObserver.observe(header);
      if (bar) resizeObserver.observe(bar);
    }

    window.addEventListener("resize", updateOffsets);

    return () => {
      window.removeEventListener("resize", updateOffsets);
      resizeObserver?.disconnect();
      root.style.removeProperty("--report-header-h");
      root.style.removeProperty("--report-sticky-offset");
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    const targets = links
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top - stickyOffset) -
              Math.abs(b.boundingClientRect.top - stickyOffset)
          );

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: `-${stickyOffset + 16}px 0px -55% 0px`,
        threshold: [0, 0.1, 0.25],
      }
    );

    for (const el of targets) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [links, stickyOffset]);

  return (
    <nav
      ref={navRef}
      aria-label="Report sections"
      style={{ top: `var(--report-header-h, ${headerHeight}px)` }}
      className="sticky z-30 -mt-[2px] h-10 w-full border-y-2 border-ink bg-card"
    >
      <div className="mx-auto flex h-full max-w-[1200px] items-center gap-2 overflow-x-auto px-4 whitespace-nowrap [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
        <span className="mr-1 hidden shrink-0 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink/70 sm:inline-block">
          Jump to:
        </span>

        {links.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={() => setActiveId(item.id)}
              className={cn(
                "inline-flex h-7 shrink-0 items-center rounded-tag border-2 px-2.5 font-mono text-[12px] font-bold transition-[transform,box-shadow] duration-150 ease-out active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
                isActive
                  ? "border-ink bg-ink text-white"
                  : "border-transparent bg-transparent text-ink hover:border-ink hover:bg-paper"
              )}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
