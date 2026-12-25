import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { Business, Offer, Sale } from "../../src/contracts/index.js";
import { buildVerifiedPitchDeck } from "../../src/sales/pitch-deck-builder.js";
import { MarketingStore } from "../../src/workflows/store.js";

describe("Verified Pitch Deck Builder (HTML/PDF + MD)", () => {
  it("builds 8-slide deck strictly from SQLite O01/O03/O26 excluding synthetic sales", () => {
    const store = new MarketingStore(":memory:");
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "zokral-deck-"));
    try {
      const ts = new Date().toISOString();
      const biz: Business = {
        id: "biz_deck",
        business_id: "biz_deck",
        workspace_id: "ws_deck",
        schema_version: "1.0",
        created_at: ts,
        updated_at: ts,
        created_by: "owner",
        name: "Taller Eléctrico Luis Loaiza",
        sector: "Automotriz",
        country: "CR",
        timezone: "America/Costa_Rica",
        reporting_currency: "CRC",
        commercial_owner: "Luis Loaiza",
        capacity: {},
        objectives: ["Aumentar citas verificadas"],
        sales_cycle: {},
        missing_fields: ["horario"],
      };
      const offer: Offer = {
        id: "off_deck",
        workspace_id: "ws_deck",
        business_id: "biz_deck",
        schema_version: "1.0",
        created_at: ts,
        updated_at: ts,
        created_by: "owner",
        audience: "Dueños de autos y flotillas",
        problem: "Fallos de carga y arranque",
        deliverable: "Diagnóstico y reparación en banco",
        price_basis: { amount_minor: 4500000, currency: "CRC", scale: 2 },
        variable_cost_basis: { amount_minor: 1500000, currency: "CRC", scale: 2 },
        eligibility: ["cita previa"],
        proof_ids: [],
        availability: "L-S",
        approval_status: "approved",
      };
      const sale: Sale = {
        id: "sale_deck_real",
        workspace_id: "ws_deck",
        business_id: "biz_deck",
        schema_version: "1.0",
        created_at: ts,
        updated_at: ts,
        created_by: "crm",
        lead_ids: ["lead_1"],
        external_sale_key: "inv_001",
        new_customer_status: "new",
        confirmed_at: ts,
        confirmation_basis: "crm_human_confirmed_invoice",
        net_revenue: { amount_minor: 4500000, currency: "CRC", scale: 2 },
        variable_cost: null,
        refunds: { amount_minor: 0, currency: "CRC", scale: 2 },
        attribution_records: [],
      };
      store.saveEntity("ws_deck", "biz_deck", "O01_Business", biz);
      store.saveEntity("ws_deck", "biz_deck", "O03_Offer", offer);
      store.saveEntity("ws_deck", "biz_deck", "O26_Sale", sale);

      const res = buildVerifiedPitchDeck(store, {
        workspaceId: "ws_deck",
        businessId: "biz_deck",
        audienceType: "b2b_client",
        outputDir: tmpDir,
      });

      assert.equal(res.status, "ready");
      assert.equal(res.slides.length, 8);
      assert.ok(res.markdown.includes("45,000 CRC"));
      assert.ok(res.printable_html.includes("@media print"));
      assert.ok(res.written_files.html_path && fs.existsSync(res.written_files.html_path));
      assert.ok(res.written_files.markdown_path && fs.existsSync(res.written_files.markdown_path));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
      store.close();
    }
  });
});
