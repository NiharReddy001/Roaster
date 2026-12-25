import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FREE_DEMO_LIMIT_COPY,
  FREE_DEMO_ROASTS_COUNT,
  getScoreBand,
  NO_CARD_COPY,
  PILLAR_BY_KEY,
  PILLARS,
  SCORE_BANDS,
  STARTER_OFFER_SHORT,
  STARTER_ROASTS_COUNT,
  STATUS_LABELS,
  weightsUsedInOverallScore,
} from "./scoring-metadata";

describe("getScoreBand", () => {
  it("maps exact boundary scores to the canonical bands", () => {
    assert.equal(getScoreBand(0).label, "BURNT");
    assert.equal(getScoreBand(49).label, "BURNT");
    assert.equal(getScoreBand(50).label, "RAW");
    assert.equal(getScoreBand(68).label, "RAW");
    assert.equal(getScoreBand(69).label, "RAW");
    assert.equal(getScoreBand(70).label, "MEDIUM");
    assert.equal(getScoreBand(78).label, "MEDIUM");
    assert.equal(getScoreBand(84).label, "MEDIUM");
    assert.equal(getScoreBand(85).label, "GOLDEN");
    assert.equal(getScoreBand(100).label, "GOLDEN");
  });

  it("clamps out-of-range, non-finite, and fractional scores", () => {
    assert.equal(getScoreBand(-10).label, "BURNT");
    assert.equal(getScoreBand(150).label, "GOLDEN");
    assert.equal(getScoreBand(Number.NaN).label, "BURNT");
    assert.equal(getScoreBand(49.4).label, "BURNT");
    assert.equal(getScoreBand(49.5).label, "RAW");
    assert.equal(getScoreBand(69.4).label, "RAW");
    assert.equal(getScoreBand(69.5).label, "MEDIUM");
    assert.equal(getScoreBand(84.4).label, "MEDIUM");
    assert.equal(getScoreBand(84.5).label, "GOLDEN");
  });
});

describe("SCORE_BANDS", () => {
  it("covers 0–100 contiguously without gaps or overlaps", () => {
    assert.equal(SCORE_BANDS[0]?.minScore, 0);
    assert.equal(SCORE_BANDS[SCORE_BANDS.length - 1]?.maxScore, 100);

    for (let i = 1; i < SCORE_BANDS.length; i += 1) {
      assert.equal(
        SCORE_BANDS[i]!.minScore,
        SCORE_BANDS[i - 1]!.maxScore + 1
      );
    }
  });
});

describe("PILLARS and PILLAR_BY_KEY", () => {
  it("exposes all four report pillars with consistent lookups", () => {
    assert.deepEqual(
      PILLARS.map((p) => p.name),
      [
        "5-Second Clarity",
        "Value Specificity",
        "CTA Friction",
        "Trust Signals",
      ]
    );

    for (const pillar of PILLARS) {
      assert.equal(pillar.key, pillar.slug);
      assert.equal(PILLAR_BY_KEY[pillar.key], pillar);
      assert.ok(pillar.summary.length > 0);
      assert.ok(pillar.homeQuestion.length > 0);
      assert.ok(pillar.exampleFlagged.length > 0);
      assert.ok(pillar.exampleFix.length > 0);
    }
  });

  it("keeps pillar weights truthful to the scorer", () => {
    if (weightsUsedInOverallScore) {
      const total = PILLARS.reduce((sum, p) => sum + (p.weight ?? 0), 0);
      assert.ok(Math.abs(total - 1) < 1e-9);
    } else {
      for (const pillar of PILLARS) {
        assert.equal(pillar.weight, null);
      }
    }
  });
});

describe("STATUS_LABELS and offer microcopy", () => {
  it("keeps item status labels separate from score band labels", () => {
    const bandLabels = new Set<string>(SCORE_BANDS.map((b) => b.label));
    for (const label of Object.values(STATUS_LABELS)) {
      assert.equal(bandLabels.has(label), false);
    }
  });

  it("exports consistent quota microcopy matching backend limits", () => {
    assert.equal(FREE_DEMO_ROASTS_COUNT, 1);
    assert.equal(FREE_DEMO_LIMIT_COPY, "1 free live roast");
    assert.equal(NO_CARD_COPY, "No credit card");
    assert.equal(STARTER_ROASTS_COUNT, 5);
    assert.equal(STARTER_OFFER_SHORT, "Get 5 free roasts");
  });
});
