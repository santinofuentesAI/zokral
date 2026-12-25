import fs from "node:fs";
import path from "node:path";
import { auditAntiAiSlopWeb, calculateContrastRatio, normalizeHexColor } from "./audit.js";

export type LandingTone =
  | "editorial_studio"
  | "swiss_industrial"
  | "warm_local_craft"
  | "auto_workshop_bosch"
  | "clinic_editorial"
  | "restaurant_photo_first"
  | "b2b_industrial_clean";

export interface LandingBuilderInput {
  businessId: string;
  brandName: string;
  niche: string;
  cityOrCountry: string;
  headline: string;
  valueProposition: string;
  offerPriceText?: string | null;
  whatsappPhone?: string | null;
  websiteUrl?: string | null;
  leadEndpointPath?: string | null;
  utmSource?: string | null;
  utmContent?: string | null;
  proofFacts: Array<{ label: string; detail: string }>;
  steps: Array<{ title: string; detail: string }>;
  faqItems?: Array<{ question: string; answer: string }>;
  tone?: LandingTone;
  paletteOverride?: {
    backgroundHex?: string;
    surfaceHex?: string;
    inkHex?: string;
    accentHex?: string;
  };
  outputDir?: string | null;
}

export interface LandingBuilderResult {
  status: "ready" | "invalid_input" | "invalid_contrast" | "slop_rejected";
  reason: string;
  design_contract_md: string;
  html: string;
  llms_txt: string;
  json_ld: Record<string, unknown>;
  anti_slop_score: number | null;
  detected_slop_signals: string[];
  contrast_check: {
    text_on_bg: number;
    wcag_aa_passed: boolean;
  };
  sloplint_inventory: {
    form_id: string;
    lead_endpoint: string;
    interactive_states: string[];
    hidden_tracking_fields: string[];
  };
  written_files: {
    html_path: string | null;
    design_md_path: string | null;
    llms_txt_path: string | null;
  };
}

const TONE_PRESETS: Record<
  LandingTone,
  { background: string; surface: string; ink: string; accent: string; displayFont: string; bodyFont: string }
> = {
  editorial_studio: {
    background: "#F5F2EB",
    surface: "#EBE6DC",
    ink: "#161513",
    accent: "#7C2D12",
    displayFont: "'Fraunces', 'Playfair Display', Georgia, serif",
    bodyFont: "'Source Sans 3', system-ui, sans-serif",
  },
  swiss_industrial: {
    background: "#F4F5F7",
    surface: "#E5E7EB",
    ink: "#111317",
    accent: "#1D4ED8",
    displayFont: "'Oswald', 'Cinzel', sans-serif",
    bodyFont: "'Source Sans 3', system-ui, sans-serif",
  },
  warm_local_craft: {
    background: "#FAF8F2",
    surface: "#EFEAE0",
    ink: "#1B1917",
    accent: "#1C6A2C",
    displayFont: "'Newsreader', 'Instrument Serif', Georgia, serif",
    bodyFont: "'Source Sans 3', system-ui, sans-serif",
  },
  auto_workshop_bosch: {
    background: "#FFFFFF",
    surface: "#F6F7F9",
    ink: "#111827",
    accent: "#C8102E",
    displayFont: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    bodyFont: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  },
  clinic_editorial: {
    background: "#FFFFFF",
    surface: "#F2F7F6",
    ink: "#132A2E",
    accent: "#0F766E",
    displayFont: "'Source Serif 4', Georgia, serif",
    bodyFont: "'Source Sans 3', system-ui, sans-serif",
  },
  restaurant_photo_first: {
    background: "#FCF9F4",
    surface: "#F2EAE0",
    ink: "#1C1410",
    accent: "#9A3412",
    displayFont: "'Fraunces', Georgia, serif",
    bodyFont: "'Source Sans 3', system-ui, sans-serif",
  },
  b2b_industrial_clean: {
    background: "#FFFFFF",
    surface: "#F3F4F6",
    ink: "#0F172A",
    accent: "#004C97",
    displayFont: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    bodyFont: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  },
};

function escHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanPhoneDigits(raw?: string | null): string {
  return (raw ?? "").replace(/[^\d]/g, "");
}

/**
 * Generates an Anti-AI-Slop editorial landing page + DESIGN.md contract + /llms.txt + JSON-LD
 * wired directly to Zokral's `POST /lead` intake and tracked WhatsApp CTAs, self-audited via
 * `auditAntiAiSlopWeb` before delivery.
 */
export function buildAntiSlopLanding(input: LandingBuilderInput): LandingBuilderResult {
  const tone: LandingTone = input.tone ?? "editorial_studio";
  const base = TONE_PRESETS[tone];
  const palette = {
    background: normalizeHexColor(input.paletteOverride?.backgroundHex ?? base.background) ?? base.background,
    surface: normalizeHexColor(input.paletteOverride?.surfaceHex ?? base.surface) ?? base.surface,
    ink: normalizeHexColor(input.paletteOverride?.inkHex ?? base.ink) ?? base.ink,
    accent: normalizeHexColor(input.paletteOverride?.accentHex ?? base.accent) ?? base.accent,
  };

  const textContrast = calculateContrastRatio(palette.ink, palette.background);
  const wcagOk = textContrast >= 4.5 && calculateContrastRatio("#FFFFFF", palette.accent) >= 4.5;

  const emptyOut = (status: LandingBuilderResult["status"], reason: string): LandingBuilderResult => ({
    status,
    reason,
    design_contract_md: "",
    html: "",
    llms_txt: "",
    json_ld: {},
    anti_slop_score: null,
    detected_slop_signals: [],
    contrast_check: { text_on_bg: textContrast, wcag_aa_passed: wcagOk },
    sloplint_inventory: {
      form_id: "zokral-lead-form",
      lead_endpoint: input.leadEndpointPath ?? "/lead",
      interactive_states: ["hover", "focus-visible", "active", "loading", "disabled"],
      hidden_tracking_fields: ["business_id", "utm_source", "utm_content"],
    },
    written_files: { html_path: null, design_md_path: null, llms_txt_path: null },
  });

  if (!input.businessId.trim() || !input.brandName.trim() || !input.headline.trim()) {
    return emptyOut("invalid_input", "Se requieren businessId, brandName y headline.");
  }

  if (!wcagOk) {
    return emptyOut(
      "invalid_contrast",
      `Contraste WCAG AA insuficiente (${textContrast}:1) entre tinta ${palette.ink}, fondo ${palette.background} o botón blanco sobre ${palette.accent}.`
    );
  }

  const endpoint = input.leadEndpointPath?.trim() || "/lead";
  const utmSource = input.utmSource?.trim() || "landing_direct";
  const utmContent = input.utmContent?.trim() || `${tone}_v1`;
  const waDigits = cleanPhoneDigits(input.whatsappPhone);
  const waMsg = encodeURIComponent(
    `Hola ${input.brandName}, vengo de su página (${utmContent}) y quiero consultar por ${input.headline}.`
  );
  const waHref = waDigits ? `https://wa.me/${waDigits}?text=${waMsg}` : "#contacto";

  const faqs =
    input.faqItems && input.faqItems.length > 0
      ? input.faqItems
      : [
          {
            question: `¿Cuánto cuesta y cómo reservo en ${input.brandName}?`,
            answer: input.offerPriceText
              ? `El servicio base inicia en ${input.offerPriceText}. Puedes solicitar propuesta directa en el formulario o por WhatsApp con respuesta rápida.`
              : "Solicita tu cotización directa según alcance en el formulario inferior o por WhatsApp.",
          },
          {
            question: `¿Dónde atiende ${input.brandName}?`,
            answer: `Operamos para clientes en ${input.cityOrCountry} con confirmación transparente antes de iniciar.`,
          },
        ];

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: input.brandName,
    description: input.valueProposition,
    areaServed: input.cityOrCountry,
    ...(input.websiteUrl ? { url: input.websiteUrl } : {}),
    ...(input.offerPriceText ? { priceRange: input.offerPriceText } : {}),
  };

  const designContractMd = `# DESIGN.md — ${input.brandName}
- **Surface Mode:** Persuadir (Landing Page de respuesta directa)
- **Tone:** ${tone}
- **Palette (60-30-10 WCAG AA):** Background \`${palette.background}\` / Surface \`${palette.surface}\` / Ink \`${palette.ink}\` / Accent \`${palette.accent}\`
- **Typography:** Display ${base.displayFont} | Body ${base.bodyFont}
- **Layout Rhythm (Anti-AI-Slop):** Split editorial asymmetric hero -> 2-column factual ledger (NO 3-card bento grid) -> explicit step list -> AEO Q&A -> tracked lead form (\`${endpoint}\`).
- **Sloplint Interactive States:** \`hover\`, \`focus-visible\`, \`active\`, \`disabled\`, \`aria-busy\` loading indicator.
`;

  const llmsTxt = `# ${input.brandName}
> ${input.valueProposition}

## Ubicación y Cobertura
- Zona: ${input.cityOrCountry}
- Rubro: ${input.niche}
${input.offerPriceText ? `- Precio público de referencia: ${input.offerPriceText}\n` : ""}
## Preguntas Frecuentes
${faqs.map((f) => `- **${f.question}**: ${f.answer}`).join("\n")}
`;

  const proofRows = input.proofFacts
    .slice(0, 4)
    .map(
      (f) => `
      <div class="ledger-row">
        <dt>${escHtml(f.label)}</dt>
        <dd>${escHtml(f.detail)}</dd>
      </div>`
    )
    .join("");

  const stepRows = input.steps
    .slice(0, 4)
    .map(
      (s, i) => `
      <li>
        <span class="step-idx">${i + 1}</span>
        <div>
          <h3>${escHtml(s.title)}</h3>
          <p>${escHtml(s.detail)}</p>
        </div>
      </li>`
    )
    .join("");

  const faqHtml = faqs
    .map(
      (f) => `
      <article class="faq-item">
        <h3>${escHtml(f.question)}</h3>
        <p>${escHtml(f.answer)}</p>
      </article>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(input.brandName)} — ${escHtml(input.headline)}</title>
  <meta name="description" content="${escHtml(input.valueProposition)}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <style>
    :root {
      --bg: ${palette.background};
      --surface: ${palette.surface};
      --ink: ${palette.ink};
      --accent: ${palette.accent};
      --border: rgba(17, 19, 23, 0.16);
    }
    * { box-sizing: border-box; }
    ::selection { background: var(--accent); color: #ffffff; }
    html { scroll-behavior: smooth; }
    @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: ${base.bodyFont};
      font-variant-numeric: tabular-nums;
      line-height: 1.55;
    }
    .wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
    header.topbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 24px 0; border-bottom: 1px solid var(--border);
    }
    .brand { font-family: ${base.displayFont}; font-size: 1.35rem; font-weight: 700; letter-spacing: -0.02em; }
    .meta-loc { font-size: 0.92rem; opacity: 0.8; }
    main { padding: 56px 0 88px; }
    .hero { display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 48px; align-items: start; padding-bottom: 56px; border-bottom: 1px solid var(--border); }
    @media (max-width: 820px) { .hero { grid-template-columns: 1fr; gap: 32px; } }
    h1 {
      margin: 0 0 18px;
      font-family: ${base.displayFont};
      font-size: clamp(2.4rem, 5vw, 4.1rem);
      line-height: 1.02;
      letter-spacing: -0.03em;
    }
    .lead-copy { font-size: 1.18rem; max-width: 54ch; margin: 0 0 28px; }
    .actions { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
    .btn-primary, .btn-secondary {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 14px 22px; font-weight: 700; font-size: 0.98rem; text-decoration: none;
      border-radius: 4px; cursor: pointer; transition: transform 120ms ease, opacity 120ms ease;
    }
    .btn-primary { background: var(--accent); color: #ffffff; border: 2px solid var(--accent); }
    .btn-secondary { background: transparent; color: var(--ink); border: 1.5px solid var(--ink); }
    .btn-primary:hover, .btn-secondary:hover { opacity: 0.92; }
    .btn-primary:active, .btn-secondary:active { transform: translateY(1px); }
    .btn-primary:focus-visible, .btn-secondary:focus-visible, input:focus-visible, textarea:focus-visible {
      outline: 3px solid var(--accent); outline-offset: 2px;
    }
    .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }
    aside.ledger { background: var(--surface); padding: 24px; border: 1px solid var(--border); }
    aside.ledger h2 { margin: 0 0 14px; font-size: 1.05rem; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
    dl { margin: 0; }
    .ledger-row { padding: 10px 0; border-bottom: 1px solid rgba(17,19,23,0.08); }
    .ledger-row dt { font-weight: 700; font-size: 0.9rem; }
    .ledger-row dd { margin: 2px 0 0; font-size: 0.95rem; }
    section.process { padding: 52px 0; border-bottom: 1px solid var(--border); }
    section.process h2, section.faq h2, section.contact h2 {
      font-family: ${base.displayFont}; font-size: 1.9rem; margin: 0 0 22px; letter-spacing: -0.02em;
    }
    ol.steps { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 24px; }
    ol.steps li { display: flex; gap: 14px; align-items: start; border-top: 2px solid var(--ink); padding-top: 14px; }
    .step-idx { font-weight: 800; font-size: 1.2rem; color: var(--accent); }
    ol.steps h3 { margin: 0 0 6px; font-size: 1.05rem; }
    ol.steps p { margin: 0; font-size: 0.95rem; }
    section.faq { padding: 48px 0; border-bottom: 1px solid var(--border); }
    .faq-list { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
    @media (max-width: 720px) { .faq-list { grid-template-columns: 1fr; } }
    .faq-item h3 { margin: 0 0 6px; font-size: 1.06rem; }
    .faq-item p { margin: 0; font-size: 0.96rem; }
    section.contact { padding-top: 52px; max-width: 640px; }
    form.lead-form { display: grid; gap: 14px; }
    label { display: grid; gap: 6px; font-weight: 600; font-size: 0.92rem; }
    input, textarea {
      width: 100%; padding: 12px; border: 1.5px solid var(--border); background: #ffffff;
      color: var(--ink); font: inherit; border-radius: 4px;
    }
    .form-status { min-height: 24px; font-weight: 600; font-size: 0.95rem; }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="topbar">
      <div class="brand">${escHtml(input.brandName)}</div>
      <div class="meta-loc">${escHtml(input.niche)} · ${escHtml(input.cityOrCountry)}</div>
    </header>
    <main>
      <section class="hero">
        <div>
          <h1>${escHtml(input.headline)}</h1>
          <p class="lead-copy">${escHtml(input.valueProposition)}</p>
          <div class="actions">
            <a class="btn-primary" href="#contacto">Solicitar propuesta</a>
            <a class="btn-secondary" href="${escHtml(waHref)}" target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
          </div>
        </div>
        <aside class="ledger">
          <h2>Condiciones claras</h2>
          <dl>
            ${input.offerPriceText ? `<div class="ledger-row"><dt>Precio de referencia</dt><dd>${escHtml(input.offerPriceText)}</dd></div>` : ""}
            ${proofRows}
          </dl>
        </aside>
      </section>

      <section class="process">
        <h2>Cómo trabajamos paso a paso</h2>
        <ol class="steps">${stepRows}</ol>
      </section>

      <section class="faq">
        <h2>Preguntas frecuentes</h2>
        <div class="faq-list">${faqHtml}</div>
      </section>

      <section class="contact" id="contacto">
        <h2>Pide tu cotización directa</h2>
        <form id="zokral-lead-form" class="lead-form" action="${escHtml(endpoint)}" method="post">
          <input type="hidden" name="business_id" value="${escHtml(input.businessId)}" />
          <input type="hidden" name="utm_source" value="${escHtml(utmSource)}" />
          <input type="hidden" name="utm_content" value="${escHtml(utmContent)}" />
          <label>Tu nombre
            <input type="text" name="name" required placeholder="Nombre completo" />
          </label>
          <label>WhatsApp o teléfono
            <input type="tel" name="phone" required placeholder="+506 8800-0000" />
          </label>
          <label>Qué necesitas resolver
            <textarea name="notes" rows="3" placeholder="Describe brevemente tu proyecto o consulta"></textarea>
          </label>
          <button id="zokral-submit-btn" class="btn-primary" type="submit">Enviar consulta</button>
          <div id="zokral-form-status" class="form-status" role="status" aria-live="polite"></div>
        </form>
      </section>
    </main>
  </div>
  <script>
    (function () {
      var form = document.getElementById("zokral-lead-form");
      var btn = document.getElementById("zokral-submit-btn");
      var status = document.getElementById("zokral-form-status");
      if (!form) return;
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        btn.disabled = true;
        btn.setAttribute("aria-busy", "true");
        btn.textContent = "Enviando...";
        status.textContent = "";
        var fd = new FormData(form);
        var payload = {};
        fd.forEach(function (v, k) { payload[k] = v; });
        fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
          .then(function (res) {
            if (res.ok) {
              status.textContent = "Recibido. Te contactamos en minutos.";
              form.reset();
            } else {
              status.textContent = (res.body && res.body.error) || "No pudimos enviar tu solicitud. Intenta de nuevo.";
            }
          })
          .catch(function () { status.textContent = "Error de conexión. Puedes escribir directo por WhatsApp."; })
          .finally(function () {
            btn.disabled = false;
            btn.removeAttribute("aria-busy");
            btn.textContent = "Enviar consulta";
          });
      });
    })();
  </script>
</body>
</html>`;

  const slop = auditAntiAiSlopWeb(html);
  const detectedCodes = slop.detected_signals.map((s) => s.code);
  const rejected = slop.detected_signals.length > 0;

  let htmlPath: string | null = null;
  let designPath: string | null = null;
  let llmsPath: string | null = null;

  if (!rejected && input.outputDir?.trim()) {
    const dir = path.resolve(input.outputDir.trim());
    fs.mkdirSync(dir, { recursive: true });
    htmlPath = path.join(dir, "index.html");
    designPath = path.join(dir, "DESIGN.md");
    llmsPath = path.join(dir, "llms.txt");
    fs.writeFileSync(htmlPath, html, "utf8");
    fs.writeFileSync(designPath, designContractMd, "utf8");
    fs.writeFileSync(llmsPath, llmsTxt, "utf8");
  }

  return {
    status: rejected ? "slop_rejected" : "ready",
    reason: rejected
      ? `Landing bloqueada por detector Anti-AI-Slop (${detectedCodes.join(", ")}).`
      : `Landing Anti-AI-Slop (${tone}) aprobada con score ${slop.anti_slop_score}/100, WCAG AA (${textContrast}:1), /llms.txt, JSON-LD y formulario POST ${endpoint}.`,
    design_contract_md: designContractMd,
    html,
    llms_txt: llmsTxt,
    json_ld: jsonLd,
    anti_slop_score: slop.anti_slop_score,
    detected_slop_signals: detectedCodes,
    contrast_check: {
      text_on_bg: textContrast,
      wcag_aa_passed: wcagOk,
    },
    sloplint_inventory: {
      form_id: "zokral-lead-form",
      lead_endpoint: endpoint,
      interactive_states: ["hover", "focus-visible", "active", "loading", "disabled"],
      hidden_tracking_fields: ["business_id", "utm_source", "utm_content"],
    },
    written_files: {
      html_path: htmlPath,
      design_md_path: designPath,
      llms_txt_path: llmsPath,
    },
  };
}
