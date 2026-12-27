import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { designPromoAndGiftsEconomics } from "../../src/sales/promo-and-gifts-economics.js";

describe("Promo Discounts & Low-Cost Retention Gifts Economics", () => {
  it("computes exact volume lift for a 10% discount on 30% margin (+50%) and approves low-cost landed gift", () => {
    const res = designPromoAndGiftsEconomics({
      unitPrice: 100,
      unitVariableCost: 70,
      currency: "USD",
      proposedDiscountPercent: 10,
      niche: "auto_workshop",
      giftCandidate: {
        itemName: "Funda RFID llave / llavero metálico",
        unitCost: 1.2,
        shippingPerUnit: 0.4,
        importTaxPercent: 15,
        packagingAndQrCost: 0.3,
      },
    });

    assert.equal(res.status, "ready");
    assert.equal(res.unit_economics.gross_margin_percent, 30);
    assert.equal(res.discount_math.required_volume_lift_percent, 50);
    assert.equal(res.gift_evaluation.evaluated, true);
    assert.equal(res.gift_evaluation.verdict, "safe_high_roi");
    assert.ok((res.gift_evaluation.landed_cost_per_unit ?? 0) < 2.5);
    assert.ok(res.niche_gift_ideas.length >= 2);
  });

  it("refuses to recommend discounts when price or cost is missing (G04) and flags margin-destroying discounts", () => {
    const missing = designPromoAndGiftsEconomics({
      unitPrice: 100,
      unitVariableCost: null,
      niche: "clinic_dental",
    });
    assert.equal(missing.status, "missing_economics");
    assert.equal(missing.discount_math.max_conservative_discount_percent, null);

    const fatal = designPromoAndGiftsEconomics({
      unitPrice: 100,
      unitVariableCost: 80,
      proposedDiscountPercent: 25,
    });
    assert.equal(fatal.discount_math.destroys_margin, true);
    assert.equal(fatal.discount_math.required_volume_lift_percent, null);
  });
});
