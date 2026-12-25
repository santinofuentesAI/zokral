export interface HookAndPackagingInput {
  brandName: string;
  topic: string;
  corePromise: string;
  proofFact?: string | null;
  targetAudience: string;
  platform: "youtube" | "reels" | "tiktok" | "shorts";
  observedMetrics?: {
    impressions?: number | null;
    three_sec_views?: number | null;
    fifteen_sec_views?: number | null;
    ctr_percent?: number | null;
    verified_leads?: number | null;
  };
}

export interface HookVariant {
  id: string;
  angle: "contrarian_error" | "direct_proof" | "cost_of_inaction";
  first_two_seconds_line: string;
  visual_action_frame_0: string;
  test_hypothesis: string;
}

export interface HookAndPackagingResult {
  status: "ready" | "invalid_input";
  reason: string;
  platform: HookAndPackagingInput["platform"];
  packaging: {
    recommended_title: string;
    title_char_count: number;
    title_warnings: string[];
    thumbnail_concept: string;
    thumbnail_text_max_3_words: string;
  };
  hook_variants: HookVariant[];
  retention_diagnosis: {
    thumbstop_rate_3s: number | null;
    hold_rate_15s: number | null;
    ctr_percent: number | null;
    verified_leads: number | null;
    missing_reason: string | null;
    economic_guard: string;
  };
}

function pickThumbnailWords(topic: string): string {
  const words = topic
    .trim()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .split(/\s+/)
    .filter((w) => w.length > 2);
  return words.slice(0, 3).join(" ").toUpperCase() || "PRUEBA REAL";
}

/**
 * Generates packaging (title + thumbnail concept without repeating the title),
 * 3 testable 0-2s hook variants, and honest retention diagnostics (G04/G11).
 */
export function buildVideoHooksAndPackaging(input: HookAndPackagingInput): HookAndPackagingResult {
  const topic = input.topic.trim();
  const promise = input.corePromise.trim();
  const audience = input.targetAudience.trim();
  if (!topic || !promise || !audience) {
    return {
      status: "invalid_input",
      reason: "Se requieren topic, corePromise y targetAudience.",
      platform: input.platform,
      packaging: {
        recommended_title: "",
        title_char_count: 0,
        title_warnings: [],
        thumbnail_concept: "",
        thumbnail_text_max_3_words: "",
      },
      hook_variants: [],
      retention_diagnosis: {
        thumbstop_rate_3s: null,
        hold_rate_15s: null,
        ctr_percent: null,
        verified_leads: null,
        missing_reason: "invalid_input",
        economic_guard: "G11: retención y CTR son diagnósticos; el éxito se decide con CPQL y ventas O26.",
      },
    };
  }

  const rawTitle = input.platform === "youtube" ? `${topic}: ${promise}` : `${topic} — ${promise}`;
  const title = rawTitle.length > 68 ? `${rawTitle.slice(0, 65).trim()}...` : rawTitle;
  const titleWarnings: string[] = [];
  if (rawTitle.length > 60) {
    titleWarnings.push(`Título original tenía ${rawTitle.length} caracteres; en móvil se trunca cerca de los 55–60.`);
  }

  const proofClause = input.proofFact?.trim() || "mostrando la prueba real en pantalla";
  const thumbWords = pickThumbnailWords(topic);

  const m = input.observedMetrics ?? {};
  const imp = typeof m.impressions === "number" && m.impressions > 0 ? m.impressions : null;
  const v3 = typeof m.three_sec_views === "number" && m.three_sec_views >= 0 ? m.three_sec_views : null;
  const v15 = typeof m.fifteen_sec_views === "number" && m.fifteen_sec_views >= 0 ? m.fifteen_sec_views : null;

  const thumbstop = imp !== null && v3 !== null ? Math.round((v3 / imp) * 10000) / 100 : null;
  const hold15 = v3 !== null && v3 > 0 && v15 !== null ? Math.round((v15 / v3) * 10000) / 100 : null;
  const missingReason =
    thumbstop === null && hold15 === null
      ? "Sin impresiones/vistas reales reportadas: métricas devueltas como null (G04)."
      : null;

  return {
    status: "ready",
    reason: `Packaging, 3 hooks (0–2s) y diagnóstico honesto listos para ${input.platform}.`,
    platform: input.platform,
    packaging: {
      recommended_title: title,
      title_char_count: title.length,
      title_warnings: titleWarnings,
      thumbnail_concept: `Primer plano real del objeto/resultado (${proofClause}) sobre fondo limpio de alto contraste, rostro u objeto mirando hacia el texto corto. No repetir el título literal.`,
      thumbnail_text_max_3_words: thumbWords,
    },
    hook_variants: [
      {
        id: "hook_a_error",
        angle: "contrarian_error",
        first_two_seconds_line: `Si eres ${audience}, deja de hacer esto antes de revisar ${topic}.`,
        visual_action_frame_0: "Plano cerrado mostrando el error común en los primeros 0.5s con corte directo.",
        test_hypothesis: "Mayor freno de scroll en audiencia tibia que ya sufrió el error.",
      },
      {
        id: "hook_b_proof",
        angle: "direct_proof",
        first_two_seconds_line: `Así se comprueba ${topic}: ${proofClause}.`,
        visual_action_frame_0: "Demostración física/pantalla del resultado real desde el cuadro 0 (sin intro ni logo).",
        test_hypothesis: "Mayor retención al segundo 15 y mejor calidad de lead.",
      },
      {
        id: "hook_c_cost",
        angle: "cost_of_inaction",
        first_two_seconds_line: `El error con ${topic} que te hace pagar doble sin darte cuenta.`,
        visual_action_frame_0: "Comparativa visual split (antes vs después / pieza dañada vs funcional).",
        test_hypothesis: "Mejor CTR en campañas frías enfocadas en ahorrar dinero o tiempo.",
      },
    ],
    retention_diagnosis: {
      thumbstop_rate_3s: thumbstop,
      hold_rate_15s: hold15,
      ctr_percent: typeof m.ctr_percent === "number" ? m.ctr_percent : null,
      verified_leads: typeof m.verified_leads === "number" ? m.verified_leads : null,
      missing_reason: missingReason,
      economic_guard: "G11: Hook Rate, Hold Rate y CTR son diagnósticos creativos; la decisión de presupuesto se toma con CPQL, cierres O26 y contribución neta.",
    },
  };
}
