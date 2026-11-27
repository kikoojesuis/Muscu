import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { addDays } from "../days.ts";
import { projectWeight, REACHED_TOLERANCE_KG, targetEta } from "../projection.ts";
import { linearRegression, tQuantile975 } from "../regression.ts";
import { movingAverage } from "../trend.ts";
import { assertClose } from "./helpers.ts";

const TODAY = "2026-11-27";
/** Pesées tous les `step` jours sur `days` jours jusqu'à aujourd'hui, selon f(x) avec x ≤ 0. */
function series(days: number, step: number, f: (x: number) => number) {
  const points = [];
  for (let x = -days + 1; x <= 0; x += step) points.push({ day: addDays(TODAY, x), weightKg: f(x) });
  return points;
}

describe("tendance du poids (moyenne glissante)", () => {
  it("moyenne des pesées des 7 derniers jours calendaires", () => {
    const trend = movingAverage([
      { day: "2026-11-21", weightKg: 81 },
      { day: "2026-11-20", weightKg: 80 },
      { day: "2026-11-27", weightKg: 82 },
    ]);
    assert.deepEqual(
      trend.map((p) => p.day),
      ["2026-11-20", "2026-11-21", "2026-11-27"],
    );
    assert.equal(trend[0].trendKg, 80);
    assert.equal(trend[1].trendKg, 80.5);
    // le 27 : fenêtre du 21 au 27, le 20 en sort
    assert.equal(trend[2].trendKg, 81.5);
    assert.equal(trend[2].samples, 2);
  });

  it("lisse les variations quotidiennes", () => {
    const zigzag = series(14, 1, (x) => 80 + (x % 2 === 0 ? 0.5 : -0.5));
    const last = movingAverage(zigzag).at(-1);
    assert.ok(last);
    assert.ok(Math.abs(last.trendKg - 80) < 0.1);
  });

  it("refuse une fenêtre invalide", () => {
    assert.throws(() => movingAverage([], 0), RangeError);
  });
});

describe("régression linéaire", () => {
  it("retrouve une droite exacte", () => {
    const fit = linearRegression([0, 1, 2, 3], [10, 12, 14, 16]);
    assert.ok(fit);
    assertClose(fit.slope, 2);
    assertClose(fit.intercept, 10);
    assertClose(fit.residualSE, 0);
  });

  it("null si x ne varie pas ou trop peu de points", () => {
    assert.equal(linearRegression([1, 1, 1], [1, 2, 3]), null);
    assert.equal(linearRegression([1], [1]), null);
  });

  it("quantiles de Student à 95 %", () => {
    assert.equal(tQuantile975(1), 12.706);
    assert.equal(tQuantile975(10), 2.228);
    assertClose(tQuantile975(60), 2.0, 0.005);
    assertClose(tQuantile975(10_000), 1.96, 0.001);
  });
});

describe("projection linéaire du poids", () => {
  it("prolonge une perte régulière de 0,1 kg/jour", () => {
    const projection = projectWeight(
      series(28, 2, (x) => 80 + -0.1 * x),
      { today: TODAY, horizonDays: 30 },
    );
    assert.ok(projection);
    assertClose(projection.currentKg, 80);
    assertClose(projection.slopeKgPerWeek.value, -0.7);
    assert.equal(projection.horizonDay, "2026-12-27");
    assertClose(projection.weightAtHorizon.value, 77);
    // données parfaites : aucune incertitude
    assertClose(projection.weightAtHorizon.high - projection.weightAtHorizon.low, 0);
  });

  it("donne un intervalle qui s'élargit avec l'horizon quand les pesées fluctuent", () => {
    const noisy = series(28, 1, (x) => 80 - 0.05 * x + (Math.abs(x) % 3 === 0 ? 0.4 : -0.2));
    const near = projectWeight(noisy, { today: TODAY, horizonDays: 7 });
    const far = projectWeight(noisy, { today: TODAY, horizonDays: 60 });
    assert.ok(near && far);
    const width = (p: typeof near) => p.weightAtHorizon.high - p.weightAtHorizon.low;
    assert.ok(width(near) > 0);
    assert.ok(width(far) > width(near));
    assert.ok(near.weightAtHorizon.low < near.weightAtHorizon.value && near.weightAtHorizon.value < near.weightAtHorizon.high);
    assert.ok(near.slopeKgPerWeek.low < near.slopeKgPerWeek.value);
  });

  it("n'utilise que les pesées de la fenêtre récente", () => {
    const old = [{ day: "2026-01-01", weightKg: 120 }];
    const recent = series(21, 3, (x) => 80 + -0.1 * x);
    const projection = projectWeight([...old, ...recent], { today: TODAY, windowDays: 28 });
    assert.ok(projection);
    assert.equal(projection.points, recent.length);
    assertClose(projection.currentKg, 80);
  });

  it("null avec moins de 3 pesées ou moins de 7 jours d'écart", () => {
    assert.equal(projectWeight(series(28, 14, () => 80), { today: TODAY }), null); // 2 pesées
    assert.equal(projectWeight(series(5, 1, () => 80), { today: TODAY }), null); // 4 jours
    assert.equal(projectWeight([], { today: TODAY }), null);
  });

  it("ignore les pesées futures", () => {
    const future = [{ day: "2026-12-10", weightKg: 50 }];
    const projection = projectWeight([...series(28, 2, (x) => 80 + -0.1 * x), ...future], { today: TODAY });
    assert.ok(projection);
    assertClose(projection.currentKg, 80);
  });
});

describe("date d'atteinte de l'objectif", () => {
  it("à 0,1 kg/jour, 75 kg depuis 80 kg en 50 jours", () => {
    const eta = targetEta(TODAY, 80, { value: -0.1, low: -0.125, high: -0.05 }, 75);
    assert.equal(eta.status, "on_track");
    assert.ok(eta.status === "on_track");
    assert.equal(eta.day, addDays(TODAY, 50));
    assert.equal(eta.earliest, addDays(TODAY, 40)); // pente la plus rapide
    assert.equal(eta.latest, addDays(TODAY, 100)); // pente la plus lente
  });

  it("fonctionne aussi pour une prise de poids", () => {
    const eta = targetEta(TODAY, 70, { value: 0.05, low: 0.025, high: 0.1 }, 72);
    assert.ok(eta.status === "on_track");
    assert.equal(eta.day, addDays(TODAY, 40));
    assert.equal(eta.earliest, addDays(TODAY, 20));
    assert.equal(eta.latest, addDays(TODAY, 80));
  });

  it("pas de date au plus tard si la pente peut être nulle", () => {
    const eta = targetEta(TODAY, 80, { value: -0.05, low: -0.1, high: 0.01 }, 75);
    assert.ok(eta.status === "on_track");
    assert.equal(eta.latest, null);
  });

  it("objectif atteint ou tendance dans le mauvais sens", () => {
    assert.equal(targetEta(TODAY, 75 + REACHED_TOLERANCE_KG / 2, { value: -0.1, low: -0.1, high: -0.1 }, 75).status, "reached");
    assert.equal(targetEta(TODAY, 80, { value: 0.05, low: 0, high: 0.1 }, 75).status, "away");
    assert.equal(targetEta(TODAY, 80, { value: 0, low: 0, high: 0 }, 75).status, "away");
  });

  it("intégrée à la projection quand un objectif est donné", () => {
    const projection = projectWeight(series(28, 2, (x) => 80 + -0.1 * x), { today: TODAY, targetKg: 75 });
    assert.ok(projection?.target?.status === "on_track");
    assert.equal(projection.target.day, addDays(TODAY, 50));
    assert.equal(projectWeight(series(28, 2, () => 80), { today: TODAY })?.target, null);
  });
});
