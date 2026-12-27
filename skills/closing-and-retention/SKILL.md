---
name: closing-and-retention
description: Opera el ciclo comercial completo desde el primer contacto hasta el cierre consultivo (SPIN Selling), cadencias multi-toque, arquitectura de precios Good-Better-Best, rescate de cotizaciones, retención/LTV, referidos, reseñas GBP y entregabilidad email (SPF/DKIM/DMARC), conectado al CRM y matemática unitaria.
---

# Closing Consultivo, Seguimiento, Retención y Estrategia Comercial

## Principios Inquebrantables (`G02`–`G04`, `G11`, `AT18`, `Lote 08`)
1. **Nunca registres `O26 Sale` por entusiasmo verbal:** solo con `confirmation_basis` verificable (factura, pasarela, POS/ERP, contrato firmado).
2. **Cero presión manipulativa ni escasez falsa (`MC-55`, `MC-60`, `MC-96`):** en ventas consultivas, las tácticas agresivas de cierre reducen la conversión. Usa diagnóstico **SPIN** y transparencia de precios (`MC-61`).
3. **Nunca prometas métricas ni inventes márgenes (`G04`, `MC-102`):** si faltan `price_basis` o `variable_cost_basis`, ejecuta `growth_build_strategy` para señalar los huecos antes de recomendar gasto publicitario.

## Protocolo de Captación → Closing en 5 Pasos

### 1. Speed-to-Lead (`MC-17`, `MC-97`)
- Meta operativa: **≤ 5 minutos** para el primer contacto efectivo (o dentro del SLA real configurado en `O01_Business`).
- Usa `sales_diagnose_closing` para medir la mediana real de respuesta y detectar leads en `received` esperando triage.

### 2. Calificación Rápida + Diagnóstico SPIN (`MC-96`)
Evita interrogatorios largos de *Situación*. Estructura 4 preguntas breves adaptadas a WhatsApp/llamada:
1. **Situación (1 dato):** contexto mínimo necesario que no esté ya en el formulario.
2. **Problema:** *"¿Qué es lo que más te frena hoy con [tema]?"*
3. **Implicación (clave):** *"Si eso sigue igual los próximos 3 meses, ¿qué impacto tiene en tiempo/dinero/operación?"*
4. **Need-Payoff (valor dicho por el cliente):** *"Si resolvemos [X] en [plazo real], ¿qué cambiaría para ti/tu equipo?"*

### 3. Presentación de Oferta: *Good-Better-Best* + Alivio de Dolor de Pago (`MC-41`, `MC-98`)
- Presenta **máximo 3 opciones claras** (*Esencial / Recomendado / Completo*), destacando la opción central por relación valor-riesgo.
- Reduce fricción de pago local (`O01.capacity.payment_methods`: SINPE Móvil, Tasa Cero/cuotas, MSI, Yappy) y explicita garantía real sin letra chica.
- Maneja objeciones con evidencia:
  - *"Está caro"* → no bajes precio de golpe; revisa implicación no resuelta o ajusta alcance al nivel *Good*.
  - *"Lo tengo que pensar / consultar"* → identifica qué duda falta por resolver (técnica, presupuesto o confianza) y agenda un siguiente paso concreto con fecha/hora.

### 4. Cadencia Multi-Toque para `quoted` / `pending_customer` (`MC-97`, `CF-32`)
El **92%** abandona en ≤4 intentos; ejecuta **6–8 toques respetuosos en 10–14 días** (respetando opt-in y ventana de 24h en WhatsApp):
- **Toque 1 (Min 0–5):** respuesta rápida con claridad + 1 pregunta diagnóstica.
- **Toque 2 (Día 1–2):** envío de cotización/resumen en 3 opciones + tiempo estimado.
- **Toque 3 (Día 3–4):** recurso útil / caso real breve del mismo nicho (prueba social `MC-57`).
- **Toque 4 (Día 6):** pregunta corta directa (*"¿Sigues priorizando resolver [objetivo] este mes o lo dejamos en pausa?"*).
- **Toque 5 (Día 9):** aclaración de fricción típica o facilidad de pago disponible.
- **Toque 6–7 (Día 12–14):** mensaje de cierre limpio (*breakup* sin culpa, dejando puerta abierta).

### 5. Post-Venta: Retención, Reseñas GBP, Referidos y Email (`MC-83`, `MC-99`–`MC-101`)
1. **Onboarding inmediato post-`Sale`:** confirmar entrega y primer resultado rápido (reduce arrepentimiento y reembolsos).
2. **Reseña Google Maps + Referido:** justo tras confirmar satisfacción, enviar enlace directo de reseña GBP (`MC-100`).
3. **Reactivación / Email Lifecycle:** antes de enviar secuencias masivas, verificar **SPF, DKIM, DMARC** alineado, spam `< 0.3%` y header `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (`MC-101`).

### 6. Retención Humana en Latinoamérica (Anti-Bot · `Lote 12`)
Usa `crm_build_human_retention_plan` para ejecutar los **6 rituales humanos LATAM** sin sonar automatizado:
1. **Bienvenida cálida (0–24h):** quién atiende con nombre real, nunca un muro sin respuesta.
2. **Check-in de uso sin venta (Día 7–14):** preguntar genuinamente cómo le fue (*prohibido vender en este toque*).
3. **Valor útil sin promo (Día 21–30):** un consejo práctico aplicable a lo que ya compró.
4. **Lealtad conversacional (45–60 días / recompra):** beneficio real registrado en CRM sin obligar a bajar apps ni inventar descuentos (`G04`).
5. **Invitación natural a referido:** solo tras señal positiva o recompra (*boca a boca*).
6. **Recontacto humano inactivo (60+ días):** saludo breve con puerta de salida limpia (cero culpa).
- Adapta el trato al país (`voseo_cr`, `voseo_ar`, `tuteo_cercano`, `usted_respetuoso`) y usa **notas de voz de 15–25s** en momentos clave o reclamos.
- Pasa de IA a humano de inmediato ante quejas, clientes VIP o dudas técnicas complejas.

### 7. Descuentos Sin Perder Dinero y Regalos Pequeños de Alto Valor Percibido
Usa `sales_design_promo_and_gifts` antes de lanzar cualquier promoción o comprar lotes pequeños (ej. AliExpress / mayoreo):
- **Nunca calcules un descuento sin margen real (`G04`):** si tu margen bruto es `m` y descuentas `d`, necesitas vender `d / (m - d)` más unidades solo para empatar utilidad (ej. `10%` de descuento con `30%` de margen exige **`+50%` más volumen**).
- **Jerarquía profesional de promociones:** (1) *Bonus* de valor agregado o detalle físico (`<= 8–10%` de la contribución bruta *landed*: costo + envío + aduana + empaque QR) → (2) combo con ticket mínimo → (3) crédito para la 2da compra → (4) referido pagado solo tras `O26_Sale` → (5) descuento directo **solo** como último recurso para inventario ocioso o huecos muertos.
- **Regla del detalle:** que sea **útil en el día a día** y coherente con el nicho (evitar chatarra), pidiendo muestras antes de comprar volumen.
