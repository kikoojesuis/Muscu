import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { add, exact, halfWidth, scale, subtract, withAbsoluteMargin, withRelativeMargin } from "../estimate.ts";
import { addDays, dayNumber, daysBetween } from "../days.ts";
import { assertEstimate } from "./helpers.ts";

describe("estimations (intervalles)", () => {
  it("applique une marge relative", () => {
    assertEstimate(withRelativeMargin(2000, 0.1), { value: 2000, low: 1800, high: 2200 });
    assertEstimate(withRelativeMargin(-500, 0.1), { value: -500, low: -550, high: -450 });
  });

  it("applique une marge absolue", () => {
    assertEstimate(withAbsoluteMargin(80, -1.5), { value: 80, low: 78.5, high: 81.5 });
  });

  it("additionne les bornes", () => {
    assertEstimate(add({ value: 10, low: 8, high: 12 }, { value: 5, low: 4, high: 7 }), { value: 15, low: 12, high: 19 });
    assertEstimate(add(), exact(0));
  });

  it("soustrait en croisant les bornes (pire cas)", () => {
    assertEstimate(subtract({ value: 2000, low: 1800, high: 2200 }, exact(1500)), { value: 500, low: 300, high: 700 });
    assertEstimate(subtract(exact(0), { value: 10, low: 8, high: 12 }), { value: -10, low: -12, high: -8 });
  });

  it("multiplie, et inverse les bornes pour un facteur négatif", () => {
    assertEstimate(scale({ value: 10, low: 8, high: 12 }, 2), { value: 20, low: 16, high: 24 });
    assertEstimate(scale({ value: 10, low: 8, high: 12 }, -1), { value: -10, low: -12, high: -8 });
  });

  it("donne la demi-largeur (le ±)", () => {
    assert.equal(halfWidth({ value: 10, low: 8, high: 12 }), 2);
  });
});

describe("jours", () => {
  it("compte les jours sans effet d'heure d'été", () => {
    assert.equal(daysBetween("2026-03-28", "2026-03-30"), 2); // passage à l'heure d'été le 29
    assert.equal(daysBetween("2026-11-27", "2026-11-20"), -7);
  });

  it("ajoute des jours en changeant de mois et d'année", () => {
    assert.equal(addDays("2026-12-30", 3), "2027-01-02");
    assert.equal(addDays("2028-03-01", -1), "2028-02-29");
  });

  it("refuse une date invalide", () => {
    assert.throws(() => dayNumber("2026-02-30"), RangeError);
    assert.throws(() => dayNumber("27/11/2026"), RangeError);
  });
});
