import fs from "node:fs";
import path from "node:path";
import type { Business, Lead, Offer, Sale } from "../contracts/index.js";
import type { MarketingStore } from "../workflows/store.js";

export interface PitchDeckInput {
  workspaceId: string;
  businessId: string;
  audienceType?: "investors" | "bank_or_loan" | "b2b_client" | "strategic_partner";
  askText?: string | null;
  outputDir?: string | null;
}

export interface PitchSlide {
  slide_number: number;
  title: string;
  bullets: string[];
  data_source_note: string;
}

export interface PitchDeckResult {
  status: "ready" | "missing_business";
  reason: string;
  business_name: string | null;
  slides: PitchSlide[];
  markdown: string;
  printable_html: string;
  written_files: {
    markdown_path: string | null;
    html_path: string | null;
  };
}

function esc(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMoney(amountMinor: number, currency: string, scale: number): string {
  const val = amountMinor / Math.pow(10, scale);
  return `${val.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${currency}`;
}

export function buildVerifiedPitchDeck(
  store: MarketingStore,
  input: PitchDeckInput
): PitchDeckResult {
  const business = store.getEntity<Business>(
    input.workspaceId,
    input.businessId,
    "O01_Business",
    input.businessId
  );

  if (!business) {
    return {
      status: "missing_business",
      reason: `No se encontró O01_Business para business_id=${input.businessId}.`,
      business_name: null,
      slides: [],
      markdown: "",
      printable_html: "",
      written_files: { markdown_path: null, html_path: null },
    };
  }

  const offers = store.listEntities<Offer>(input.workspaceId, input.businessId, "O03_Offer");
  const primaryOffer = offers.find((o) => o.approval_status === "approved") ?? offers[0] ?? null;
  const leads = store.listEntities<Lead>(input.workspaceId, input.businessId, "O24_Lead");
  const sales = store
    .listEntities<Sale>(input.workspaceId, input.businessId, "O26_Sale")
    .filter((s) => s.confirmation_basis !== "synthetic_test_sale");

  const revenueByCurrency: Record<string, { amount_minor: number; scale: number }> = {};
  for (const s of sales) {
    const curr = s.net_revenue.currency;
    const prev = revenueByCurrency[curr];
    if (!prev) revenueByCurrency[curr] = { amount_minor: s.net_revenue.amount_minor, scale: s.net_revenue.scale };
    else if (prev.scale === s.net_revenue.scale) prev.amount_minor += s.net_revenue.amount_minor;
  }

  const revSummary =
    Object.keys(revenueByCurrency).length > 0
      ? Object.entries(revenueByCurrency)
          .map(([curr, v]) => formatMoney(v.amount_minor, curr, v.scale))
          .join(" + ")
      : "No disponible aún (sin ventas O26 verificadas)";

  const unitPrice = primaryOffer?.price_basis
    ? formatMoney(primaryOffer.price_basis.amount_minor, primaryOffer.price_basis.currency, primaryOffer.price_basis.scale)
    : "Pendiente de definir (G04)";

  const unitCost = primaryOffer?.variable_cost_basis
    ? formatMoney(
        primaryOffer.variable_cost_basis.amount_minor,
        primaryOffer.variable_cost_basis.currency,
        primaryOffer.variable_cost_basis.scale
      )
    : "Pendiente de definir (G04)";

  const audienceLabel = input.audienceType ?? "b2b_client";

  const slides: PitchSlide[] = [
    {
      slide_number: 1,
      title: business.name,
      bullets: [
        `Sector: ${business.sector}`,
        `Mercado: ${business.country} (${business.reporting_currency})`,
        `Audiencia del deck: ${audienceLabel}`,
      ],
      data_source_note: "O01_Business",
    },
    {
      slide_number: 2,
      title: "Problema concreto que resolvemos",
      bullets: [
        primaryOffer?.problem ?? "Por completar: describe el problema medible del cliente.",
        `Quién lo sufre: ${primaryOffer?.audience ?? "Por completar"}`,
      ],
      data_source_note: "O03_Offer",
    },
    {
      slide_number: 3,
      title: "Solución y oferta",
      bullets: [
        `Entregable principal: ${primaryOffer?.deliverable ?? "Por completar"}`,
        `Disponibilidad: ${primaryOffer?.availability ?? "Por confirmar"}`,
        `Condiciones: ${primaryOffer?.eligibility?.join(", ") || "Por confirmar"}`,
      ],
      data_source_note: "O03_Offer",
    },
    {
      slide_number: 4,
      title: "Tracción verificada (sin humo)",
      bullets: [
        `Leads registrados (O24): ${leads.length}`,
        `Ventas reales verificadas (O26, excluye test): ${sales.length}`,
        `Ingresos netos verificados: ${revSummary}`,
      ],
      data_source_note: "O24_Lead + O26_Sale (G04)",
    },
    {
      slide_number: 5,
      title: "Economía unitaria actual",
      bullets: [
        `Precio base de oferta: ${unitPrice}`,
        `Costo variable declarado: ${unitCost}`,
        primaryOffer?.price_basis && primaryOffer.variable_cost_basis &&
        primaryOffer.price_basis.currency === primaryOffer.variable_cost_basis.currency &&
        primaryOffer.price_basis.scale === primaryOffer.variable_cost_basis.scale
          ? `Contribución bruta por venta: ${formatMoney(
              primaryOffer.price_basis.amount_minor - primaryOffer.variable_cost_basis.amount_minor,
              primaryOffer.price_basis.currency,
              primaryOffer.price_basis.scale
            )}`
          : "Contribución bruta: no calculable hasta confirmar precio y costo en misma moneda.",
      ],
      data_source_note: "O03_Offer (G04)",
    },
    {
      slide_number: 6,
      title: "Objetivos declarados",
      bullets: business.objectives.slice(0, 5),
      data_source_note: "O01_Business",
    },
    {
      slide_number: 7,
      title: "Datos pendientes de verificar",
      bullets:
        business.missing_fields.length > 0
          ? business.missing_fields.slice(0, 6)
          : ["Sin campos faltantes críticos declarados en O01_Business."],
      data_source_note: "Auditoría de completitud (G04)",
    },
    {
      slide_number: 8,
      title: "Siguiente paso y solicitud",
      bullets: [
        input.askText?.trim() || "Definir alcance piloto, plazo de revisión y responsables.",
        `Responsable comercial: ${business.commercial_owner}`,
      ],
      data_source_note: "O01_Business + entrada del usuario",
    },
  ];

  const markdown = [
    `# Pitch Deck — ${business.name}`,
    "",
    ...slides.flatMap((s) => [
      `## ${s.slide_number}. ${s.title}`,
      ...s.bullets.map((b) => `- ${b}`),
      `_Fuente: ${s.data_source_note}_`,
      "",
    ]),
  ].join("\n");

  const slideHtml = slides
    .map(
      (s) => `
    <section class="slide">
      <div class="slide-meta"><span>${esc(business.name)}</span><span>${s.slide_number} / ${slides.length}</span></div>
      <h2>${esc(s.title)}</h2>
      <ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      <div class="slide-src">Fuente verificable: ${esc(s.data_source_note)}</div>
    </section>`
    )
    .join("");

  const printableHtml = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Pitch Deck — ${esc(business.name)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; background: #eef0f3; color: #111827; }
    .slide {
      width: min(100% - 2rem, 960px);
      min-height: 520px;
      margin: 1.5rem auto;
      padding: 3rem 3.5rem;
      background: #ffffff;
      border: 1px solid #d1d5db;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
    }
    .slide-meta { display: flex; justify-content: space-between; font-size: 0.85rem; color: #4b5563; border-bottom: 2px solid #111827; padding-bottom: 0.6rem; }
    h2 { font-size: 2.1rem; letter-spacing: -0.025em; margin: 1.5rem 0 1rem; }
    ul { font-size: 1.2rem; line-height: 1.65; margin: 0; padding-left: 1.4rem; }
    .slide-src { font-size: 0.8rem; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 0.75rem; margin-top: 2rem; }
    @media print {
      body { background: #ffffff; }
      .slide { width: 100%; min-height: 92vh; margin: 0; border: 0; }
    }
  </style>
</head>
<body>${slideHtml}</body>
</html>`;

  const written = { markdown_path: null as string | null, html_path: null as string | null };
  if (input.outputDir?.trim()) {
    const outDir = path.resolve(input.outputDir.trim());
    fs.mkdirSync(outDir, { recursive: true });
    const mdPath = path.join(outDir, "PITCH_DECK.md");
    const htmlPath = path.join(outDir, "pitch_deck.html");
    fs.writeFileSync(mdPath, markdown, "utf8");
    fs.writeFileSync(htmlPath, printableHtml, "utf8");
    written.markdown_path = mdPath;
    written.html_path = htmlPath;
  }

  return {
    status: "ready",
    reason: `Pitch deck de ${slides.length} diapositivas generado con datos verificables de SQLite (sin métricas inventadas).`,
    business_name: business.name,
    slides,
    markdown,
    printable_html: printableHtml,
    written_files: written,
  };
}
