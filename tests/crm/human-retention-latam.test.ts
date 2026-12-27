import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Business, Lead, Offer, Sale } from "../../src/contracts/index.js";
import {
  buildHumanRetentionPlanLatam,
  detectRoboticToneFlags,
} from "../../src/crm/human-retention-latam.js";
import { MarketingStore } from "../../src/workflows/store.js";

describe("LATAM Human Retention Plan (Anti-Bot)", () => {
  it("detects robotic bot phrasing and generates clean culturally adapted voseo_cr rituals with real repeat metrics", () => {
    const store = new MarketingStore(":memory:");
    try {
      const ts = new Date().toISOString();
      const biz: Business = {
        id: "biz_taller",
        business_id: "biz_taller",
        workspace_id: "ws_latam",
        schema_version: "1.0",
        created_at: ts,
        updated_at: ts,
        created_by: "owner",
        name: "Taller Luis Loaiza",
        sector: "Automotriz",
        country: "CR",
        timezone: "America/Costa_Rica",
        reporting_currency: "CRC",
        commercial_owner: "Luis Loaiza",
        capacity: {},
        objectives: ["Retener clientes locales"],
        sales_cycle: {},
        missing_fields: [],
      };
      const offer: Offer = {
        id: "off_taller",
        workspace_id: "ws_latam",
        business_id: "biz_taller",
        schema_version: "1.0",
        created_at: ts,
        updated_at: ts,
        created_by: "owner",
        audience: "Conductores",
        problem: "Alternador sin carga",
        deliverable: "reparación de alternador",
        price_basis: { amount_minor: 5500000, currency: "CRC", scale: 2 },
        variable_cost_basis: null,
        eligibility: [],
        proof_ids: [],
        availability: "L-S",
        approval_status: "approved",
      };
      const lead: Lead = {
        id: "lead_repeat",
        workspace_id: "ws_latam",
        business_id: "biz_taller",
        schema_version: "1.0",
        created_at: ts,
        updated_at: ts,
        created_by: "crm",
        provider_lead_id: null,
        contact_reference: "ct_1",
        received_at: ts,
        source_ids: ["whatsapp"],
        campaign_ids: [],
        consent_basis: "opt_in",
        dedup_status: "unique",
        qualification_status: "won",
        owner: "Luis",
      };
      const sale1: Sale = {
        id: "sale_r1",
        workspace_id: "ws_latam",
        business_id: "biz_taller",
        schema_version: "1.0",
        created_at: ts,
        updated_at: ts,
        created_by: "crm",
        lead_ids: ["lead_repeat"],
        external_sale_key: "inv_r1",
        new_customer_status: "new",
        confirmed_at: ts,
        confirmation_basis: "crm_human_confirmed_invoice",
        net_revenue: { amount_minor: 5500000, currency: "CRC", scale: 2 },
        variable_cost: null,
        refunds: { amount_minor: 0, currency: "CRC", scale: 2 },
        attribution_records: [],
      };
      const sale2: Sale = { ...sale1, id: "sale_r2", external_sale_key: "inv_r2", new_customer_status: "returning" };

      store.saveEntity("ws_latam", "biz_taller", "O01_Business", biz);
      store.saveEntity("ws_latam", "biz_taller", "O03_Offer", offer);
      store.saveEntity("ws_latam", "biz_taller", "O24_Lead", lead);
      store.saveEntity("ws_latam", "biz_taller", "O26_Sale", sale1);
      store.saveEntity("ws_latam", "biz_taller", "O26_Sale", sale2);

      const plan = buildHumanRetentionPlanLatam(store, {
        workspaceId: "ws_latam",
        businessId: "biz_taller",
        loyaltyPerkText: "revisión de batería sin costo al volver",
      });

      assert.equal(plan.status, "ready");
      assert.equal(plan.speech_register, "voseo_cr");
      assert.equal(plan.rituals.length, 6);
      assert.equal(plan.anti_bot_audit.all_messages_human_clean, true);
      assert.equal(plan.retention_metrics.unique_buying_leads, 1);
      assert.equal(plan.retention_metrics.repeat_buying_leads, 1);
      assert.equal(plan.retention_metrics.repeat_rate, 1);
      assert.ok(plan.rituals[0]?.message_template.includes("Luis Loaiza"));

      const badFlags = detectRoboticToneFlags(
        "Estimado usuario, su ticket ha sido generado. No responda a este mensaje. Aprovecha esta increíble oferta exclusiva."
      );
      assert.ok(badFlags.length >= 3);
    } finally {
      store.close();
    }
  });
});
