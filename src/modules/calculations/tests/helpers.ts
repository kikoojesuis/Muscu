import assert from "node:assert/strict";

import type { Estimate } from "../estimate.ts";

/** Égalité à `epsilon` près (calculs en virgule flottante). */
export function assertClose(actual: number, expected: number, epsilon = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= epsilon, `attendu ${expected}, obtenu ${actual}`);
}

export function assertEstimate(actual: Estimate, expected: Estimate, epsilon = 1e-9): void {
  assertClose(actual.value, expected.value, epsilon);
  assertClose(actual.low, expected.low, epsilon);
  assertClose(actual.high, expected.high, epsilon);
}
