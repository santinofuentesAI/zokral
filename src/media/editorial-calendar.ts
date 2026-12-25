import fs from "node:fs";
import path from "node:path";

export type ContentPillar =
  | "educacion_practica"
  | "prueba_real"
  | "objecion_frecuente"
  | "oferta_directa"
  | "autoridad_local";

export interface EditorialCalendarInput {
  brandName: string;
  niche: string;
  offerDeliverable: string;
  postsPerWeek?: number;
  startDateIso?: string;
  channels?: string[];
  outputDir?: string | null;
}

export interface EditorialCalendarEntry {
  day_index: number;
  date_iso: string;
  channel: string;
  pillar: ContentPillar;
  format: "reel_9x16" | "feed_4x5" | "carousel_5" | "short_trailer" | "gbp_update";
  working_title: string;
  utm_content: string;
  cta_goal: string;
}

export interface EditorialCalendarResult {
  status: "ready" | "invalid_input";
  reason: string;
  brand_name: string;
  posts_per_week: number;
  total_posts: number;
  pillar_distribution: Record<ContentPillar, number>;
  entries: EditorialCalendarEntry[];
  csv_content: string;
  written_files: {
    csv_path: string | null;
    markdown_path: string | null;
  };
}

const PILLARS: ContentPillar[] = [
  "educacion_practica",
  "prueba_real",
  "objecion_frecuente",
  "oferta_directa",
  "autoridad_local",
];

const FORMATS: EditorialCalendarEntry["format"][] = [
  "reel_9x16",
  "carousel_5",
  "feed_4x5",
  "short_trailer",
  "gbp_update",
];

function slug(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 24) || "post";
}

function csvCell(val: string): string {
  return `"${val.replace(/"/g, '""')}"`;
}

function titleForPillar(pillar: ContentPillar, niche: string, offer: string): { title: string; cta: string } {
  switch (pillar) {
    case "educacion_practica":
      return {
        title: `Cómo detectar a tiempo una falla común en ${niche}`,
        cta: "Guarda esta guía o envía tu duda por WhatsApp.",
      };
    case "prueba_real":
      return {
        title: `Caso real del día: revisión verificable de ${offer}`,
        cta: "Agenda una evaluación similar antes de gastar de más.",
      };
    case "objecion_frecuente":
      return {
        title: `¿Conviene reparar o reemplazar? Respuesta honesta en ${niche}`,
        cta: "Escríbenos con tu caso y te damos criterio transparente.",
      };
    case "oferta_directa":
      return {
        title: `Qué incluye exactamente ${offer} y cómo reservar`,
        cta: "Pide disponibilidad esta semana en el formulario o WhatsApp.",
      };
    case "autoridad_local":
      return {
        title: `Por dentro del proceso real de ${offer} (paso a paso)`,
        cta: "Visita nuestra ficha en Google Maps o agenda directo.",
      };
  }
}

export function buildEditorialCalendar30Days(input: EditorialCalendarInput): EditorialCalendarResult {
  const brand = input.brandName.trim();
  const niche = input.niche.trim();
  const offer = input.offerDeliverable.trim();
  if (!brand || !niche || !offer) {
    return {
      status: "invalid_input",
      reason: "Se requieren brandName, niche y offerDeliverable.",
      brand_name: brand,
      posts_per_week: 0,
      total_posts: 0,
      pillar_distribution: {
        educacion_practica: 0,
        prueba_real: 0,
        objecion_frecuente: 0,
        oferta_directa: 0,
        autoridad_local: 0,
      },
      entries: [],
      csv_content: "",
      written_files: { csv_path: null, markdown_path: null },
    };
  }

  const postsPerWeek = Math.max(1, Math.min(7, Math.round(input.postsPerWeek ?? 4)));
  const channels =
    input.channels && input.channels.length > 0
      ? input.channels.map((c) => c.trim()).filter(Boolean)
      : ["instagram", "tiktok", "youtube_shorts", "gbp"];

  const baseDate = input.startDateIso ? new Date(input.startDateIso) : new Date();
  const safeBaseMs = Number.isNaN(baseDate.getTime()) ? Date.now() : baseDate.getTime();
  const stepDays = Math.max(1, Math.round(7 / postsPerWeek));

  const entries: EditorialCalendarEntry[] = [];
  const dist: Record<ContentPillar, number> = {
    educacion_practica: 0,
    prueba_real: 0,
    objecion_frecuente: 0,
    oferta_directa: 0,
    autoridad_local: 0,
  };

  let day = 0;
  let seq = 1;
  while (day < 30) {
    const pillar = PILLARS[(seq - 1) % PILLARS.length]!;
    const channel = channels[(seq - 1) % channels.length]!;
    const format = FORMATS[(seq - 1) % FORMATS.length]!;
    const { title, cta } = titleForPillar(pillar, niche, offer);
    const dateIso = new Date(safeBaseMs + day * 86_400_000).toISOString().slice(0, 10);
    const utm = `${slug(brand)}_d${String(day + 1).padStart(2, "0")}_${slug(channel)}`;
    dist[pillar] += 1;

    entries.push({
      day_index: day + 1,
      date_iso: dateIso,
      channel,
      pillar,
      format,
      working_title: title,
      utm_content: utm,
      cta_goal: cta,
    });

    day += stepDays;
    seq += 1;
  }

  const csvRows = [
    "day,date,channel,pillar,format,title,utm_content,cta",
    ...entries.map((e) =>
      [
        String(e.day_index),
        e.date_iso,
        e.channel,
        e.pillar,
        e.format,
        csvCell(e.working_title),
        e.utm_content,
        csvCell(e.cta_goal),
      ].join(",")
    ),
  ];
  const csvContent = `${csvRows.join("\n")}\n`;

  const written = { csv_path: null as string | null, markdown_path: null as string | null };
  if (input.outputDir?.trim()) {
    const outDir = path.resolve(input.outputDir.trim());
    fs.mkdirSync(outDir, { recursive: true });
    const csvPath = path.join(outDir, "editorial_calendar_30d.csv");
    const mdPath = path.join(outDir, "EDITORIAL_CALENDAR_30D.md");
    fs.writeFileSync(csvPath, csvContent, "utf8");
    const md = [
      `# Calendario Editorial 30 Días — ${brand}`,
      `- **Frecuencia:** ${postsPerWeek} publicaciones/semana (${entries.length} piezas en total)`,
      `- **Canales:** ${channels.join(", ")}`,
      "",
      "| Día | Fecha | Canal | Pilar | Formato | Título | UTM Content |",
      "|---|---|---|---|---|---|---|",
      ...entries.map(
        (e) =>
          `| ${e.day_index} | ${e.date_iso} | ${e.channel} | \`${e.pillar}\` | \`${e.format}\` | ${e.working_title} | \`${e.utm_content}\` |`
      ),
      "",
    ].join("\n");
    fs.writeFileSync(mdPath, md, "utf8");
    written.csv_path = csvPath;
    written.markdown_path = mdPath;
  }

  return {
    status: "ready",
    reason: `Calendario editorial de 30 días listo con ${entries.length} publicaciones y utm_content únicos para atribución O19->O26.`,
    brand_name: brand,
    posts_per_week: postsPerWeek,
    total_posts: entries.length,
    pillar_distribution: dist,
    entries,
    csv_content: csvContent,
    written_files: written,
  };
}
