import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ageOn, basalMetabolicRate, mifflinStJeor } from "../bmr.ts";
import { assertClose, assertEstimate } from "./helpers.ts";

describe("métabolisme de base (Mifflin-St Jeor)", () => {
  it("homme : 10 × 80 + 6,25 × 180 − 5 × 30 + 5 = 1 780 kcal", () => {
    assert.equal(mifflinStJeor({ weightKg: 80, heightCm: 180, age: 30, sex: "male" }), 1780);
  });

  it("femme : 10 × 60 + 6,25 × 165 − 5 × 25 − 161 = 1 345,25 kcal", () => {
    assertClose(mifflinStJeor({ weightKg: 60, heightCm: 165, age: 25, sex: "female" }), 1345.25);
  });

  it("l'écart homme/femme est de 166 kcal à profil égal", () => {
    const profile = { weightKg: 70, heightCm: 175, age: 40 };
    const male = mifflinStJeor({ ...profile, sex: "male" });
    const female = mifflinStJeor({ ...profile, sex: "female" });
    assert.equal(male - female, 166);
  });

  it("donne une marge de ±10 %", () => {
    assertEstimate(basalMetabolicRate({ weightKg: 80, heightCm: 180, age: 30, sex: "male" }), {
      value: 1780,
      low: 1602,
      high: 1958,
    });
  });

  it("refuse les valeurs absurdes", () => {
    assert.throws(() => mifflinStJeor({ weightKg: 0, heightCm: 180, age: 30, sex: "male" }), RangeError);
    assert.throws(() => mifflinStJeor({ weightKg: 80, heightCm: Number.NaN, age: 30, sex: "male" }), RangeError);
    assert.throws(() => mifflinStJeor({ weightKg: 80, heightCm: 180, age: 5, sex: "male" }), RangeError);
  });
});

describe("âge", () => {
  it("compte les années révolues", () => {
    assert.equal(ageOn("1996-11-27", "2026-11-27"), 30); // anniversaire le jour même
    assert.equal(ageOn("1996-11-28", "2026-11-27"), 29); // la veille
    assert.equal(ageOn("1996-01-01", "2026-11-27"), 30);
  });

  it("gère le 29 février", () => {
    assert.equal(ageOn("2000-02-29", "2026-02-28"), 25);
    assert.equal(ageOn("2000-02-29", "2026-03-01"), 26);
  });

  it("refuse une naissance future", () => {
    assert.throws(() => ageOn("2027-01-01", "2026-11-27"), RangeError);
  });
});
