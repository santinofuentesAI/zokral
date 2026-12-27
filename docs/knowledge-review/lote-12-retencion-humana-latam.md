# Lote 12 — Retención Humana en Latinoamérica (Confianza, Postventa y Anti-Bot)

- **Alcance:** Métodos probados de fidelización para PYMEs en Latinoamérica centrados en **relación humana, transparencia y cultura local**, no en automatización robótica ni spam.
- **Reglas Zokral asociadas:** `G01` (aislamiento por negocio), `G04` (cero descuentos/métricas inventadas), `G11` (medir recompra/retención real en `O26_Sale`, no solo mensajes enviados), `AT18` (solo ventas verificadas).

## Hallazgos clave (LATAM)

1. **La *confianza* personal es la moneda principal:** En Latinoamérica, tanto el consumidor final como el comprador B2B prefieren comprar y volver a un negocio donde **ven un rostro real** (dueño, asesor, taller o equipo) y reciben trato cercano.
2. **Automatización como asistente, nunca como muro:** Los bucles de menú de bot que no resuelven reclamos ni dudas complejas aceleran la deserción silenciosa. La regla de oro es: **automatizar recordatorios y triage básico, y pasar inmediatamente a humano** ante reclamos, clientes VIP, riesgo de fuga o dudas técnicas.
3. **El *check-in* postventa sin venta (`7–14 días`):** La mayoría de PYMEs desaparece después de cobrar. Un mensaje breve preguntando genuinamente *cómo le fue con el producto/servicio* — **prohibiendo vender en ese mensaje** — detecta problemas a tiempo y construye lealtad real.
4. **Notas de voz humanas (`15–25s`) en momentos clave:** En WhatsApp LATAM, una nota de voz natural del dueño o asesor tras una entrega importante o ante una inconformidad transmite empatía imposible de igualar con un párrafo corporativo.
5. **Lealtad conversacional sin apps pesadas:** Los clientes evitan descargar apps o llenar formularios largos para sumar puntos. Funcionan mejor los beneficios simples registrados en el CRM (prioridad de agenda, revisión preventiva o detalle real declarado por el negocio) y el **opt-in explícito** para evitar bloqueos en WhatsApp.
6. **Boca a boca (*referido natural*) por confianza:** Solo se pide recomendación **después de una señal positiva real** (satisfacción o recompra), con un fraseo natural y sin presión.
7. **Empatía cultural y registro lingüístico local:** No toda LATAM habla igual. Respetar el trato (`vos` en Costa Rica/Argentina/Uruguay, `tú` cercano en México/Colombia/Chile/Perú, `usted` respetuoso en rubros formales o adultos mayores) evita sonar a plantilla extranjera.

## Antipatrones robóticos prohibidos
- `"Estimado usuario"` / `"Apreciado cliente"`
- `"No responda a este mensaje"`
- `"Su ticket/solicitud ha sido generado exitosamente"`
- `"¡Aprovecha esta increíble oferta exclusiva por tiempo limitado!"`
- Pedir una reseña o compra adicional **antes** de verificar que el cliente quedó satisfecho.
- Comprar bases de datos o enviar difusiones masivas sin *opt-in*.

## Implementación en Zokral
- Módulo ejecutable: `src/crm/human-retention-latam.ts`
- Herramienta MCP: `crm_build_human_retention_plan`
- Skill operativa: `skills/closing-and-retention/SKILL.md`

## Fuentes de referencia
- Lealify / Aurora Inbox / AgentsApp / Vafi / Clientify / Dialecto (análisis de fidelización PYME y WhatsApp en LATAM).
- The Science Brigade / Marketing Collaborators / Scielo MX (confianza relacional, *boca a boca* y servicio postventa en mercados latinoamericanos).
