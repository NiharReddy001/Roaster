import assert from "node:assert/strict";
import {
  getScoreBand,
  PILLAR_BY_KEY,
  PILLARS,
  requirePillarKey,
  resolvePillarKey,
  SCORING_CONFIG,
  STARTER_OFFER,
} from "./scoring";

// 1. Canonical pillars and lookup map are 1:1
assert.equal(PILLARS.length, 4, "Expected exactly 4 canonical pillars");
for (const pillar of PILLARS) {
  assert.deepEqual(
    PILLAR_BY_KEY[pillar.key],
    pillar,
    `PILLAR_BY_KEY["${pillar.key}"] must match PILLARS entry`
  );
  if (!SCORING_CONFIG.weightsUsedInOverallScore) {
    assert.equal(
      pillar.weight,
      null,
      `Weight for "${pillar.key}" must be null when weightsUsedInOverallScore is false`
    );
  }
}

// 2. Canonical & legacy key resolution
assert.equal(resolvePillarKey("5-second-clarity"), "5-second-clarity");
assert.equal(resolvePillarKey("value-specificity"), "value-specificity");
assert.equal(resolvePillarKey("cta-friction"), "cta-friction");
assert.equal(resolvePillarKey("trust-signals"), "trust-signals");
assert.equal(resolvePillarKey("cta-hierarchy"), "cta-friction");
assert.equal(resolvePillarKey(undefined, "Trust Signals"), "trust-signals");

// 3. Unmapped keys fail loudly
assert.equal(resolvePillarKey("unknown-pillar", "Totally Custom"), null);
assert.throws(
  () => requirePillarKey("unknown-pillar", "Totally Custom"),
  /Unmapped pillar key\/name/
);

// 4. Score bands match expected Resend preset scores and boundaries
assert.equal(getScoreBand(49).label, "BURNT");
assert.equal(getScoreBand(50).label, "RAW");
assert.equal(getScoreBand(68).label, "RAW");
assert.equal(getScoreBand(69).label, "RAW");
assert.equal(getScoreBand(70).label, "MEDIUM");
assert.equal(getScoreBand(74).label, "MEDIUM");
assert.equal(getScoreBand(78).label, "MEDIUM");
assert.equal(getScoreBand(82).label, "MEDIUM");
assert.equal(getScoreBand(84).label, "MEDIUM");
assert.equal(getScoreBand(85).label, "GOLDEN");
assert.equal(getScoreBand(88).label, "GOLDEN");

// 5. Starter offer constants sanity
assert.equal(STARTER_OFFER.freeRoastsCount, 5);
assert.ok(STARTER_OFFER.subcopy.includes("Google"));
assert.ok(STARTER_OFFER.subcopy.includes("email"));

console.log("scoring.test.ts: all assertions passed");
