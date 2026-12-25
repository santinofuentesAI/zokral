import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { auditAntiAiSlopWeb } from "../../src/branding/audit.js";
import { buildAntiSlopLanding } from "../../src/branding/landing-builder.js";

describe("Brand Anti-AI-Slop Landing Builder", () => {
  it("builds WCAG AA editorial HTML, DESIGN.md, llms.txt and JSON-LD with zero AI-slop tells", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "zokral-landing-"));
    try {
      const res = buildAntiSlopLanding({
        businessId: "biz_taller_sur",
        brandName: "Taller Sur",
        niche: "Carpintería arquitectónica a medida",
        cityOrCountry: "San José, Costa Rica",
        headline: "Cocinas de madera sólida sin retrasos de obra",
        valueProposition:
          "Fabricación local con fecha de entrega por contrato y presupuesto desglosado.",
        offerPriceText: "Desde ₡1,450,000",
        whatsappPhone: "+50688887777",
        utmContent: "ad_editorial_01",
        tone: "editorial_studio",
        proofFacts: [
          { label: "Garantía escrita", detail: "36 meses sobre herrajes y uniones estructurales." },
          { label: "Plazo real", detail: "Instalación completa en 21 días hábiles." },
        ],
        steps: [
          { title: "Medición en sitio", detail: "Levantamiento láser sin costo oculto." },
          { title: "Despiece cerrado", detail: "Plano final y precio firmado antes de cortar." },
        ],
        outputDir: tmpDir,
      });

      assert.equal(res.status, "ready");
      assert.equal(res.anti_slop_score, 100);
      assert.deepEqual(res.detected_slop_signals, []);
      assert.equal(res.contrast_check.wcag_aa_passed, true);
      assert.ok(res.contrast_check.text_on_bg >= 4.5);
      assert.ok(res.design_contract_md.includes("DESIGN.md — Taller Sur"));
      assert.ok(res.llms_txt.includes("Desde ₡1,450,000"));
      assert.ok(res.html.includes('action="/lead"'));
      assert.ok(res.html.includes('name="utm_content" value="ad_editorial_01"'));
      assert.ok(res.html.includes("wa.me/50688887777"));
      assert.ok(fs.existsSync(path.join(tmpDir, "index.html")));
      assert.ok(fs.existsSync(path.join(tmpDir, "DESIGN.md")));
      assert.ok(fs.existsSync(path.join(tmpDir, "llms.txt")));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("rejects low-contrast palette overrides to enforce WCAG AA", () => {
    const res = buildAntiSlopLanding({
      businessId: "biz_low_contrast",
      brandName: "Studio Gris",
      niche: "Diseño",
      cityOrCountry: "CR",
      headline: "Prueba contraste",
      valueProposition: "Validación WCAG estricta.",
      proofFacts: [{ label: "Dato", detail: "Valor real." }],
      steps: [{ title: "Paso 1", detail: "Detalle." }],
      paletteOverride: {
        backgroundHex: "#e5e5e5",
        inkHex: "#cccccc",
      },
    });

    assert.equal(res.status, "invalid_contrast");
    assert.equal(res.contrast_check.wcag_aa_passed, false);
  });

  it("supports real niche archetype auto_workshop_bosch and flags dark glass + pulse-dot AI slop combo", () => {
    const bosch = buildAntiSlopLanding({
      businessId: "biz_taller_real",
      brandName: "Taller Luis Loaiza",
      niche: "Alternadores y arrancadores",
      cityOrCountry: "Costa Rica",
      headline: "Reparación de alternadores y arrancadores",
      valueProposition: "Prueba en banco antes de cambiar piezas.",
      tone: "auto_workshop_bosch",
      proofFacts: [{ label: "Prueba", detail: "En banco antes de entregar." }],
      steps: [{ title: "Revisar", detail: "Medir carga y arranque." }],
    });
    assert.equal(bosch.status, "ready");
    assert.equal(bosch.anti_slop_score, 100);

    const slop = auditAntiAiSlopWeb(
      `<style>body{background:#07080a;}.nav{backdrop-filter:blur(20px);}.pulse-dot{animation:pulse 2s infinite;}</style><h1>Test</h1>`
    );
    assert.ok(slop.detected_signals.some((s) => s.code === "SLOP_DARK_GLASS_PULSE_COMBO"));
  });
});
