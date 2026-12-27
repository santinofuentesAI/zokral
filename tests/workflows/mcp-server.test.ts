import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MarketingStore } from "../../src/workflows/store.js";
import { createMcpHandler } from "../../src/connectors/mcp/local-server.js";

describe("Local Agent-Friendly MCP Server (stdio JSON-RPC handler)", () => {
  it("handles initialize, tools/list, onboarding, CRM intake, summary, seo_geo_audit, and honest auth_required on social research", async () => {
    const store = new MarketingStore(":memory:");
    const mockSeoFetch = (async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url === "https://tiendacr.example/robots.txt") {
        return new Response("User-agent: *\nAllow: /\n", { status: 200 });
      }
      if (url === "https://tiendacr.example/sitemap.xml") {
        return new Response("<urlset></urlset>", { status: 200 });
      }
      return new Response(
        `<html><head><title>Tienda CR</title><link rel="canonical" href="https://tiendacr.example/" /></head><body><h1>Tienda CR</h1><h2>Como comprar por SINPE?</h2><p>Envios diarios en toda Costa Rica con garantia escrita, precios claros en colones y atencion inmediata por WhatsApp para pedidos locales e internacionales.</p><p>Consulte catalogo actualizado y disponibilidad por sucursal en linea sin costos ocultos.</p></body></html>`,
        { status: 200, headers: { "content-type": "text/html" } }
      );
    }) as typeof fetch;
    const handle = createMcpHandler(store, { workspaceId: "ws_1", fetchImpl: mockSeoFetch });

    const initRes = await handle({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2024-11-05", clientInfo: { name: "test", version: "1.0" } },
    });
    assert.equal(initRes?.id, 1);
    assert.ok((initRes?.result as { serverInfo?: { name: string } }).serverInfo?.name);

    const listRes = await handle({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/list",
    });
    const tools = (listRes?.result as { tools: Array<{ name: string }> }).tools;
    assert.ok(tools.some((t) => t.name === "crm_get_summary"));
    assert.ok(tools.some((t) => t.name === "social_research_public"));
    assert.ok(tools.some((t) => t.name === "seo_geo_audit"));
    assert.ok(tools.some((t) => t.name === "brand_identity_audit"));
    assert.ok(tools.some((t) => t.name === "sales_diagnose_closing"));
    assert.ok(tools.some((t) => t.name === "growth_build_strategy"));
    assert.ok(tools.some((t) => t.name === "funnel_design_client"));
    assert.ok(tools.some((t) => t.name === "funnel_audit_and_board"));
    assert.ok(tools.some((t) => t.name === "niche_value_innovation"));
    assert.ok(tools.some((t) => t.name === "talent_search_jobs_and_profiles"));
    assert.ok(tools.some((t) => t.name === "talent_rank_candidates"));
    assert.ok(tools.some((t) => t.name === "market_country_news_intel"));
    assert.ok(tools.some((t) => t.name === "business_zero_to_one_plan"));
    assert.ok(tools.some((t) => t.name === "market_country_tax_and_laws"));
    assert.ok(tools.some((t) => t.name === "business_diagnose_stage_and_subagents"));
    assert.ok(tools.some((t) => t.name === "brand_research_visual_associations"));
    assert.ok(tools.some((t) => t.name === "business_kickoff_interview"));
    assert.ok(tools.some((t) => t.name === "quote_create_interactive"));
    assert.ok(tools.some((t) => t.name === "quote_accept_and_collect"));
    assert.ok(tools.some((t) => t.name === "collections_audit_and_nudge"));
    assert.ok(tools.some((t) => t.name === "whatsapp_process_inbound"));
    assert.ok(tools.some((t) => t.name === "appointments_guard_no_shows"));
    assert.ok(tools.some((t) => t.name === "finance_reconcile_margin_watch"));
    assert.ok(tools.some((t) => t.name === "ops_run_weekly_watch"));
    assert.ok(tools.some((t) => t.name === "brand_export_production_kit"));
    assert.ok(tools.some((t) => t.name === "motion_render_collage_video"));
    assert.ok(tools.some((t) => t.name === "media_cutout_composite"));
    assert.ok(tools.some((t) => t.name === "brand_build_anti_slop_landing"));
    assert.ok(tools.some((t) => t.name === "crm_mine_reactivation_and_ltv"));
    assert.ok(tools.some((t) => t.name === "tiktok_live_process_event"));
    assert.ok(tools.some((t) => t.name === "tiktok_live_build_rtmp_pipeline"));
    assert.ok(tools.some((t) => t.name === "crm_attribute_creative_revenue"));
    assert.ok(tools.some((t) => t.name === "trailer_build_promo_studio"));
    assert.ok(tools.some((t) => t.name === "video_captions_and_silence_trim"));
    assert.ok(tools.some((t) => t.name === "booking_schedule_and_deposit"));
    assert.ok(tools.some((t) => t.name === "sales_build_pitch_deck"));
    assert.ok(tools.some((t) => t.name === "media_repurpose_five_pack"));
    assert.ok(tools.some((t) => t.name === "video_verify_rendered_mp4"));
    assert.ok(tools.some((t) => t.name === "video_hook_and_thumbnail_qa"));
    assert.ok(tools.some((t) => t.name === "growth_build_editorial_calendar"));
    assert.ok(tools.some((t) => t.name === "crm_build_human_retention_plan"));
    assert.ok(tools.some((t) => t.name === "sales_design_promo_and_gifts"));
    assert.equal(tools.length, 64);
    assert.ok(tools.some((t) => t.name === "product_reality_panel"));
    assert.ok(tools.some((t) => t.name === "product_record_real_conversation"));

    // Onboard business via MCP tool
    const onboardRes = await handle({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "business_onboard",
        arguments: {
          business_id: "biz_mcp_1",
          name: "Tienda CR",
          sector: "retail",
          country: "CR",
          timezone: "America/Costa_Rica",
          reporting_currency: "CRC",
          commercial_owner: "owner:1",
          payment_methods: ["SINPE_MOVIL"],
          objectives: ["ventas_whatsapp"],
          brand_tone: "cercano",
          offer_audience: "GAM",
          offer_problem: "precio_transparencia",
          offer_deliverable: "producto_envio",
        },
      },
    });
    assert.equal((onboardRes?.result as { isError?: boolean }).isError ?? false, false);

    // Intake lead via MCP
    const intakeRes = await handle({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: {
        name: "crm_intake_lead",
        arguments: {
          business_id: "biz_mcp_1",
          provider_lead_id: "ctwa_123",
          contact_reference: "private://c/123",
          source_ids: ["meta_ctwa"],
          consent_basis: "inbound_whatsapp",
          self_reported_attribution: "TikTok",
          idempotency_key: "k_1",
        },
      },
    });
    assert.equal((intakeRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedIntake = JSON.parse(
      (intakeRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { sla_deadline_note?: string };
    assert.ok(parsedIntake.sla_deadline_note?.includes("Speed-to-Lead"));

    // Summary via MCP reflects missing fields honestly + unanswered actions
    const summaryRes = await handle({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: {
        name: "crm_get_summary",
        arguments: { business_id: "biz_mcp_1" },
      },
    });
    const summaryText = (summaryRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? "";
    const parsedSummary = JSON.parse(summaryText) as {
      total_leads: number;
      unanswered_leads_count: number;
      missing_business_fields: string[];
      recommended_next_actions: string[];
    };
    assert.equal(parsedSummary.total_leads, 1);
    assert.equal(parsedSummary.unanswered_leads_count, 1);
    assert.ok(parsedSummary.recommended_next_actions.length >= 1);
    assert.ok(parsedSummary.missing_business_fields.includes("offer.price_basis"));

    // Invalid crm_record_sale integer argument returns explicit MCP error instead of silent NaN
    const badSaleRes = await handle({
      jsonrpc: "2.0",
      id: 501,
      method: "tools/call",
      params: {
        name: "crm_record_sale",
        arguments: {
          business_id: "biz_mcp_1",
          external_sale_key: "inv_bad",
          new_customer_status: "new",
          confirmation_basis: "crm_human_confirmed_invoice",
          currency: "CRC",
          net_revenue_minor: "not_a_number",
        },
      },
    });
    assert.equal((badSaleRes?.result as { isError?: boolean }).isError, true);

    // Missing APIFY_TOKEN -> explicit auth_required, no hallucinated profile data
    const prevToken = process.env.APIFY_TOKEN;
    delete process.env.APIFY_TOKEN;
    const socialRes = await handle({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: {
        name: "social_research_public",
        arguments: {
          business_id: "biz_mcp_1",
          platform: "instagram",
          target: "perfil_real",
        },
      },
    });
    if (prevToken !== undefined) process.env.APIFY_TOKEN = prevToken;

    const socialText = (socialRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? "";
    const parsedSocial = JSON.parse(socialText) as { status: string };
    assert.equal(parsedSocial.status, "auth_required");

    // Audit web presence via MCP tool seo_geo_audit
    const seoRes = await handle({
      jsonrpc: "2.0",
      id: 7,
      method: "tools/call",
      params: {
        name: "seo_geo_audit",
        arguments: {
          business_id: "biz_mcp_1",
          url: "https://tiendacr.example/",
          google_business_profile_url: "https://maps.google.com/?cid=99",
          gbp_has_utm_tracking: true,
        },
      },
    });
    assert.equal((seoRes?.result as { isError?: boolean }).isError ?? false, false);
    const seoText = (seoRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? "";
    const parsedSeo = JSON.parse(seoText) as { status: string; indexable: boolean };
    assert.equal(parsedSeo.status, "ok");
    assert.equal(parsedSeo.indexable, true);

    // Audit brand identity via MCP tool brand_identity_audit
    const brandRes = await handle({
      jsonrpc: "2.0",
      id: 8,
      method: "tools/call",
      params: {
        name: "brand_identity_audit",
        arguments: {
          business_id: "biz_mcp_1",
          brand_name: "Tienda CR",
          niche: "local_home_auto",
          palette_hexes: ["#FFFFFF", "#0F172A", "#F97316"],
          fonts: ["Inter"],
          has_vector_svg: true,
          works_in_monochrome: true,
          legible_at_32px: true,
          has_icon_mark_avatar: true,
        },
      },
    });
    assert.equal((brandRes?.result as { isError?: boolean }).isError ?? false, false);
    const brandText = (brandRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? "";
    const parsedBrand = JSON.parse(brandText) as { status: string; score: number };
    assert.equal(parsedBrand.status, "ok");
    assert.equal(parsedBrand.score, 100);

    // Anti-AI-Slop audit check via brand_identity_audit with html_content
    const slopBrandRes = await handle({
      jsonrpc: "2.0",
      id: 18,
      method: "tools/call",
      params: {
        name: "brand_identity_audit",
        arguments: {
          business_id: "biz_mcp_1",
          brand_name: "Tienda CR",
          niche: "local_home_auto",
          palette_hexes: ["#FFFFFF", "#0F172A", "#F97316"],
          fonts: ["Plus Jakarta Sans"],
          has_vector_svg: true,
          works_in_monochrome: true,
          legible_at_32px: true,
          has_icon_mark_avatar: true,
          html_content:
            `<span class="uppercase tracking-widest">NEXT GEN</span><h1>Potencia tu negocio al siguiente nivel ✨🚀</h1>`,
        },
      },
    });
    const parsedSlopBrand = JSON.parse(
      (slopBrandRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { slop_audit: { evaluated: boolean; detected_signals: Array<{ code: string }> } };
    assert.equal(parsedSlopBrand.slop_audit.evaluated, true);
    assert.ok(parsedSlopBrand.slop_audit.detected_signals.length >= 2);

    // Research visual references & collective memory associations via MCP
    const visualResearchRes = await handle({
      jsonrpc: "2.0",
      id: 19,
      method: "tools/call",
      params: {
        name: "brand_research_visual_associations",
        arguments: {
          business_id: "biz_mcp_1",
          brand_name: "Tienda CR",
          niche: "local_home_auto",
          concept_keywords: ["taller", "herramienta"],
          competitor_urls: ["https://tiendacr.example/"],
        },
      },
    });
    assert.equal((visualResearchRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedVisual = JSON.parse(
      (visualResearchRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as {
      resolved_niche: string;
      collective_memory_map: {
        saturated_cliches_to_avoid: string[];
        non_generic_logo_directions: unknown[];
      };
      curated_search_portals: unknown[];
    };
    assert.equal(parsedVisual.resolved_niche, "local_home_auto");
    assert.ok(parsedVisual.collective_memory_map.saturated_cliches_to_avoid.length >= 2);
    assert.ok(parsedVisual.collective_memory_map.non_generic_logo_directions.length >= 1);
    assert.ok(parsedVisual.curated_search_portals.length >= 4);

    // Kickoff interview via MCP inspects live mocked web + generates pending questions
    const kickoffRes = await handle({
      jsonrpc: "2.0",
      id: 20,
      method: "tools/call",
      params: {
        name: "business_kickoff_interview",
        arguments: {
          business_id: "biz_mcp_kickoff",
          business_name: "Tienda CR",
          website_url: "https://tiendacr.example/",
          country_code: "CR",
          niche: "ecommerce",
        },
      },
    });
    assert.equal((kickoffRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedKickoff = JSON.parse(
      (kickoffRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as {
      status: string;
      web_discovery: { website_access_status: string };
      interview_questions: Array<{ field_key: string }>;
    };
    assert.equal(parsedKickoff.web_discovery.website_access_status, "accessible");
    assert.ok(
      parsedKickoff.interview_questions.some((q) => q.field_key === "price_and_variable_cost")
    );

    // Diagnose closing pipeline and build growth strategy via MCP
    const closingRes = await handle({
      jsonrpc: "2.0",
      id: 9,
      method: "tools/call",
      params: {
        name: "sales_diagnose_closing",
        arguments: { business_id: "biz_mcp_1" },
      },
    });
    assert.equal((closingRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedClosing = JSON.parse(
      (closingRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { valid_unique_leads: number };
    assert.equal(parsedClosing.valid_unique_leads, 1);

    const strategyRes = await handle({
      jsonrpc: "2.0",
      id: 10,
      method: "tools/call",
      params: {
        name: "growth_build_strategy",
        arguments: { business_id: "biz_mcp_1", demand_profile: "local_recurring_service" },
      },
    });
    assert.equal((strategyRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedStrategy = JSON.parse(
      (strategyRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { status: string; ready_for_paid_scale: boolean };
    assert.equal(parsedStrategy.status, "missing_critical_economics");
    assert.equal(parsedStrategy.ready_for_paid_scale, false);

    // Design and audit client sales funnel via MCP
    const funnelDesignRes = await handle({
      jsonrpc: "2.0",
      id: 11,
      method: "tools/call",
      params: {
        name: "funnel_design_client",
        arguments: { business_id: "biz_mcp_1" },
      },
    });
    assert.equal((funnelDesignRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedFunnelDesign = JSON.parse(
      (funnelDesignRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { status: string; stages: unknown[] };
    assert.equal(parsedFunnelDesign.status, "ready");
    assert.equal(parsedFunnelDesign.stages.length, 5);

    const funnelAuditRes = await handle({
      jsonrpc: "2.0",
      id: 12,
      method: "tools/call",
      params: {
        name: "funnel_audit_and_board",
        arguments: { business_id: "biz_mcp_1" },
      },
    });
    assert.equal((funnelAuditRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedFunnelAudit = JSON.parse(
      (funnelAuditRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { status: string; funnel_board: Array<{ count: number }> };
    assert.equal(parsedFunnelAudit.status, "ok");
    assert.equal(
      parsedFunnelAudit.funnel_board.reduce((acc, c) => acc + c.count, 0),
      1
    );

    // Niche opportunity & ERRC value innovation via MCP
    const innovRes = await handle({
      jsonrpc: "2.0",
      id: 13,
      method: "tools/call",
      params: {
        name: "niche_value_innovation",
        arguments: {
          business_id: "biz_mcp_1",
          target_sub_niche: "Compradores locales",
          outcomes: [
            {
              outcome_id: "o_fast",
              job_step: "entrega",
              desired_outcome: "Recibir el pedido el mismo dia sin cargos sorpresa",
              importance: 9,
              current_satisfaction: 3,
              evidence_source: "reviews_and_reddit",
            },
          ],
          errc: {
            eliminate: ["Costos ocultos de envio"],
            reduce: ["Pasos de checkout"],
            raise: ["Claridad de entrega"],
            create: ["Garantia entrega puntual"],
          },
          proposed_winning_value_hook: "Envio claro el mismo dia en la GAM",
        },
      },
    });
    assert.equal((innovRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedInnov = JSON.parse(
      (innovRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { winning_value_thesis: { top_underserved_outcomes: Array<{ opportunity_score: number }> } };
    assert.equal(parsedInnov.winning_value_thesis.top_underserved_outcomes[0]?.opportunity_score, 15);

    // Talent search (offline auth_required for LinkedIn when APIFY_TOKEN absent) via MCP
    const prevApifyToken = process.env.APIFY_TOKEN;
    delete process.env.APIFY_TOKEN;
    try {
      const talentSearchRes = await handle({
        jsonrpc: "2.0",
        id: 14,
        method: "tools/call",
        params: {
          name: "talent_search_jobs_and_profiles",
          arguments: {
            business_id: "biz_mcp_1",
            query: "closer b2b",
            sources: ["linkedin_jobs"],
          },
        },
      });
      assert.equal((talentSearchRes?.result as { isError?: boolean }).isError ?? false, false);
      const parsedTalentSearch = JSON.parse(
        (talentSearchRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
      ) as { status: string };
      assert.equal(parsedTalentSearch.status, "auth_required");
    } finally {
      if (prevApifyToken !== undefined) process.env.APIFY_TOKEN = prevApifyToken;
    }

    // Talent candidate ranking via MCP
    const rankRes = await handle({
      jsonrpc: "2.0",
      id: 15,
      method: "tools/call",
      params: {
        name: "talent_rank_candidates",
        arguments: {
          business_id: "biz_mcp_1",
          role_title: "Closer WhatsApp",
          must_have_skills: ["SPIN", "CRM"],
          candidates: [
            {
              candidate_id: "c1",
              full_name: "Carlos Ruiz",
              source: "linkedin_profiles",
              skills: ["SPIN", "CRM"],
              years_experience: 3,
              evidence_links: ["https://portfolio.example.com/carlos"],
            },
          ],
        },
      },
    });
    assert.equal((rankRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedRank = JSON.parse(
      (rankRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { status: string; ranked_candidates: Array<{ tier: string }> };
    assert.equal(parsedRank.status, "ok");
    assert.equal(parsedRank.ranked_candidates[0]?.tier, "A_strong_match");

    // Country market intelligence (curated catalog offline) via MCP
    const marketRes = await handle({
      jsonrpc: "2.0",
      id: 16,
      method: "tools/call",
      params: {
        name: "market_country_news_intel",
        arguments: {
          business_id: "biz_mcp_1",
          country_code: "MX",
          fetch_live: false,
        },
      },
    });
    assert.equal((marketRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedMarket = JSON.parse(
      (marketRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as {
      status: string;
      recommended_search_queries: string[];
      country_catalog: { country_code: string; recommended_business_media: Array<{ name: string }> };
    };
    assert.equal(parsedMarket.status, "ok");
    assert.equal(parsedMarket.country_catalog.country_code, "MX");
    assert.ok(parsedMarket.country_catalog.recommended_business_media.length >= 2);
    assert.ok(parsedMarket.recommended_search_queries.length >= 2);

    // Zero-to-one business planner via MCP
    const launchRes = await handle({
      jsonrpc: "2.0",
      id: 17,
      method: "tools/call",
      params: {
        name: "business_zero_to_one_plan",
        arguments: {
          business_name: "Clinica Demo PA",
          niche: "Salud dental",
          country_code: "PA",
          currency: "USD",
          target_audience: "Profesionales en Ciudad de Panama",
          pain_statement: "Cotizaciones lentas y sin transparencia",
          promise_statement: "Diagnostico en 24h con plan cerrado",
          price_per_unit_minor: 50000,
          variable_cost_per_unit_minor: 20000,
          monthly_fixed_cost_minor: 150000,
          monthly_profit_goal_minor: 300000,
        },
      },
    });
    assert.equal((launchRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedLaunch = JSON.parse(
      (launchRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as {
      unit_economics: {
        monthly_break_even_units: number | null;
        break_even_scenarios: { units_for_monthly_profit_goal: number | null };
        good_better_best_pricing_draft: { status: string; best_anchor_minor: number | null };
      };
    };
    assert.equal(parsedLaunch.unit_economics.monthly_break_even_units, 5);
    assert.equal(parsedLaunch.unit_economics.break_even_scenarios.units_for_monthly_profit_goal, 15);
    assert.equal(parsedLaunch.unit_economics.good_better_best_pricing_draft.status, "computed");
    assert.equal(parsedLaunch.unit_economics.good_better_best_pricing_draft.best_anchor_minor, 75000);

    // Country tax and law portals lookup via MCP (TRIBU-CR for Costa Rica)
    const taxRes = await handle({
      jsonrpc: "2.0",
      id: 19,
      method: "tools/call",
      params: {
        name: "market_country_tax_and_laws",
        arguments: {
          business_id: "biz_mcp_1",
          country_code: "CR",
          business_niche: "Clinica dental privada",
          fetch_live: false,
        },
      },
    });
    assert.equal((taxRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedTax = JSON.parse(
      (taxRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as {
      status: string;
      tax_and_legal_portals: Array<{ domain: string }>;
      niche_specific_checks: string[];
    };
    assert.equal(parsedTax.status, "ok");
    assert.ok(parsedTax.tax_and_legal_portals.some((p) => p.domain === "ovitribucr.hacienda.go.cr"));
    assert.ok(parsedTax.niche_specific_checks.some((c) => c.includes("Ministerio de Salud")));

    // Business lifecycle stage diagnosis + ready-to-use subagents via MCP
    const stageRes = await handle({
      jsonrpc: "2.0",
      id: 20,
      method: "tools/call",
      params: {
        name: "business_diagnose_stage_and_subagents",
        arguments: {
          business_id: "biz_mcp_1",
        },
      },
    });
    assert.equal((stageRes?.result as { isError?: boolean }).isError ?? false, false);
    const parsedStage = JSON.parse(
      (stageRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as {
      current_stage: { stage_id: string; confidence: string };
      stage_roadmap: Array<{ stage_id: string }>;
      ready_to_use_subagents: Array<{ subagent_id: string }>;
    };
    assert.equal(parsedStage.current_stage.confidence, "verified_from_sqlite");
    assert.equal(parsedStage.stage_roadmap.length, 6);
    assert.equal(parsedStage.ready_to_use_subagents.length, 7);

    // High-WTP Revenue Ops MCP call checks: WhatsApp inbound -> Quote -> Margin Watch -> Brand Kit
    const waMcpRes = await handle({
      jsonrpc: "2.0",
      id: 21,
      method: "tools/call",
      params: {
        name: "whatsapp_process_inbound",
        arguments: {
          business_id: "biz_mcp_1",
          from_phone_or_ref: "+50688881111",
          message_text: "Cuánto cuesta y tienen cita hoy?",
          ctwa_clid: "clid_mcp_1",
        },
      },
    });
    assert.equal((waMcpRes?.result as { isError?: boolean }).isError ?? false, false);

    const quoteMcpRes = await handle({
      jsonrpc: "2.0",
      id: 22,
      method: "tools/call",
      params: {
        name: "quote_create_interactive",
        arguments: {
          business_id: "biz_mcp_1",
          country_code: "CR",
          base_price_minor: 2500000,
        },
      },
    });
    const parsedQuoteMcp = JSON.parse(
      (quoteMcpRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { status: string; tiers: unknown[] };
    assert.equal(parsedQuoteMcp.status, "ready");
    assert.equal(parsedQuoteMcp.tiers.length, 3);

    const kitMcpRes = await handle({
      jsonrpc: "2.0",
      id: 23,
      method: "tools/call",
      params: {
        name: "brand_export_production_kit",
        arguments: {
          brand_name: "Zokral Studio",
          write_to_disk: false,
        },
      },
    });
    const parsedKitMcp = JSON.parse(
      (kitMcpRes?.result as { content: Array<{ text: string }> }).content[0]?.text ?? ""
    ) as { status: string; files: { tokens_css: string | null } };
    assert.equal(parsedKitMcp.status, "ready");
    assert.ok(parsedKitMcp.files.tokens_css?.includes("--brand-surface-60"));

    store.close();
  });

  it("exposes valid non-contradictory ToolAnnotations on all 64 tools and runs end-to-end over real stdio JSON-RPC", async () => {
    const serverEntry = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../../src/connectors/mcp/local-server.js"
    );

    const child = spawn(process.execPath, [serverEntry], {
      env: { ...process.env, SQLITE_DB_PATH: ":memory:", WORKSPACE_ID: "ws_stdio_e2e" },
      stdio: ["pipe", "pipe", "pipe"],
    });

    const lines: string[] = [];
    let stderrOut = "";
    child.stderr.on("data", (chunk) => {
      stderrOut += String(chunk);
    });

    const responses = await new Promise<Array<Record<string, unknown>>>((resolve, reject) => {
      const timeout = setTimeout(() => {
        child.kill();
        reject(new Error(`Timeout waiting for MCP stdio responses. stderr: ${stderrOut}`));
      }, 5000);

      let buffer = "";
      child.stdout.on("data", (chunk) => {
        buffer += String(chunk);
        const split = buffer.split("\n");
        buffer = split.pop() ?? "";
        for (const l of split) {
          if (l.trim()) lines.push(l.trim());
        }
        if (lines.length >= 3) {
          clearTimeout(timeout);
          child.stdin.end();
          resolve(lines.map((l) => JSON.parse(l) as Record<string, unknown>));
        }
      });

      child.on("error", (err) => {
        clearTimeout(timeout);
        reject(err);
      });

      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" }) + "\n");
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }) + "\n");
      child.stdin.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: 3,
          method: "tools/call",
          params: {
            name: "business_diagnose_stage_and_subagents",
            arguments: { country_code: "CR", niche: "Cafeteria" },
          },
        }) + "\n"
      );
    });

    assert.equal(responses.length, 3);
    const listPayload = (responses[1]?.result as {
      tools: Array<{
        name: string;
        annotations?: {
          title: string;
          readOnlyHint: boolean;
          destructiveHint: boolean;
          idempotentHint: boolean;
          openWorldHint: boolean;
        };
      }>;
    }).tools;

    assert.equal(listPayload.length, 64);
    for (const tool of listPayload) {
      assert.ok(tool.annotations, `Tool ${tool.name} missing MCP ToolAnnotations`);
      assert.ok(tool.annotations.title.length > 3);
      assert.equal(typeof tool.annotations.readOnlyHint, "boolean");
      assert.equal(typeof tool.annotations.destructiveHint, "boolean");
      assert.equal(typeof tool.annotations.idempotentHint, "boolean");
      assert.equal(typeof tool.annotations.openWorldHint, "boolean");
      assert.ok(
        !(tool.annotations.readOnlyHint && tool.annotations.destructiveHint),
        `Contradictory annotations on ${tool.name}`
      );
    }

    const stageText =
      (responses[2]?.result as { content: Array<{ text: string }> }).content[0]?.text ?? "";
    const parsedStage = JSON.parse(stageText) as { current_stage: { stage_id: string } };
    assert.equal(parsedStage.current_stage.stage_id, "stage_0_idea_and_validation");
  });
});
