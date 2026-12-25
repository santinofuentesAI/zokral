import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { repurposeIntoFivePack } from "../../src/media/content-repurposer.js";

describe("Content Repurposer (1 Topic -> 5 Pieces with UTMs)", () => {
  it("generates reel, 4:5 ad, 5-slide carousel, email and WhatsApp with distinct utm_content tags", () => {
    const res = repurposeIntoFivePack({
      brandName: "Taller Luis Loaiza",
      topicTitle: "Alternador vs Batería",
      hookLine: "No cambies batería sin medir esto",
      corePoints: [
        "Mide voltaje encendido entre 13.8 y 14.4 V",
        "Un clic seco suele ser solenoide o carbones",
        "Pide prueba en banco antes de comprar unidad",
      ],
      ctaLine: "Agenda tu revisión esta semana",
      offerPriceText: "Revisión desde ₡10,000",
    });

    assert.equal(res.status, "ready");
    assert.equal(res.pieces.carousel_5_slides.slides.length, 5);
    const utms = new Set([
      res.pieces.reel_9x16_script.utm_content,
      res.pieces.feed_ad_4x5.utm_content,
      res.pieces.carousel_5_slides.utm_content,
      res.pieces.email_direct_response.utm_content,
      res.pieces.whatsapp_broadcast.utm_content,
    ]);
    assert.equal(utms.size, 5);
    assert.ok(res.pieces.whatsapp_broadcast.message.includes("₡10,000"));
  });
});
