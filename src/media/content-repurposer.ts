export interface ContentRepurposeInput {
  brandName: string;
  topicTitle: string;
  hookLine: string;
  corePoints: string[];
  ctaLine: string;
  offerPriceText?: string | null;
  utmBase?: string | null;
}

export interface ContentRepurposeResult {
  status: "ready" | "invalid_input";
  reason: string;
  utm_base: string;
  pieces: {
    reel_9x16_script: { utm_content: string; duration_sec: number; beats: string[] };
    feed_ad_4x5: { utm_content: string; headline: string; subheadline: string; cta: string };
    carousel_5_slides: { utm_content: string; slides: Array<{ slide: number; title: string; body: string }> };
    email_direct_response: { utm_content: string; subject: string; body: string };
    whatsapp_broadcast: { utm_content: string; message: string };
  };
}

function slugify(raw: string): string {
  return (
    raw
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 28) || "pieza"
  );
}

export function repurposeIntoFivePack(input: ContentRepurposeInput): ContentRepurposeResult {
  const brand = input.brandName.trim();
  const title = input.topicTitle.trim();
  const hook = input.hookLine.trim();
  const cta = input.ctaLine.trim();
  const points = input.corePoints.map((p) => p.trim()).filter(Boolean);

  const utmBase = input.utmBase?.trim() || slugify(`${brand}_${title}`);
  if (!brand || !title || !hook || !cta || points.length === 0) {
    return {
      status: "invalid_input",
      reason: "Se requieren brandName, topicTitle, hookLine, ctaLine y al menos 1 punto en corePoints.",
      utm_base: utmBase,
      pieces: {
        reel_9x16_script: { utm_content: "", duration_sec: 0, beats: [] },
        feed_ad_4x5: { utm_content: "", headline: "", subheadline: "", cta: "" },
        carousel_5_slides: { utm_content: "", slides: [] },
        email_direct_response: { utm_content: "", subject: "", body: "" },
        whatsapp_broadcast: { utm_content: "", message: "" },
      },
    };
  }

  const p1 = points[0]!;
  const p2 = points[1] ?? points[0]!;
  const p3 = points[2] ?? points[points.length - 1]!;
  const priceClause = input.offerPriceText?.trim() ? ` Precio público de referencia: ${input.offerPriceText.trim()}.` : "";

  return {
    status: "ready",
    reason: `Paquete de 5 piezas listo desde "${title}" con etiquetas utm_content separadas para atribución O19 -> O26.`,
    utm_base: utmBase,
    pieces: {
      reel_9x16_script: {
        utm_content: `${utmBase}_reel_9x16`,
        duration_sec: 30,
        beats: [
          `0–2s (Hook visual): ${hook}`,
          `2–10s (Punto 1): ${p1}`,
          `10–18s (Punto 2): ${p2}`,
          `18–25s (Punto 3): ${p3}`,
          `25–30s (CTA): ${brand} — ${cta}${priceClause}`,
        ],
      },
      feed_ad_4x5: {
        utm_content: `${utmBase}_ad_4x5`,
        headline: hook,
        subheadline: `${p1}${priceClause}`,
        cta,
      },
      carousel_5_slides: {
        utm_content: `${utmBase}_carousel`,
        slides: [
          { slide: 1, title: hook, body: title },
          { slide: 2, title: "Primer paso real", body: p1 },
          { slide: 3, title: "Segundo punto clave", body: p2 },
          { slide: 4, title: "Tercer detalle", body: p3 },
          { slide: 5, title: brand, body: `${cta}${priceClause}` },
        ],
      },
      email_direct_response: {
        utm_content: `${utmBase}_email`,
        subject: `${hook} (${brand})`,
        body: [
          "Hola,",
          "",
          `${title}. Tres puntos concretos para resolverlo sin rodeos:`,
          `1. ${p1}`,
          `2. ${p2}`,
          `3. ${p3}`,
          priceClause ? `\n${priceClause.trim()}` : "",
          "",
          `${cta}. Responde este correo si prefieres que revisemos tu caso directo.`,
          "",
          brand,
        ]
          .filter((l, idx, arr) => !(l === "" && arr[idx - 1] === ""))
          .join("\n"),
      },
      whatsapp_broadcast: {
        utm_content: `${utmBase}_whatsapp`,
        message: `${hook} — en ${brand}: ${p1}.${priceClause} ${cta}.`,
      },
    },
  };
}
