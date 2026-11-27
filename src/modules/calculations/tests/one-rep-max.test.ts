import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bestOneRepMax, epley, estimateOneRepMax, oneRepMaxMargin } from "../one-rep-max.ts";
import { assertClose, assertEstimate } from "./helpers.ts";

describe("1RM (Epley)", () => {
  it("100 kg × 10 reps = 133,3 kg", () => {
    assertClose(epley(100, 10), 400 / 3);
  });

  it("60 kg × 5 reps = 70 kg", () => {
    assertClose(epley(60, 5), 70);
  });

  it("une seule répétition : la charge elle-même", () => {
    assert.equal(epley(140, 1), 140);
  });

  it("marge : 0 à 1 rep, 5 % jusqu'à 10, 10 % au-delà", () => {
    assert.equal(oneRepMaxMargin(1), 0);
    assert.equal(oneRepMaxMargin(8), 0.05);
    assert.equal(oneRepMaxMargin(12), 0.1);
    assertEstimate(estimateOneRepMax(60, 5) ?? { value: 0, low: 0, high: 0 }, { value: 70, low: 66.5, high: 73.5 });
  });

  it("pas d'estimation au poids du corps ou au-delà de 15 reps", () => {
    assert.equal(estimateOneRepMax(0, 12), null);
    assert.equal(estimateOneRepMax(40, 16), null);
    assert.equal(estimateOneRepMax(40, 0), null);
    assert.equal(estimateOneRepMax(40, 2.5), null);
  });

  it("refuse les entrées invalides", () => {
    assert.throws(() => epley(-5, 5), RangeError);
    assert.throws(() => epley(100, 0), RangeError);
    assert.throws(() => epley(100, 3.5), RangeError);
  });

  it("retient la meilleure série", () => {
    const best = bestOneRepMax([
      { reps: 10, weightKg: 60 }, // 80
      { reps: 8, weightKg: 65 }, // 82,33
      { reps: 12, weightKg: 0 }, // ignorée
    ]);
    assert.ok(best);
    assertClose(best.value, 65 * (1 + 8 / 30));
    assert.deepEqual(best.fromSet, { reps: 8, weightKg: 65 });
    assert.equal(bestOneRepMax([{ reps: 12, weightKg: 0 }]), null);
  });
});
