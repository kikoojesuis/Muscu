import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { dailyExpenditure, weightOn } from "../daily.ts";
import { exact } from "../estimate.ts";
import { isActivityLevel, totalExpenditure } from "../expenditure.ts";
import { metCalories, netSessionExpenditure, sessionExpenditure } from "../session.ts";
import { assertEstimate } from "./helpers.ts";

describe("dépense de séance (MET × poids × durée)", () => {
  it("5 MET × 80 kg × 1 h = 400 kcal", () => {
    assert.equal(metCalories(5, 80, 60), 400);
  });

  it("proportionnelle à la durée : 45 min = 300 kcal", () => {
    assert.equal(metCalories(5, 80, 45), 300);
  });

  it("marge issue des MET 3,5 à 6 de la musculation", () => {
    assertEstimate(sessionExpenditure(80, 45), { value: 300, low: 210, high: 360 });
  });

  it("dépense nette (MET − 1) pour ne pas compter le repos deux fois", () => {
    assertEstimate(netSessionExpenditure(80, 60), { value: 320, low: 200, high: 400 });
  });

  it("refuse une durée ou un poids invalide", () => {
    assert.throws(() => metCalories(5, 80, -10), RangeError);
    assert.throws(() => metCalories(5, 0, 60), RangeError);
  });
});

describe("dépense totale", () => {
  const bmr = { value: 1780, low: 1602, high: 1958 };

  it("sans séance : métabolisme × facteur d'activité", () => {
    assertEstimate(totalExpenditure({ bmr, activityLevel: "sedentary", weightKg: 80, sessionsMin: [] }), {
      value: 2136,
      low: 1922.4,
      high: 2349.6,
    });
  });

  it("ajoute la dépense nette de chaque séance", () => {
    assertEstimate(totalExpenditure({ bmr, activityLevel: "sedentary", weightKg: 80, sessionsMin: [60, 30] }), {
      value: 2136 + 320 + 160,
      low: 1922.4 + 200 + 100,
      high: 2349.6 + 400 + 200,
    });
  });

  it("reconnaît les niveaux d'activité", () => {
    assert.ok(isActivityLevel("moderate"));
    assert.ok(!isActivityLevel("toString"));
    assert.ok(!isActivityLevel(null));
  });
});

describe("dépense d'un jour", () => {
  const profile = { heightCm: 180, birthDate: "1996-01-01", sex: "male", activityLevel: "sedentary" } as const;
  const weights = [
    { day: "2026-11-20", weightKg: 82 },
    { day: "2026-11-25", weightKg: 80 },
  ];

  it("prend la dernière pesée connue à cette date", () => {
    assert.equal(weightOn(weights, "2026-11-27"), 80);
    assert.equal(weightOn(weights, "2026-11-24"), 82);
    assert.equal(weightOn(weights, "2026-11-25"), 80);
  });

  it("à défaut, la première pesée suivante", () => {
    assert.equal(weightOn(weights, "2026-11-01"), 82);
    assert.equal(weightOn([], "2026-11-01"), null);
  });

  it("combine métabolisme, activité et séances du jour", () => {
    const result = dailyExpenditure(
      profile,
      weights,
      [
        { day: "2026-11-27", durationMin: 60 },
        { day: "2026-11-27", durationMin: null },
        { day: "2026-11-26", durationMin: 90 },
      ],
      "2026-11-27",
    );
    assert.ok(result);
    assert.equal(result.weightKg, 80);
    assertEstimate(result.bmr, { value: 1780, low: 1602, high: 1958 }); // 30 ans
    assertEstimate(result.sessions, { value: 400, low: 280, high: 480 });
    assertEstimate(result.total, { value: 2456, low: 2122.4, high: 2749.6 });
    assert.equal(result.untimedSessions, 1);
  });

  it("sans séance, la dépense des séances est nulle", () => {
    const result = dailyExpenditure(profile, weights, [], "2026-11-27");
    assert.ok(result);
    assertEstimate(result.sessions, exact(0));
  });

  it("null sans aucune pesée", () => {
    assert.equal(dailyExpenditure(profile, [], [], "2026-11-27"), null);
  });
});
