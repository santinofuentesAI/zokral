export type PromoGiftNiche =
  | "auto_workshop"
  | "clinic_dental"
  | "restaurant_cafe"
  | "beauty_barber"
  | "pets"
  | "retail_fashion"
  | "b2b_services";

export interface GiftItemEvaluationInput {
  itemName: string;
  unitCost: number;
  shippingPerUnit: number;
  importTaxPercent?: number;
  packagingAndQrCost?: number;
}

export interface PromoAndGiftsInput {
  unitPrice: number | null;
  unitVariableCost: number | null;
  currency?: string;
  proposedDiscountPercent?: number | null;
  niche?: PromoGiftNiche;
  giftCandidate?: GiftItemEvaluationInput | null;
  targetMaxGiftShareOfContributionPercent?: number;
}

export interface GiftIdeaByNiche {
  item: string;
  why_it_retains: string;
  branding_touch: string;
  validation_note: string;
}

export interface PromoStrategyOption {
  strategy:
    | "bonus_valor_agregado"
    | "combo_ticket_minimo"
    | "credito_recompra"
    | "referido_sin_cac"
    | "descuento_directo";
  margin_safety: "alta" | "media" | "baja_riesgosa";
  when_to_use: string;
  rule_to_protect_profit: string;
}

export interface PromoAndGiftsResult {
  status: "ready" | "missing_economics";
  reason: string;
  currency: string;
  unit_economics: {
    unit_price: number | null;
    unit_variable_cost: number | null;
    gross_contribution: number | null;
    gross_margin_percent: number | null;
  };
  discount_math: {
    proposed_discount_percent: number | null;
    contribution_after_discount: number | null;
    required_volume_lift_percent: number | null;
    destroys_margin: boolean;
    max_conservative_discount_percent: number | null;
    verdict: string;
  };
  gift_evaluation: {
    evaluated: boolean;
    item_name: string | null;
    landed_cost_per_unit: number | null;
    share_of_contribution_percent: number | null;
    verdict: "safe_high_roi" | "borderline_watch_margin" | "too_expensive_for_margin" | "not_evaluated";
    recommendation: string;
  };
  niche_gift_ideas: GiftIdeaByNiche[];
  promo_hierarchy: PromoStrategyOption[];
}

const NICHE_GIFT_IDEAS: Record<PromoGiftNiche, GiftIdeaByNiche[]> = {
  auto_workshop: [
    {
      item: "Estuche/funda RFID para llave o llavero metálico sobrio",
      why_it_retains: "El cliente ve tu nombre cada vez que enciende el carro, justo antes de recordar tu taller.",
      branding_touch: "Tarjetón con fecha de próxima revisión y QR directo al WhatsApp del taller.",
      validation_note: "Verificar costo landed (AliExpress + envío + aduana) antes de comprar lote.",
    },
    {
      item: "Medidor portátil de presión de llantas o paño microfibra",
      why_it_retains: "Herramienta útil que se queda en la guantera y refuerza imagen de taller técnico serio.",
      branding_touch: "Etiqueta pequeña con recomendación de revisión eléctrica anual.",
      validation_note: "Validar calidad del proveedor pidiendo 5–10 muestras primero.",
    },
    {
      item: "Ambientador discreto de ventilación + etiqueta de servicio",
      why_it_retains: "Genera sensación positiva inmediata al recoger el vehículo.",
      branding_touch: "Evitar olores invasivos; incluir tarjeta de agradecimiento firmada.",
      validation_note: "Comparar compra mayorista local vs importación si el envío encarece.",
    },
  ],
  clinic_dental: [
    {
      item: "Estuche compacto de cepillos interdentales o hilo dental de viaje",
      why_it_retains: "Útil en el día a día y coherente con el cuidado que acaba de pagar el paciente.",
      branding_touch: "Tarjeta con fecha sugerida de limpieza y número directo de agenda.",
      validation_note: "Preferir insumos con empaque sellado y sin claims médicos falsos.",
    },
    {
      item: "Temporizador de arena o estuche ventilado de cepillo",
      why_it_retains: "Funciona muy bien para familias/niños y posiciona la clínica con calidez.",
      branding_touch: "Bolsita kraft sencilla con QR a reseña Google Maps.",
      validation_note: "Confirmar lote mínimo y costo puesto en clínica.",
    },
  ],
  restaurant_cafe: [
    {
      item: "Clip sellador de bolsa de café o cuchara medidora metálica",
      why_it_retains: "Ideal para clientes recurrentes de bolsa/suscripción; vive en la cocina del cliente.",
      branding_touch: "Sticker pequeño con fecha de tueste y WhatsApp de reorden.",
      validation_note: "Validar que sea grado alimenticio si toca producto.",
    },
    {
      item: "Tarjeta física de sello conversacional (5ta/6ta visita)",
      why_it_retains: "Cero fricción de apps y alto retorno en compras repetidas.",
      branding_touch: "Registrar también el teléfono en CRM con opt-in.",
      validation_note: "Calcular que el premio no supere el 10% del ticket acumulado.",
    },
  ],
  beauty_barber: [
    {
      item: "Peine de bolsillo metálico o cepillo exfoliante facial suave",
      why_it_retains: "Uso diario en el espejo = recordación constante de marca.",
      branding_touch: "Empaque limpio con tip de cuidado + QR para reservar próximo corte.",
      validation_note: "Probar calidad de acabado en una muestra antes de pedir volumen.",
    },
    {
      item: "Pinza de cabello minimalista o liga de tela (scrunchie) neutra",
      why_it_retains: "Costo unitario bajo al por mayor y alta percepción de detalle personal.",
      branding_touch: "Tarjeta con nombre de la persona que atendió.",
      validation_note: "Validar costo landed y tiempos reales de envío.",
    },
  ],
  pets: [
    {
      item: "Dispensador portátil de bolsitas o cepillo quitapelos de silicona",
      why_it_retains: "Se usa en cada paseo o sofá; excelente relación utilidad/costo.",
      branding_touch: "Etiqueta con WhatsApp de recordatorio de baño/vacuna.",
      validation_note: "Revisar bordes seguros y materiales no tóxicos.",
    },
    {
      item: "Tag QR de identificación básico para collar",
      why_it_retains: "Alto valor emocional para el dueño y fidelización inmediata.",
      branding_touch: "Entregar en visita recurrente o paquete completo.",
      validation_note: "Verificar que el proveedor entregue lotes consistentes.",
    },
  ],
  retail_fashion: [
    {
      item: "Bolsa guardapolvo reutilizable o paño de limpieza para lentes/joyas",
      why_it_retains: "Eleva la experiencia de unboxing y alarga la vida de la prenda/accesorio.",
      branding_touch: "Tarjeta de cuidado + crédito pequeño para la segunda compra.",
      validation_note: "Comparar tela/costura en muestra previa.",
    },
  ],
  b2b_services: [
    {
      item: "Soporte plegable metálico de celular o organizador magnético de cables",
      why_it_retains: "Se queda en el escritorio del tomador de decisión todos los días.",
      branding_touch: "Nota breve escrita a mano (sin folleto de ventas adentro).",
      validation_note: "Validar envío por lote y evitar artículos plásticos frágiles.",
    },
  ],
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function designPromoAndGiftsEconomics(input: PromoAndGiftsInput): PromoAndGiftsResult {
  const currency = (input.currency ?? "USD").toUpperCase();
  const niche = input.niche ?? "auto_workshop";
  const maxGiftPct = Math.max(2, Math.min(25, input.targetMaxGiftShareOfContributionPercent ?? 10));

  const promoHierarchy: PromoStrategyOption[] = [
    {
      strategy: "bonus_valor_agregado",
      margin_safety: "alta",
      when_to_use: "Primera compra o cierre de propuesta cuando no quieres bajar el precio ancla.",
      rule_to_protect_profit: "El costo landed del bonus/detalle debe ser <= 8–10% de la contribución bruta real.",
    },
    {
      strategy: "combo_ticket_minimo",
      margin_safety: "alta",
      when_to_use: "Atraer leads y subir el ticket promedio (AOV) protegiendo la caja.",
      rule_to_protect_profit: "El beneficio solo se activa por encima del ticket mínimo calculado.",
    },
    {
      strategy: "credito_recompra",
      margin_safety: "alta",
      when_to_use: "Fidelizar clientes existentes en su 2da o 3ra compra con vencimiento real.",
      rule_to_protect_profit: "No descuenta la venta de hoy; financia la retención con CAC = $0.",
    },
    {
      strategy: "referido_sin_cac",
      margin_safety: "media",
      when_to_use: "Después de una entrega exitosa o cliente recurrente satisfecho.",
      rule_to_protect_profit: "El incentivo se entrega solo cuando el referido concreta una venta verificada (O26).",
    },
    {
      strategy: "descuento_directo",
      margin_safety: "baja_riesgosa",
      when_to_use: "Liquidación puntual de inventario ocioso o huecos muertos de agenda.",
      rule_to_protect_profit: "Nunca como hábito mensual; siempre con fecha de cierre real y techo de margen.",
    },
  ];

  const price =
    typeof input.unitPrice === "number" && Number.isFinite(input.unitPrice) && input.unitPrice > 0
      ? input.unitPrice
      : null;
  const varCost =
    typeof input.unitVariableCost === "number" &&
    Number.isFinite(input.unitVariableCost) &&
    input.unitVariableCost >= 0
      ? input.unitVariableCost
      : null;

  if (price === null || varCost === null) {
    return {
      status: "missing_economics",
      reason: "Faltan unitPrice y/o unitVariableCost reales: no se recomienda ningún descuento sin conocer tu margen (G04).",
      currency,
      unit_economics: {
        unit_price: price,
        unit_variable_cost: varCost,
        gross_contribution: null,
        gross_margin_percent: null,
      },
      discount_math: {
        proposed_discount_percent: input.proposedDiscountPercent ?? null,
        contribution_after_discount: null,
        required_volume_lift_percent: null,
        destroys_margin: false,
        max_conservative_discount_percent: null,
        verdict: "Completa precio y costo variable primero antes de lanzar descuentos.",
      },
      gift_evaluation: {
        evaluated: false,
        item_name: input.giftCandidate?.itemName ?? null,
        landed_cost_per_unit: null,
        share_of_contribution_percent: null,
        verdict: "not_evaluated",
        recommendation: "Requiere contribución bruta real para evaluar si el regalo de bajo costo es rentable.",
      },
      niche_gift_ideas: NICHE_GIFT_IDEAS[niche],
      promo_hierarchy: promoHierarchy,
    };
  }

  const contrib = round2(price - varCost);
  const marginRatio = contrib / price;
  const marginPct = round2(marginRatio * 100);
  const maxSafeDiscount = marginRatio > 0 ? round2(marginPct * 0.25) : 0;

  const propDiscPct =
    typeof input.proposedDiscountPercent === "number" && Number.isFinite(input.proposedDiscountPercent)
      ? Math.max(0, Math.min(99, input.proposedDiscountPercent))
      : null;

  let contribAfter: number | null = null;
  let liftPct: number | null = null;
  let destroys = false;
  let discVerdict = `Tu margen bruto es ${marginPct}%. Un descuento conservador sin dañar caja no debería pasar de ~${maxSafeDiscount}%.`;

  if (propDiscPct !== null) {
    const dRatio = propDiscPct / 100;
    contribAfter = round2(price * (1 - dRatio) - varCost);
    if (dRatio >= marginRatio || contrib <= 0) {
      destroys = true;
      liftPct = null;
      discVerdict = `PELIGRO: un descuento de ${propDiscPct}% iguala o supera tu margen de ${marginPct}% (${contribAfter} ${currency} por venta). Pierdes dinero en cada venta.`;
    } else {
      liftPct = round2((dRatio / (marginRatio - dRatio)) * 100);
      destroys = propDiscPct > marginPct * 0.35;
      discVerdict = destroys
        ? `RIESGO ALTO: ${propDiscPct}% exige vender +${liftPct}% más unidades solo para ganar lo mismo. Mejor usar bonus de valor agregado o combo con ticket mínimo.`
        : `VIABLE CON TOPE: ${propDiscPct}% exige +${liftPct}% más volumen para empatar utilidad. Mantenlo con fecha límite y condición clara (ticket mínimo o recompra).`;
    }
  }

  let giftEval: PromoAndGiftsResult["gift_evaluation"] = {
    evaluated: false,
    item_name: null,
    landed_cost_per_unit: null,
    share_of_contribution_percent: null,
    verdict: "not_evaluated",
    recommendation: `Con tu contribución de ${contrib} ${currency}, un detalle ideal puesto en destino no debería superar ${round2(contrib * (maxGiftPct / 100))} ${currency} (${maxGiftPct}%).`,
  };

  if (input.giftCandidate) {
    const g = input.giftCandidate;
    const taxRate = Math.max(0, g.importTaxPercent ?? 0) / 100;
    const baseLanded = g.unitCost + g.shippingPerUnit;
    const landed = round2(baseLanded * (1 + taxRate) + (g.packagingAndQrCost ?? 0));
    const sharePct = contrib > 0 ? round2((landed / contrib) * 100) : 999;

    const verdict: PromoAndGiftsResult["gift_evaluation"]["verdict"] =
      contrib <= 0 || sharePct > maxGiftPct * 1.6
        ? "too_expensive_for_margin"
        : sharePct <= maxGiftPct
          ? "safe_high_roi"
          : "borderline_watch_margin";

    giftEval = {
      evaluated: true,
      item_name: g.itemName,
      landed_cost_per_unit: landed,
      share_of_contribution_percent: sharePct,
      verdict,
      recommendation:
        verdict === "safe_high_roi"
          ? `APROBADO: ${g.itemName} cuesta ${landed} ${currency} puesto en mano (${sharePct}% de tu contribución bruta). Excelente detalle de fidelización.`
          : verdict === "borderline_watch_margin"
            ? `AL LÍMITE: ${g.itemName} consume ${sharePct}% de tu contribución. Resérvalo solo para clientes recurrentes o tickets altos.`
            : `DESCARTAR / SUBIR TICKET: ${g.itemName} consume ${sharePct}% de tu margen. Busca un detalle más económico o úsalo en combo.`,
    };
  }

  return {
    status: "ready",
    reason: `Análisis de margen, descuento y fidelización listo (${marginPct}% margen bruto).`,
    currency,
    unit_economics: {
      unit_price: price,
      unit_variable_cost: varCost,
      gross_contribution: contrib,
      gross_margin_percent: marginPct,
    },
    discount_math: {
      proposed_discount_percent: propDiscPct,
      contribution_after_discount: contribAfter,
      required_volume_lift_percent: liftPct,
      destroys_margin: destroys,
      max_conservative_discount_percent: maxSafeDiscount,
      verdict: discVerdict,
    },
    gift_evaluation: giftEval,
    niche_gift_ideas: NICHE_GIFT_IDEAS[niche],
    promo_hierarchy: promoHierarchy,
  };
}
