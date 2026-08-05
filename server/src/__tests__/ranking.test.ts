import { describe, expect, it } from "vitest";
import { BUCKET_RANGES, computeInsertionRank, computeScore } from "../services/ranking";

const entries = [
  { id: "a", rank: 1000, score: 9.5 },
  { id: "b", rank: 2000, score: 8.0 },
  { id: "c", rank: 3000, score: 7.2 },
];

describe("computeInsertionRank", () => {
  it("places the first entry at the base gap when the bucket is empty", () => {
    expect(computeInsertionRank([], 0)).toBe(1000);
  });

  it("places a new best entry before the current best", () => {
    expect(computeInsertionRank(entries, 0)).toBeLessThan(entries[0].rank);
  });

  it("places a new worst entry after the current worst", () => {
    expect(computeInsertionRank(entries, entries.length)).toBeGreaterThan(entries[2].rank);
  });

  it("places a middle entry between its neighbors", () => {
    const rank = computeInsertionRank(entries, 1);
    expect(rank).toBeGreaterThan(entries[0].rank);
    expect(rank).toBeLessThan(entries[1].rank);
  });
});

describe("computeScore", () => {
  it("uses the band midpoint for the first entry in a bucket", () => {
    const [bottom, top] = BUCKET_RANGES.LIKED;
    expect(computeScore("LIKED", [], 0)).toBeCloseTo((bottom + top) / 2, 5);
  });

  it("stays within the bucket band and preserves ordering", () => {
    const best = computeScore("LIKED", entries, 0);
    const middle = computeScore("LIKED", entries, 1);
    const worst = computeScore("LIKED", entries, entries.length);

    expect(best).toBeGreaterThan(entries[0].score);
    expect(best).toBeLessThanOrEqual(BUCKET_RANGES.LIKED[1]);
    expect(middle).toBeGreaterThan(entries[1].score);
    expect(middle).toBeLessThan(entries[0].score);
    expect(worst).toBeLessThan(entries[2].score);
    expect(worst).toBeGreaterThanOrEqual(BUCKET_RANGES.LIKED[0]);
  });

  it("never crosses band boundaries into a different bucket", () => {
    const disliked = computeScore("DISLIKED", [], entries.length);
    expect(disliked).toBeLessThanOrEqual(BUCKET_RANGES.DISLIKED[1]);
    expect(disliked).toBeGreaterThanOrEqual(BUCKET_RANGES.DISLIKED[0]);
  });
});
