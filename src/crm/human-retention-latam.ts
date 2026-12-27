import type { Business, Lead, Offer, Sale } from "../contracts/index.js";
import type { MarketingStore } from "../workflows/store.js";

export type LatamSpeechRegister =
  | "voseo_cr"
  | "voseo_ar"
  | "tuteo_cercano"
  | "usted_respetuoso";

export type HumanRitualStage =
  | "bienvenida_calida_post_venta"
  | "chequeo_de_uso_sin_venta"
  | "valor_util_sin_promo"
  | "detalle_o_lealtad_real"
  | "invitacion_referido_natural"
  | "recontacto_humano_inactivo";

export interface HumanRetentionInput {
  workspaceId: string;
  businessId: string;
  speechRegister?: LatamSpeechRegister;
  ownerOrAdvisorName?: string | null;
  loyaltyPerkText?: string | null;
  usefulTipText?: string | null;
  nowUnix?: number;
  inactiveDaysThreshold?: number;
}

export interface HumanRetentionRitual {
  stage: HumanRitualStage;
  timing_window: string;
  channel: "whatsapp_texto_o_voz" | "llamada_o_voz_whatsapp" | "whatsapp_texto";
  hard_sell_allowed: boolean;
  message_template: string;
  voice_note_script_15s: string;
  purpose: string;
  robotic_tone_flags: string[];
}

export interface HumanRetentionPlanResult {
  status: "ready" | "missing_business";
  reason: string;
  business_name: string | null;
  speech_register: LatamSpeechRegister;
  rituals: HumanRetentionRitual[];
  human_handoff_rules: string[];
  anti_bot_audit: {
    all_messages_human_clean: boolean;
    flagged_count: number;
  };
  retention_metrics: {
    verified_sales_count: number;
    unique_buying_leads: number;
    repeat_buying_leads: number;
    repeat_rate: number | null;
    inactive_leads_count: number;
    missing_reason: string | null;
  };
}

const ROBOTIC_PATTERNS: Array<{ code: string; regex: RegExp; hint: string }> = [
  { code: "COLD_SALUTATION", regex: /\bestimad[oa]\s+(usuario|cliente)\b/i, hint: "Usa el nombre real del cliente." },
  { code: "NO_REPLY_WALL", regex: /\bno responda a este mensaje\b/i, hint: "Abre conversación real; nunca cierres la respuesta." },
  { code: "TICKET_BOT_SPEAK", regex: /\bsu (ticket|solicitud|caso) ha sido (generad[oa]|cread[oa])\b/i, hint: "Di quién lo revisa y cuándo responde." },
  { code: "HARD_SELL_HYPE", regex: /\b(increíble oferta exclusiva|por tiempo limitado|no te lo pierdas|última oportunidad)\b/i, hint: "Evita presión artificial; ofrece ayuda real." },
];

export function detectRoboticToneFlags(text: string): string[] {
  const flags: string[] = [];
  for (const p of ROBOTIC_PATTERNS) {
    if (p.regex.test(text)) {
      flags.push(`${p.code}: ${p.hint}`);
    }
  }
  return flags;
}

function defaultRegisterFromCountry(country: string): LatamSpeechRegister {
  const c = country.trim().toUpperCase();
  if (c === "CR") return "voseo_cr";
  if (c === "AR" || c === "UY") return "voseo_ar";
  return "tuteo_cercano";
}

function phrases(reg: LatamSpeechRegister) {
  switch (reg) {
    case "voseo_cr":
      return {
        howAreYou: "¿Cómo vas?",
        howDidItGo: "¿Cómo te fue",
        anyDoubt: "si te queda cualquier duda me escribís directo",
        tellMeHonest: "contame con confianza si hay algo que mejorar",
        ifHelps: "si conocés a alguien a quien le sirva",
        noPressure: "y si ya no lo necesitás, cero problema",
      };
    case "voseo_ar":
      return {
        howAreYou: "¿Cómo andás?",
        howDidItGo: "¿Cómo te fue",
        anyDoubt: "si te surge cualquier duda escribime directo",
        tellMeHonest: "decime con confianza si algo no salió como esperabas",
        ifHelps: "si conocés a alguien que le pueda venir bien",
        noPressure: "y si por ahora no lo necesitás, no pasa nada",
      };
    case "usted_respetuoso":
      return {
        howAreYou: "¿Cómo se encuentra?",
        howDidItGo: "¿Cómo le fue",
        anyDoubt: "si tiene cualquier consulta me escribe con confianza",
        tellMeHonest: "cuénteme por favor si hay algo que podamos mejorar",
        ifHelps: "si conoce a alguien a quien le pueda servir",
        noPressure: "y si por ahora no lo requiere, no hay ningún problema",
      };
    case "tuteo_cercano":
      return {
        howAreYou: "¿Cómo estás?",
        howDidItGo: "¿Cómo te fue",
        anyDoubt: "si te queda cualquier duda me escribes directo",
        tellMeHonest: "cuéntame con confianza si hay algo que podamos mejorar",
        ifHelps: "si conoces a alguien a quien le pueda servir",
        noPressure: "y si por ahora no lo necesitas, no hay ningún problema",
      };
  }
}

export function buildHumanRetentionPlanLatam(
  store: MarketingStore,
  input: HumanRetentionInput
): HumanRetentionPlanResult {
  const biz = store.getEntity<Business>(
    input.workspaceId,
    input.businessId,
    "O01_Business",
    input.businessId
  );

  if (!biz) {
    return {
      status: "missing_business",
      reason: `No se encontró O01_Business para business_id=${input.businessId}.`,
      business_name: null,
      speech_register: input.speechRegister ?? "tuteo_cercano",
      rituals: [],
      human_handoff_rules: [],
      anti_bot_audit: { all_messages_human_clean: true, flagged_count: 0 },
      retention_metrics: {
        verified_sales_count: 0,
        unique_buying_leads: 0,
        repeat_buying_leads: 0,
        repeat_rate: null,
        inactive_leads_count: 0,
        missing_reason: "missing_business",
      },
    };
  }

  const reg = input.speechRegister ?? defaultRegisterFromCountry(biz.country);
  const p = phrases(reg);
  const sender = input.ownerOrAdvisorName?.trim() || biz.commercial_owner;
  const offers = store.listEntities<Offer>(input.workspaceId, input.businessId, "O03_Offer");
  const primaryOffer = offers.find((o) => o.approval_status === "approved") ?? offers[0] ?? null;
  const item = primaryOffer?.deliverable ?? "tu compra";

  const leads = store.listEntities<Lead>(input.workspaceId, input.businessId, "O24_Lead");
  const sales = store
    .listEntities<Sale>(input.workspaceId, input.businessId, "O26_Sale")
    .filter((s) => s.confirmation_basis !== "synthetic_test_sale");

  const salesByLead = new Map<string, number>();
  for (const s of sales) {
    for (const lid of s.lead_ids) {
      salesByLead.set(lid, (salesByLead.get(lid) ?? 0) + 1);
    }
  }
  const uniqueBuyers = salesByLead.size;
  const repeatBuyers = [...salesByLead.values()].filter((c) => c >= 2).length;
  const repeatRate = uniqueBuyers > 0 ? Number((repeatBuyers / uniqueBuyers).toFixed(4)) : null;

  const nowSec = input.nowUnix ?? Math.floor(Date.now() / 1000);
  const inactiveDays = Math.max(14, input.inactiveDaysThreshold ?? 60);
  const inactiveLeads = leads.filter((l) => {
    if (l.dedup_status === "test_lead") return false;
    if (["lost", "invalid", "duplicate", "disqualified"].includes(l.qualification_status)) return false;
    const tsSec = Math.floor(Date.parse(l.updated_at || l.created_at) / 1000);
    if (!Number.isFinite(tsSec)) return false;
    return (nowSec - tsSec) / 86400 >= inactiveDays;
  }).length;

  const tipClause =
    input.usefulTipText?.trim() ||
    `un detalle práctico para sacarle más provecho y cuidar ${item}`;
  const perkClause = input.loyaltyPerkText?.trim()
    ? `Queremos agradecer tu confianza con: ${input.loyaltyPerkText.trim()}.`
    : "Cuando necesites volver, escríbenos directo para darte prioridad de agenda (define un beneficio real antes de ofrecer descuentos G04).";

  const rawRituals: Array<Omit<HumanRetentionRitual, "robotic_tone_flags">> = [
    {
      stage: "bienvenida_calida_post_venta",
      timing_window: "0 a 24 horas después de entrega o compra",
      channel: "whatsapp_texto_o_voz",
      hard_sell_allowed: false,
      message_template: `Hola [Nombre], soy ${sender} de ${biz.name}. Gracias de verdad por confiar en nosotros con ${item}. ${p.anyDoubt}, aquí estoy pendiente.`,
      voice_note_script_15s: `"Hola [Nombre], habla ${sender} de ${biz.name}. Solo quería darte las gracias en persona por la confianza con ${item}. Cualquier duda que te salga en estos días me escribís por aquí mismo."`,
      purpose: "Romper la sensación de transacción fría y poner rostro humano desde el día 1.",
    },
    {
      stage: "chequeo_de_uso_sin_venta",
      timing_window: "Día 7 a 14 post-compra",
      channel: "whatsapp_texto_o_voz",
      hard_sell_allowed: false,
      message_template: `Hola [Nombre], ${p.howAreYou} Soy ${sender}. ${p.howDidItGo} con ${item}? ${p.tellMeHonest}.`,
      voice_note_script_15s: `"Hola [Nombre], ¿cómo vas? Quería saber cómo te ha ido esta semana con ${item} y si todo salió como esperabas. Sin venderte nada, solo pendiente de que quedés bien."`,
      purpose: "Prevenir deserción silenciosa y resolver fricciones antes de que el cliente se vaya.",
    },
    {
      stage: "valor_util_sin_promo",
      timing_window: "Día 21 a 30 post-compra",
      channel: "whatsapp_texto",
      hard_sell_allowed: false,
      message_template: `Hola [Nombre], te comparto ${tipClause}. No es promo, solo un consejo útil por si te sirve hoy. Un saludo de ${sender}.`,
      voice_note_script_15s: `"Hola [Nombre], acordándome de ${item} te grabo rápido este tip: ${tipClause}. Ojalá te sirva."`,
      purpose: "Nutrir confianza y mantenerse presente aportando valor real.",
    },
    {
      stage: "detalle_o_lealtad_real",
      timing_window: "Al cumplir recompra o 45–60 días",
      channel: "whatsapp_texto_o_voz",
      hard_sell_allowed: true,
      message_template: `Hola [Nombre], gracias por volver a contar con ${biz.name}. ${perkClause}`,
      voice_note_script_15s: `"Hola [Nombre], gracias por seguir confiando en nosotros. ${perkClause}"`,
      purpose: "Premiar lealtad sin obligar a descargar apps ni llenar formularios.",
    },
    {
      stage: "invitacion_referido_natural",
      timing_window: "Solo tras señal positiva explícita o recompra",
      channel: "whatsapp_texto",
      hard_sell_allowed: false,
      message_template: `Qué alegría saber que quedaste contento con ${item}. Como negocio local nos ayuda mucho el boca a boca: ${p.ifHelps}, nos encanta atenderlo igual de bien.`,
      voice_note_script_15s: `"Me alegra un montón que te haya servido ${item}. Si algún día a un amigo o familiar le sirve, con mucho gusto lo atendemos igual."`,
      purpose: "Activar el boca a boca genuino característico de LATAM sin sonar interesado.",
    },
    {
      stage: "recontacto_humano_inactivo",
      timing_window: `${inactiveDays}+ días sin actividad`,
      channel: "llamada_o_voz_whatsapp",
      hard_sell_allowed: false,
      message_template: `Hola [Nombre], soy ${sender} de ${biz.name}. Hace rato no sabemos de ti y solo quería saludarte y saber si te podemos ayudar con algo este mes, ${p.noPressure}.`,
      voice_note_script_15s: `"Hola [Nombre], habla ${sender} de ${biz.name}. Hace tiempo no nos escribimos; solo quería saludarte y ver cómo seguís, y si necesitás algo aquí estamos sin ningún compromiso."`,
      purpose: "Recuperar clientes dormidos con respeto y puerta de salida limpia (cero culpa).",
    },
  ];

  const rituals: HumanRetentionRitual[] = rawRituals.map((r) => ({
    ...r,
    robotic_tone_flags: detectRoboticToneFlags(r.message_template),
  }));
  const flaggedCount = rituals.reduce((acc, r) => acc + r.robotic_tone_flags.length, 0);

  return {
    status: "ready",
    reason: `Plan de retención humana LATAM (${reg}) listo con ${rituals.length} rituales y auditoría anti-bot.`,
    business_name: biz.name,
    speech_register: reg,
    rituals,
    human_handoff_rules: [
      "Reclamo, molestia o devolución: pausar automatización al instante y responder por persona real (ideal nota de voz < 25s o llamada).",
      "Cliente frecuente o ticket alto: seguimiento directo del dueño o asesor asignado recordando historial previo.",
      "Duda técnica fuera de alcance: no adivinar ni enviar menú genérico; confirmar con el equipo y dar hora exacta de respuesta.",
      "Respetar opt-in explícito y cualquier solicitud de no recibir mensajes (evita bloqueos en WhatsApp).",
    ],
    anti_bot_audit: {
      all_messages_human_clean: flaggedCount === 0,
      flagged_count: flaggedCount,
    },
    retention_metrics: {
      verified_sales_count: sales.length,
      unique_buying_leads: uniqueBuyers,
      repeat_buying_leads: repeatBuyers,
      repeat_rate: repeatRate,
      inactive_leads_count: inactiveLeads,
      missing_reason:
        uniqueBuyers === 0
          ? "Sin ventas O26 verificadas aún: repeat_rate se reporta como null (G04)."
          : null,
    },
  };
}
