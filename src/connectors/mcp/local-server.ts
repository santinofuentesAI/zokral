import readline from "node:readline";
import path from "node:path";
import { AsyncLocalStorage } from "node:async_hooks";
import { fileURLToPath } from "node:url";
import { redactLeadForAgent } from "../../crm/contact-token.js";
import { suspendedRecommendationTexts } from "../../knowledge/rule-guard.js";
import { gateSpendTool } from "../../policies/tool-gate.js";
import { buildCompetitorPublicFootprint } from "../../market/competitor-footprint.js";
import { buildAdLayoutSpec } from "../../media/ad-layout-spec.js";
import { buildColorLogo } from "../../branding/logo-vector.js";
import {
  recordRealConversation,
  runProductRealityPanel,
} from "../../validation/reality-panel.js";
import { recordToolLedger } from "../../workflows/run-ledger.js";
import { onboardBusiness } from "../../business/onboarding.js";
import { AgentCrm } from "../../crm/agent-crm.js";
import { Business, Sale, Lead, CostEntry } from "../../contracts/index.js";
import { MarketingStore } from "../../workflows/store.js";
import { fetchApifySocialResearch, SocialPlatform } from "../apify/research.js";
import { fetchPublicVideoOembed } from "../social/public-oembed.js";
import { fetchMetaAccountInsights } from "../meta/read.js";
import { calculateExperimentEconomics } from "../../metrics/economics.js";
import { auditWebPresence } from "../../seo/audit.js";
import { auditBrandIdentity, BrandNiche } from "../../branding/audit.js";
import { researchBrandVisualAssociations } from "../../branding/visual-research.js";
import {
  buildGrowthStrategyBlueprint,
  DemandProfile,
  diagnoseClosingPipeline,
} from "../../sales/closing-and-strategy.js";
import {
  auditClientSalesFunnel,
  buildClientFunnelArchitecture,
  FunnelArchetype,
} from "../../sales/client-funnel.js";
import {
  buildValueInnovationBlueprint,
  ErrcMatrixInput,
  NicheOutcomeInput,
} from "../../strategy/niche-innovation.js";
import {
  CandidateProfileInput,
  evaluateAndRankCandidates,
  searchPublicJobBoards,
  TalentJobBoardSource,
} from "../../talent/recruiting.js";
import {
  buildRecommendedMarketQueries,
  COUNTRY_MARKET_SOURCES,
  fetchCountryMarketNews,
  lookupCountryTaxAndLaws,
  SupportedCountryCode,
} from "../../market/country-intelligence.js";
import { buildZeroToOneLaunchPlan } from "../../business/zero-to-one.js";
import { diagnoseBusinessStageAndRouting } from "../../business/stage-diagnosis.js";
import { runBusinessKickoffInterview } from "../../business/kickoff.js";
import {
  auditReceivablesAndCollections,
  buildInteractiveQuote,
  collectVerifiedQuotePayment,
} from "../../sales/quote-to-cash.js";
import {
  guardAppointmentNoShows,
  processWhatsappInbound,
} from "../../crm/whatsapp-intake.js";
import {
  ReconcileExpenseLineInput,
  reconcileBusinessMarginAndRunway,
  runZokralOpsWatch,
} from "../../metrics/margin-and-ops-guard.js";
import { exportBrandProductionKit } from "../../branding/kit-exporter.js";
import {
  handleTwilioInboundVoice,
  sendTwilioMessage,
} from "../twilio/voice-and-messaging.js";
import {
  parseMultimodalReceiptOrVoiceNote,
  processStripeWebhookEvent,
} from "../webhooks/live-events.js";
import { reconcileBankCsvAndProcurement } from "../../metrics/bank-and-procurement.js";
import {
  buildAndValidateMetaDraftPaused,
  dispatchMetaDraftToGraphPaused,
  sendMetaCapiVerifiedPurchase,
} from "../meta/ads-execution-and-capi.js";
import { buildExecutableMediaPipeline } from "../../media/render-pipeline.js";
import {
  AdCanvasFormat,
  AdRankingItem,
  ProAdStyleArchetype,
  renderProAdDesignStudio,
} from "../../media/ad-design-studio.js";
import {
  CollageMotionScreenInput,
  MotionPalettePreset,
  buildAndRenderCollageMotion,
} from "../../media/motion-engine.js";
import {
  buildEmployeeOnboardingSop,
  CustomerReviewEntryInput,
  EmployeeRoleTemplate,
  mineReviewsAndChurnSignals,
} from "../../sales/reviews-and-churn.js";
import { CreativeBrief, nowUtc } from "../../contracts/index.js";
import { ViralityPlanInput } from "../../media/hyperframes-spec.js";
import { CutoutBackgroundMode, runProCutoutComposite } from "../../media/cutout-service.js";
import { buildAntiSlopLanding, LandingTone } from "../../branding/landing-builder.js";
import { mineDatabaseReactivationAndLtv } from "../../crm/database-reactivation.js";
import {
  buildTikTokLiveRtmpPipeline,
  processTikTokLiveCommerceEvent,
  TikTokLiveEventType,
} from "../tiktok/live-commerce.js";
import {
  attributeCreativeRevenue,
  registerCreativeAssetForAttribution,
} from "../../media/creative-attribution.js";
import {
  buildTrailerStudioBlueprint,
  TrailerArchetype,
  TrailerFormat,
} from "../../media/trailer-studio.js";
import {
  buildCaptionsAndSilenceTrim,
  SilenceWindow,
  TranscriptSegment,
} from "../../media/caption-and-trim.js";
import {
  LocalDepositMethod,
  scheduleBookingWithDeposit,
} from "../../crm/booking-and-deposit.js";
import { buildVerifiedPitchDeck } from "../../sales/pitch-deck-builder.js";
import { repurposeIntoFivePack } from "../../media/content-repurposer.js";
import { verifyRenderedVideoWithFfprobe } from "../../media/video-qa-verifier.js";
import { buildVideoHooksAndPackaging } from "../../media/youtube-and-hooks.js";
import { buildEditorialCalendar30Days } from "../../media/editorial-calendar.js";
import {
  buildHumanRetentionPlanLatam,
  LatamSpeechRegister,
} from "../../crm/human-retention-latam.js";
import {
  designPromoAndGiftsEconomics,
  PromoGiftNiche,
} from "../../sales/promo-and-gifts-economics.js";

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

const RAW_MCP_TOOLS = [
  {
    name: "business_onboard",
    description: "Registra un negocio, marca y oferta inicial preservando campos faltantes sin inventar cifras (G04).",
    inputSchema: {
      type: "object",
      required: ["business_id", "name", "sector", "country", "timezone", "reporting_currency", "commercial_owner", "objectives", "brand_tone", "offer_audience", "offer_problem", "offer_deliverable"],
      properties: {
        business_id: { type: "string" },
        name: { type: "string" },
        sector: { type: "string" },
        country: { type: "string" },
        timezone: { type: "string" },
        reporting_currency: { type: "string" },
        commercial_owner: { type: "string" },
        weekly_leads_capacity: { type: ["number", "null"] },
        response_sla_minutes: { type: ["number", "null"] },
        payment_methods: { type: "array", items: { type: "string" } },
        objectives: { type: "array", items: { type: "string" } },
        typical_sales_cycle_days: { type: ["number", "null"] },
        website_url: { type: ["string", "null"] },
        google_business_profile_url: { type: ["string", "null"] },
        brand_tone: { type: "string" },
        palette: { type: "array", items: { type: "string" } },
        offer_audience: { type: "string" },
        offer_problem: { type: "string" },
        offer_deliverable: { type: "string" },
        price_amount_minor: { type: ["number", "null"] },
        variable_cost_amount_minor: { type: ["number", "null"] },
      },
    },
  },
  {
    name: "crm_get_summary",
    description: "Devuelve resumen del CRM propio aislado por business_id sin exponer PII cruda ni inventar datos faltantes.",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: { business_id: { type: "string" } },
    },
  },
  {
    name: "crm_intake_lead",
    description: "Registra un lead de forma idempotente (AT08) con fuente (p. ej. meta_ctwa, google_search, google_business_profile, chatgpt_search, perplexity, social_organic), consent_basis y atribución auto-reportada opcional.",
    inputSchema: {
      type: "object",
      required: ["business_id", "contact_reference", "source_ids", "consent_basis", "idempotency_key"],
      properties: {
        business_id: { type: "string" },
        provider_lead_id: { type: ["string", "null"] },
        contact_reference: { type: "string" },
        source_ids: { type: "array", items: { type: "string" } },
        campaign_ids: { type: "array", items: { type: "string" } },
        consent_basis: { type: "string" },
        self_reported_attribution: { type: ["string", "null"] },
        idempotency_key: { type: "string" },
      },
    },
  },
  {
    name: "crm_transition_lead",
    description: "Actualiza estado comercial de un lead con evidencia real e idempotencia.",
    inputSchema: {
      type: "object",
      required: ["business_id", "lead_id", "new_status", "evidence_reference", "idempotency_key"],
      properties: {
        business_id: { type: "string" },
        lead_id: { type: "string" },
        new_status: { type: "string" },
        evidence_reference: { type: "string" },
        idempotency_key: { type: "string" },
        qualification_notes: { type: "object" },
      },
    },
  },
  {
    name: "crm_record_sale",
    description: "Registra una venta confirmada (O26); rechaza inferencias de chat sin comprobante verificable (AT18).",
    inputSchema: {
      type: "object",
      required: ["business_id", "lead_ids", "external_sale_key", "new_customer_status", "confirmation_basis", "net_revenue_minor", "currency"],
      properties: {
        business_id: { type: "string" },
        lead_ids: { type: "array", items: { type: "string" } },
        external_sale_key: { type: "string" },
        new_customer_status: { type: "string" },
        confirmation_basis: { type: "string" },
        net_revenue_minor: { type: "number" },
        variable_cost_minor: { type: ["number", "null"] },
        refunds_minor: { type: "number" },
        currency: { type: "string" },
      },
    },
  },
  {
    name: "social_research_public",
    description: "Consulta perfiles públicos, likes/posts o anuncios en Instagram, TikTok, Facebook o Meta Ad Library (Apify) o metadatos públicos YouTube/TikTok (oEmbed). Devuelve auth_required o content_unavailable si no hay acceso.",
    inputSchema: {
      type: "object",
      required: ["platform", "target"],
      properties: {
        business_id: { type: ["string", "null"] },
        platform: { type: "string", enum: ["instagram", "tiktok", "facebook", "meta_ad_library", "youtube_oembed", "tiktok_oembed"] },
        target: { type: "string" },
        max_items: { type: "number" },
      },
    },
  },
  {
    name: "meta_read_insights",
    description: "Lee insights de Meta Ads en modo solo-lectura sin modificar campañas ni presupuestos (P2).",
    inputSchema: {
      type: "object",
      required: ["account_id"],
      properties: {
        account_id: { type: "string" },
        date_preset: { type: "string" },
      },
    },
  },
  {
    name: "metrics_evaluate_economics",
    description: "Calcula CPQL, CAC, contribución y retorno observado (ET01..ET06) para un business_id sin inventar denominadores ni mezclar monedas.",
    inputSchema: {
      type: "object",
      required: ["business_id", "currency"],
      properties: {
        business_id: { type: "string" },
        currency: { type: "string" },
        scale: { type: "number" },
        cohort_mature: { type: "boolean" },
        window_label: { type: "string" },
      },
    },
  },
  {
    name: "seo_geo_audit",
    description: "Audita una URL pública para SEO técnico, AEO, GEO (ChatGPT OAI-SearchBot, Bing, PerplexityBot, Google AI Overviews) y checklist de Google Business Profile sin inventar métricas (G02/G04/G12).",
    inputSchema: {
      type: "object",
      required: ["url"],
      properties: {
        business_id: { type: ["string", "null"] },
        url: { type: "string" },
        google_business_profile_url: { type: ["string", "null"] },
        gbp_has_utm_tracking: { type: ["boolean", "null"] },
        search_console_verified: { type: ["boolean", "null"] },
        bing_webmaster_verified: { type: ["boolean", "null"] },
        check_llms_txt: { type: "boolean" },
      },
    },
  },
  {
    name: "brand_identity_audit",
    description: "Audita identidad visual profesional: contraste WCAG 2.1 de paleta, logo SVG/monocromo/micro-escala, Distinctive Brand Assets y referentes por nicho reconocible (Lote 07).",
    inputSchema: {
      type: "object",
      required: ["brand_name", "niche", "palette_hexes"],
      properties: {
        business_id: { type: ["string", "null"] },
        brand_name: { type: "string" },
        niche: {
          type: "string",
          enum: [
            "healthcare_clinics",
            "finance_legal_b2b",
            "food_gastronomy",
            "fitness_sports",
            "beauty_luxury",
            "tech_saas",
            "local_home_auto",
            "education_coaching",
          ],
        },
        palette_hexes: { type: "array", items: { type: "string" } },
        fonts: { type: "array", items: { type: "string" } },
        svg_content: { type: ["string", "null"] },
        has_vector_svg: { type: ["boolean", "null"] },
        works_in_monochrome: { type: ["boolean", "null"] },
        legible_at_32px: { type: ["boolean", "null"] },
        has_icon_mark_avatar: { type: ["boolean", "null"] },
        website_url: { type: ["string", "null"] },
        html_content: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "brand_research_visual_associations",
    description:
      "Busca imágenes reales en internet (Openverse CC + Wikimedia Commons fotos/SVGs), asociaciones cognitivas del día a día (Datamuse + mapa de memoria colectiva), metáforas no genéricas para logos, colores con contraste WCAG y saturación visual de competidores (Lote 07/11).",
    inputSchema: {
      type: "object",
      required: ["brand_name", "niche", "concept_keywords"],
      properties: {
        business_id: { type: ["string", "null"] },
        brand_name: { type: "string" },
        niche: { type: "string" },
        concept_keywords: { type: "array", items: { type: "string" } },
        brand_personality: { type: ["string", "null"] },
        country_or_culture: { type: ["string", "null"] },
        competitor_urls: { type: "array", items: { type: "string" } },
        max_images_per_query: { type: "number" },
      },
    },
  },
  {
    name: "sales_diagnose_closing",
    description: "Audita el embudo real del CRM por business_id: Speed-to-Lead (p50/p90 y % <=5 min), conversión etapa por etapa, cotizaciones estancadas y cuellos de botella de cierre (Lote 08).",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        stale_quote_hours: { type: "number" },
        stale_received_minutes: { type: "number" },
      },
    },
  },
  {
    name: "growth_build_strategy",
    description: "Genera blueprint estratégico completo (matemática inversa margen/CAC máximo, canales, oferta Good-Better-Best, closing SPIN, retención/GBP y entregabilidad email SPF/DKIM/DMARC) sin inventar datos faltantes (G04, Lote 08).",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        demand_profile: {
          type: "string",
          enum: [
            "urgent_existing_demand",
            "considered_high_ticket",
            "visual_impulse_discovery",
            "local_recurring_service",
          ],
        },
        target_monthly_sales: { type: ["number", "null"] },
        target_cac_share_of_margin: { type: "number" },
        email_monthly_volume_estimate: { type: ["number", "null"] },
      },
    },
  },
  {
    name: "funnel_design_client",
    description: "Diseña la arquitectura de embudo de ventas de 5 etapas (TOF -> MOF -> BOF -> Closing -> Retención) adaptada al arquetipo, oferta y capacidad del cliente (whatsapp_direct_ctwa, landing_vsl_call, lead_form_to_appointment, ecommerce_self_serve).",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        archetype: {
          type: "string",
          enum: [
            "whatsapp_direct_ctwa",
            "landing_vsl_call",
            "lead_form_to_appointment",
            "ecommerce_self_serve",
          ],
        },
      },
    },
  },
  {
    name: "funnel_audit_and_board",
    description: "Audita el embudo real de ventas de un cliente por business_id: fugas paso a paso, tablero Kanban sin PII cruda, rendimiento por fuente (Meta/Google/GBP/ChatGPT/Social) y acciones de reparación.",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        archetype: {
          type: "string",
          enum: [
            "whatsapp_direct_ctwa",
            "landing_vsl_call",
            "lead_form_to_appointment",
            "ecommerce_self_serve",
          ],
        },
        stale_quote_hours: { type: "number" },
        cohort_mature: { type: "boolean" },
        appointment_reminders_enabled: { type: ["boolean", "null"] },
        price_visible_before_inbox: { type: ["boolean", "null"] },
      },
    },
  },
  {
    name: "niche_value_innovation",
    description: "Evalúa oportunidades de nicho con fórmula ODI (Importance + max(Importance - Satisfaction, 0)) + Matriz ERRC (Blue Ocean) y genera un borrador de experimento O15 con riesgo acotado (Lote 09).",
    inputSchema: {
      type: "object",
      required: ["business_id", "target_sub_niche", "outcomes", "errc", "proposed_winning_value_hook"],
      properties: {
        business_id: { type: "string" },
        target_sub_niche: { type: "string" },
        outcomes: { type: "array", items: { type: "object" } },
        errc: {
          type: "object",
          properties: {
            eliminate: { type: "array", items: { type: "string" } },
            reduce: { type: "array", items: { type: "string" } },
            raise: { type: "array", items: { type: "string" } },
            create: { type: "array", items: { type: "string" } },
          },
        },
        proposed_winning_value_hook: { type: "string" },
        explicit_experiment_budget_minor: { type: ["number", "null"] },
        save_experiment_draft: { type: "boolean" },
      },
    },
  },
  {
    name: "talent_search_jobs_and_profiles",
    description:
      "Busca talento, vacantes y señales salariales/demanda laboral en bolsas públicas sin API key (Remotive, Arbeitnow, Greenhouse, Lever) y LinkedIn/Indeed/Computrabajo vía Apify cuando APIFY_TOKEN está configurado (devuelve auth_required sin bypass si falta token). Sanitiza texto externo (G12) y deduplica KnowledgeSource (KT05).",
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        business_id: { type: ["string", "null"] },
        query: { type: "string" },
        country_code: { type: ["string", "null"] },
        location: { type: ["string", "null"] },
        sources: {
          type: "array",
          items: {
            type: "string",
            enum: [
              "remotive",
              "arbeitnow",
              "greenhouse",
              "lever",
              "linkedin_jobs",
              "linkedin_profiles",
              "indeed",
              "computrabajo",
            ],
          },
        },
        greenhouse_slugs: { type: "array", items: { type: "string" } },
        lever_slugs: { type: "array", items: { type: "string" } },
        limit_per_source: { type: "number" },
        exclude_keywords: { type: "array", items: { type: "string" } },
      },
    },
  },
  {
    name: "talent_rank_candidates",
    description:
      "Evalúa y rankea candidatos por evidencia (rúbrica 0-100: must-have skills, nice-to-have, experiencia declarada sin inventar null, portafolio público y ubicación/idioma), generando preguntas estructuradas y prueba práctica (MC-107 / Schmidt & Hunter).",
    inputSchema: {
      type: "object",
      required: ["role_title", "must_have_skills", "candidates"],
      properties: {
        business_id: { type: ["string", "null"] },
        role_title: { type: "string" },
        must_have_skills: { type: "array", items: { type: "string" } },
        nice_to_have_skills: { type: "array", items: { type: "string" } },
        min_years_experience: { type: ["number", "null"] },
        target_country: { type: ["string", "null"] },
        target_languages: { type: "array", items: { type: "string" } },
        work_sample_task: { type: ["string", "null"] },
        candidates: { type: "array", items: { type: "object" } },
      },
    },
  },
  {
    name: "market_country_news_intel",
    description:
      "Devuelve el catálogo curado de medios económicos, diarios de negocio, estadísticas oficiales y entidades regulatorias por país (CR, MX, AR, PA, CO, CL, ES, US) y opcionalmente consulta noticias recientes en vivo vía Google News RSS / feeds autorizados con protección SSRF y sanitización G12.",
    inputSchema: {
      type: "object",
      required: ["country_code"],
      properties: {
        business_id: { type: ["string", "null"] },
        country_code: {
          type: "string",
          enum: ["CR", "MX", "AR", "PA", "CO", "CL", "ES", "US"],
        },
        query: { type: ["string", "null"] },
        fetch_live: { type: "boolean" },
        custom_rss_urls: { type: "array", items: { type: "string" } },
        limit: { type: "number" },
      },
    },
  },
  {
    name: "business_zero_to_one_plan",
    description:
      "Planificador para montar negocios desde 0 por país: calcula contribución unitaria y punto de equilibrio mensual sin inventar costos (null + missing_reason), entrega checklist de validación (Mom Test + fuentes país), medios de pago locales, hoja de contratación temprana y plan Semana 1-4 (con opción de persistir Business/Offer).",
    inputSchema: {
      type: "object",
      required: [
        "business_name",
        "niche",
        "country_code",
        "currency",
        "target_audience",
        "pain_statement",
        "promise_statement",
      ],
      properties: {
        business_id: { type: "string" },
        business_name: { type: "string" },
        niche: { type: "string" },
        country_code: {
          type: "string",
          enum: ["CR", "MX", "AR", "PA", "CO", "CL", "ES", "US"],
        },
        currency: { type: "string" },
        primary_channel: {
          type: "string",
          enum: ["whatsapp", "web_form", "dm", "call", "in_person"],
        },
        target_audience: { type: "string" },
        pain_statement: { type: "string" },
        promise_statement: { type: "string" },
        price_per_unit_minor: { type: ["number", "null"] },
        variable_cost_per_unit_minor: { type: ["number", "null"] },
        monthly_fixed_cost_minor: { type: ["number", "null"] },
        estimated_cac_minor: { type: ["number", "null"] },
        monthly_profit_goal_minor: { type: ["number", "null"] },
        first_hiring_roles: { type: "array", items: { type: "string" } },
        persist_business_and_offer: { type: "boolean" },
      },
    },
  },
  {
    name: "market_country_tax_and_laws",
    description:
      "Consulta portales tributarios y legales oficiales por país (CR: TRIBU-CR / OVi Hacienda / SCIJ / CCSS; MX: SAT / DOF / IMSS; AR: ARCA / Boletín Oficial; PA: DGI e-Tax / PanamáEmprende; CO: DIAN / RUES; CL: SII / Ley Chile; ES: AEAT / BOE; US: IRS / SBA), devuelve obligaciones iniciales, chequeos por nicho (salud, alimentos, ecommerce, servicios, construcción) y opcionalmente inspecciona el portal público o avisos RSS oficiales con guardia SSRF y G12.",
    inputSchema: {
      type: "object",
      required: ["country_code", "business_niche"],
      properties: {
        business_id: { type: ["string", "null"] },
        country_code: {
          type: "string",
          enum: ["CR", "MX", "AR", "PA", "CO", "CL", "ES", "US"],
        },
        business_niche: { type: "string" },
        topic: { type: ["string", "null"] },
        fetch_live: { type: "boolean" },
        target_portal_url: { type: ["string", "null"] },
        limit: { type: "number" },
      },
    },
  },
  {
    name: "competitor_public_footprint",
    description:
      "Huella pública de un competidor: la página que tú pasas y los portales oficiales para abrirlos tú. No lee Hacienda de otra persona ni inventa ventas, empleados ni gasto en anuncios.",
    inputSchema: {
      type: "object",
      properties: {
        business_id: { type: "string" },
        country_code: { type: "string", enum: ["CR", "MX", "AR", "PA", "CO", "CL", "ES", "US"] },
        competitor_name: { type: "string" },
        website_url: { type: ["string", "null"] },
      },
      required: ["business_id", "country_code", "competitor_name"],
    },
  },
  {
    name: "color_logo_svg",
    description:
      "Propuesta de wordmark en SVG. El nombre es el logo, en una tipografía OFL que se puede usar para vender. Rechaza un ícono dentro de un círculo y no pega el logo sobre una foto. No es el logo aprobado del negocio.",
    inputSchema: {
      type: "object",
      properties: {
        business_id: { type: "string" },
        name: { type: "string" },
        place: { type: ["string", "null"] },
        type_pair: {
          type: "string",
          enum: ["fraunces_source", "newsreader_source", "oswald_source", "source_serif_source"],
        },
        price_line: { type: ["string", "null"] },
        paper: { type: ["string", "null"] },
        ink: { type: ["string", "null"] },
        accent: { type: ["string", "null"] },
        symbol_svg: { type: ["string", "null"] },
      },
      required: ["business_id", "name", "type_pair"],
    },
  },
  {
    name: "ad_layout_spec",
    description:
      "Borrador de anuncio en dos capas: la foto sin letras y el texto, logo y precio en posiciones fijas. No genera la imagen y no publica.",
    inputSchema: {
      type: "object",
      properties: {
        business_id: { type: "string" },
        product_name: { type: "string" },
        who_buys: { type: "string" },
        price_minor: { type: ["number", "null"] },
        currency_name: { type: "string" },
        proof_you_can_show: { type: ["string", "null"] },
      },
      required: ["business_id", "product_name", "who_buys"],
    },
  },
  {
    name: "product_reality_panel",
    description:
      "Ensayo de 5 perfiles (adaptado de MiroFish) más la cuenta de cuántas ventas hacen falta para no perder dinero. El ensayo es hipótesis. La decisión solo cambia con los números que escribe el dueño o con conversaciones reales sobre lo que la gente ya hizo. No publica anuncios.",
    inputSchema: {
      type: "object",
      properties: {
        business_id: { type: "string" },
        business_name: { type: "string" },
        what_you_sell: { type: "string" },
        who_buys: { type: "string" },
        problem: { type: "string" },
        country_code: { type: "string", enum: ["CR", "MX", "AR", "PA", "CO", "CL", "ES", "US"] },
        price_minor: { type: ["number", "null"] },
        cost_minor: { type: ["number", "null"] },
        fixed_monthly_minor: { type: ["number", "null"] },
      },
      required: ["business_id", "business_name", "what_you_sell", "who_buys", "problem", "country_code"],
    },
  },
  {
    name: "product_record_real_conversation",
    description:
      "Guarda una conversación real. Solo cuenta si describe lo que la persona ya hizo o ya pagó. 'Me compraría' no cuenta. Después recalcula el panel.",
    inputSchema: {
      type: "object",
      properties: {
        business_id: { type: "string" },
        business_name: { type: "string" },
        what_you_sell: { type: "string" },
        who_buys: { type: "string" },
        problem: { type: "string" },
        country_code: { type: "string" },
        price_minor: { type: ["number", "null"] },
        cost_minor: { type: ["number", "null"] },
        fixed_monthly_minor: { type: ["number", "null"] },
        who_they_are: { type: "string" },
        what_they_already_do: { type: "string" },
        quote_about_the_past: { type: "string" },
        paid_last_time_minor: { type: ["number", "null"] },
        happened_in_last_30_days: { type: "boolean" },
      },
      required: [
        "business_id",
        "business_name",
        "what_you_sell",
        "who_buys",
        "problem",
        "country_code",
        "who_they_are",
        "what_they_already_do",
        "quote_about_the_past",
      ],
    },
  },
  {
    name: "business_diagnose_stage_and_subagents",
    description:
      "Diagnostica automáticamente en qué fase está el negocio (Etapa 0..5) leyendo SQLite real (o señales auto-reportadas), recomienda exactamente qué herramientas MCP usar ahora y entrega 7 subagentes especialistas listos con prompt ya rellenado.",
    inputSchema: {
      type: "object",
      properties: {
        business_id: { type: ["string", "null"] },
        business_name: { type: "string" },
        niche: { type: "string" },
        country_code: {
          type: "string",
          enum: ["CR", "MX", "AR", "PA", "CO", "CL", "ES", "US"],
        },
        has_legal_tax_setup: { type: ["boolean", "null"] },
        has_brand_and_web: { type: ["boolean", "null"] },
        has_active_traffic_or_leads: { type: ["boolean", "null"] },
        has_verified_sales: { type: ["boolean", "null"] },
        team_capacity_saturated: { type: ["boolean", "null"] },
      },
    },
  },
  {
    name: "business_kickoff_interview",
    description:
      "Punto de entrada inteligente al instalar CloseLoop en un proyecto: inspecciona manifiesto local opcional, busca e inspecciona al negocio en la web en vivo (SEO/GEO/Anti-AI-Slop/links WhatsApp y redes/DuckDuckGo), consulta leyes/impuestos del país, detecta qué falta sin inventar datos (G02/G04) y devuelve las preguntas exactas de entrevista + matriz de verificación del sistema.",
    inputSchema: {
      type: "object",
      properties: {
        business_id: { type: ["string", "null"] },
        project_path: { type: ["string", "null"] },
        business_name: { type: ["string", "null"] },
        niche: { type: ["string", "null"] },
        country_code: {
          type: ["string", "null"],
          enum: ["CR", "MX", "AR", "PA", "CO", "CL", "ES", "US", null],
        },
        reporting_currency: { type: ["string", "null"] },
        website_url: { type: ["string", "null"] },
        google_business_profile_url: { type: ["string", "null"] },
        social_handles: { type: "object" },
        competitor_urls: { type: "array", items: { type: "string" } },
        weekly_leads_capacity: { type: ["number", "null"] },
        response_sla_minutes: { type: ["number", "null"] },
        payment_methods: { type: "array", items: { type: "string" } },
        typical_sales_cycle_days: { type: ["number", "null"] },
        brand_tone: { type: ["string", "null"] },
        palette_hexes: { type: "array", items: { type: "string" } },
        offer_audience: { type: ["string", "null"] },
        offer_problem: { type: ["string", "null"] },
        offer_deliverable: { type: ["string", "null"] },
        price_amount_minor: { type: ["number", "null"] },
        variable_cost_amount_minor: { type: ["number", "null"] },
        discover_online: { type: "boolean" },
        persist_profile: { type: "boolean" },
      },
    },
  },
  {
    name: "quote_create_interactive",
    description:
      "Crea una cotización interactiva Good-Better-Best en minor units exactos con formas de pago locales (SINPE Móvil, SPEI/MSI, Yappy, PSE, Webpay, Bizum, ACH), mensaje listo para WhatsApp y HTML limpio sin inventar precios (G04).",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        lead_id: { type: ["string", "null"] },
        recipient_label: { type: ["string", "null"] },
        country_code: { type: ["string", "null"] },
        currency: { type: ["string", "null"] },
        offer_title: { type: ["string", "null"] },
        base_price_minor: { type: ["number", "null"] },
        variable_cost_minor: { type: ["number", "null"] },
        valid_days: { type: "number" },
        optional_upsell_label: { type: ["string", "null"] },
        optional_upsell_minor: { type: ["number", "null"] },
        payment_link_url: { type: ["string", "null"] },
        custom_quote_key: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "quote_accept_and_collect",
    description:
      "Convierte una cotización aceptada con comprobante verificable (factura, SINPE, transferencia o pasarela; bloquea synthetic/verbal AT18) en venta O26_Sale idempotente y pasa el lead a 'won'.",
    inputSchema: {
      type: "object",
      required: [
        "business_id",
        "lead_id",
        "external_sale_key",
        "confirmation_basis",
        "net_revenue_minor",
        "currency",
      ],
      properties: {
        business_id: { type: "string" },
        lead_id: { type: "string" },
        external_sale_key: { type: "string" },
        quote_key: { type: ["string", "null"] },
        confirmation_basis: {
          type: "string",
          enum: [
            "crm_human_confirmed_invoice",
            "payment_gateway_receipt",
            "pos_or_erp_sync",
            "signed_contract_verified",
            "synthetic_test_sale",
          ],
        },
        net_revenue_minor: { type: "number" },
        variable_cost_minor: { type: ["number", "null"] },
        currency: { type: "string" },
        new_customer_status: { type: "string", enum: ["new", "returning", "unknown"] },
        idempotency_key: { type: "string" },
      },
    },
  },
  {
    name: "collections_audit_and_nudge",
    description:
      "Audita cotizaciones enviadas y leads en 'quoted' sin cobro O26_Sale, calcula dinero en riesgo (cash at risk sin inventar precios) y entrega recordatorios de cobro en 3 etapas por WhatsApp.",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        stale_hours_threshold: { type: "number" },
      },
    },
  },
  {
    name: "whatsapp_process_inbound",
    description:
      "Procesa mensaje entrante de WhatsApp / Meta Click-to-WhatsApp (CTWA): tokeniza teléfono PII, neutraliza inyecciones G12, registra lead idempotente, detecta intención (precio/cita/comprobante/objeción) y genera respuesta honesta sin 'precio por inbox'.",
    inputSchema: {
      type: "object",
      required: ["business_id", "from_phone_or_ref", "message_text"],
      properties: {
        business_id: { type: "string" },
        from_phone_or_ref: { type: "string" },
        message_text: { type: "string" },
        message_id: { type: ["string", "null"] },
        ctwa_clid: { type: ["string", "null"] },
        utm_source: { type: ["string", "null"] },
        campaign_id: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "appointments_guard_no_shows",
    description:
      "Evalúa riesgo de inasistencia (no-show) en citas agendadas y genera recordatorios de micro-compromiso 24h y 2h por WhatsApp + plantilla post-entrega para reseña en Google Maps.",
    inputSchema: {
      type: "object",
      required: ["business_id", "appointments"],
      properties: {
        business_id: { type: "string" },
        appointments: { type: "array", items: { type: "object" } },
        google_business_profile_review_url: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "finance_reconcile_margin_watch",
    description:
      "Ingiere gastos reales O27_CostEntry de forma idempotente (ET03), concilia contribución neta tras adquisición y costos fijos, alerta compresión de margen, reserva fiscal operativa referencial y calcula runway de caja si hay saldo real (G04).",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        currency: { type: "string" },
        scale: { type: "number" },
        cohort_mature: { type: "boolean" },
        expenses_to_ingest: { type: "array", items: { type: "object" } },
        fixed_operating_monthly_minor: { type: ["number", "null"] },
        current_cash_balance_minor: { type: ["number", "null"] },
        estimated_tax_rate_pct: { type: ["number", "null"] },
      },
    },
  },
  {
    name: "ops_run_weekly_watch",
    description:
      "Ejecuta el monitor operativo de Zokral (`zokral watch`): detecta leads vencidos fuera de SLA, cotizaciones estancadas, salud económica real y (opcional) regresión SEO/GEO en vivo o noticias/impuestos del país.",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        check_website_seo_geo: { type: "boolean" },
        check_country_news: { type: "boolean" },
        stale_quote_hours: { type: "number" },
      },
    },
  },
  {
    name: "brand_export_production_kit",
    description:
      "Genera kit listo para producción (logo.svg, logo-mono.svg, tokens.css 60-30-10 WCAG y BRAND_GUIDE.md) usando tipografías comerciales OFL; rechaza contrastes débiles o rutas inseguras.",
    inputSchema: {
      type: "object",
      required: ["brand_name"],
      properties: {
        brand_name: { type: "string" },
        place: { type: ["string", "null"] },
        type_pair: { type: "string" },
        paper_hex: { type: "string" },
        ink_hex: { type: "string" },
        accent_hex: { type: "string" },
        price_line: { type: ["string", "null"] },
        symbol_svg: { type: ["string", "null"] },
        output_dir: { type: ["string", "null"] },
        write_to_disk: { type: "boolean" },
      },
    },
  },
  {
    name: "twilio_voice_inbound",
    description:
      "Atiende llamada entrante Twilio Programmable Voice: tokeniza teléfono, registra lead en CRM sin duplicar y responde con TwiML XML seguro y precio real de Oferta.",
    inputSchema: {
      type: "object",
      required: ["business_id", "from_number", "call_sid"],
      properties: {
        business_id: { type: "string" },
        from_number: { type: "string" },
        call_sid: { type: "string" },
        speech_result: { type: ["string", "null"] },
        digits: { type: ["string", "null"] },
        action_callback_url: { type: ["string", "null"] },
        language: { type: "string" },
      },
    },
  },
  {
    name: "twilio_send_message",
    description:
      "Prepara o envía SMS/WhatsApp vía Twilio con verificación anti-bloqueo Meta (plantilla contentSid fuera de ventana 24h) y auth_required explícito sin simular envíos.",
    inputSchema: {
      type: "object",
      required: ["channel", "to_number", "body"],
      properties: {
        channel: { type: "string", enum: ["whatsapp", "sms"] },
        to_number: { type: "string" },
        body: { type: "string" },
        from_number: { type: ["string", "null"] },
        within_24h_customer_window: { type: "boolean" },
        content_sid: { type: ["string", "null"] },
        send_live: { type: "boolean" },
      },
    },
  },
  {
    name: "stripe_process_webhook",
    description:
      "Verifica Stripe-Signature HMAC-SHA256, registra O26_Sale idempotente en checkout.session.completed / invoice.paid y redacta recuperación por WhatsApp en invoice.payment_failed.",
    inputSchema: {
      type: "object",
      required: ["business_id", "raw_body"],
      properties: {
        business_id: { type: "string" },
        raw_body: { type: "string" },
        signature_header: { type: ["string", "null"] },
        webhook_secret: { type: ["string", "null"] },
        lead_id: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "multimodal_parse_receipt_or_voice",
    description:
      "Extrae montos y referencias (SINPE/factura/transcripción) desde OCR o nota de voz sin inventar ni autocompletar cuando hay ambigüedad o baja confianza.",
    inputSchema: {
      type: "object",
      required: ["modality", "raw_text"],
      properties: {
        modality: { type: "string", enum: ["voice_note_transcript", "receipt_ocr_text"] },
        raw_text: { type: "string" },
        expected_currency: { type: "string" },
        ocr_confidence: { type: ["number", "null"] },
      },
    },
  },
  {
    name: "finance_reconcile_bank_csv_procurement",
    description:
      "Concilia extractos bancarios CSV contra O26_Sale y O27_CostEntry en SQLite, detecta diferencias 3-way en facturas de proveedor y alerta días de stock bajo.",
    inputSchema: {
      type: "object",
      required: ["business_id", "csv_content"],
      properties: {
        business_id: { type: "string" },
        csv_content: { type: "string" },
        currency: { type: "string" },
        purchase_order_lines: { type: "array", items: { type: "object" } },
        supplier_invoice_lines: { type: "array", items: { type: "object" } },
      },
    },
  },
  {
    name: "meta_stage_paused_campaign",
    description:
      "Genera Cascade Preview PAUSED validado contra O03_Offer (precio + costo) y opcionalmente publica campaña PAUSED en Meta Graph API v26.0 si hay política O04-O06 y token.",
    inputSchema: {
      type: "object",
      required: [
        "business_id",
        "campaign_name",
        "target_account_id",
        "objective",
        "daily_budget_minor",
        "currency",
        "creative_hooks",
      ],
      properties: {
        business_id: { type: "string" },
        campaign_name: { type: "string" },
        target_account_id: { type: "string" },
        objective: {
          type: "string",
          enum: ["OUTCOME_LEADS", "OUTCOME_SALES", "OUTCOME_MESSAGES"],
        },
        daily_budget_minor: { type: "number" },
        currency: { type: "string" },
        destination_url: { type: ["string", "null"] },
        creative_hooks: { type: "array", items: { type: "object" } },
        publish_live_paused: { type: "boolean" },
      },
    },
  },
  {
    name: "meta_capi_send_purchase",
    description:
      "Prepara o envía evento Purchase a Meta Conversions API (CAPI) estrictamente desde O26_Sale verificada y no sintética con deduplicación por external_sale_key.",
    inputSchema: {
      type: "object",
      required: ["business_id", "sale_id"],
      properties: {
        business_id: { type: "string" },
        sale_id: { type: "string" },
        dataset_id: { type: "string" },
        hashed_email: { type: ["string", "null"] },
        hashed_phone: { type: ["string", "null"] },
        send_live: { type: "boolean" },
      },
    },
  },
  {
    name: "media_build_executable_pipeline",
    description:
      "Construye overlays SVG ejecutables (1080x1080 y zona segura 9:16 1080x1920), valida HyperFrames (WeakHookError + WCAG AA) y devuelve comando ffmpeg exacto.",
    inputSchema: {
      type: "object",
      required: [
        "business_id",
        "product_name",
        "who_buys",
        "currency_name",
        "script",
        "audience",
        "cta",
        "share_trigger",
      ],
      properties: {
        business_id: { type: "string" },
        experiment_id: { type: "string" },
        offer_id: { type: "string" },
        product_name: { type: "string" },
        who_buys: { type: "string" },
        price_minor: { type: ["number", "null"] },
        currency_name: { type: "string" },
        proof_you_can_show: { type: ["string", "null"] },
        script: { type: "string" },
        audience: { type: "string" },
        cta: { type: "string" },
        prohibited_claims: { type: "array", items: { type: "string" } },
        target_platform: {
          type: "string",
          enum: ["instagram_reels", "tiktok", "youtube_shorts", "cross_platform"],
        },
        arousal_driver: {
          type: "string",
          enum: ["awe", "humor_excitement", "practical_value", "social_currency", "righteous_indignation"],
        },
        share_trigger: { type: "string" },
        watermark_free_verified: { type: "boolean" },
        zero_second_motion_verified: { type: "boolean" },
        zero_second_visual_action: { type: "string" },
        asset_ids: { type: "array", items: { type: "string" } },
        paper_hex: { type: "string" },
        ink_hex: { type: "string" },
        accent_hex: { type: "string" },
        input_video_path: { type: "string" },
        audio_path: { type: "string" },
        output_mp4_path: { type: "string" },
      },
    },
  },
  {
    name: "reviews_mine_andromeda_and_churn",
    description:
      "Analiza reseñas reales (sanitizadas G12), detecta riesgo de churn/ODI y genera ángulos distintos para Meta Andromeda alineados con H1 de landing.",
    inputSchema: {
      type: "object",
      required: ["business_id", "reviews"],
      properties: {
        business_id: { type: "string" },
        reviews: { type: "array", items: { type: "object" } },
      },
    },
  },
  {
    name: "team_build_employee_onboarding_sop",
    description:
      "Genera SOP de onboarding de 30 días, prueba de trabajo en semana 1 y KPIs operativos alineados con G01, SLA de respuesta y comprobantes AT18.",
    inputSchema: {
      type: "object",
      required: ["business_id", "role"],
      properties: {
        business_id: { type: "string" },
        role: {
          type: "string",
          enum: ["whatsapp_agent", "sales_closer", "operations_delivery", "marketing_operator"],
        },
        response_sla_minutes: { type: ["number", "null"] },
      },
    },
  },
  {
    name: "ad_design_studio_render",
    description:
      "Motor Anti-AI-Slop multi-capa (CreatiPoster + OpenDesign + Takumi/SVG->PNG) con 14 arquetipos profesionales (dark_gourmet, organic_split_arrow, ranking_best_sellers, organic_promo_frame, retail_high_contrast, editorial_prestige, iconic_minimal_metaphor, cgi_splash_hero, split_portrait_brand_block, depth_watermark_hero, vintage_midcentury, editorial_collage, viral_hook_bold, mixed_media_doodle), colisiones reales, fuentes OFL empaquetadas, grano 35mm y prompt fotográfico limpio de 7 componentes.",
    inputSchema: {
      type: "object",
      required: ["archetype", "headline"],
      properties: {
        archetype: {
          type: "string",
          enum: [
            "dark_gourmet",
            "organic_split_arrow",
            "ranking_best_sellers",
            "organic_promo_frame",
            "retail_high_contrast",
            "editorial_prestige",
            "iconic_minimal_metaphor",
            "cgi_splash_hero",
            "split_portrait_brand_block",
            "depth_watermark_hero",
            "vintage_midcentury",
            "editorial_collage",
            "viral_hook_bold",
            "mixed_media_doodle",
          ],
        },
        format: { type: "string", enum: ["4:5", "1:1", "9:16", "16:9"] },
        brand_name: { type: ["string", "null"] },
        eyebrow: { type: ["string", "null"] },
        headline: { type: "string" },
        subheadline: { type: ["string", "null"] },
        price_text: { type: ["string", "null"] },
        price_subtext: { type: ["string", "null"] },
        badge_text: { type: ["string", "null"] },
        cta_text: { type: ["string", "null"] },
        contact_line: { type: ["string", "null"] },
        address_line: { type: ["string", "null"] },
        social_handle: { type: ["string", "null"] },
        hero_image_uri: { type: ["string", "null"] },
        ranking_items: { type: "array", items: { type: "object" } },
        palette_override: { type: "object" },
        grain_strength: { type: ["number", "null"] },
        output_svg_path: { type: ["string", "null"] },
        output_png_path: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "motion_render_collage_video",
    description:
      "Motor Collage Editorial / Smooth 9:16 @ 60fps: valida contraste WCAG AA en 6 presets o paleta personalizada libre, genera hoja de revisión QA visual, aplica 4 capas Z parallax + stagger por carácter + física frena(x, 9.5) + SFX alineados por pico y exporta MP4 con audio a -1.5 dBFS.",
    inputSchema: {
      type: "object",
      required: ["title", "output_dir", "screens"],
      properties: {
        title: { type: "string" },
        preset: {
          type: "string",
          enum: [
            "editorial_green",
            "crimson_alert",
            "cobalt_finance",
            "terracotta_luxury",
            "indigo_tech",
            "teal_clinic",
          ],
        },
        palette_override: { type: "object" },
        clave_font: { type: "string", enum: ["Instrument Serif", "Anton", "Playfair Display"] },
        chico_font: { type: "string", enum: ["Inter", "Poppins", "Montserrat"] },
        chico_size_px: { type: ["number", "null"] },
        clave_max_size_px: { type: ["number", "null"] },
        fps: { type: "number", enum: [30, 60] },
        voice_audio_path: { type: ["string", "null"] },
        output_dir: { type: "string" },
        run_qa_now: { type: "boolean" },
        render_video: { type: "boolean" },
        screens: { type: "array", items: { type: "object" } },
      },
    },
  },
  {
    name: "media_cutout_composite",
    description:
      "Recorte y compositing pro en capas: Trimap, matting vectorial sin halos blancos, descontaminación de rebote, luz envolvente de borde y sombra de contacto hacia fondo estudio o cuadrícula.",
    inputSchema: {
      type: "object",
      required: ["input_image_path", "output_cutout_png_path"],
      properties: {
        input_image_path: { type: "string" },
        output_cutout_png_path: { type: "string" },
        output_shadow_png_path: { type: ["string", "null"] },
        background_mode: { type: "string", enum: ["white_studio", "quadratic_wall", "dark_studio"] },
        target_env_hex: { type: ["string", "null"] },
        bottom_fade_ratio: { type: ["number", "null"] },
        erode_px: { type: ["number", "null"] },
        threshold: { type: ["number", "null"] },
        cast_shadow_blur_px: { type: ["number", "null"] },
        cast_shadow_opacity: { type: ["number", "null"] },
      },
    },
  },
  {
    name: "brand_build_anti_slop_landing",
    description:
      "Construye una landing Anti-AI-Slop completa (HTML WCAG AA + DESIGN.md + /llms.txt + JSON-LD Schema.org) con formulario conectado a POST /lead y auditoría automática de slop antes de entregar.",
    inputSchema: {
      type: "object",
      required: [
        "business_id",
        "brand_name",
        "niche",
        "city_or_country",
        "headline",
        "value_proposition",
        "proof_facts",
        "steps",
      ],
      properties: {
        business_id: { type: "string" },
        brand_name: { type: "string" },
        niche: { type: "string" },
        city_or_country: { type: "string" },
        headline: { type: "string" },
        value_proposition: { type: "string" },
        offer_price_text: { type: ["string", "null"] },
        whatsapp_phone: { type: ["string", "null"] },
        website_url: { type: ["string", "null"] },
        lead_endpoint_path: { type: ["string", "null"] },
        utm_source: { type: ["string", "null"] },
        utm_content: { type: ["string", "null"] },
        tone: {
          type: "string",
          enum: [
            "editorial_studio",
            "swiss_industrial",
            "warm_local_craft",
            "auto_workshop_bosch",
            "clinic_editorial",
            "restaurant_photo_first",
            "b2b_industrial_clean",
          ],
        },
        proof_facts: { type: "array", items: { type: "object" } },
        steps: { type: "array", items: { type: "object" } },
        faq_items: { type: "array", items: { type: "object" } },
        palette_override: { type: "object" },
        output_dir: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "crm_mine_reactivation_and_ltv",
    description:
      "Mina leads dormidos (>72h), cotizaciones frías y clientes con venta verificada (O26) aislados por negocio (G01) para generar secuencias de reactivación, retención LTV y referidos con guardas anti-spam.",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        dormant_min_hours: { type: "number" },
        ltv_min_days: { type: "number" },
        ltv_max_days: { type: "number" },
        referral_incentive_text: { type: ["string", "null"] },
        limit_per_segment: { type: "number" },
      },
    },
  },
  {
    name: "tiktok_live_process_event",
    description:
      "Procesa eventos en vivo de TikTok-Live-Connector con neutralización G12 y aislamiento G01: detecta intención de compra en comentarios, captura lead tokenizado en CRM y redacta respuesta con precio real de Oferta.",
    inputSchema: {
      type: "object",
      required: ["business_id", "room_id", "event_id", "event_type", "viewer_handle"],
      properties: {
        business_id: { type: "string" },
        room_id: { type: "string" },
        event_id: { type: "string" },
        event_type: { type: "string", enum: ["comment", "gift", "join"] },
        viewer_handle: { type: "string" },
        comment_text: { type: ["string", "null"] },
        gift_name: { type: ["string", "null"] },
        gift_diamonds: { type: ["number", "null"] },
      },
    },
  },
  {
    name: "tiktok_live_build_rtmp_pipeline",
    description:
      "Genera comando FFmpeg RTMP 9:16 24/7 y listener Node para TikTok-Live-Connector redactando el stream_key (G07) y detallando advertencias reales de elegibilidad LIVE y moderación.",
    inputSchema: {
      type: "object",
      required: ["tiktok_username", "loop_video_path"],
      properties: {
        tiktok_username: { type: "string" },
        loop_video_path: { type: "string" },
        rtmp_server_url: { type: ["string", "null"] },
        stream_key: { type: ["string", "null"] },
        resolution: { type: "string", enum: ["1080x1920", "720x1280"] },
        video_bitrate_kbps: { type: "number" },
      },
    },
  },
  {
    name: "crm_attribute_creative_revenue",
    description:
      "Cierra el ciclo Creativo (O19) -> Lead (O24) -> Venta verificada (O26) por utm_content: registra activos creativos con enlace trazable o calcula ingresos reales atribuidos sin inflar vistas (G11/G15).",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        action: { type: "string", enum: ["report", "register"] },
        include_synthetic_sales: { type: "boolean" },
        asset_id: { type: "string" },
        title: { type: "string" },
        kind: { type: "string", enum: ["video", "audio", "image", "svg", "font", "document"] },
        private_uri: { type: "string" },
        archetype: { type: "string" },
        channel: { type: "string" },
        utm_content: { type: "string" },
        campaign_id: { type: "string" },
        landing_url: { type: "string" },
      },
    },
  },
  {
    name: "trailer_build_promo_studio",
    description:
      "Genera tráilers promocionales o de lanzamiento en 6 actos sincronizados a BPM: EDL JSON con timecodes, guion de voz en off (listo para ElevenLabs), storyboard Markdown, validación WCAG AA/safe zones y script FFmpeg ejecutable.",
    inputSchema: {
      type: "object",
      required: ["title", "brand_name", "hook_line", "stakes_line", "reveal_line", "proof_points", "cta_line"],
      properties: {
        title: { type: "string" },
        brand_name: { type: "string" },
        archetype: {
          type: "string",
          enum: [
            "product_launch",
            "cinematic_brand",
            "event_hype",
            "app_demo_teaser",
            "local_business_promo",
          ],
        },
        format: { type: "string", enum: ["16:9", "9:16", "1:1", "4:5"] },
        target_duration_sec: { type: "number", enum: [15, 30, 45, 60, 90] },
        bpm: { type: "number" },
        hook_line: { type: "string" },
        stakes_line: { type: "string" },
        reveal_line: { type: "string" },
        proof_points: { type: "array", items: { type: "string" } },
        cta_line: { type: "string" },
        background_hex: { type: "string" },
        ink_hex: { type: "string" },
        accent_hex: { type: "string" },
        asset_paths: { type: "array", items: { type: "string" } },
        output_dir: { type: ["string", "null"] },
        render_now: { type: "boolean" },
      },
    },
  },
  {
    name: "video_captions_and_silence_trim",
    description:
      "Recorta silencios largos y genera subtítulos SRT y ASS en safe zone (9:16/16:9/4:5/1:1) con tiempos re-sincronizados + comando FFmpeg ejecutable (loudnorm incluido).",
    inputSchema: {
      type: "object",
      required: ["input_video_path", "segments"],
      properties: {
        input_video_path: { type: "string" },
        segments: { type: "array", items: { type: "object" } },
        silences: { type: "array", items: { type: "object" } },
        format: { type: "string", enum: ["9:16", "16:9", "4:5", "1:1"] },
        max_chars_per_line: { type: "number" },
        min_cut_duration_sec: { type: "number" },
        output_dir: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "booking_schedule_and_deposit",
    description:
      "Agenda cita en CRM (G01) con seña anti no-show (SINPE/Stripe/SPEI/Yappy/PSE/Webpay/Bizum/ACH), exige referencia verificada para confirmar (AT18) y entrega .ics + recordatorios WhatsApp 24h/2h.",
    inputSchema: {
      type: "object",
      required: ["business_id", "business_name", "customer_name", "customer_phone", "service_label", "start_iso_utc"],
      properties: {
        business_id: { type: "string" },
        business_name: { type: "string" },
        customer_name: { type: "string" },
        customer_phone: { type: "string" },
        service_label: { type: "string" },
        start_iso_utc: { type: "string" },
        duration_minutes: { type: "number" },
        deposit_amount_minor: { type: ["number", "null"] },
        currency: { type: "string" },
        payment_method: {
          type: "string",
          enum: ["SINPE_MOVIL", "STRIPE", "SPEI", "YAPPY", "PSE", "WEBPAY", "BIZUM", "ACH"],
        },
        verified_payment_reference: { type: ["string", "null"] },
        location_text: { type: ["string", "null"] },
        idempotency_key: { type: "string" },
      },
    },
  },
  {
    name: "sales_build_pitch_deck",
    description:
      "Genera un Pitch Deck o propuesta comercial de 8 diapositivas (HTML imprimible a PDF + Markdown) alimentado estrictamente por O01/O03/O24/O26 verificadas en SQLite sin inventar tracción (G04).",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        audience_type: {
          type: "string",
          enum: ["investors", "bank_or_loan", "b2b_client", "strategic_partner"],
        },
        ask_text: { type: ["string", "null"] },
        output_dir: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "media_repurpose_five_pack",
    description:
      "Convierte un tráiler o tema principal en 5 piezas listas con utm_content único para atribución O19->O26: reel 9:16, anuncio 4:5, carrusel de 5 slides, email directo y WhatsApp.",
    inputSchema: {
      type: "object",
      required: ["brand_name", "topic_title", "hook_line", "core_points", "cta_line"],
      properties: {
        brand_name: { type: "string" },
        topic_title: { type: "string" },
        hook_line: { type: "string" },
        core_points: { type: "array", items: { type: "string" } },
        cta_line: { type: "string" },
        offer_price_text: { type: ["string", "null"] },
        utm_base: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "video_verify_rendered_mp4",
    description:
      "Inspecciona cualquier archivo de video MP4/MOV con ffprobe real: verifica existencia, peso > 0, codec (h264/hevc), pixel format (yuv420p compatible iOS/IG/TikTok), aspect ratio, duración y pista de audio.",
    inputSchema: {
      type: "object",
      required: ["file_path"],
      properties: {
        file_path: { type: "string" },
        expected_format: { type: "string", enum: ["9:16", "16:9", "1:1", "4:5"] },
        min_duration_sec: { type: "number" },
        max_duration_sec: { type: "number" },
        require_audio: { type: "boolean" },
      },
    },
  },
  {
    name: "video_hook_and_thumbnail_qa",
    description:
      "Genera 3 variantes de hook (0–2s) para test A/B, título (<60 chars móvil), concepto de miniatura (máx 3 palabras sin repetir título) y diagnóstico honesto de Thumbstop/Hold Rate sin inventar cifras (G04/G11).",
    inputSchema: {
      type: "object",
      required: ["brand_name", "topic", "core_promise", "target_audience", "platform"],
      properties: {
        brand_name: { type: "string" },
        topic: { type: "string" },
        core_promise: { type: "string" },
        proof_fact: { type: ["string", "null"] },
        target_audience: { type: "string" },
        platform: { type: "string", enum: ["youtube", "reels", "tiktok", "shorts"] },
        observed_metrics: { type: "object" },
      },
    },
  },
  {
    name: "growth_build_editorial_calendar",
    description:
      "Genera un calendario editorial realista de 30 días balanceado en 5 pilares con canales, formatos, utm_content único por post para atribución O19->O26 y exportación CSV/Markdown.",
    inputSchema: {
      type: "object",
      required: ["brand_name", "niche", "offer_deliverable"],
      properties: {
        brand_name: { type: "string" },
        niche: { type: "string" },
        offer_deliverable: { type: "string" },
        posts_per_week: { type: "number" },
        start_date_iso: { type: "string" },
        channels: { type: "array", items: { type: "string" } },
        output_dir: { type: ["string", "null"] },
      },
    },
  },
  {
    name: "crm_build_human_retention_plan",
    description:
      "Genera un plan de retención humana adaptado a Latinoamérica (voseo_cr/voseo_ar/tuteo_cercano/usted_respetuoso) con 6 rituales anti-bot, guiones de nota de voz (15s), auditoría de tono robótico, reglas de handoff a humano y métricas reales de recompra O26 (G04/G11).",
    inputSchema: {
      type: "object",
      required: ["business_id"],
      properties: {
        business_id: { type: "string" },
        speech_register: {
          type: "string",
          enum: ["voseo_cr", "voseo_ar", "tuteo_cercano", "usted_respetuoso"],
        },
        owner_or_advisor_name: { type: ["string", "null"] },
        loyalty_perk_text: { type: ["string", "null"] },
        useful_tip_text: { type: ["string", "null"] },
        inactive_days_threshold: { type: "number" },
      },
    },
  },
  {
    name: "sales_design_promo_and_gifts",
    description:
      "Calcula el impacto real de cualquier descuento (ΔV = d / (m - d)), bloquea recomendaciones sin precio/costo (G04), evalúa el costo landed de regalos pequeños de fidelización (AliExpress/mayoreo + envío + aduana + empaque QR) y sugiere detalles útiles por nicho + jerarquía de promociones sin perder margen.",
    inputSchema: {
      type: "object",
      properties: {
        unit_price: { type: ["number", "null"] },
        unit_variable_cost: { type: ["number", "null"] },
        currency: { type: "string" },
        proposed_discount_percent: { type: ["number", "null"] },
        niche: {
          type: "string",
          enum: [
            "auto_workshop",
            "clinic_dental",
            "restaurant_cafe",
            "beauty_barber",
            "pets",
            "retail_fashion",
            "b2b_services",
          ],
        },
        gift_candidate: { type: ["object", "null"] },
        target_max_gift_share_pct: { type: "number" },
      },
    },
  },
];

export interface McpToolAnnotation {
  title: string;
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}

const TOOL_ANNOTATIONS: Record<string, McpToolAnnotation> = {
  business_onboard: {
    title: "Registrar Negocio y Oferta",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  crm_get_summary: {
    title: "Resumen Seguro del CRM",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  crm_intake_lead: {
    title: "Registrar Lead Idempotente",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  crm_transition_lead: {
    title: "Actualizar Estado de Lead",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  crm_record_sale: {
    title: "Registrar Venta Verificada",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  social_research_public: {
    title: "Investigar Redes y Anuncios Públicos",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  meta_read_insights: {
    title: "Leer Métricas de Meta Ads (Solo Lectura)",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  metrics_evaluate_economics: {
    title: "Evaluar CPQL, CAC y Contribución",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  seo_geo_audit: {
    title: "Auditar SEO, Maps y Buscadores IA",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  brand_identity_audit: {
    title: "Auditar Marca WCAG y Web Anti-AI-Slop",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  brand_research_visual_associations: {
    title: "Investigar Imágenes, Memoria Colectiva y Símbolos de Marca",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  sales_diagnose_closing: {
    title: "Diagnosticar Closing y Speed-to-Lead",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  growth_build_strategy: {
    title: "Construir Estrategia de Crecimiento 90d",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  funnel_design_client: {
    title: "Diseñar Embudo de Ventas 5 Etapas",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  funnel_audit_and_board: {
    title: "Auditar Fugas de Embudo y Tablero Kanban",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  niche_value_innovation: {
    title: "Evaluar Nicho ODI y Blue Ocean ERRC",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
  talent_search_jobs_and_profiles: {
    title: "Buscar Talento en Bolsas y LinkedIn",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  talent_rank_candidates: {
    title: "Evaluar y Rankear Candidatos",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  market_country_news_intel: {
    title: "Consultar Noticias Económicas por País",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  business_zero_to_one_plan: {
    title: "Planificar Negocio desde 0 (Equilibrio)",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
  market_country_tax_and_laws: {
    title: "Consultar Impuestos y Leyes por País",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  competitor_public_footprint: {
    title: "Ver la huella pública de un competidor",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  color_logo_svg: {
    title: "Proponer un logo en SVG a color",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  ad_layout_spec: {
    title: "Borrador de anuncio en dos capas",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  product_reality_panel: {
    title: "Ensayar la oferta y contrastarla con gente real",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  product_record_real_conversation: {
    title: "Anotar una conversación real",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
  business_diagnose_stage_and_subagents: {
    title: "Diagnosticar Etapa de Negocio y Subagentes",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  business_kickoff_interview: {
    title: "Entrevista Inicial, Búsqueda Web y Verificación Integral",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  quote_create_interactive: {
    title: "Crear Cotización Interactiva Good-Better-Best",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  quote_accept_and_collect: {
    title: "Confirmar Cobro Verificado de Cotización",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  collections_audit_and_nudge: {
    title: "Auditar Cuentas por Cobrar y Mensajes",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  whatsapp_process_inbound: {
    title: "Procesar WhatsApp Entrante y CTWA",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  appointments_guard_no_shows: {
    title: "Proteger Citas Contra Inasistencias",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  finance_reconcile_margin_watch: {
    title: "Conciliar Margen, Impuestos y Runway",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  ops_run_weekly_watch: {
    title: "Monitor Operativo Zokral Watch",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  brand_export_production_kit: {
    title: "Exportar Kit de Marca y Tokens CSS",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  twilio_voice_inbound: {
    title: "Voz Entrante Twilio + TwiML",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  twilio_send_message: {
    title: "Mensajería Twilio SMS/WhatsApp",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  },
  stripe_process_webhook: {
    title: "Webhook Stripe + Recuperación Cobro",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  multimodal_parse_receipt_or_voice: {
    title: "Parser Multimodal OCR / Nota de Voz",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  finance_reconcile_bank_csv_procurement: {
    title: "Conciliar CSV Bancario y Compras 3-Way",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  meta_stage_paused_campaign: {
    title: "Cascade Preview y Campaña Meta PAUSED",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  meta_capi_send_purchase: {
    title: "Meta CAPI Purchase Verificado",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  media_build_executable_pipeline: {
    title: "Pipeline Media SVG + FFmpeg + HyperFrames",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  reviews_mine_andromeda_and_churn: {
    title: "Minar Reseñas Churn y Ángulos Andromeda",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  team_build_employee_onboarding_sop: {
    title: "Playbook Onboarding Personal 30 Días",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  ad_design_studio_render: {
    title: "Estudio Multi-Capa de Anuncios Anti-AI-Slop",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  motion_render_collage_video: {
    title: "Estudio Collage Editorial Motion 60fps",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  media_cutout_composite: {
    title: "Recorte Pro Cutout + Sombra de Contacto",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  brand_build_anti_slop_landing: {
    title: "Constructor Landing Anti-AI-Slop WCAG AA",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  crm_mine_reactivation_and_ltv: {
    title: "Reactivación de Leads Dormidos y Secuencias LTV",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  tiktok_live_process_event: {
    title: "Capturar Leads de Compra en TikTok Live",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  tiktok_live_build_rtmp_pipeline: {
    title: "Pipeline RTMP FFmpeg + Listener TikTok Live",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  crm_attribute_creative_revenue: {
    title: "Atribución Creativo O19 -> Lead O24 -> Venta O26",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  trailer_build_promo_studio: {
    title: "Estudio de Tráilers Promocionales (EDL + HyperFrames + FFmpeg)",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  video_captions_and_silence_trim: {
    title: "Subtítulos SRT/ASS y Recorte de Silencios FFmpeg",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  booking_schedule_and_deposit: {
    title: "Reserva de Citas con Seña Anti No-Show e .ICS",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  sales_build_pitch_deck: {
    title: "Generador Pitch Deck Verificable (HTML/PDF + MD)",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  media_repurpose_five_pack: {
    title: "Derivador 1 Tema -> 5 Piezas con UTM",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  video_verify_rendered_mp4: {
    title: "QA Real de Video MP4 con ffprobe",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  video_hook_and_thumbnail_qa: {
    title: "Hooks A/B (0-2s), Miniatura y Diagnóstico Retención",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  growth_build_editorial_calendar: {
    title: "Calendario Editorial 30 Días con UTMs (CSV/MD)",
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  crm_build_human_retention_plan: {
    title: "Plan de Retención Humana LATAM (Anti-Bot)",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  sales_design_promo_and_gifts: {
    title: "Economía de Descuentos y Regalos de Fidelización",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
};

const MCP_TOOLS = RAW_MCP_TOOLS.map((tool) => ({
  ...tool,
  annotations: TOOL_ANNOTATIONS[tool.name],
}));

export const ZOKRAL_MCP_TOOL_COUNT = MCP_TOOLS.length;
export const CLOSELOOP_MCP_TOOL_COUNT = ZOKRAL_MCP_TOOL_COUNT;

const ledgerContext = new AsyncLocalStorage<{
  store: MarketingStore;
  workspaceId: string;
  name: string;
  args: Record<string, unknown>;
}>();

function textResult(payload: unknown, isError = false) {
  const ctx = ledgerContext.getStore();
  if (ctx) {
    try {
      recordToolLedger(ctx.store, ctx.workspaceId, ctx.name, ctx.args, isError);
    } catch {
      // La bitácora no reemplaza la respuesta de la herramienta.
    }
  }
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    isError,
  };
}

function requireStringArg(args: Record<string, unknown>, key: string): string {
  const val = args[key];
  if (typeof val !== "string" || !val.trim()) {
    throw new Error(`Argumento string requerido faltante o vacío: '${key}'`);
  }
  return val.trim();
}

function requireFiniteIntArg(args: Record<string, unknown>, key: string): number {
  const val = args[key];
  if (typeof val !== "number" || !Number.isFinite(val) || !Number.isInteger(val)) {
    throw new Error(`Argumento entero requerido inválido o faltante: '${key}'`);
  }
  return val;
}

export function createMcpHandler(
  store: MarketingStore,
  options: { workspaceId?: string; fetchImpl?: typeof fetch } = {}
) {
  const workspaceId = options.workspaceId ?? "ws_default";
  const crm = new AgentCrm(store);

  return async function handleMessage(
    req: JsonRpcRequest
  ): Promise<JsonRpcResponse | null> {
    if (req.method === "notifications/initialized") {
      return null;
    }

    const id = req.id ?? null;

    if (req.method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "zokral-mcp", version: "0.2.0" },
        },
      };
    }

    if (req.method === "tools/list") {
      return {
        jsonrpc: "2.0",
        id,
        result: { tools: MCP_TOOLS },
      };
    }

    if (req.method === "tools/call") {
      const params = req.params ?? {};
      const name = String(params.name ?? "");
      const args = (params.arguments ?? {}) as Record<string, unknown>;

      return ledgerContext.run({ store, workspaceId, name, args }, async () => {
      const businessId = typeof args.business_id === "string" ? args.business_id : null;
      const spendGate = gateSpendTool(store, workspaceId, name, businessId);
      if (!spendGate.allowed) {
        return {
          jsonrpc: "2.0" as const,
          id,
          result: textResult(
            { error: spendGate.reason, errorCategory: spendGate.errorCategory },
            true
          ),
        };
      }

      try {
        switch (name) {
          case "business_onboard": {
            const res = onboardBusiness(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              name: requireStringArg(args, "name"),
              sector: requireStringArg(args, "sector"),
              country: requireStringArg(args, "country"),
              timezone: requireStringArg(args, "timezone"),
              reportingCurrency: requireStringArg(args, "reporting_currency"),
              commercialOwner: requireStringArg(args, "commercial_owner"),
              weeklyLeadsCapacity:
                typeof args.weekly_leads_capacity === "number"
                  ? args.weekly_leads_capacity
                  : null,
              responseSlaMinutes:
                typeof args.response_sla_minutes === "number"
                  ? args.response_sla_minutes
                  : null,
              paymentMethods: Array.isArray(args.payment_methods)
                ? (args.payment_methods as string[])
                : [],
              objectives: (args.objectives as string[]) ?? [],
              typicalSalesCycleDays:
                typeof args.typical_sales_cycle_days === "number"
                  ? args.typical_sales_cycle_days
                  : null,
              websiteUrl:
                typeof args.website_url === "string" ? args.website_url : null,
              googleBusinessProfileUrl:
                typeof args.google_business_profile_url === "string"
                  ? args.google_business_profile_url
                  : null,
              brandTone: requireStringArg(args, "brand_tone"),
              palette: Array.isArray(args.palette) ? (args.palette as string[]) : [],
              offer: {
                audience: requireStringArg(args, "offer_audience"),
                problem: requireStringArg(args, "offer_problem"),
                deliverable: requireStringArg(args, "offer_deliverable"),
                priceAmountMinor:
                  typeof args.price_amount_minor === "number"
                    ? args.price_amount_minor
                    : null,
                variableCostAmountMinor:
                  typeof args.variable_cost_amount_minor === "number"
                    ? args.variable_cost_amount_minor
                    : null,
              },
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "crm_get_summary": {
            const bizId = requireStringArg(args, "business_id");
            const summary = crm.getAgentSummary(workspaceId, bizId);
            return { jsonrpc: "2.0", id, result: textResult(summary) };
          }

          case "crm_intake_lead": {
            const bizId = requireStringArg(args, "business_id");
            const contactRef = requireStringArg(args, "contact_reference");
            const consentBasis = requireStringArg(args, "consent_basis");
            const idempotencyKey = requireStringArg(args, "idempotency_key");
            const res = crm.intakeLead({
              workspaceId,
              businessId: bizId,
              actor: "mcp:agent",
              providerLeadId:
                typeof args.provider_lead_id === "string"
                  ? args.provider_lead_id
                  : null,
              contactReference: contactRef,
              sourceIds: (args.source_ids as string[]) ?? [],
              campaignIds: Array.isArray(args.campaign_ids)
                ? (args.campaign_ids as string[])
                : [],
              consentBasis,
              selfReportedAttribution:
                typeof args.self_reported_attribution === "string"
                  ? args.self_reported_attribution
                  : null,
              idempotencyKey,
            });
            const biz = store.getEntity<Business>(workspaceId, bizId, "O01_Business", bizId);
            const slaMins =
              typeof biz?.capacity?.response_sla_minutes === "number"
                ? biz.capacity.response_sla_minutes
                : 5;
            return {
              jsonrpc: "2.0",
              id,
              result: textResult({
                lead: redactLeadForAgent(res.lead),
                deduplicated: res.deduplicated,
                contact_note:
                  "El contacto quedó guardado en esta computadora. El asistente solo recibe un código.",
                sla_deadline_note: res.deduplicated
                  ? "Lead ya existente (deduplicado AT08); revisar historial antes de contactar."
                  : `Responder en <= ${slaMins} min para cumplir Speed-to-Lead (MC-97).`,
              }),
            };
          }

          case "crm_transition_lead": {
            const bizId = requireStringArg(args, "business_id");
            const leadId = requireStringArg(args, "lead_id");
            const newStatus = requireStringArg(args, "new_status") as Lead["qualification_status"];
            const evidenceRef = requireStringArg(args, "evidence_reference");
            const idempotencyKey = requireStringArg(args, "idempotency_key");
            const updated = crm.transitionLeadStatus({
              workspaceId,
              businessId: bizId,
              leadId,
              newStatus,
              actor: "mcp:agent",
              evidenceReference: evidenceRef,
              idempotencyKey,
              qualificationNotes:
                typeof args.qualification_notes === "object" && args.qualification_notes !== null
                  ? (args.qualification_notes as Record<string, unknown>)
                  : undefined,
            });
            return {
              jsonrpc: "2.0",
              id,
              result: textResult({
                ...redactLeadForAgent(updated),
                ...(newStatus === "won"
                  ? {
                      next_step_warning:
                        "Lead marcado como 'won': recuerda registrar el cobro verificable con crm_record_sale y confirmation_basis válido (AT18).",
                    }
                  : {}),
              }),
            };
          }

          case "crm_record_sale": {
            const bizId = requireStringArg(args, "business_id");
            const currency = requireStringArg(args, "currency");
            const externalSaleKey = requireStringArg(args, "external_sale_key");
            const newCustomerStatus = requireStringArg(
              args,
              "new_customer_status"
            ) as Sale["new_customer_status"];
            const confirmationBasis = requireStringArg(
              args,
              "confirmation_basis"
            ) as Sale["confirmation_basis"];
            const netRevMinor = requireFiniteIntArg(args, "net_revenue_minor");
            const varCostMinor =
              args.variable_cost_minor === undefined || args.variable_cost_minor === null
                ? null
                : requireFiniteIntArg(args, "variable_cost_minor");
            const refundsMinor =
              args.refunds_minor === undefined || args.refunds_minor === null
                ? 0
                : requireFiniteIntArg(args, "refunds_minor");
            const existingBefore = store
              .listEntities<Sale>(workspaceId, bizId, "O26_Sale")
              .some((s) => s.external_sale_key.trim() === externalSaleKey);
            const sale = crm.recordVerifiedSale({
              workspaceId,
              businessId: bizId,
              actor: "mcp:agent",
              leadIds: (args.lead_ids as string[]) ?? [],
              externalSaleKey,
              newCustomerStatus,
              confirmationBasis,
              netRevenue: {
                amount_minor: netRevMinor,
                currency,
                scale: 2,
              },
              variableCost:
                varCostMinor !== null
                  ? { amount_minor: varCostMinor, currency, scale: 2 }
                  : null,
              refunds: {
                amount_minor: refundsMinor,
                currency,
                scale: 2,
              },
              attributionRecords: [],
            });
            const netAfterRefunds = sale.net_revenue.amount_minor - sale.refunds.amount_minor;
            return {
              jsonrpc: "2.0",
              id,
              result: textResult({
                ...sale,
                deduplicated: existingBefore,
                sale_unit_economics: {
                  net_after_refunds_minor: netAfterRefunds,
                  contribution_before_acquisition_minor:
                    sale.variable_cost !== null ? netAfterRefunds - sale.variable_cost.amount_minor : null,
                  missing_reason:
                    sale.variable_cost === null
                      ? "variable_cost_minor no provisto: no se calcula margen de esta venta sin inventar costo (G04)."
                      : null,
                },
              }),
            };
          }

          case "social_research_public": {
            const platform = requireStringArg(args, "platform");
            const bizId = typeof args.business_id === "string" ? args.business_id : null;
            const target = requireStringArg(args, "target");
            if (platform === "youtube_oembed" || platform === "tiktok_oembed") {
              const res = await fetchPublicVideoOembed(store, {
                workspaceId,
                businessId: bizId,
                actor: "mcp:agent",
                platform: platform === "youtube_oembed" ? "youtube" : "tiktok",
                videoUrl: target,
                fetchImpl: options.fetchImpl,
              });
              return {
                jsonrpc: "2.0",
                id,
                result: textResult({
                  ...res,
                  content_pattern_diagnostics: {
                    trust_note: "Metadatos oEmbed no evalúan audio/video frame-by-frame (KT01) ni ventas reales (G11).",
                    has_question_or_curiosity_hook:
                      typeof res.metadata?.title === "string" ? /\?|cómo|como|por qué|why|how/i.test(res.metadata.title) : null,
                  },
                }),
              };
            }
            const res = await fetchApifySocialResearch(store, {
              workspaceId,
              businessId: bizId,
              actor: "mcp:agent",
              platform: platform as SocialPlatform,
              targetHandleOrUrl: target,
              maxItems: typeof args.max_items === "number" ? args.max_items : 10,
              fetchImpl: options.fetchImpl,
            });
            return {
              jsonrpc: "2.0",
              id,
              result: textResult({
                ...res,
                content_pattern_diagnostics: {
                  untrusted_data_fence: "Contenido externo sanitizado con [UNTRUSTED_EXTERNAL_DATA] (G12).",
                  items_returned: res.rawItemCount,
                },
              }),
            };
          }

          case "meta_read_insights": {
            const token = process.env.META_SYSTEM_USER_TOKEN ?? "";
            const res = await fetchMetaAccountInsights({
              accountId: String(args.account_id),
              accessToken: token,
              datePreset:
                typeof args.date_preset === "string" ? args.date_preset : "last_7d",
            });
            if (res.ok && Array.isArray(res.data)) {
              let spend = 0;
              let clicks = 0;
              let impressions = 0;
              for (const row of res.data) {
                spend += Number(row["spend"] ?? 0) || 0;
                clicks += Number(row["clicks"] ?? 0) || 0;
                impressions += Number(row["impressions"] ?? 0) || 0;
              }
              return {
                jsonrpc: "2.0",
                id,
                result: textResult({
                  ...res,
                  diagnostics_summary: {
                    campaigns_count: res.data.length,
                    total_spend_reported: Math.round(spend * 100) / 100,
                    total_clicks: clicks,
                    total_impressions: impressions,
                    blended_ctr_pct:
                      impressions > 0 ? Math.round((clicks / impressions) * 10000) / 100 : null,
                    blended_cpc: clicks > 0 ? Math.round((spend / clicks) * 100) / 100 : null,
                    g11_reminder:
                      "CTR/CPC son diagnósticos de plataforma; contrastar siempre contra CPQL y ventas verificadas con metrics_evaluate_economics (G11/G15).",
                  },
                }),
              };
            }
            return { jsonrpc: "2.0", id, result: textResult(res, !res.ok) };
          }

          case "metrics_evaluate_economics": {
            const bizId = requireStringArg(args, "business_id");
            const currency = requireStringArg(args, "currency");
            const leads = store.listEntities<Lead>(workspaceId, bizId, "O24_Lead");
            const sales = store.listEntities<Sale>(workspaceId, bizId, "O26_Sale");
            const costs = store.listEntities<CostEntry>(workspaceId, bizId, "O27_CostEntry");
            const report = calculateExperimentEconomics({
              currency,
              scale: typeof args.scale === "number" ? args.scale : 2,
              cohortMature: Boolean(args.cohort_mature ?? false),
              windowLabel:
                typeof args.window_label === "string" ? args.window_label : "current_cohort",
              leads,
              sales,
              costs,
            });
            return { jsonrpc: "2.0", id, result: textResult(report) };
          }

          case "seo_geo_audit": {
            const url = requireStringArg(args, "url");
            const res = await auditWebPresence(store, {
              workspaceId,
              businessId: typeof args.business_id === "string" ? args.business_id : null,
              actor: "mcp:agent",
              url,
              googleBusinessProfileUrl:
                typeof args.google_business_profile_url === "string"
                  ? args.google_business_profile_url
                  : null,
              gbpHasUtmTracking:
                typeof args.gbp_has_utm_tracking === "boolean"
                  ? args.gbp_has_utm_tracking
                  : null,
              searchConsoleVerified:
                typeof args.search_console_verified === "boolean"
                  ? args.search_console_verified
                  : null,
              bingWebmasterVerified:
                typeof args.bing_webmaster_verified === "boolean"
                  ? args.bing_webmaster_verified
                  : null,
              checkLlmsTxt: Boolean(args.check_llms_txt ?? false),
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "brand_identity_audit": {
            const res = await auditBrandIdentity(store, {
              workspaceId,
              businessId: typeof args.business_id === "string" ? args.business_id : null,
              actor: "mcp:agent",
              brandName: String(args.brand_name),
              niche: String(args.niche) as BrandNiche,
              paletteHexes: Array.isArray(args.palette_hexes)
                ? (args.palette_hexes as string[])
                : [],
              fonts: Array.isArray(args.fonts) ? (args.fonts as string[]) : undefined,
              logo: {
                svgContent: typeof args.svg_content === "string" ? args.svg_content : null,
                hasVectorSvg:
                  typeof args.has_vector_svg === "boolean" ? args.has_vector_svg : undefined,
                worksInMonochrome:
                  typeof args.works_in_monochrome === "boolean"
                    ? args.works_in_monochrome
                    : undefined,
                legibleAt32px:
                  typeof args.legible_at_32px === "boolean" ? args.legible_at_32px : undefined,
                hasIconMarkAvatar:
                  typeof args.has_icon_mark_avatar === "boolean"
                    ? args.has_icon_mark_avatar
                    : undefined,
              },
              websiteUrl: typeof args.website_url === "string" ? args.website_url : null,
              htmlContent: typeof args.html_content === "string" ? args.html_content : null,
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "brand_research_visual_associations": {
            const res = await researchBrandVisualAssociations(store, {
              workspaceId,
              businessId: typeof args.business_id === "string" ? args.business_id : null,
              actor: "mcp:agent",
              brandName: String(args.brand_name ?? ""),
              niche: String(args.niche ?? ""),
              conceptKeywords: Array.isArray(args.concept_keywords)
                ? args.concept_keywords.map((v) => String(v))
                : [],
              brandPersonality:
                typeof args.brand_personality === "string" ? args.brand_personality : null,
              countryOrCulture:
                typeof args.country_or_culture === "string" ? args.country_or_culture : null,
              competitorUrls: Array.isArray(args.competitor_urls)
                ? args.competitor_urls.map((v) => String(v))
                : undefined,
              maxImagesPerQuery:
                typeof args.max_images_per_query === "number"
                  ? args.max_images_per_query
                  : undefined,
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "sales_diagnose_closing": {
            const res = diagnoseClosingPipeline(store, {
              workspaceId,
              businessId: String(args.business_id),
              staleQuoteHours:
                typeof args.stale_quote_hours === "number" ? args.stale_quote_hours : undefined,
              staleReceivedMinutes:
                typeof args.stale_received_minutes === "number"
                  ? args.stale_received_minutes
                  : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "growth_build_strategy": {
            const res = buildGrowthStrategyBlueprint(store, {
              workspaceId,
              businessId: String(args.business_id),
              demandProfile:
                typeof args.demand_profile === "string"
                  ? (args.demand_profile as DemandProfile)
                  : undefined,
              targetMonthlySales:
                typeof args.target_monthly_sales === "number"
                  ? args.target_monthly_sales
                  : null,
              targetCacShareOfMargin:
                typeof args.target_cac_share_of_margin === "number"
                  ? args.target_cac_share_of_margin
                  : undefined,
              emailMonthlyVolumeEstimate:
                typeof args.email_monthly_volume_estimate === "number"
                  ? args.email_monthly_volume_estimate
                  : null,
            });
            const blocked = suspendedRecommendationTexts(store, workspaceId, String(args.business_id));
            return {
              jsonrpc: "2.0",
              id,
              result: textResult({
                ...res,
                suspended_rules_in_effect: blocked,
                plain_warning:
                  blocked.length > 0
                    ? "Hay reglas suspendidas. No las vuelvas a recomendar."
                    : "Ninguna regla guardada está suspendida.",
              }),
            };
          }

          case "funnel_design_client": {
            const res = buildClientFunnelArchitecture(store, {
              workspaceId,
              businessId: String(args.business_id),
              archetype:
                typeof args.archetype === "string"
                  ? (args.archetype as FunnelArchetype)
                  : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "funnel_audit_and_board": {
            const res = auditClientSalesFunnel(store, {
              workspaceId,
              businessId: String(args.business_id),
              archetype:
                typeof args.archetype === "string"
                  ? (args.archetype as FunnelArchetype)
                  : undefined,
              staleQuoteHours:
                typeof args.stale_quote_hours === "number" ? args.stale_quote_hours : undefined,
              cohortMature: Boolean(args.cohort_mature ?? false),
              appointmentRemindersEnabled:
                typeof args.appointment_reminders_enabled === "boolean"
                  ? args.appointment_reminders_enabled
                  : null,
              priceVisibleBeforeInbox:
                typeof args.price_visible_before_inbox === "boolean"
                  ? args.price_visible_before_inbox
                  : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "niche_value_innovation": {
            const rawErrc = (args.errc ?? {}) as Partial<ErrcMatrixInput>;
            const res = buildValueInnovationBlueprint(store, {
              workspaceId,
              businessId: String(args.business_id),
              actor: "mcp:agent",
              targetSubNiche: String(args.target_sub_niche),
              outcomes: Array.isArray(args.outcomes)
                ? (args.outcomes as NicheOutcomeInput[])
                : [],
              errc: {
                eliminate: Array.isArray(rawErrc.eliminate) ? rawErrc.eliminate : [],
                reduce: Array.isArray(rawErrc.reduce) ? rawErrc.reduce : [],
                raise: Array.isArray(rawErrc.raise) ? rawErrc.raise : [],
                create: Array.isArray(rawErrc.create) ? rawErrc.create : [],
              },
              proposedWinningValueHook: String(args.proposed_winning_value_hook),
              explicitExperimentBudgetMinor:
                typeof args.explicit_experiment_budget_minor === "number"
                  ? args.explicit_experiment_budget_minor
                  : null,
              saveExperimentDraft: Boolean(args.save_experiment_draft ?? false),
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "talent_search_jobs_and_profiles": {
            const res = await searchPublicJobBoards(store, {
              workspaceId,
              businessId:
                typeof args.business_id === "string" && args.business_id.trim()
                  ? args.business_id.trim()
                  : null,
              actor: "mcp:agent",
              query: String(args.query ?? ""),
              countryCode:
                typeof args.country_code === "string" ? args.country_code : null,
              location: typeof args.location === "string" ? args.location : null,
              sources: Array.isArray(args.sources)
                ? (args.sources as TalentJobBoardSource[])
                : undefined,
              companyBoardSlugs: {
                greenhouse: Array.isArray(args.greenhouse_slugs)
                  ? args.greenhouse_slugs.map(String)
                  : undefined,
                lever: Array.isArray(args.lever_slugs)
                  ? args.lever_slugs.map(String)
                  : undefined,
              },
              limitPerSource:
                typeof args.limit_per_source === "number" ? args.limit_per_source : 10,
              excludeKeywords: Array.isArray(args.exclude_keywords)
                ? args.exclude_keywords.map(String)
                : undefined,
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "talent_rank_candidates": {
            const res = evaluateAndRankCandidates(store, {
              workspaceId,
              businessId:
                typeof args.business_id === "string" && args.business_id.trim()
                  ? args.business_id.trim()
                  : null,
              actor: "mcp:agent",
              role: {
                role_title: String(args.role_title ?? ""),
                must_have_skills: Array.isArray(args.must_have_skills)
                  ? args.must_have_skills.map(String)
                  : [],
                nice_to_have_skills: Array.isArray(args.nice_to_have_skills)
                  ? args.nice_to_have_skills.map(String)
                  : undefined,
                min_years_experience:
                  typeof args.min_years_experience === "number"
                    ? args.min_years_experience
                    : null,
                target_country:
                  typeof args.target_country === "string" ? args.target_country : null,
                target_languages: Array.isArray(args.target_languages)
                  ? args.target_languages.map(String)
                  : undefined,
                work_sample_task:
                  typeof args.work_sample_task === "string" ? args.work_sample_task : null,
              },
              candidates: Array.isArray(args.candidates)
                ? (args.candidates as CandidateProfileInput[])
                : [],
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "market_country_news_intel": {
            const country = String(args.country_code ?? "CR") as SupportedCountryCode;
            const catalog = COUNTRY_MARKET_SOURCES[country] ?? COUNTRY_MARKET_SOURCES.CR;
            const topicQuery = typeof args.query === "string" ? args.query : "";
            const fetchLive = Boolean(args.fetch_live ?? false);
            if (!fetchLive) {
              return {
                jsonrpc: "2.0",
                id,
                result: textResult({
                  status: "ok",
                  missing_reason: "",
                  supported_countries: Object.keys(COUNTRY_MARKET_SOURCES),
                  country_catalog: catalog,
                  queried_feed_url: null,
                  items_count: 0,
                  items: [],
                  signal_themes: [],
                  recommended_search_queries: buildRecommendedMarketQueries(catalog, topicQuery),
                  source: null,
                  fragment: null,
                }),
              };
            }
            const customRss = Array.isArray(args.custom_rss_urls) && args.custom_rss_urls[0]
              ? String(args.custom_rss_urls[0])
              : null;
            const res = await fetchCountryMarketNews(store, {
              workspaceId,
              businessId:
                typeof args.business_id === "string" && args.business_id.trim()
                  ? args.business_id.trim()
                  : null,
              actor: "mcp:agent",
              country,
              topicQuery,
              customRssUrl: customRss,
              limit: typeof args.limit === "number" ? args.limit : 10,
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "business_zero_to_one_plan": {
            const res = buildZeroToOneLaunchPlan(store, {
              workspaceId,
              businessId:
                typeof args.business_id === "string" && args.business_id.trim()
                  ? args.business_id.trim()
                  : undefined,
              actor: "mcp:agent",
              businessName: String(args.business_name ?? ""),
              niche: String(args.niche ?? ""),
              countryCode: String(args.country_code ?? "CR") as SupportedCountryCode,
              currency: String(args.currency ?? "USD"),
              primaryChannel:
                typeof args.primary_channel === "string"
                  ? (args.primary_channel as "whatsapp" | "web_form" | "dm" | "call" | "in_person")
                  : undefined,
              targetAudience: String(args.target_audience ?? ""),
              painStatement: String(args.pain_statement ?? ""),
              promiseStatement: String(args.promise_statement ?? ""),
              pricePerUnitMinor:
                typeof args.price_per_unit_minor === "number"
                  ? args.price_per_unit_minor
                  : null,
              variableCostPerUnitMinor:
                typeof args.variable_cost_per_unit_minor === "number"
                  ? args.variable_cost_per_unit_minor
                  : null,
              monthlyFixedCostMinor:
                typeof args.monthly_fixed_cost_minor === "number"
                  ? args.monthly_fixed_cost_minor
                  : null,
              estimatedCacMinor:
                typeof args.estimated_cac_minor === "number"
                  ? args.estimated_cac_minor
                  : null,
              monthlyProfitGoalMinor:
                typeof args.monthly_profit_goal_minor === "number"
                  ? args.monthly_profit_goal_minor
                  : null,
              firstHiringRoles: Array.isArray(args.first_hiring_roles)
                ? args.first_hiring_roles.map(String)
                : undefined,
              persistBusinessAndOffer: Boolean(args.persist_business_and_offer ?? false),
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "market_country_tax_and_laws": {
            const res = await lookupCountryTaxAndLaws(store, {
              workspaceId,
              businessId:
                typeof args.business_id === "string" && args.business_id.trim()
                  ? args.business_id.trim()
                  : null,
              actor: "mcp:agent",
              country: String(args.country_code ?? "CR") as SupportedCountryCode,
              businessNiche: String(args.business_niche ?? ""),
              topic: typeof args.topic === "string" ? args.topic : null,
              fetchLive: Boolean(args.fetch_live ?? false),
              targetPortalUrl:
                typeof args.target_portal_url === "string" ? args.target_portal_url : null,
              limit: typeof args.limit === "number" ? args.limit : 8,
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "business_diagnose_stage_and_subagents": {
            const res = diagnoseBusinessStageAndRouting(store, {
              workspaceId,
              businessId:
                typeof args.business_id === "string" && args.business_id.trim()
                  ? args.business_id.trim()
                  : null,
              businessName:
                typeof args.business_name === "string" ? args.business_name : undefined,
              niche: typeof args.niche === "string" ? args.niche : undefined,
              countryCode:
                typeof args.country_code === "string"
                  ? (args.country_code as SupportedCountryCode)
                  : undefined,
              hasLegalTaxSetup:
                typeof args.has_legal_tax_setup === "boolean"
                  ? args.has_legal_tax_setup
                  : undefined,
              hasBrandAndWeb:
                typeof args.has_brand_and_web === "boolean"
                  ? args.has_brand_and_web
                  : undefined,
              hasActiveTrafficOrLeads:
                typeof args.has_active_traffic_or_leads === "boolean"
                  ? args.has_active_traffic_or_leads
                  : undefined,
              hasVerifiedSales:
                typeof args.has_verified_sales === "boolean"
                  ? args.has_verified_sales
                  : undefined,
              teamCapacitySaturated:
                typeof args.team_capacity_saturated === "boolean"
                  ? args.team_capacity_saturated
                  : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "business_kickoff_interview": {
            const rawSocials =
              typeof args.social_handles === "object" && args.social_handles !== null
                ? (args.social_handles as Record<string, unknown>)
                : {};
            const res = await runBusinessKickoffInterview(store, {
              workspaceId,
              businessId:
                typeof args.business_id === "string" && args.business_id.trim()
                  ? args.business_id.trim()
                  : null,
              actor: "mcp:agent",
              projectPath:
                typeof args.project_path === "string" ? args.project_path : null,
              businessName:
                typeof args.business_name === "string" ? args.business_name : null,
              niche: typeof args.niche === "string" ? args.niche : null,
              countryCode:
                typeof args.country_code === "string" &&
                args.country_code in COUNTRY_MARKET_SOURCES
                  ? (args.country_code as SupportedCountryCode)
                  : null,
              reportingCurrency:
                typeof args.reporting_currency === "string"
                  ? args.reporting_currency
                  : null,
              websiteUrl:
                typeof args.website_url === "string" ? args.website_url : null,
              googleBusinessProfileUrl:
                typeof args.google_business_profile_url === "string"
                  ? args.google_business_profile_url
                  : null,
              socialHandles: {
                instagram:
                  typeof rawSocials.instagram === "string" ? rawSocials.instagram : null,
                tiktok: typeof rawSocials.tiktok === "string" ? rawSocials.tiktok : null,
                facebook:
                  typeof rawSocials.facebook === "string" ? rawSocials.facebook : null,
                linkedin:
                  typeof rawSocials.linkedin === "string" ? rawSocials.linkedin : null,
              },
              competitorUrls: Array.isArray(args.competitor_urls)
                ? args.competitor_urls.map(String)
                : undefined,
              weeklyLeadsCapacity:
                typeof args.weekly_leads_capacity === "number"
                  ? args.weekly_leads_capacity
                  : null,
              responseSlaMinutes:
                typeof args.response_sla_minutes === "number"
                  ? args.response_sla_minutes
                  : null,
              paymentMethods: Array.isArray(args.payment_methods)
                ? args.payment_methods.map(String)
                : undefined,
              typicalSalesCycleDays:
                typeof args.typical_sales_cycle_days === "number"
                  ? args.typical_sales_cycle_days
                  : null,
              brandTone:
                typeof args.brand_tone === "string" ? args.brand_tone : null,
              paletteHexes: Array.isArray(args.palette_hexes)
                ? args.palette_hexes.map(String)
                : undefined,
              offer: {
                audience:
                  typeof args.offer_audience === "string" ? args.offer_audience : null,
                problem:
                  typeof args.offer_problem === "string" ? args.offer_problem : null,
                deliverable:
                  typeof args.offer_deliverable === "string"
                    ? args.offer_deliverable
                    : null,
                priceAmountMinor:
                  typeof args.price_amount_minor === "number"
                    ? args.price_amount_minor
                    : null,
                variableCostAmountMinor:
                  typeof args.variable_cost_amount_minor === "number"
                    ? args.variable_cost_amount_minor
                    : null,
              },
              discoverOnline:
                typeof args.discover_online === "boolean" ? args.discover_online : true,
              persistProfile:
                typeof args.persist_profile === "boolean" ? args.persist_profile : true,
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "competitor_public_footprint": {
            const report = await buildCompetitorPublicFootprint(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              countryCode: requireStringArg(args, "country_code"),
              competitorName: requireStringArg(args, "competitor_name"),
              websiteUrl: typeof args.website_url === "string" ? args.website_url : null,
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(report, report.status !== "ok") };
          }

          case "color_logo_svg": {
            const hex = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);
            const logo = buildColorLogo({
              name: requireStringArg(args, "name"),
              place: typeof args.place === "string" ? args.place : null,
              typePair: requireStringArg(args, "type_pair"),
              priceLine: typeof args.price_line === "string" ? args.price_line : null,
              palette: {
                paper: hex(args.paper),
                ink: hex(args.ink),
                accent: hex(args.accent),
              },
              symbolSvg: typeof args.symbol_svg === "string" ? args.symbol_svg : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(logo, logo.status !== "draft") };
          }

          case "ad_layout_spec": {
            const spec = buildAdLayoutSpec({
              productName: requireStringArg(args, "product_name"),
              whoBuys: requireStringArg(args, "who_buys"),
              priceMinor: typeof args.price_minor === "number" ? args.price_minor : null,
              currencyName: typeof args.currency_name === "string" ? args.currency_name : "",
              proofYouCanShow:
                typeof args.proof_you_can_show === "string" ? args.proof_you_can_show : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(spec, spec.status !== "draft") };
          }

          case "product_reality_panel": {
            const country = requireStringArg(args, "country_code").toUpperCase();
            const report = runProductRealityPanel(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              businessName: requireStringArg(args, "business_name"),
              whatYouSell: requireStringArg(args, "what_you_sell"),
              whoBuys: requireStringArg(args, "who_buys"),
              problemYouSolve: requireStringArg(args, "problem"),
              countryCode: country,
              priceMinor: typeof args.price_minor === "number" ? args.price_minor : null,
              costMinor: typeof args.cost_minor === "number" ? args.cost_minor : null,
              fixedMonthlyMinor:
                typeof args.fixed_monthly_minor === "number" ? args.fixed_monthly_minor : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(report, report.status !== "ok") };
          }

          case "product_record_real_conversation": {
            const saved = recordRealConversation(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              whoTheyAre: requireStringArg(args, "who_they_are"),
              whatTheyAlreadyDo: requireStringArg(args, "what_they_already_do"),
              quoteAboutThePast: requireStringArg(args, "quote_about_the_past"),
              whatTheyPaidLastTimeMinor:
                typeof args.paid_last_time_minor === "number" ? args.paid_last_time_minor : null,
              happenedInLast30Days: args.happened_in_last_30_days === true,
            });
            const report = runProductRealityPanel(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              businessName: requireStringArg(args, "business_name"),
              whatYouSell: requireStringArg(args, "what_you_sell"),
              whoBuys: requireStringArg(args, "who_buys"),
              problemYouSolve: requireStringArg(args, "problem"),
              countryCode: requireStringArg(args, "country_code"),
              priceMinor: typeof args.price_minor === "number" ? args.price_minor : null,
              costMinor: typeof args.cost_minor === "number" ? args.cost_minor : null,
              fixedMonthlyMinor:
                typeof args.fixed_monthly_minor === "number" ? args.fixed_monthly_minor : null,
            });
            return {
              jsonrpc: "2.0",
              id,
              result: textResult({
                counts: saved.stored.counts,
                why: saved.stored.why,
                report,
              }),
            };
          }

          case "quote_create_interactive": {
            const res = buildInteractiveQuote(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              leadId: typeof args.lead_id === "string" ? args.lead_id : null,
              recipientLabel:
                typeof args.recipient_label === "string" ? args.recipient_label : null,
              countryCode:
                typeof args.country_code === "string" &&
                args.country_code.toUpperCase() in COUNTRY_MARKET_SOURCES
                  ? (args.country_code.toUpperCase() as SupportedCountryCode)
                  : null,
              currency: typeof args.currency === "string" ? args.currency : null,
              offerTitle: typeof args.offer_title === "string" ? args.offer_title : null,
              basePriceMinor:
                typeof args.base_price_minor === "number" ? args.base_price_minor : null,
              variableCostMinor:
                typeof args.variable_cost_minor === "number"
                  ? args.variable_cost_minor
                  : null,
              validDays: typeof args.valid_days === "number" ? args.valid_days : undefined,
              optionalUpsellLabel:
                typeof args.optional_upsell_label === "string"
                  ? args.optional_upsell_label
                  : null,
              optionalUpsellMinor:
                typeof args.optional_upsell_minor === "number"
                  ? args.optional_upsell_minor
                  : null,
              paymentLinkUrl:
                typeof args.payment_link_url === "string" ? args.payment_link_url : null,
              customQuoteKey:
                typeof args.custom_quote_key === "string" ? args.custom_quote_key : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "quote_accept_and_collect": {
            const res = collectVerifiedQuotePayment(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              leadId: requireStringArg(args, "lead_id"),
              externalSaleKey: requireStringArg(args, "external_sale_key"),
              quoteKey: typeof args.quote_key === "string" ? args.quote_key : null,
              confirmationBasis: requireStringArg(
                args,
                "confirmation_basis"
              ) as Sale["confirmation_basis"],
              netRevenueMinor: requireFiniteIntArg(args, "net_revenue_minor"),
              variableCostMinor:
                typeof args.variable_cost_minor === "number"
                  ? args.variable_cost_minor
                  : null,
              currency: requireStringArg(args, "currency"),
              newCustomerStatus:
                typeof args.new_customer_status === "string"
                  ? (args.new_customer_status as Sale["new_customer_status"])
                  : undefined,
              idempotencyKey:
                typeof args.idempotency_key === "string" ? args.idempotency_key : undefined,
            });
            return {
              jsonrpc: "2.0",
              id,
              result: textResult(res, res.status === "rejected_unverified"),
            };
          }

          case "collections_audit_and_nudge": {
            const res = auditReceivablesAndCollections(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              staleHoursThreshold:
                typeof args.stale_hours_threshold === "number"
                  ? args.stale_hours_threshold
                  : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "whatsapp_process_inbound": {
            const res = processWhatsappInbound(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              fromPhoneOrRef: requireStringArg(args, "from_phone_or_ref"),
              messageText: requireStringArg(args, "message_text"),
              messageId: typeof args.message_id === "string" ? args.message_id : null,
              ctwaClid: typeof args.ctwa_clid === "string" ? args.ctwa_clid : null,
              utmSource: typeof args.utm_source === "string" ? args.utm_source : null,
              campaignId: typeof args.campaign_id === "string" ? args.campaign_id : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "appointments_guard_no_shows": {
            const rawApts = Array.isArray(args.appointments)
              ? (args.appointments as Array<Record<string, unknown>>)
              : [];
            const res = guardAppointmentNoShows(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              appointments: rawApts.map((a, idx) => ({
                appointmentId:
                  typeof a.appointment_id === "string" && a.appointment_id
                    ? a.appointment_id
                    : typeof a.appointmentId === "string"
                    ? a.appointmentId
                    : `apt_${idx + 1}`,
                contactRef: String(a.contact_ref ?? a.contactRef ?? `contact_${idx + 1}`),
                hoursUntilAppointment: Number(
                  a.hours_until_appointment ?? a.hoursUntilAppointment ?? 24
                ),
                depositConfirmed: Boolean(a.deposit_confirmed ?? a.depositConfirmed ?? false),
                lastReplyHoursAgo:
                  typeof (a.last_reply_hours_ago ?? a.lastReplyHoursAgo) === "number"
                    ? Number(a.last_reply_hours_ago ?? a.lastReplyHoursAgo)
                    : null,
              })),
              googleBusinessProfileReviewUrl:
                typeof args.google_business_profile_review_url === "string"
                  ? args.google_business_profile_review_url
                  : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "finance_reconcile_margin_watch": {
            const rawExp = Array.isArray(args.expenses_to_ingest)
              ? (args.expenses_to_ingest as Array<Record<string, unknown>>)
              : [];
            const mappedExp: ReconcileExpenseLineInput[] = rawExp.map((e) => ({
              providerExpenseKey: String(e.provider_expense_key ?? e.providerExpenseKey ?? ""),
              category: String(e.category ?? "other") as CostEntry["category"],
              amountMinor: Number(e.amount_minor ?? e.amountMinor ?? 0),
              currency: String(e.currency ?? args.currency ?? "USD"),
              scale: typeof e.scale === "number" ? e.scale : undefined,
              incurredAtUtc:
                typeof e.incurred_at_utc === "string" ? e.incurred_at_utc : undefined,
              experimentId:
                typeof e.experiment_id === "string" ? e.experiment_id : null,
              allocationMethod:
                typeof e.allocation_method === "string" ? e.allocation_method : undefined,
            }));
            const res = reconcileBusinessMarginAndRunway(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              currency: typeof args.currency === "string" ? args.currency : undefined,
              scale: typeof args.scale === "number" ? args.scale : undefined,
              cohortMature: Boolean(args.cohort_mature ?? false),
              expensesToIngest: mappedExp,
              fixedOperatingMonthlyMinor:
                typeof args.fixed_operating_monthly_minor === "number"
                  ? args.fixed_operating_monthly_minor
                  : null,
              currentCashBalanceMinor:
                typeof args.current_cash_balance_minor === "number"
                  ? args.current_cash_balance_minor
                  : null,
              estimatedTaxRatePct:
                typeof args.estimated_tax_rate_pct === "number"
                  ? args.estimated_tax_rate_pct
                  : null,
            });
            return {
              jsonrpc: "2.0",
              id,
              result: textResult(res, res.status === "incompatible_currency_or_scale"),
            };
          }

          case "ops_run_weekly_watch": {
            const res = await runZokralOpsWatch(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              actor: "mcp:agent",
              checkWebsiteSeoGeo: Boolean(args.check_website_seo_geo ?? false),
              checkCountryNews: Boolean(args.check_country_news ?? false),
              staleQuoteHours:
                typeof args.stale_quote_hours === "number" ? args.stale_quote_hours : undefined,
              fetchImpl: options.fetchImpl,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "brand_export_production_kit": {
            const res = exportBrandProductionKit({
              brandName: requireStringArg(args, "brand_name"),
              place: typeof args.place === "string" ? args.place : null,
              typePair: typeof args.type_pair === "string" ? args.type_pair : undefined,
              paperHex: typeof args.paper_hex === "string" ? args.paper_hex : undefined,
              inkHex: typeof args.ink_hex === "string" ? args.ink_hex : undefined,
              accentHex: typeof args.accent_hex === "string" ? args.accent_hex : undefined,
              priceLine: typeof args.price_line === "string" ? args.price_line : null,
              symbolSvg: typeof args.symbol_svg === "string" ? args.symbol_svg : null,
              outputDir: typeof args.output_dir === "string" ? args.output_dir : null,
              writeToDisk: Boolean(args.write_to_disk ?? false),
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "twilio_voice_inbound": {
            const res = handleTwilioInboundVoice(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              fromNumber: requireStringArg(args, "from_number"),
              callSid: requireStringArg(args, "call_sid"),
              speechResult: typeof args.speech_result === "string" ? args.speech_result : null,
              digits: typeof args.digits === "string" ? args.digits : null,
              actionCallbackUrl:
                typeof args.action_callback_url === "string" ? args.action_callback_url : null,
              language: typeof args.language === "string" ? args.language : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ok") };
          }

          case "twilio_send_message": {
            const res = await sendTwilioMessage({
              channel: requireStringArg(args, "channel") as "whatsapp" | "sms",
              toNumber: requireStringArg(args, "to_number"),
              body: requireStringArg(args, "body"),
              fromNumber: typeof args.from_number === "string" ? args.from_number : undefined,
              within24hCustomerWindow:
                typeof args.within_24h_customer_window === "boolean"
                  ? args.within_24h_customer_window
                  : undefined,
              contentSid: typeof args.content_sid === "string" ? args.content_sid : null,
              sendLive: Boolean(args.send_live ?? false),
              fetchImpl: options.fetchImpl,
            });
            return {
              jsonrpc: "2.0",
              id,
              result: textResult(res, res.status === "policy_blocked" || res.status === "provider_error"),
            };
          }

          case "stripe_process_webhook": {
            const res = processStripeWebhookEvent(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              rawBody: requireStringArg(args, "raw_body"),
              signatureHeader: typeof args.signature_header === "string" ? args.signature_header : null,
              webhookSecret: typeof args.webhook_secret === "string" ? args.webhook_secret : null,
              leadId: typeof args.lead_id === "string" ? args.lead_id : null,
            });
            return {
              jsonrpc: "2.0",
              id,
              result: textResult(
                res,
                res.status === "invalid_signature" || res.status === "invalid_payload"
              ),
            };
          }

          case "multimodal_parse_receipt_or_voice": {
            const res = parseMultimodalReceiptOrVoiceNote({
              modality: requireStringArg(args, "modality") as
                | "voice_note_transcript"
                | "receipt_ocr_text",
              rawText: requireStringArg(args, "raw_text"),
              expectedCurrency:
                typeof args.expected_currency === "string" ? args.expected_currency : undefined,
              ocrConfidence:
                typeof args.ocr_confidence === "number" ? args.ocr_confidence : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "finance_reconcile_bank_csv_procurement": {
            const res = reconcileBankCsvAndProcurement(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              csvContent: requireStringArg(args, "csv_content"),
              currency: typeof args.currency === "string" ? args.currency : undefined,
              purchaseOrderLines: Array.isArray(args.purchase_order_lines)
                ? (args.purchase_order_lines as Parameters<typeof reconcileBankCsvAndProcurement>[1]["purchaseOrderLines"])
                : undefined,
              supplierInvoiceLines: Array.isArray(args.supplier_invoice_lines)
                ? (args.supplier_invoice_lines as Parameters<typeof reconcileBankCsvAndProcurement>[1]["supplierInvoiceLines"])
                : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ok") };
          }

          case "meta_stage_paused_campaign": {
            const payloadInput = {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              campaignName: requireStringArg(args, "campaign_name"),
              targetAccountId: requireStringArg(args, "target_account_id"),
              objective: requireStringArg(args, "objective") as
                | "OUTCOME_LEADS"
                | "OUTCOME_SALES"
                | "OUTCOME_MESSAGES",
              dailyBudgetMinor: requireFiniteIntArg(args, "daily_budget_minor"),
              currency: requireStringArg(args, "currency"),
              destinationUrl:
                typeof args.destination_url === "string" ? args.destination_url : null,
              creativeHooks: Array.isArray(args.creative_hooks)
                ? (args.creative_hooks as Parameters<typeof buildAndValidateMetaDraftPaused>[1]["creativeHooks"])
                : [],
              publishToMetaPaused: Boolean(args.publish_live_paused ?? false),
              fetchImpl: options.fetchImpl,
            };
            const res = Boolean(args.publish_live_paused)
              ? await dispatchMetaDraftToGraphPaused(store, payloadInput)
              : buildAndValidateMetaDraftPaused(store, payloadInput);
            return {
              jsonrpc: "2.0",
              id,
              result: textResult(
                res,
                res.status === "blocked_by_policy_or_economics" || res.status === "provider_error"
              ),
            };
          }

          case "meta_capi_send_purchase": {
            const res = await sendMetaCapiVerifiedPurchase(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              saleId: requireStringArg(args, "sale_id"),
              datasetId: typeof args.dataset_id === "string" ? args.dataset_id : undefined,
              hashedEmail: typeof args.hashed_email === "string" ? args.hashed_email : null,
              hashedPhone: typeof args.hashed_phone === "string" ? args.hashed_phone : null,
              sendLive: Boolean(args.send_live ?? false),
              fetchImpl: options.fetchImpl,
            });
            return {
              jsonrpc: "2.0",
              id,
              result: textResult(
                res,
                res.status === "rejected_unverified_sale" || res.status === "provider_error"
              ),
            };
          }

          case "media_build_executable_pipeline": {
            const bId = requireStringArg(args, "business_id");
            const now = nowUtc();
            const brief: CreativeBrief = {
              id: `brief_${Date.now()}`,
              workspace_id: workspaceId,
              business_id: bId,
              schema_version: "1.0",
              created_at: now,
              updated_at: now,
              created_by: "mcp:agent",
              experiment_id:
                typeof args.experiment_id === "string" ? args.experiment_id : "exp_mcp",
              offer_id: typeof args.offer_id === "string" ? args.offer_id : "offer_primary",
              brand_version: 1,
              audience: requireStringArg(args, "audience"),
              message: requireStringArg(args, "product_name"),
              evidence_ids: [],
              cta: requireStringArg(args, "cta"),
              format: "9:16",
              required_assets: [],
              prohibited_claims: Array.isArray(args.prohibited_claims)
                ? (args.prohibited_claims as string[])
                : [],
            };
            const viralityPlan: ViralityPlanInput = {
              targetPlatform: (typeof args.target_platform === "string"
                ? args.target_platform
                : "instagram_reels") as ViralityPlanInput["targetPlatform"],
              arousalDriver: (typeof args.arousal_driver === "string"
                ? args.arousal_driver
                : "practical_value") as ViralityPlanInput["arousalDriver"],
              shareTrigger: requireStringArg(args, "share_trigger"),
              watermarkFreeVerified: Boolean(args.watermark_free_verified ?? true),
              zeroSecondMotionVerified: Boolean(args.zero_second_motion_verified ?? true),
              zeroSecondVisualAction:
                typeof args.zero_second_visual_action === "string"
                  ? args.zero_second_visual_action
                  : "Movimiento inicial visible en segundo 0–1",
            };
            const res = buildExecutableMediaPipeline({
              brief,
              actor: "mcp:agent",
              productName: requireStringArg(args, "product_name"),
              whoBuys: requireStringArg(args, "who_buys"),
              priceMinor: typeof args.price_minor === "number" ? args.price_minor : null,
              currencyName: requireStringArg(args, "currency_name"),
              proofYouCanShow:
                typeof args.proof_you_can_show === "string" ? args.proof_you_can_show : null,
              script: requireStringArg(args, "script"),
              viralityPlan,
              assetIds: Array.isArray(args.asset_ids) ? (args.asset_ids as string[]) : ["asset_1"],
              paperHex: typeof args.paper_hex === "string" ? args.paper_hex : undefined,
              inkHex: typeof args.ink_hex === "string" ? args.ink_hex : undefined,
              accentHex: typeof args.accent_hex === "string" ? args.accent_hex : undefined,
              inputVideoPath:
                typeof args.input_video_path === "string" ? args.input_video_path : undefined,
              audioPath: typeof args.audio_path === "string" ? args.audio_path : undefined,
              outputMp4Path:
                typeof args.output_mp4_path === "string" ? args.output_mp4_path : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "reviews_mine_andromeda_and_churn": {
            const res = mineReviewsAndChurnSignals(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              reviews: Array.isArray(args.reviews)
                ? (args.reviews as CustomerReviewEntryInput[])
                : [],
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ok") };
          }

          case "team_build_employee_onboarding_sop": {
            const res = buildEmployeeOnboardingSop({
              businessId: requireStringArg(args, "business_id"),
              role: requireStringArg(args, "role") as EmployeeRoleTemplate,
              responseSlaMinutes:
                typeof args.response_sla_minutes === "number"
                  ? args.response_sla_minutes
                  : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "ad_design_studio_render": {
            const pal =
              args.palette_override && typeof args.palette_override === "object"
                ? (args.palette_override as Record<string, unknown>)
                : null;
            const res = renderProAdDesignStudio({
              archetype: requireStringArg(args, "archetype") as ProAdStyleArchetype,
              format: typeof args.format === "string" ? (args.format as AdCanvasFormat) : undefined,
              brandName: typeof args.brand_name === "string" ? args.brand_name : null,
              eyebrow: typeof args.eyebrow === "string" ? args.eyebrow : null,
              headline: requireStringArg(args, "headline"),
              subheadline: typeof args.subheadline === "string" ? args.subheadline : null,
              priceText: typeof args.price_text === "string" ? args.price_text : null,
              priceSubtext: typeof args.price_subtext === "string" ? args.price_subtext : null,
              badgeText: typeof args.badge_text === "string" ? args.badge_text : null,
              ctaText: typeof args.cta_text === "string" ? args.cta_text : null,
              contactLine: typeof args.contact_line === "string" ? args.contact_line : null,
              addressLine: typeof args.address_line === "string" ? args.address_line : null,
              socialHandle: typeof args.social_handle === "string" ? args.social_handle : null,
              heroImageUri: typeof args.hero_image_uri === "string" ? args.hero_image_uri : null,
              rankingItems: Array.isArray(args.ranking_items)
                ? (args.ranking_items as AdRankingItem[])
                : undefined,
              paletteOverride: pal
                ? {
                    backgroundHex:
                      typeof pal.backgroundHex === "string"
                        ? pal.backgroundHex
                        : typeof pal.background_hex === "string"
                        ? pal.background_hex
                        : undefined,
                    surfaceHex:
                      typeof pal.surfaceHex === "string"
                        ? pal.surfaceHex
                        : typeof pal.surface_hex === "string"
                        ? pal.surface_hex
                        : undefined,
                    inkHex:
                      typeof pal.inkHex === "string"
                        ? pal.inkHex
                        : typeof pal.ink_hex === "string"
                        ? pal.ink_hex
                        : undefined,
                    accentHex:
                      typeof pal.accentHex === "string"
                        ? pal.accentHex
                        : typeof pal.accent_hex === "string"
                        ? pal.accent_hex
                        : undefined,
                    secondaryAccentHex:
                      typeof pal.secondaryAccentHex === "string"
                        ? pal.secondaryAccentHex
                        : typeof pal.secondary_accent_hex === "string"
                        ? pal.secondary_accent_hex
                        : undefined,
                  }
                : undefined,
              grainStrength: typeof args.grain_strength === "number" ? args.grain_strength : null,
              outputSvgPath: typeof args.output_svg_path === "string" ? args.output_svg_path : null,
              outputPngPath: typeof args.output_png_path === "string" ? args.output_png_path : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "motion_render_collage_video": {
            const pal =
              args.palette_override && typeof args.palette_override === "object"
                ? (args.palette_override as Record<string, unknown>)
                : null;
            const rawScreens = Array.isArray(args.screens) ? args.screens : [];
            const screens: CollageMotionScreenInput[] = rawScreens.map((item) => {
              const s = (item ?? {}) as Record<string, unknown>;
              return {
                id: typeof s.id === "number" ? s.id : undefined,
                startSec: typeof s.startSec === "number" ? s.startSec : Number(s.start_sec ?? 0),
                endSec: typeof s.endSec === "number" ? s.endSec : Number(s.end_sec ?? 1.5),
                darkMode: Boolean(s.darkMode ?? s.dark_mode),
                overlayText:
                  typeof s.overlayText === "boolean"
                    ? s.overlayText
                    : typeof s.overlay_text === "boolean"
                    ? s.overlay_text
                    : undefined,
                chico: typeof s.chico === "string" ? s.chico : null,
                clave: String(s.clave ?? ""),
                claveCaps: Boolean(s.claveCaps ?? s.clave_caps),
                pushSec:
                  typeof s.pushSec === "number"
                    ? s.pushSec
                    : typeof s.push_sec === "number"
                    ? s.push_sec
                    : null,
                imagePath:
                  typeof s.imagePath === "string"
                    ? s.imagePath
                    : typeof s.image_path === "string"
                    ? s.image_path
                    : null,
                cutoutWhiteBg: Boolean(s.cutoutWhiteBg ?? s.cutout_white_bg),
                fullBleed: Boolean(s.fullBleed ?? s.full_bleed),
                showRing:
                  typeof s.showRing === "boolean"
                    ? s.showRing
                    : typeof s.show_ring === "boolean"
                    ? s.show_ring
                    : undefined,
                sfxCue:
                  typeof s.sfxCue === "string"
                    ? (s.sfxCue as CollageMotionScreenInput["sfxCue"])
                    : typeof s.sfx_cue === "string"
                    ? (s.sfx_cue as CollageMotionScreenInput["sfxCue"])
                    : undefined,
              };
            });
            const res = buildAndRenderCollageMotion(
              {
                title: requireStringArg(args, "title"),
                preset:
                  typeof args.preset === "string" ? (args.preset as MotionPalettePreset) : undefined,
                paletteOverride: pal
                  ? {
                      papelHex:
                        typeof pal.papelHex === "string"
                          ? pal.papelHex
                          : typeof pal.papel_hex === "string"
                          ? pal.papel_hex
                          : undefined,
                      oscuroHex:
                        typeof pal.oscuroHex === "string"
                          ? pal.oscuroHex
                          : typeof pal.oscuro_hex === "string"
                          ? pal.oscuro_hex
                          : undefined,
                      colorHex:
                        typeof pal.colorHex === "string"
                          ? pal.colorHex
                          : typeof pal.color_hex === "string"
                          ? pal.color_hex
                          : undefined,
                      luzHex:
                        typeof pal.luzHex === "string"
                          ? pal.luzHex
                          : typeof pal.luz_hex === "string"
                          ? pal.luz_hex
                          : undefined,
                      tintaHex:
                        typeof pal.tintaHex === "string"
                          ? pal.tintaHex
                          : typeof pal.tinta_hex === "string"
                          ? pal.tinta_hex
                          : undefined,
                    }
                  : undefined,
                claveFont:
                  typeof args.clave_font === "string"
                    ? (args.clave_font as "Instrument Serif" | "Anton" | "Playfair Display")
                    : undefined,
                chicoFont:
                  typeof args.chico_font === "string"
                    ? (args.chico_font as "Inter" | "Poppins" | "Montserrat")
                    : undefined,
                chicoSizePx: typeof args.chico_size_px === "number" ? args.chico_size_px : undefined,
                claveMaxSizePx:
                  typeof args.clave_max_size_px === "number" ? args.clave_max_size_px : undefined,
                fps: args.fps === 30 ? 30 : 60,
                voiceAudioPath:
                  typeof args.voice_audio_path === "string" ? args.voice_audio_path : null,
                outputDir: requireStringArg(args, "output_dir"),
                runQaNow: args.run_qa_now !== false,
                renderVideo: Boolean(args.render_video),
              },
              screens
            );
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "media_cutout_composite": {
            const res = runProCutoutComposite({
              inputImagePath: requireStringArg(args, "input_image_path"),
              outputCutoutPngPath: requireStringArg(args, "output_cutout_png_path"),
              outputShadowPngPath:
                typeof args.output_shadow_png_path === "string"
                  ? args.output_shadow_png_path
                  : null,
              backgroundMode:
                typeof args.background_mode === "string"
                  ? (args.background_mode as CutoutBackgroundMode)
                  : undefined,
              targetEnvHex: typeof args.target_env_hex === "string" ? args.target_env_hex : null,
              bottomFadeRatio:
                typeof args.bottom_fade_ratio === "number" ? args.bottom_fade_ratio : null,
              erodePx: typeof args.erode_px === "number" ? args.erode_px : null,
              threshold: typeof args.threshold === "number" ? args.threshold : null,
              castShadowBlurPx:
                typeof args.cast_shadow_blur_px === "number" ? args.cast_shadow_blur_px : null,
              castShadowOpacity:
                typeof args.cast_shadow_opacity === "number" ? args.cast_shadow_opacity : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "brand_build_anti_slop_landing": {
            const rawFacts = Array.isArray(args.proof_facts) ? args.proof_facts : [];
            const proofFacts = rawFacts.map((item) => {
              const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
              return {
                label: typeof obj.label === "string" ? obj.label : "Dato",
                detail: typeof obj.detail === "string" ? obj.detail : "",
              };
            });
            const rawSteps = Array.isArray(args.steps) ? args.steps : [];
            const steps = rawSteps.map((item) => {
              const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
              return {
                title: typeof obj.title === "string" ? obj.title : "Paso",
                detail: typeof obj.detail === "string" ? obj.detail : "",
              };
            });
            const rawFaqs = Array.isArray(args.faq_items) ? args.faq_items : undefined;
            const faqItems = rawFaqs?.map((item) => {
              const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
              return {
                question: typeof obj.question === "string" ? obj.question : "",
                answer: typeof obj.answer === "string" ? obj.answer : "",
              };
            });
            const pal =
              args.palette_override && typeof args.palette_override === "object"
                ? (args.palette_override as Record<string, unknown>)
                : undefined;

            const res = buildAntiSlopLanding({
              businessId: requireStringArg(args, "business_id"),
              brandName: requireStringArg(args, "brand_name"),
              niche: requireStringArg(args, "niche"),
              cityOrCountry: requireStringArg(args, "city_or_country"),
              headline: requireStringArg(args, "headline"),
              valueProposition: requireStringArg(args, "value_proposition"),
              offerPriceText: typeof args.offer_price_text === "string" ? args.offer_price_text : null,
              whatsappPhone: typeof args.whatsapp_phone === "string" ? args.whatsapp_phone : null,
              websiteUrl: typeof args.website_url === "string" ? args.website_url : null,
              leadEndpointPath:
                typeof args.lead_endpoint_path === "string" ? args.lead_endpoint_path : null,
              utmSource: typeof args.utm_source === "string" ? args.utm_source : null,
              utmContent: typeof args.utm_content === "string" ? args.utm_content : null,
              tone: typeof args.tone === "string" ? (args.tone as LandingTone) : undefined,
              proofFacts,
              steps,
              faqItems,
              paletteOverride: pal
                ? {
                    backgroundHex:
                      typeof pal.background_hex === "string"
                        ? pal.background_hex
                        : typeof pal.backgroundHex === "string"
                          ? pal.backgroundHex
                          : undefined,
                    surfaceHex:
                      typeof pal.surface_hex === "string"
                        ? pal.surface_hex
                        : typeof pal.surfaceHex === "string"
                          ? pal.surfaceHex
                          : undefined,
                    inkHex:
                      typeof pal.ink_hex === "string"
                        ? pal.ink_hex
                        : typeof pal.inkHex === "string"
                          ? pal.inkHex
                          : undefined,
                    accentHex:
                      typeof pal.accent_hex === "string"
                        ? pal.accent_hex
                        : typeof pal.accentHex === "string"
                          ? pal.accentHex
                          : undefined,
                  }
                : undefined,
              outputDir: typeof args.output_dir === "string" ? args.output_dir : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "crm_mine_reactivation_and_ltv": {
            const minDays = typeof args.ltv_min_days === "number" ? args.ltv_min_days : 7;
            const maxDays = typeof args.ltv_max_days === "number" ? args.ltv_max_days : 60;
            const res = mineDatabaseReactivationAndLtv(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              dormantMinHours:
                typeof args.dormant_min_hours === "number" ? args.dormant_min_hours : undefined,
              ltvCheckinDays: [minDays, maxDays],
              referralIncentiveText:
                typeof args.referral_incentive_text === "string"
                  ? args.referral_incentive_text
                  : null,
              limitPerSegment:
                typeof args.limit_per_segment === "number" ? args.limit_per_segment : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "tiktok_live_process_event": {
            const res = processTikTokLiveCommerceEvent(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              roomId: requireStringArg(args, "room_id"),
              eventId: requireStringArg(args, "event_id"),
              eventType: requireStringArg(args, "event_type") as TikTokLiveEventType,
              viewerHandle: requireStringArg(args, "viewer_handle"),
              commentText: typeof args.comment_text === "string" ? args.comment_text : null,
              giftName: typeof args.gift_name === "string" ? args.gift_name : null,
              giftDiamonds: typeof args.gift_diamonds === "number" ? args.gift_diamonds : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res) };
          }

          case "tiktok_live_build_rtmp_pipeline": {
            const res = buildTikTokLiveRtmpPipeline({
              tiktokUsername: requireStringArg(args, "tiktok_username"),
              loopVideoPath: requireStringArg(args, "loop_video_path"),
              rtmpServerUrl:
                typeof args.rtmp_server_url === "string" ? args.rtmp_server_url : null,
              streamKey: typeof args.stream_key === "string" ? args.stream_key : null,
              resolution:
                args.resolution === "720x1280" || args.resolution === "1080x1920"
                  ? args.resolution
                  : undefined,
              videoBitrateKbps:
                typeof args.video_bitrate_kbps === "number" ? args.video_bitrate_kbps : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "missing_stream_key" ? false : false) };
          }

          case "crm_attribute_creative_revenue": {
            const businessId = requireStringArg(args, "business_id");
            const action = typeof args.action === "string" ? args.action : "report";
            if (action === "register") {
              const reg = registerCreativeAssetForAttribution(store, {
                workspace_id: workspaceId,
                business_id: businessId,
                asset_id: typeof args.asset_id === "string" ? args.asset_id : undefined,
                title: requireStringArg(args, "title"),
                kind: (typeof args.kind === "string"
                  ? args.kind
                  : "image") as "video" | "audio" | "image" | "svg" | "font" | "document",
                private_uri: requireStringArg(args, "private_uri"),
                archetype: typeof args.archetype === "string" ? args.archetype : "editorial_prestige",
                channel: typeof args.channel === "string" ? args.channel : "instagram",
                utm_content: typeof args.utm_content === "string" ? args.utm_content : undefined,
                campaign_id: typeof args.campaign_id === "string" ? args.campaign_id : undefined,
                landing_url: typeof args.landing_url === "string" ? args.landing_url : undefined,
              });
              return { jsonrpc: "2.0", id, result: textResult(reg) };
            }
            const report = attributeCreativeRevenue(store, {
              workspace_id: workspaceId,
              business_id: businessId,
              include_synthetic_sales: Boolean(args.include_synthetic_sales),
            });
            return { jsonrpc: "2.0", id, result: textResult(report) };
          }

          case "trailer_build_promo_studio": {
            const rawProofs = Array.isArray(args.proof_points) ? args.proof_points : [];
            const proofPoints = rawProofs.filter((v): v is string => typeof v === "string");
            const rawAssets = Array.isArray(args.asset_paths) ? args.asset_paths : undefined;
            const assetPaths = rawAssets?.filter((v): v is string => typeof v === "string");
            const dur = args.target_duration_sec;
            const targetDurationSec =
              dur === 15 || dur === 30 || dur === 45 || dur === 60 || dur === 90 ? dur : undefined;
            const res = buildTrailerStudioBlueprint({
              title: requireStringArg(args, "title"),
              brandName: requireStringArg(args, "brand_name"),
              archetype:
                typeof args.archetype === "string"
                  ? (args.archetype as TrailerArchetype)
                  : undefined,
              format:
                typeof args.format === "string" ? (args.format as TrailerFormat) : undefined,
              targetDurationSec,
              bpm: typeof args.bpm === "number" ? args.bpm : undefined,
              hookLine: requireStringArg(args, "hook_line"),
              stakesLine: requireStringArg(args, "stakes_line"),
              revealLine: requireStringArg(args, "reveal_line"),
              proofPoints,
              ctaLine: requireStringArg(args, "cta_line"),
              backgroundHex:
                typeof args.background_hex === "string" ? args.background_hex : undefined,
              inkHex: typeof args.ink_hex === "string" ? args.ink_hex : undefined,
              accentHex: typeof args.accent_hex === "string" ? args.accent_hex : undefined,
              assetPaths,
              outputDir: typeof args.output_dir === "string" ? args.output_dir : null,
              renderNow: Boolean(args.render_now),
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "video_captions_and_silence_trim": {
            const rawSegs = Array.isArray(args.segments) ? args.segments : [];
            const segments: TranscriptSegment[] = rawSegs.map((s) => {
              const obj = s && typeof s === "object" ? (s as Record<string, unknown>) : {};
              return {
                start_sec: typeof obj.start_sec === "number" ? obj.start_sec : 0,
                end_sec: typeof obj.end_sec === "number" ? obj.end_sec : 0,
                text: typeof obj.text === "string" ? obj.text : "",
              };
            });
            const rawSil = Array.isArray(args.silences) ? args.silences : undefined;
            const silences: SilenceWindow[] | undefined = rawSil?.map((s) => {
              const obj = s && typeof s === "object" ? (s as Record<string, unknown>) : {};
              return {
                start_sec: typeof obj.start_sec === "number" ? obj.start_sec : 0,
                end_sec: typeof obj.end_sec === "number" ? obj.end_sec : 0,
              };
            });
            const fmt =
              args.format === "16:9" || args.format === "4:5" || args.format === "1:1"
                ? args.format
                : "9:16";
            const res = buildCaptionsAndSilenceTrim({
              inputVideoPath: requireStringArg(args, "input_video_path"),
              segments,
              silences,
              format: fmt,
              maxCharsPerLine:
                typeof args.max_chars_per_line === "number" ? args.max_chars_per_line : undefined,
              minCutDurationSec:
                typeof args.min_cut_duration_sec === "number" ? args.min_cut_duration_sec : undefined,
              outputDir: typeof args.output_dir === "string" ? args.output_dir : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "booking_schedule_and_deposit": {
            const res = scheduleBookingWithDeposit(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              businessName: requireStringArg(args, "business_name"),
              customerName: requireStringArg(args, "customer_name"),
              customerPhone: requireStringArg(args, "customer_phone"),
              serviceLabel: requireStringArg(args, "service_label"),
              startIsoUtc: requireStringArg(args, "start_iso_utc"),
              durationMinutes:
                typeof args.duration_minutes === "number" ? args.duration_minutes : undefined,
              depositAmountMinor:
                typeof args.deposit_amount_minor === "number" ? args.deposit_amount_minor : null,
              currency: typeof args.currency === "string" ? args.currency : undefined,
              paymentMethod:
                typeof args.payment_method === "string"
                  ? (args.payment_method as LocalDepositMethod)
                  : undefined,
              verifiedPaymentReference:
                typeof args.verified_payment_reference === "string"
                  ? args.verified_payment_reference
                  : null,
              locationText: typeof args.location_text === "string" ? args.location_text : null,
              idempotencyKey:
                typeof args.idempotency_key === "string" ? args.idempotency_key : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status === "invalid_input") };
          }

          case "sales_build_pitch_deck": {
            const res = buildVerifiedPitchDeck(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              audienceType:
                args.audience_type === "investors" ||
                args.audience_type === "bank_or_loan" ||
                args.audience_type === "b2b_client" ||
                args.audience_type === "strategic_partner"
                  ? args.audience_type
                  : undefined,
              askText: typeof args.ask_text === "string" ? args.ask_text : null,
              outputDir: typeof args.output_dir === "string" ? args.output_dir : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "media_repurpose_five_pack": {
            const rawPts = Array.isArray(args.core_points) ? args.core_points : [];
            const corePoints = rawPts.filter((v): v is string => typeof v === "string");
            const res = repurposeIntoFivePack({
              brandName: requireStringArg(args, "brand_name"),
              topicTitle: requireStringArg(args, "topic_title"),
              hookLine: requireStringArg(args, "hook_line"),
              corePoints,
              ctaLine: requireStringArg(args, "cta_line"),
              offerPriceText:
                typeof args.offer_price_text === "string" ? args.offer_price_text : null,
              utmBase: typeof args.utm_base === "string" ? args.utm_base : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "video_verify_rendered_mp4": {
            const fmt =
              args.expected_format === "9:16" ||
              args.expected_format === "16:9" ||
              args.expected_format === "1:1" ||
              args.expected_format === "4:5"
                ? args.expected_format
                : undefined;
            const res = verifyRenderedVideoWithFfprobe({
              filePath: requireStringArg(args, "file_path"),
              expectedFormat: fmt,
              minDurationSec:
                typeof args.min_duration_sec === "number" ? args.min_duration_sec : undefined,
              maxDurationSec:
                typeof args.max_duration_sec === "number" ? args.max_duration_sec : undefined,
              requireAudio: Boolean(args.require_audio),
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "passed") };
          }

          case "video_hook_and_thumbnail_qa": {
            const obs =
              args.observed_metrics && typeof args.observed_metrics === "object"
                ? (args.observed_metrics as Record<string, unknown>)
                : undefined;
            const res = buildVideoHooksAndPackaging({
              brandName: requireStringArg(args, "brand_name"),
              topic: requireStringArg(args, "topic"),
              corePromise: requireStringArg(args, "core_promise"),
              proofFact: typeof args.proof_fact === "string" ? args.proof_fact : null,
              targetAudience: requireStringArg(args, "target_audience"),
              platform: requireStringArg(args, "platform") as
                | "youtube"
                | "reels"
                | "tiktok"
                | "shorts",
              observedMetrics: obs
                ? {
                    impressions: typeof obs.impressions === "number" ? obs.impressions : null,
                    three_sec_views:
                      typeof obs.three_sec_views === "number" ? obs.three_sec_views : null,
                    fifteen_sec_views:
                      typeof obs.fifteen_sec_views === "number" ? obs.fifteen_sec_views : null,
                    ctr_percent: typeof obs.ctr_percent === "number" ? obs.ctr_percent : null,
                    verified_leads:
                      typeof obs.verified_leads === "number" ? obs.verified_leads : null,
                  }
                : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "growth_build_editorial_calendar": {
            const rawCh = Array.isArray(args.channels) ? args.channels : undefined;
            const channels = rawCh?.filter((v): v is string => typeof v === "string");
            const res = buildEditorialCalendar30Days({
              brandName: requireStringArg(args, "brand_name"),
              niche: requireStringArg(args, "niche"),
              offerDeliverable: requireStringArg(args, "offer_deliverable"),
              postsPerWeek:
                typeof args.posts_per_week === "number" ? args.posts_per_week : undefined,
              startDateIso:
                typeof args.start_date_iso === "string" ? args.start_date_iso : undefined,
              channels,
              outputDir: typeof args.output_dir === "string" ? args.output_dir : null,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "crm_build_human_retention_plan": {
            const res = buildHumanRetentionPlanLatam(store, {
              workspaceId,
              businessId: requireStringArg(args, "business_id"),
              speechRegister:
                typeof args.speech_register === "string"
                  ? (args.speech_register as LatamSpeechRegister)
                  : undefined,
              ownerOrAdvisorName:
                typeof args.owner_or_advisor_name === "string"
                  ? args.owner_or_advisor_name
                  : null,
              loyaltyPerkText:
                typeof args.loyalty_perk_text === "string" ? args.loyalty_perk_text : null,
              usefulTipText:
                typeof args.useful_tip_text === "string" ? args.useful_tip_text : null,
              inactiveDaysThreshold:
                typeof args.inactive_days_threshold === "number"
                  ? args.inactive_days_threshold
                  : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          case "sales_design_promo_and_gifts": {
            const rawGift =
              args.gift_candidate && typeof args.gift_candidate === "object"
                ? (args.gift_candidate as Record<string, unknown>)
                : null;
            const res = designPromoAndGiftsEconomics({
              unitPrice: typeof args.unit_price === "number" ? args.unit_price : null,
              unitVariableCost:
                typeof args.unit_variable_cost === "number" ? args.unit_variable_cost : null,
              currency: typeof args.currency === "string" ? args.currency : undefined,
              proposedDiscountPercent:
                typeof args.proposed_discount_percent === "number"
                  ? args.proposed_discount_percent
                  : null,
              niche: typeof args.niche === "string" ? (args.niche as PromoGiftNiche) : undefined,
              giftCandidate: rawGift
                ? {
                    itemName:
                      typeof rawGift.item_name === "string"
                        ? rawGift.item_name
                        : typeof rawGift.itemName === "string"
                          ? rawGift.itemName
                          : "Detalle promocional",
                    unitCost:
                      typeof rawGift.unit_cost === "number"
                        ? rawGift.unit_cost
                        : typeof rawGift.unitCost === "number"
                          ? rawGift.unitCost
                          : 0,
                    shippingPerUnit:
                      typeof rawGift.shipping_per_unit === "number"
                        ? rawGift.shipping_per_unit
                        : typeof rawGift.shippingPerUnit === "number"
                          ? rawGift.shippingPerUnit
                          : 0,
                    importTaxPercent:
                      typeof rawGift.import_tax_percent === "number"
                        ? rawGift.import_tax_percent
                        : typeof rawGift.importTaxPercent === "number"
                          ? rawGift.importTaxPercent
                          : 0,
                    packagingAndQrCost:
                      typeof rawGift.packaging_and_qr_cost === "number"
                        ? rawGift.packaging_and_qr_cost
                        : typeof rawGift.packagingAndQrCost === "number"
                          ? rawGift.packagingAndQrCost
                          : 0,
                  }
                : null,
              targetMaxGiftShareOfContributionPercent:
                typeof args.target_max_gift_share_pct === "number"
                  ? args.target_max_gift_share_pct
                  : undefined,
            });
            return { jsonrpc: "2.0", id, result: textResult(res, res.status !== "ready") };
          }

          default:
            return {
              jsonrpc: "2.0",
              id,
              error: { code: -32601, message: `Tool desconocida: ${name}` },
            };
        }
      } catch (err) {
        return {
          jsonrpc: "2.0",
          id,
          result: textResult(
            {
              error: err instanceof Error ? err.message : "Error desconocido",
              name: err instanceof Error ? err.name : "Error",
            },
            true
          ),
        };
      }
      });
    }

    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Método no soportado: ${req.method}` },
    };
  };
}

export function startStdioMcpServer(options: {
  dbPath?: string;
  workspaceId?: string;
  fetchImpl?: typeof fetch;
} = {}): void {
  const dbPath = options.dbPath ?? process.env.SQLITE_DB_PATH ?? "./private/zokral.sqlite";
  const store = new MarketingStore(dbPath);
  const handle = createMcpHandler(store, {
    workspaceId: options.workspaceId ?? process.env.WORKSPACE_ID ?? "ws_default",
    fetchImpl: options.fetchImpl,
  });

  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed) as JsonRpcRequest;
      const res = await handle(req);
      if (res) {
        process.stdout.write(`${JSON.stringify(res)}\n`);
      }
    } catch (err) {
      const errRes: JsonRpcResponse = {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32700,
          message: err instanceof Error ? err.message : "Parse error",
        },
      };
      process.stdout.write(`${JSON.stringify(errRes)}\n`);
    }
  });

  rl.on("close", () => {
    store.close();
  });
}

function isMainModule(): boolean {
  const thisFile = path.resolve(fileURLToPath(import.meta.url));
  const entry = process.argv[1] ? path.resolve(process.argv[1]) : "";
  return thisFile === entry;
}

if (isMainModule()) {
  startStdioMcpServer();
}
