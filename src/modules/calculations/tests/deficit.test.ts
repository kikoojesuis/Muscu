import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { dayDeficit, periodDeficit, summarizeDeficits } from "../deficit.ts";
import { exact, withRelativeMargin } from "../estimate.ts";
import { estimatedFatLoss, KCAL_PER_KG_FAT } from "../fat.ts";
import { assertClose, assertEstimate } from "./helpers.ts";

const expenditure = withRelativeMargin(2500, 0.1); // 2 250 à 2 750 kcal
const everyDay = () => expenditure;

describe("déficit du jour", () => {
  it("dépense − apport", () => {
    assertEstimate(dayDeficit(expenditure, 2000), { value: 500, low: 250, high: 750 });
  });

  it("négatif en cas de surplus", () => {
    assertEstimate(dayDeficit(exact(2500), 3000), exact(-500));
  });
});

describe("déficit cumulé", () => {
  const intakes = [
    { day: "2026-11-20", calories: 1200 },
    { day: "2026-11-20", calories: 800 }, // même jour : additionné
    { day: "2026-11-22", calories: 2500 },
    { day: "2026-11-26", calories: 3000 },
    { day: "2026-10-01", calories: 100 }, // hors période
  ];

  it("ne compte que les jours avec des repas saisis", () => {
    const period = periodDeficit("2026-11-20", "2026-11-26", intakes, everyDay);
    assert.equal(period.totalDays, 7);
    assert.equal(period.loggedDays, 3);
    // 500 + 0 − 500
    assertEstimate(period.deficit, { value: 0, low: -750, high: 750 });
  });

  it("ignore un jour sans dépense calculable (aucune pesée)", () => {
    const period = periodDeficit("2026-11-20", "2026-11-26", intakes, (day) => (day === "2026-11-22" ? null : expenditure));
    assert.equal(period.loggedDays, 2);
    assertClose(period.deficit.value, 0);
  });

  it("refuse une période inversée", () => {
    assert.throws(() => periodDeficit("2026-11-27", "2026-11-20", intakes, everyDay), RangeError);
  });

  it("semaine et mois = jours complets, aujourd'hui à part", () => {
    const summary = summarizeDeficits(
      "2026-11-27",
      [...intakes, { day: "2026-11-27", calories: 600 }, { day: "2026-10-28", calories: 2000 }],
      everyDay,
    );
    assert.ok(summary.today);
    assert.equal(summary.today.intake, 600);
    assertClose(summary.today.deficit.value, 1900);
    assert.deepEqual([summary.week.from, summary.week.to], ["2026-11-20", "2026-11-26"]);
    assert.equal(summary.week.loggedDays, 3);
    assert.deepEqual([summary.month.from, summary.month.to], ["2026-10-28", "2026-11-26"]);
    assert.equal(summary.month.totalDays, 30);
    assert.equal(summary.month.loggedDays, 4);
    assertClose(summary.month.deficit.value, 500);
  });

  it("aujourd'hui sans repas : déficit = dépense entière ; sans pesée : null", () => {
    assertClose(summarizeDeficits("2026-11-27", [], everyDay).today?.deficit.value ?? Number.NaN, 2500);
    assert.equal(summarizeDeficits("2026-11-27", [], () => null).today, null);
  });
});

describe("perte de gras estimée (déficit ÷ 7 700)", () => {
  it("7 700 kcal de déficit = 1 kg", () => {
    assert.equal(KCAL_PER_KG_FAT, 7700);
    assertEstimate(estimatedFatLoss(exact(7700)), exact(1));
  });

  it("propage la marge du déficit", () => {
    assertEstimate(estimatedFatLoss({ value: 3850, low: 2310, high: 5390 }), { value: 0.5, low: 0.3, high: 0.7 });
  });

  it("un surplus donne une prise (valeur négative)", () => {
    assertEstimate(estimatedFatLoss(exact(-1540)), exact(-0.2));
  });

  it("le déficit cumulé d'une période donne sa perte de gras", () => {
    const period = periodDeficit("2026-11-01", "2026-11-07", [
      { day: "2026-11-01", calories: 1730 },
      { day: "2026-11-02", calories: 1730 },
    ], () => exact(2500));
    assertClose(period.fatLossKg.value, (2 * 770) / 7700);
  });
});
