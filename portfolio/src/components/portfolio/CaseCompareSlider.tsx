"use client";

import { MoveHorizontal } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";

interface CaseCompareSliderProps {
  hasBeforeImage: boolean;
  hasAfterImage: boolean;
}

export function CaseCompareSlider({
  hasBeforeImage,
  hasAfterImage,
}: CaseCompareSliderProps) {
  const [splitPercent, setSplitPercent] = useState(50);
  const [beforeError, setBeforeError] = useState(false);
  const [afterError, setAfterError] = useState(false);

  const showBeforeImg = hasBeforeImage && !beforeError;
  const showAfterImg = hasAfterImage && !afterError;

  return (
    <Card
      surface="card"
      data-anim="case-compare"
      className="relative overflow-hidden"
    >
      <div className="relative aspect-[16/10] w-full select-none overflow-hidden bg-tint">
        {/* Right/Base Layer: AFTER (Redesigned) */}
        <div className="absolute inset-0">
          {showAfterImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/case-study/after.png"
              alt="Redesigned Roaster interface"
              onError={() => setAfterError(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-end justify-end border-2 border-dashed border-ink bg-tint p-4 text-right">
              <span className="rounded-tag border-2 border-ink bg-card px-3 py-1.5 font-mono text-[14px] font-bold text-ink">
                ADD /public/case-study/after.png
              </span>
            </div>
          )}
        </div>

        {/* Left Layer: BEFORE (Generic) clipped to splitPercent */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          {showBeforeImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/case-study/before.png"
              alt="Original generic Roaster interface"
              onError={() => setBeforeError(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-end justify-start border-2 border-dashed border-ink bg-paper p-4 text-left">
              <span className="rounded-tag border-2 border-ink bg-card px-3 py-1.5 font-mono text-[14px] font-bold text-ink">
                ADD /public/case-study/before.png
              </span>
            </div>
          )}
        </div>

        {/* Corner Tags */}
        <div className="pointer-events-none absolute top-3 left-3 z-10">
          <Tag tone="ember">BEFORE</Tag>
        </div>
        <div className="pointer-events-none absolute top-3 right-3 z-10">
          <Tag tone="mint">AFTER</Tag>
        </div>

        {/* Divider Line + Handle */}
        <div
          aria-hidden="true"
          style={{ left: `${splitPercent}%` }}
          className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
        >
          <div className="h-full w-1 bg-ink" />
          <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-control border-2 border-ink bg-sun text-ink shadow-button">
            <MoveHorizontal className="h-5 w-5 stroke-[2.5]" />
          </div>
        </div>

        {/* Accessible Native Range Control */}
        <input
          type="range"
          min={0}
          max={100}
          value={splitPercent}
          aria-label="Compare before and after"
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </Card>
  );
}
