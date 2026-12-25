import crypto from "node:crypto";
import {
  KnowledgeSource,
  SourceFragment,
  nowUtc,
} from "../contracts/index.js";
import { MarketingStore } from "../workflows/store.js";
import { sanitizeUntrustedText } from "../connectors/apify/research.js";
import { parsePublicHttpUrl, readCappedBody, safeFetchPublicUrl } from "../utils/url-safety.js";

export type BrandNiche =
  | "healthcare_clinics"
  | "finance_legal_b2b"
  | "food_gastronomy"
  | "fitness_sports"
  | "beauty_luxury"
  | "tech_saas"
  | "local_home_auto"
  | "education_coaching";

export interface NicheBrandBenchmark {
  niche: BrandNiche;
  label: string;
  recognized_market_exemplars: string[];
  recommended_logo_archetypes: string[];
  color_strategy_60_30_10: {
    dominant_neutral_60: string;
    primary_category_30: string;
    distinctive_accent_10: string;
    differentiation_note: string;
  };
  typography_guidance: string;
  common_mistakes_to_avoid: string[];
}

export const NICHE_BRAND_BENCHMARKS: Record<BrandNiche, NicheBrandBenchmark> = {
  healthcare_clinics: {
    niche: "healthcare_clinics",
    label: "Salud, Odontología y Clínicas",
    recognized_market_exemplars: [
      "Mayo Clinic (escudo tipográfico sobrio y autoridad limpia)",
      "Cleveland Clinic (geometría modular de 4 bloques simétricos, legible a 16px)",
      "One Medical (minimalismo cálido cercano frente a frialdad hospitalaria)",
    ],
    recommended_logo_archetypes: [
      "Isotipo geométrico limpio + wordmark humanista",
      "Monograma sobrio con trazo uniforme",
    ],
    color_strategy_60_30_10: {
      dominant_neutral_60: "Blanco clínico / marfil suave (#FFFFFF, #F8FAFC)",
      primary_category_30: "Azul profundo o verde salvia/petróleo confiable (#0F4C81, #0F766E)",
      distinctive_accent_10: "Acento cálido humano (coral suave, terracota o ámbar controlado) para romper la uniformidad azul del sector",
      differentiation_note: "Mantener limpieza de confianza (CF-29) evitando la cruz médica genérica o el cliché literal de una muela idéntica a toda la competencia.",
    },
    typography_guidance: "Sans-serif humanista o geométrica de alta legibilidad en pantallas móviles y recetas (p. ej. Inter, Plus Jakarta Sans, Source Sans).",
    common_mistakes_to_avoid: [
      "Usar emblemas médicos saturados con caduceos finos que desaparecen en avatar de WhatsApp (40px)",
      "Estética falsa de 'bata blanca' o sellos inventados (MC-65)",
      "Pasteles claros sobre blanco sin contraste WCAG 4.5:1",
    ],
  },
  finance_legal_b2b: {
    niche: "finance_legal_b2b",
    label: "Finanzas, Legal, Seguros y B2B",
    recognized_market_exemplars: [
      "Stripe (wordmark geométrico de alta precisión + acento único reconocible)",
      "Wise (tipografía audaz + verde distintivo fuera del azul bancario tradicional)",
      "Chase (octágono geométrico abstracto puro, indestructible en blanco y negro)",
    ],
    recommended_logo_archetypes: [
      "Símbolo geométrico abstracto + wordmark sólido",
      "Wordmark tipográfico con ligadura o corte distintivo",
    ],
    color_strategy_60_30_10: {
      dominant_neutral_60: "Gris piedra claro / blanco editorial / carbón (#F8FAFC, #0F172A)",
      primary_category_30: "Azul marino, verde bosque o grafito (Labrecque & Milne: competencia y solidez)",
      distinctive_accent_10: "Esmeralda, cobrizo o lima controlada para botones de cálculo/contacto",
      differentiation_note: "Si todo el mercado local usa azul marino + dorado, ganar Uniqueness (MC-88) con verde profundo o tipografía serif editorial moderna.",
    },
    typography_guidance: "Sans geométrica nítida para UI/tablas + serif de autoridad opcional para titulares institucionales.",
    common_mistakes_to_avoid: [
      "Balanza legal o pilar griego genérico imposible de distinguir",
      "Degradados dorados metálicos que se imprimen mal en 1 tinta",
    ],
  },
  food_gastronomy: {
    niche: "food_gastronomy",
    label: "Gastronomía, Restaurantes y Alimentos",
    recognized_market_exemplars: [
      "Sweetgreen (wordmark limpio + sistema fotográfico apetitoso y colores tierra/verdes frescos)",
      "Starbucks (emblema circular optimizado para vaso, sticker y avatar)",
      "Shake Shack (ícono lineal minimalista + contraste alto negro/blanco/verde)",
    ],
    recommended_logo_archetypes: [
      "Emblema o badge circular para empaques, stickers y avatar",
      "Wordmark con carácter artesanal o retro-limpio",
    ],
    color_strategy_60_30_10: {
      dominant_neutral_60: "Crema cálido, papel kraft o negro mate según ticket",
      primary_category_30: "Terracota, rojo tomate, verde oliva o marrón cacao según cocina",
      distinctive_accent_10: "Mostaza, verde brillante o crema de alto contraste para menús y CTA",
      differentiation_note: "La fotografía real del plato es el protagonista: el branding debe enmarcar sin competir ni ensuciar con marcos recargados.",
    },
    typography_guidance: "Display expresiva con buena personalidad en titulares cortos + sans limpia para precios e ingredientes.",
    common_mistakes_to_avoid: [
      "Ilustraciones hiper-detalladas de cubiertos/gorro de chef ilegibles en sticker o menú QR",
      "Texto claro sobre fotos de comida sin scrim/fondo oscuro detrás",
    ],
  },
  fitness_sports: {
    niche: "fitness_sports",
    label: "Fitness, Gimnasios y Deporte",
    recognized_market_exemplars: [
      "Nike (isotipo simple de un solo trazo, máximo nivel de Doodle Test)",
      "Gymshark (símbolo angular reconocible en ropa y avatar)",
      "Strava (naranja distintivo propio en un mar de apps azules y negras)",
    ],
    recommended_logo_archetypes: [
      "Símbolo dinámico de un solo trazo / ángulo",
      "Monograma condensado de alto impacto",
    ],
    color_strategy_60_30_10: {
      dominant_neutral_60: "Carbón profundo o blanco limpio (#0B0F19, #FFFFFF)",
      primary_category_30: "Negro grafito / acero oscuro",
      distinctive_accent_10: "Naranja eléctrico, rojo coral o lima de alta activación (Labrecque & Milne: excitación)",
      differentiation_note: "Evitar copiar el combo genérico negro + neón verde sin símbolo propio; un solo acento cálido con isotipo simple destaca más.",
    },
    typography_guidance: "Sans condensada o grotesca pesada en titulares + tabular numerals para pesos, tiempos y planes.",
    common_mistakes_to_avoid: [
      "Mancuernas o bíceps genéricos idénticos a cientos de gimnasios locales",
      "Tipografía ultra-itálica delgada ilegible en video vertical con movimiento",
    ],
  },
  beauty_luxury: {
    niche: "beauty_luxury",
    label: "Belleza, Estética, Moda y Lujo",
    recognized_market_exemplars: [
      "Aesop (sistema tipográfico austero y etiqueta constante = altísima Uniqueness sin ícono complejo)",
      "Glossier (monograma 'G' simple + rosa/neutro propio y tono cercano)",
      "Chanel / YSL (monograma entrelazado bicromático perfecto en relieve y 16px)",
    ],
    recommended_logo_archetypes: [
      "Wordmark editorial con espaciado cuidado",
      "Monograma minimalista de líneas limpias",
    ],
    color_strategy_60_30_10: {
      dominant_neutral_60: "Hueso, alabastro, arena o negro editorial (#FAF7F2, #111111)",
      primary_category_30: "Tonos minerales desaturados, espresso o crema",
      distinctive_accent_10: "Borgoña, oliva oscuro o terracota sutil (cuidado con dorado claro sin contraste)",
      differentiation_note: "En lujo/estética, el aire visual (espacio negativo) comunica más valor que llenar cada píxel con brillos.",
    },
    typography_guidance: "Serif moderna de contraste medio o sans editorial ligera; cuidar tamaño mínimo ≥16px en móvil.",
    common_mistakes_to_avoid: [
      "Tipografías script manuscritas imposibles de leer en subtítulos 9:16 o tarjetas pequeñas",
      "Dorado pastel o beige sobre blanco con contraste WCAG < 2:1",
    ],
  },
  tech_saas: {
    niche: "tech_saas",
    label: "Tecnología, Software y SaaS",
    recognized_market_exemplars: [
      "Linear (isotipo geométrico nítido + sistema monocromático con jerarquía impecable)",
      "Notion (cubo minimalista blanco y negro reconocible instantáneamente en pestaña del navegador)",
      "Figma (geometría modular simple con paleta acotada)",
    ],
    recommended_logo_archetypes: [
      "Isotipo geométrico modular pensable como favicon 16px",
      "Wordmark limpio con marca abstracta lateral",
    ],
    color_strategy_60_30_10: {
      dominant_neutral_60: "Gris frío muy claro / pizarra oscuro (#F9FAFB, #09090B)",
      primary_category_30: "Tinta neutra o azul/índigo sobrio",
      distinctive_accent_10: "Acento único de acción (naranja, cobalto, esmeralda) evitando el cliché morado-neón genérico de IA",
      differentiation_note: "El mercado SaaS/IA está saturado de destellos (sparkles) y gradientes morados; usar geometría simple + un color sólido distintivo separa inmediatamente.",
    },
    typography_guidance: "Sans geométrica o neo-grotesca con soporte tabular y monoespaciada opcional para métricas.",
    common_mistakes_to_avoid: [
      "Ícono de cerebros/circuitos/estrellitas IA indistinguibles",
      "Degradados complejos que pierden definición en SVG pequeño o modo claro/oscuro",
    ],
  },
  local_home_auto: {
    niche: "local_home_auto",
    label: "Servicios Locales, Hogar, Construcción y Automotriz",
    recognized_market_exemplars: [
      "Bosch / Makita / DeWalt (colores industriales altamente distintivos en uniforme, caja y vehículo)",
      "Roto-Rooter / Servicio local estructurado (emblema legible a distancia en rotulación de vehículo)",
    ],
    recommended_logo_archetypes: [
      "Emblema sólido robusto para uniforme, rótulo y furgoneta",
      "Monograma grueso de alto contraste",
    ],
    color_strategy_60_30_10: {
      dominant_neutral_60: "Blanco o gris industrial limpio (#FFFFFF, #F1F5F9)",
      primary_category_30: "Azul industrial, grafito o verde sólido",
      distinctive_accent_10: "Amarillo seguridad, naranja o rojo vivo (excelente visibilidad en calle y mapas)",
      differentiation_note: "En servicios locales, el cliente busca seriedad y confianza anti-estafa (MC-62): logotipo nítido + foto real de equipo/vehículo uniformado en GBP supera cualquier arte abstracto.",
    },
    typography_guidance: "Sans-serif gruesa y abierta (alta legibilidad a distancia en rótulos, WhatsApp y Maps).",
    common_mistakes_to_avoid: [
      "Logos caseros con 5 colores, sombras 3D o tipografía ilegible sobre fondo de foto",
      "Siluetas genéricas de casa + llave inglesa que nadie recuerda al día siguiente",
    ],
  },
  education_coaching: {
    niche: "education_coaching",
    label: "Educación, Academias, Cursos y Mentoría",
    recognized_market_exemplars: [
      "Duolingo (mascota/personaje expresivo = DBA con altísimo Fame & Uniqueness)",
      "Coursera / Khan Academy (marca simple + foco en claridad tipográfica)",
    ],
    recommended_logo_archetypes: [
      "Símbolo simple o personaje/mascota distintiva",
      "Wordmark limpio + insignia compacta",
    ],
    color_strategy_60_30_10: {
      dominant_neutral_60: "Crema editorial o blanco limpio (#FFFDF8, #FFFFFF)",
      primary_category_30: "Azul académico, verde vivo o tinta oscura",
      distinctive_accent_10: "Ámbar, coral o verde vibrante para progreso y llamadas a la acción",
      differentiation_note: "Evitar birretes o libros abiertos genéricos; construir un activo distintivo propio (color + estructura visual de láminas/pizarra).",
    },
    typography_guidance: "Sans humanista cálida de lectura larga cómoda + display limpia para conceptos clave.",
    common_mistakes_to_avoid: [
      "Estética 'guru/vende-humo' recargada de dorados y fuego",
      "Diapositivas/miniaturas saturadas con 4 fuentes distintas",
    ],
  },
};

export interface ContrastPairReport {
  foreground: string;
  background: string;
  ratio: number;
  passes_aa_normal: boolean; // >= 4.5
  passes_aa_large: boolean; // >= 3.0
}

export interface LogoAuditInput {
  svgContent?: string | null;
  hasVectorSvg?: boolean | null;
  worksInMonochrome?: boolean | null;
  legibleAt32px?: boolean | null;
  hasIconMarkAvatar?: boolean | null;
}

export interface LogoAuditSummary {
  mode: "svg_inspected" | "metadata_declared" | "missing";
  missing_reason: string;
  svg_security_clean: boolean | null;
  viewbox_present: boolean | null;
  primitive_count: number | null;
  raster_embedded: boolean | null;
  heavy_gradients_or_filters: boolean | null;
  detected_colors_count: number | null;
  monochrome_ready: boolean | null;
  micro_scale_friendly: boolean | null;
  has_icon_mark_avatar: boolean | null;
}

export interface AuditBrandIdentityInput {
  workspaceId: string;
  businessId: string | null;
  actor: string;
  brandName: string;
  niche: BrandNiche;
  paletteHexes: string[];
  fonts?: string[];
  logo?: LogoAuditInput;
  websiteUrl?: string | null;
  htmlContent?: string | null;
  fetchImpl?: typeof fetch;
}

export interface SlopSignalFinding {
  severity: "critical" | "high" | "medium";
  code: string;
  tell: string;
  evidence_excerpt: string;
  fix: string;
}

export interface AntiSlopWebAuditResult {
  evaluated: boolean;
  anti_slop_score: number | null;
  verdict: "clean_studio_grade" | "minor_ai_tells" | "heavy_ai_slop" | "not_evaluated";
  detected_signals: SlopSignalFinding[];
  missing_reason: string;
}

export interface BrandRecommendation {
  severity: "critical" | "high" | "medium" | "info";
  pillar: "logo_engineering" | "color_wcag" | "distinctiveness_dba" | "niche_fit" | "web_brand_hygiene" | "anti_ai_slop";
  code: string;
  message: string;
}

export interface BrandIdentityAuditResult {
  status: "ok" | "invalid_input" | "provider_unavailable";
  missing_reason: string;
  brand_name: string;
  niche_benchmark: NicheBrandBenchmark;
  score: number;
  palette_audit: {
    valid_hexes: string[];
    invalid_inputs: string[];
    color_count: number;
    palette_pairs: ContrastPairReport[];
    accessible_on_white_aa_normal: string[];
    accessible_on_dark_aa_normal: string[];
    has_accessible_text_pair: boolean;
  };
  logo_audit: LogoAuditSummary;
  web_brand_signals: {
    audited_url: string;
    favicon_present: boolean;
    og_image_present: boolean;
    theme_color: string | null;
    inline_svg_count: number;
    detected_fonts: string[];
    detected_css_hexes: string[];
  } | null;
  slop_audit?: AntiSlopWebAuditResult;
  recommendations: BrandRecommendation[];
  ready_to_use_palette_tokens?: {
    brand_bg_hex: string;
    brand_surface_hex: string;
    brand_primary_hex: string;
    brand_accent_hex: string;
    brand_text_hex: string;
    css_variables_snippet: string;
    avatar_and_dba_checklist: string[];
  };
  source: KnowledgeSource | null;
  fragment: SourceFragment | null;
}

/**
 * Normalizes a 3-digit or 6-digit hex color string into #RRGGBB, or returns null if invalid.
 */
export function normalizeHexColor(raw: string): string | null {
  const cleaned = raw.trim();
  const shortMatch = cleaned.match(/^#([0-9a-f]{3})$/i);
  if (shortMatch?.[1]) {
    const [r, g, b] = shortMatch[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const fullMatch = cleaned.match(/^#([0-9a-f]{6})$/i);
  if (fullMatch?.[1]) {
    return `#${fullMatch[1].toUpperCase()}`;
  }
  return null;
}

/**
 * Computes W3C WCAG 2.1 relative luminance for an sRGB #RRGGBB color.
 */
export function relativeLuminance(hex: string): number {
  const norm = normalizeHexColor(hex);
  if (!norm) {
    throw new Error(`Color hex inválido: ${hex}`);
  }
  const r8 = Number.parseInt(norm.slice(1, 3), 16) / 255;
  const g8 = Number.parseInt(norm.slice(3, 5), 16) / 255;
  const b8 = Number.parseInt(norm.slice(5, 7), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

  return 0.2126 * toLinear(r8) + 0.7152 * toLinear(g8) + 0.0722 * toLinear(b8);
}

/**
 * Computes W3C WCAG 2.1 contrast ratio between two hex colors (1.00 to 21.00).
 */
export function calculateContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(ratio * 100) / 100;
}

/**
 * Evaluates an SVG string or declared metadata against Rand/Haviv logo criteria (MC-90, MC-91, MC-95).
 */
export function auditLogoSpec(logo?: LogoAuditInput): LogoAuditSummary {
  if (logo?.svgContent && logo.svgContent.trim().length > 0) {
    const svg = logo.svgContent;
    const hasScript = /<script\b/i.test(svg);
    const hasInlineHandler = /\son[a-z]+\s*=/i.test(svg);
    const hasJsUri = /javascript:/i.test(svg);
    const securityClean = !hasScript && !hasInlineHandler && !hasJsUri;

    const viewboxPresent = /\bviewBox\s*=\s*["'][^"']+["']/i.test(svg);
    const rasterEmbedded = /<image\b/i.test(svg);
    const heavyGradientsOrFilters = /<(filter|linearGradient|radialGradient)\b/i.test(svg);
    const primitiveCount =
      svg.match(/<(path|circle|rect|polygon|polyline|line|ellipse)\b/gi)?.length ?? 0;

    const colorSet = new Set<string>();
    for (const m of svg.matchAll(/#([0-9a-f]{3}|[0-9a-f]{6})\b/gi)) {
      const normalized = normalizeHexColor(`#${m[1]}`);
      if (normalized) colorSet.add(normalized);
    }

    const monochromeReady = !rasterEmbedded && !heavyGradientsOrFilters && primitiveCount > 0;
    const microScaleFriendly = viewboxPresent && !rasterEmbedded && primitiveCount > 0 && primitiveCount <= 25;

    return {
      mode: "svg_inspected",
      missing_reason: "",
      svg_security_clean: securityClean,
      viewbox_present: viewboxPresent,
      primitive_count: primitiveCount,
      raster_embedded: rasterEmbedded,
      heavy_gradients_or_filters: heavyGradientsOrFilters,
      detected_colors_count: colorSet.size,
      monochrome_ready: monochromeReady,
      micro_scale_friendly: microScaleFriendly,
      has_icon_mark_avatar: logo.hasIconMarkAvatar ?? null,
    };
  }

  if (
    logo &&
    (logo.hasVectorSvg !== undefined ||
      logo.worksInMonochrome !== undefined ||
      logo.legibleAt32px !== undefined ||
      logo.hasIconMarkAvatar !== undefined)
  ) {
    return {
      mode: "metadata_declared",
      missing_reason: "svg_file_not_provided_evaluated_from_declared_flags",
      svg_security_clean: null,
      viewbox_present: logo.hasVectorSvg ?? null,
      primitive_count: null,
      raster_embedded: logo.hasVectorSvg === false ? true : null,
      heavy_gradients_or_filters: null,
      detected_colors_count: null,
      monochrome_ready: logo.worksInMonochrome ?? null,
      micro_scale_friendly: logo.legibleAt32px ?? null,
      has_icon_mark_avatar: logo.hasIconMarkAvatar ?? null,
    };
  }

  return {
    mode: "missing",
    missing_reason: "no_logo_svg_or_metadata_provided_cannot_verify_scalability",
    svg_security_clean: null,
    viewbox_present: null,
    primitive_count: null,
    raster_embedded: null,
    heavy_gradients_or_filters: null,
    detected_colors_count: null,
    monochrome_ready: null,
    micro_scale_friendly: null,
    has_icon_mark_avatar: null,
  };
}

export function extractWebBrandSignals(
  html: string,
  auditedUrl: string
): NonNullable<BrandIdentityAuditResult["web_brand_signals"]> {
  const faviconPresent = /<link[^>]+rel=["'][^"']*\b(icon|shortcut icon|apple-touch-icon)\b[^"']*["']/i.test(html);
  const ogImagePresent = /<meta[^>]+property=["']og:image["'][^>]+content=["'][^"']+["']/i.test(html);
  const themeColorMatch =
    html.match(/<meta[^>]+name=["']theme-color["'][^>]*content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*name=["']theme-color["']/i);
  const themeColor = themeColorMatch?.[1] ? normalizeHexColor(themeColorMatch[1]) : null;

  const inlineSvgCount = html.match(/<svg\b/gi)?.length ?? 0;

  const detectedFonts = new Set<string>();
  for (const m of html.matchAll(/fonts\.googleapis\.com\/css2?\?[^"']*family=([^"'&]+)/gi)) {
    const familyRaw = decodeURIComponent(m[1] ?? "").split(":")[0]?.replace(/\+/g, " ").trim();
    if (familyRaw) detectedFonts.add(familyRaw);
  }
  for (const m of html.matchAll(/font-family\s*:\s*([^;}{"']+)/gi)) {
    const firstFont = m[1]?.split(",")[0]?.replace(/["']/g, "").trim();
    if (firstFont && firstFont.length <= 40) detectedFonts.add(firstFont);
  }

  const hexSet = new Set<string>();
  if (themeColor) hexSet.add(themeColor);
  for (const m of html.matchAll(/#([0-9a-f]{6})\b/gi)) {
    const norm = normalizeHexColor(`#${m[1]}`);
    if (norm) hexSet.add(norm);
    if (hexSet.size >= 12) break;
  }

  return {
    audited_url: auditedUrl,
    favicon_present: faviconPresent,
    og_image_present: ogImagePresent,
    theme_color: themeColor,
    inline_svg_count: inlineSvgCount,
    detected_fonts: [...detectedFonts].slice(0, 8),
    detected_css_hexes: [...hexSet],
  };
}

/**
 * Audits HTML/CSS markup and copy for common "AI slop" visual, structural, and verbal tells
 * (floating ALL-CAPS eyebrows, purple glow orbs, gradient headline spans, 3-col identical cards,
 * emoji UI bullets, placeholder residue, and hype clichés).
 */
export function auditAntiAiSlopWeb(htmlContent?: string | null): AntiSlopWebAuditResult {
  if (!htmlContent || !htmlContent.trim()) {
    return {
      evaluated: false,
      anti_slop_score: null,
      verdict: "not_evaluated",
      detected_signals: [],
      missing_reason: "No se proporcionó html_content ni HTML público de website_url para auditar señales AI-slop (G04).",
    };
  }

  const raw = htmlContent;
  const plainText = raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const signals: SlopSignalFinding[] = [];
  let slopScore = 100;

  const pushSignal = (penalty: number, finding: SlopSignalFinding) => {
    slopScore -= penalty;
    signals.push(finding);
  };

  // 1. ALL-CAPS floating eyebrow tags above headings
  const eyebrowMatch = raw.match(
    /(?:uppercase[^"']{0,60}tracking-(?:wide|wider|widest)|text-xs[^"']{0,40}uppercase)[^>]*>[^<]{2,60}<\/(?:span|div|p)>\s*<h[1-3]\b/i,
  );
  if (eyebrowMatch) {
    pushSignal(12, {
      severity: "high",
      code: "SLOP_ALL_CAPS_EYEBROW",
      tell: "Etiqueta flotante en MAYÚSCULAS (eyebrow pill) encima del título principal.",
      evidence_excerpt: sanitizeUntrustedText(eyebrowMatch[0].slice(0, 120)),
      fix: "Elimina la etiqueta superior en mayúsculas y deja que el <h1> hable por sí mismo con tipografía y escala claras.",
    });
  }

  // 2. Purple / indigo glowing radial gradient orbs
  const purpleGlowMatch = raw.match(
    /radial-gradient\([^)]*(?:purple|violet|indigo|fuchsia|#7c3aed|#8b5cf6|#a855f7|#6366f1)[^)]*\)|blur-(?:2xl|3xl)[^"']{0,40}(?:bg-purple|bg-indigo|bg-violet)/i,
  );
  if (purpleGlowMatch) {
    pushSignal(15, {
      severity: "high",
      code: "SLOP_PURPLE_RADIAL_GLOW",
      tell: "Mancha/orbe radial púrpura-índigo con blur genérico de plantilla IA.",
      evidence_excerpt: sanitizeUntrustedText(purpleGlowMatch[0].slice(0, 120)),
      fix: "Sustituye los halos púrpura por superficies planas coherentes con tu paleta 60-30-10 o fotografía/interfaz real del producto.",
    });
  }

  // 3. Gradient-clipped headline words
  const gradTextMatch = raw.match(
    /<h[1-3]\b[^>]*>[\s\S]{0,160}bg-clip-text[\s\S]{0,80}text-transparent[\s\S]{0,80}<\/h[1-3]>/i,
  );
  if (gradTextMatch) {
    pushSignal(10, {
      severity: "medium",
      code: "SLOP_GRADIENT_HEADLINE_TEXT",
      tell: "Titular con palabra degradada (bg-clip-text text-transparent) típica de plantillas generadas.",
      evidence_excerpt: sanitizeUntrustedText(gradTextMatch[0].slice(0, 120)),
      fix: "Usa peso tipográfico, contraste limpio o escala editorial en un solo color accesible WCAG AA.",
    });
  }

  // 4. Repeated 3-column card kit or card-in-card nesting
  const has3ColCards =
    /grid-cols-3/i.test(raw) && ((raw.match(/rounded-(?:lg|xl|2xl)[^"']*shadow/gi)?.length ?? 0) >= 3 || (raw.match(/class=["'][^"']*\bcard\b/gi)?.length ?? 0) >= 3);
  const hasNestedCard = /<div[^>]*class=["'][^"']*\bcard\b[^"']*["'][^>]*>[\s\S]{0,400}<div[^>]*class=["'][^"']*\bcard\b/i.test(raw);
  if (has3ColCards || hasNestedCard) {
    pushSignal(15, {
      severity: "high",
      code: "SLOP_COOKIE_CUTTER_CARDS",
      tell: hasNestedCard
        ? "Contenedores anidados (card-in-card) innecesarios."
        : "Grilla simétrica repetitiva de 3 tarjetas SaaS idénticas con sombra genérica.",
      evidence_excerpt: hasNestedCard ? "card-in-card nesting" : "grid-cols-3 + >=3 shadowed cards",
      fix: "Alterna ritmos de sección (layout asimétrico, texto editorial, tabla comparativa real o demo/foto a tamaño completo).",
    });
  }

  // 5. Emojis used as UI icons / bullets
  const emojiMatches = plainText.match(/[\u{1F680}\u{2728}\u{1F525}\u{1F4A1}\u{26A1}\u{1F3AF}\u{1F48E}]/gu);
  if (emojiMatches && emojiMatches.length >= 2) {
    pushSignal(12, {
      severity: "high",
      code: "SLOP_EMOJI_UI_ICONS",
      tell: `Uso de emojis (${[...new Set(emojiMatches)].slice(0, 4).join(" ")}) en lugar de iconografía SVG consistente.`,
      evidence_excerpt: sanitizeUntrustedText(emojiMatches.slice(0, 5).join(" ")),
      fix: "Reemplaza los emojis decorativos por iconos SVG uniformes (stroke coherente) o elimínalos si no aportan significado.",
    });
  }

  // 6. AI slop verbal buzzwords & cliché contrasts (EN / ES)
  const slopCopyMatch = plainText.match(
    /\b(?:unlock the power|supercharge your|game-changer|next-generation|best-in-class|in today's fast-paced world|tapestry|delve|potencia tu negocio|al siguiente nivel|en el mundo actual|de vanguardia)\b|(?:\b(?:it's not just|no es solo)\b[^.]{3,50},\s*(?:it's|es)\b)/i,
  );
  if (slopCopyMatch) {
    pushSignal(14, {
      severity: "high",
      code: "SLOP_AI_COPY_CLICHES",
      tell: "Copywriting genérico típico de LLM (clichés vacíos o contraste 'No es X, es Y').",
      evidence_excerpt: sanitizeUntrustedText(slopCopyMatch[0].slice(0, 100)),
      fix: "Sustituye adjetivos vacíos por hechos verificables concretos del negocio (precio, plazo, cobertura o mecanismo real).",
    });
  }

  // 7. Template / placeholder residue
  const residueMatch = plainText.match(
    /lorem ipsum|\[company name\]|\[tu empresa\]|\{\{[a-z0-9_]+\}\}/i,
  );
  if (residueMatch) {
    pushSignal(20, {
      severity: "critical",
      code: "SLOP_TEMPLATE_RESIDUE",
      tell: "Residuo de plantilla sin rellenar (Lorem ipsum, placeholders o llaves {{token}}).",
      evidence_excerpt: sanitizeUntrustedText(residueMatch[0]),
      fix: "Reemplaza todo texto de relleno por información real del cliente o déjalo fuera antes de publicar.",
    });
  }

  // 7b. Dark glassmorphism + decorative pulse dot AI-slop combo
  const hasDarkGlass = /#0[0-9a-f]{5}/i.test(raw) && /backdrop-filter\s*:\s*[^;]*blur\(/i.test(raw);
  const hasPulseDot = /pulse-dot|animation\s*:\s*pulse\b/i.test(raw);
  if (hasDarkGlass && hasPulseDot) {
    pushSignal(18, {
      severity: "high",
      code: "SLOP_DARK_GLASS_PULSE_COMBO",
      tell: "Fórmula cliché de landing IA: fondo casi negro + glassmorphism blur + punto pulsante decorativo.",
      evidence_excerpt: "dark background + backdrop-filter: blur + pulse-dot",
      fix: "Usa un arquetipo real del nicho (ej. Bosch blanco/azul/rojo para taller técnico, clínica editorial limpia o restaurante fotográfico).",
    });
  }

  // 8. Unsourced cliché vanity stats
  const vanityStatMatch = plainText.match(
    /(?:^|\s)(?:99\.99%|10[,.]000\+\s*(?:teams|users|clientes|equipos)?|10x\s*(?:faster|m[aá]s r[aá]pido)|50[,.]000\+\s*(?:users|clientes|usuarios)?)(?=\s|[.,!?;]|$)/i,
  );
  if (vanityStatMatch && !/<cite\b|data-source=/i.test(raw)) {
    pushSignal(12, {
      severity: "high",
      code: "SLOP_UNVERIFIED_VANITY_STAT",
      tell: "Cifra de vanidad cliché sin fuente verificable (viola estética anti-slop y honestidad G02/G03).",
      evidence_excerpt: sanitizeUntrustedText(vanityStatMatch[0]),
      fix: "Usa exclusivamente métricas reales verificadas con fuente explícita o elimina las cifras inventadas.",
    });
  }

  const finalSlopScore = Math.max(0, Math.min(100, slopScore));
  const verdict: AntiSlopWebAuditResult["verdict"] =
    finalSlopScore >= 85
      ? "clean_studio_grade"
      : finalSlopScore >= 60
        ? "minor_ai_tells"
        : "heavy_ai_slop";

  return {
    evaluated: true,
    anti_slop_score: finalSlopScore,
    verdict,
    detected_signals: signals,
    missing_reason: "",
  };
}

/**
 * Audits brand visual identity (palette WCAG 2.1 contrast, logo SVG/scalability/monochrome,
 * niche benchmark fit, and optional live web hygiene) with strict G01/G04/G12 safeguards.
 */
export async function auditBrandIdentity(
  store: MarketingStore | null,
  input: AuditBrandIdentityInput
): Promise<BrandIdentityAuditResult> {
  const benchmark = NICHE_BRAND_BENCHMARKS[input.niche];

  // 1. Validate & analyze palette WCAG 2.1
  const validHexes: string[] = [];
  const invalidInputs: string[] = [];
  for (const raw of input.paletteHexes) {
    const norm = normalizeHexColor(raw);
    if (norm) {
      if (!validHexes.includes(norm)) validHexes.push(norm);
    } else {
      invalidInputs.push(raw);
    }
  }

  const palettePairs: ContrastPairReport[] = [];
  for (let i = 0; i < validHexes.length; i += 1) {
    for (let j = i + 1; j < validHexes.length; j += 1) {
      const a = validHexes[i]!;
      const b = validHexes[j]!;
      const ratio = calculateContrastRatio(a, b);
      palettePairs.push({
        foreground: a,
        background: b,
        ratio,
        passes_aa_normal: ratio >= 4.5,
        passes_aa_large: ratio >= 3.0,
      });
    }
  }

  const accessibleOnWhite = validHexes.filter(
    (c) => calculateContrastRatio(c, "#FFFFFF") >= 4.5
  );
  const accessibleOnDark = validHexes.filter(
    (c) => calculateContrastRatio(c, "#0F172A") >= 4.5
  );
  const hasInternalAccessiblePair = palettePairs.some((p) => p.passes_aa_normal);
  const hasAccessibleTextPair =
    validHexes.length >= 2
      ? hasInternalAccessiblePair
      : accessibleOnWhite.length > 0 || accessibleOnDark.length > 0;

  // 2. Logo audit
  const logoAudit = auditLogoSpec(input.logo);

  // 3. Optional web brand hygiene inspection & Anti-AI-Slop HTML check
  let webBrandSignals: BrandIdentityAuditResult["web_brand_signals"] = null;
  let webFetchFailedReason: string | null = null;
  let inspectedHtml: string | null =
    input.htmlContent && input.htmlContent.trim() ? input.htmlContent : null;
  if (input.websiteUrl) {
    let targetUrl: URL;
    try {
      targetUrl = parsePublicHttpUrl(input.websiteUrl);
    } catch (err) {
      return {
        status: "invalid_input",
        missing_reason: `URL de sitio inválida: ${err instanceof Error ? err.message : "unknown"}`,
        brand_name: input.brandName,
        niche_benchmark: benchmark,
        score: 0,
        palette_audit: {
          valid_hexes: validHexes,
          invalid_inputs: invalidInputs,
          color_count: validHexes.length,
          palette_pairs: palettePairs,
          accessible_on_white_aa_normal: accessibleOnWhite,
          accessible_on_dark_aa_normal: accessibleOnDark,
          has_accessible_text_pair: hasAccessibleTextPair,
        },
        logo_audit: logoAudit,
        web_brand_signals: null,
        recommendations: [],
        source: null,
        fragment: null,
      };
    }

    const fetchFn = input.fetchImpl ?? fetch;
    try {
      const res = await safeFetchPublicUrl(
        targetUrl.toString(),
        {
          method: "GET",
          signal: AbortSignal.timeout(10000),
        },
        fetchFn
      );
      if (res.ok) {
        const html = await readCappedBody(res);
        if (!inspectedHtml) inspectedHtml = html;
        webBrandSignals = extractWebBrandSignals(html, targetUrl.toString());
      } else {
        webFetchFailedReason = `HTTP ${res.status} al inspeccionar ${targetUrl.toString()}`;
      }
    } catch (err) {
      webFetchFailedReason = `Error de red al inspeccionar ${targetUrl.toString()}: ${err instanceof Error ? err.message : "unknown"}`;
    }
  }

  // 4. Score & recommendations (transparent breakdown)
  const recommendations: BrandRecommendation[] = [];
  let score = 100;

  // Color & WCAG checks
  if (invalidInputs.length > 0) {
    score -= 5;
    recommendations.push({
      severity: "medium",
      pillar: "color_wcag",
      code: "INVALID_HEX_COLORS",
      message: `Colores con formato hex inválido ignorados: ${invalidInputs.join(", ")}. Usa formato #RRGGBB.`,
    });
  }
  if (validHexes.length === 0) {
    score -= 25;
    recommendations.push({
      severity: "high",
      pillar: "color_wcag",
      code: "MISSING_BRAND_PALETTE",
      message: "Falta paleta hex declarada (missing_reason: pendiente entrega de paleta). Define sistema 60-30-10 antes de producir creativos.",
    });
  } else {
    if (validHexes.length > 5) {
      score -= 8;
      recommendations.push({
        severity: "medium",
        pillar: "distinctiveness_dba",
        code: "TOO_MANY_BRAND_COLORS",
        message: `La paleta tiene ${validHexes.length} colores. Ehrenberg-Bass y la regla 60-30-10 recomiendan 3–4 colores consistentes para construir memoria de marca (MC-88, MC-93).`,
      });
    }
    if (!hasAccessibleTextPair) {
      score -= 20;
      recommendations.push({
        severity: "critical",
        pillar: "color_wcag",
        code: "WCAG_NO_ACCESSIBLE_PAIR",
        message: "Ningún color de la paleta alcanza contraste WCAG 2.1 AA (≥4.5:1) para texto normal (ni entre sí ni sobre blanco/oscuro). Crea una variante oscura accesible (MC-92).",
      });
    }
  }

  // Logo checks
  if (logoAudit.mode === "missing") {
    score -= 25;
    recommendations.push({
      severity: "high",
      pillar: "logo_engineering",
      code: "MISSING_LOGO_SPEC",
      message: "No se entregó SVG ni metadatos del logotipo (G04). Valida formato vectorial SVG, versión monocroma y legibilidad a 16-40px antes de pautar.",
    });
  } else {
    if (logoAudit.svg_security_clean === false) {
      score -= 30;
      recommendations.push({
        severity: "critical",
        pillar: "logo_engineering",
        code: "SVG_XSS_RISK_DETECTED",
        message: "El SVG contiene <script>, manejadores on* o javascript:. Sanitiza el SVG inmediatamente antes de alojarlo o renderizarlo (MC-95).",
      });
    }
    if (logoAudit.raster_embedded) {
      score -= 15;
      recommendations.push({
        severity: "high",
        pillar: "logo_engineering",
        code: "LOGO_RASTER_NOT_TRUE_VECTOR",
        message: "El logo usa mapa de bits (<image>) en lugar de trazos vectoriales reales; perderá nitidez al escalar a rótulos o comprimir en video (MC-91).",
      });
    }
    if (logoAudit.monochrome_ready === false) {
      score -= 10;
      recommendations.push({
        severity: "high",
        pillar: "logo_engineering",
        code: "LOGO_NOT_MONOCHROME_READY",
        message: "El logo depende de gradientes/filtros o no tiene versión monocroma sólida. Sagi Haviv / Paul Rand exigen que funcione primero en blanco y negro puro (MC-91).",
      });
    }
    if (logoAudit.micro_scale_friendly === false) {
      score -= 10;
      recommendations.push({
        severity: "high",
        pillar: "logo_engineering",
        code: "LOGO_FAILS_MICRO_SCALE",
        message: `El logo es complejo (${logoAudit.primitive_count ?? "varias"} primitivas o sin viewBox) para avatar circular (40px WhatsApp/IG) y favicon (16px). Simplifica un icon_mark compacto.`,
      });
    }
    if (logoAudit.detected_colors_count !== null && logoAudit.detected_colors_count > 4) {
      score -= 6;
      recommendations.push({
        severity: "medium",
        pillar: "logo_engineering",
        code: "LOGO_TOO_MANY_COLORS",
        message: `El SVG del logo usa ${logoAudit.detected_colors_count} colores distintos; limítalo a 1–3 tintas para máxima memorabilidad y bajo costo de impresión.`,
      });
    }
    if (logoAudit.has_icon_mark_avatar === false) {
      score -= 5;
      recommendations.push({
        severity: "medium",
        pillar: "distinctiveness_dba",
        code: "MISSING_AVATAR_ICON_MARK",
        message: "Crea una variante cuadrada/circular (icon_mark) sin texto pequeño para WhatsApp Business, Instagram, TikTok y Google Business Profile.",
      });
    }
  }

  // Typography & web hygiene
  if (!input.fonts || input.fonts.length === 0) {
    score -= 4;
    recommendations.push({
      severity: "medium",
      pillar: "niche_fit",
      code: "MISSING_TYPOGRAPHY_PAIRING",
      message: `Define 1–2 tipografías consistentes para el nicho (${benchmark.typography_guidance}).`,
    });
  }

  if (webFetchFailedReason) {
    recommendations.push({
      severity: "info",
      pillar: "web_brand_hygiene",
      code: "WEB_BRAND_UNAVAILABLE",
      message: `${webFetchFailedReason} (señales web no verificables, G04).`,
    });
  }

  if (webBrandSignals) {
    if (!webBrandSignals.favicon_present) {
      score -= 3;
      recommendations.push({
        severity: "medium",
        pillar: "web_brand_hygiene",
        code: "MISSING_WEB_FAVICON",
        message: "Falta <link rel=\"icon\"> en la web: afecta el reconocimiento en pestañas del navegador y resultados móviles de Google.",
      });
    }
    if (!webBrandSignals.og_image_present) {
      score -= 3;
      recommendations.push({
        severity: "medium",
        pillar: "web_brand_hygiene",
        code: "MISSING_OG_IMAGE",
        message: "Falta <meta property=\"og:image\">: al compartir enlaces por WhatsApp o DM (Sends per Reach), el preview saldrá sin imagen de marca.",
      });
    }
  }

  const slopAudit = auditAntiAiSlopWeb(inspectedHtml);
  if (slopAudit.evaluated && slopAudit.detected_signals.length > 0) {
    const slopPenalty = Math.min(25, slopAudit.detected_signals.length * 6);
    score -= slopPenalty;
    for (const sig of slopAudit.detected_signals) {
      recommendations.push({
        severity: sig.severity,
        pillar: "anti_ai_slop",
        code: sig.code,
        message: `${sig.tell} Corrección: ${sig.fix}`,
      });
    }
  }

  recommendations.push({
    severity: "info",
    pillar: "distinctiveness_dba",
    code: "DBA_CONSISTENCY_GUIDE",
    message: `Estrategia de diferenciación en ${benchmark.label}: ${benchmark.color_strategy_60_30_10.differentiation_note}`,
  });

  const finalScore = Math.max(0, Math.min(100, score));

  // 5. Persist neutralized brand audit snapshot in SQLite if store is provided (G01 / G12 / KT05)
  let source: KnowledgeSource | null = null;
  let fragment: SourceFragment | null = null;
  if (store) {
    const ts = nowUtc();
    const snapshot = JSON.stringify({
      brand_name: input.brandName,
      niche: input.niche,
      score: finalScore,
      valid_hexes: validHexes,
      logo_audit: logoAudit,
      web_brand_signals: webBrandSignals,
      slop_audit_score: slopAudit.anti_slop_score,
    });
    const hash = `sha256:${crypto.createHash("sha256").update(snapshot).digest("hex")}`;
    const scope: KnowledgeSource["scope"] =
      input.businessId !== null ? "business_private" : "public_reference";

    const existing = store.findKnowledgeSourceByHash(
      input.workspaceId,
      input.businessId,
      hash
    );
    if (existing) {
      source = existing as KnowledgeSource;
      if (input.businessId !== null) {
        const fragments = store.listEntities<SourceFragment>(
          input.workspaceId,
          input.businessId,
          "O08_SourceFragment"
        );
        fragment = fragments.find((f) => f.source_id === source?.id) ?? null;
      }
    } else {
      source = store.saveEntity<KnowledgeSource>(
        input.workspaceId,
        input.businessId,
        "O07_KnowledgeSource",
        {
          id: `src_${crypto.randomUUID().slice(0, 12)}`,
          workspace_id: input.workspaceId,
          schema_version: "1.0",
          created_at: ts,
          updated_at: ts,
          created_by: input.actor,
          business_id: input.businessId,
          scope,
          kind: "brand_identity_audit",
          title: sanitizeUntrustedText(`Brand Audit: ${input.brandName}`),
          author: input.actor,
          original_uri: input.websiteUrl ?? `zokral://brand/${input.businessId ?? "public"}`,
          received_at: ts,
          published_at: null,
          content_hash: hash,
          language: "und",
          access_status: "accessible",
          usage_scope: scope === "business_private" ? "business_research_only" : "public_reference",
          raw_asset_id: null,
        }
      );

      fragment = store.saveEntity<SourceFragment>(
        input.workspaceId,
        input.businessId,
        "O08_SourceFragment",
        {
          id: `frag_${crypto.randomUUID().slice(0, 12)}`,
          workspace_id: input.workspaceId,
          schema_version: "1.0",
          created_at: ts,
          updated_at: ts,
          created_by: input.actor,
          business_id: input.businessId,
          source_id: source.id,
          locator: `brand:${input.niche}`,
          original_text_or_asset: sanitizeUntrustedText(snapshot),
          extraction_method: "wcag_svg_niche_benchmark_audit",
          modality: "web_summary",
          coverage: "palette_svg_and_html_meta_only",
          limitations: [
            "logo_aesthetic_memorability_requires_human_review",
            "fame_and_uniqueness_require_category_buyer_survey",
          ],
        }
      );
    }
  }

  return {
    status: "ok",
    missing_reason: "",
    brand_name: input.brandName,
    niche_benchmark: benchmark,
    score: finalScore,
    palette_audit: {
      valid_hexes: validHexes,
      invalid_inputs: invalidInputs,
      color_count: validHexes.length,
      palette_pairs: palettePairs,
      accessible_on_white_aa_normal: accessibleOnWhite,
      accessible_on_dark_aa_normal: accessibleOnDark,
      has_accessible_text_pair: hasAccessibleTextPair,
    },
    logo_audit: logoAudit,
    web_brand_signals: webBrandSignals,
    slop_audit: slopAudit,
    recommendations,
    ready_to_use_palette_tokens: {
      brand_bg_hex: "#FFFFFF",
      brand_surface_hex: "#F8FAFC",
      brand_primary_hex: accessibleOnWhite[0] ?? validHexes[0] ?? "#0F172A",
      brand_accent_hex: validHexes[1] ?? validHexes[0] ?? "#059669",
      brand_text_hex: accessibleOnWhite[0] ?? "#0F172A",
      css_variables_snippet: `:root {\n  --brand-bg: #FFFFFF;\n  --brand-surface: #F8FAFC;\n  --brand-primary: ${accessibleOnWhite[0] ?? validHexes[0] ?? "#0F172A"};\n  --brand-accent: ${validHexes[1] ?? validHexes[0] ?? "#059669"};\n  --brand-text: ${accessibleOnWhite[0] ?? "#0F172A"};\n}`,
      avatar_and_dba_checklist: [
        "Exportar versión de símbolo puro (solo isotipo sin texto largo) para avatar circular 40x40px en WhatsApp y Google Maps.",
        "Probar el logo en negro puro (#0F172A) sobre blanco y blanco puro (#FFFFFF) sobre fondo oscuro.",
        `Diferenciar el acento de categoría según referente del nicho (${benchmark.label}).`,
      ],
    },
    source,
    fragment,
  };
}
