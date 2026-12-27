<div align="center">

<img src="./assets/logo.svg" alt="Zokral Logo" width="88" height="88" />

# Zokral

### Sistema operativo agéntico para PYMEs: monta tu negocio desde cero, revisa impuestos y leyes de tu país, crea marca y web Anti-AI-Slop, atiende WhatsApp en minutos, cotiza y cobra sin fricción, concilia tu margen real y contrata equipo — sin humo.

[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-059669?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-10B981?style=for-the-badge&logo=typescript&logoColor=white)](./tsconfig.json)
[![Tests](https://img.shields.io/badge/Tests-113%2F113%20Passing-10B981?style=for-the-badge)](#)
[![Herramientas IA](https://img.shields.io/badge/Herramientas%20IA-64%20Listas-F59E0B?style=for-the-badge&logoColor=black)](#-conectar-zokral-a-tu-asistente-de-ia-claude--cursor--antigravity)
[![Subagentes](https://img.shields.io/badge/Especialistas-7%20Listos-065F46?style=for-the-badge)](#-tus-7-especialistas-listos-para-ayudarte)
[![Regla G01-G16](https://img.shields.io/badge/Regla-Cero%20Humo-022C22?style=for-the-badge)](./AGENTS.md)

[Empezar fácil (sin palabras raras)](#-empieza-aquí-qué-hace-zokral-en-cristiano) •
[¿En qué paso estás hoy?](#-en-qué-paso-estás-tú-hoy-diagnóstico-en-6-pasos) •
[Especialistas listos](#-tus-7-especialistas-listos-para-ayudarte) •
[Cómo instalarlo](#-instalación-fácil-paso-a-paso-sin-ser-programador) •
[Info técnica](#-documentación-técnica-para-desarrolladores-y-agentes)

</div>

---

## 👋 Empieza aquí: ¿Qué hace Zokral (en palabras simples)?

Si alguna vez pensaste *"quiero abrir mi negocio o hacer que el que ya tengo genere mucha más caja sin desperdiciar dinero"*, **Zokral** reúne el ciclo comercial completo en tu computadora para ejecutar de punta a punta, sin venderte falsas promesas:

1. **Te ayuda a saber si tu negocio da ganancia antes de gastar:** pones tu precio, cuánto te cuesta producir o dar el servicio y tus gastos fijos del mes, y **Zokral** te dice exactamente **cuántas ventas necesitas al mes para no perder dinero**. Si falta un dato, te lo dice claro en vez de inventar números.
2. **Busca qué impuestos, facturas y leyes aplican en tu país:** te dirige a los portales oficiales reales según tu país y tu tipo de negocio —por ejemplo **TRIBU-CR / Hacienda** en Costa Rica (`ovitribucr.hacienda.go.cr`), **SAT** en México, **ARCA** en Argentina, **DGI** en Panamá, **DIAN** en Colombia, **SII** en Chile, **AEAT** en España o **IRS** en EE. UU.— y te dice qué permisos sanitarios o comerciales revisar según tu rubro *(siempre recordando confirmarlo con un contador o abogado)*.
3. **Crea marca real, anuncios nivel agencia y videos `9:16` a `60fps` Anti-AI-Slop:** busca imágenes y símbolos de memoria colectiva, genera kit listo (`logo.svg`, `logo-mono.svg`, `tokens.css` WCAG AA), **diseña anuncios en 10 arquetipos ejecutables** (6 PYME de respuesta directa + 4 Tier-1 de agencia global estilo *Coca-Cola / Pepsi / Cannes Lions*), **recorta y funde personas/animales/productos sin halo** (*Trimap Alpha Matting + Color Decontamination + Cast Shadow*), y **produce videos verticales tipo *Collage Editorial / Smooth* a `60fps`** con cualquier paleta, voz neuronal sincronizada y mezcla de audio con *ducking*.
4. **Te ayuda a aparecer donde hoy busca la gente:** comprueba que **Google, Google Maps y ChatGPT** puedan leer tu página web sin bloqueos ocultos y diseña piezas de redes/anuncios enfocadas en clientes reales en lugar de solo buscar *likes*.
5. **Convierte WhatsApp, cotizaciones y cobros en flujo de caja real:** atiende WhatsApp (`CTWA`) tokenizando datos privados, arma cotizaciones **Good-Better-Best** con pagos locales (**SINPE Móvil, SPEI/MSI, Yappy, PSE, Webpay, Bizum, ACH**), protege citas contra inasistencias (*no-shows*), **solo cuenta ventas respaldadas por comprobante real (`O26_Sale`)**, concilia margen + reserva fiscal + *runway* y te ayuda a contratar buen equipo.

---

## 🎨 Estudio Creativo Integrado (Anuncios Tier-1, Recortes Reales y Video Motion `60fps`)

Además de marketing, CRM y finanzas, **Zokral** ahora incluye un pipeline visual y audiovisual completo para dejar de depender de plantillas genéricas de IA:

| Capacidad | Qué produce realmente | Skill / Motor en el repo |
|---|---|---|
| **Anuncios Anti-AI-Slop (`14` arquetipos)** | Piezas editables multi-capa (`SVG → PNG`, `1:1` / `4:5` / `9:16` / `16:9`) con fuentes OFL empaquetadas, detector real de colisiones espaciales, grano 35mm y prompt fotográfico limpio de 7 componentes: `dark_gourmet`, `organic_split_arrow`, `ranking_best_sellers`, `organic_promo_frame`, `retail_high_contrast`, `editorial_prestige` (**Depth Overlap**), 4 Tier-1 globales (`iconic_minimal_metaphor`, `cgi_splash_hero`, `split_portrait_brand_block`, `depth_watermark_hero`) y 4 editoriales/virales (`vintage_midcentury`, `editorial_collage`, `viral_hook_bold`, `mixed_media_doodle`). | `ad_design_studio_render` + [pro-ad-design-anti-slop](./skills/pro-ad-design-anti-slop/SKILL.md) |
| **Biblioteca Óptica Forense (`110+` refs)** | Reglas geométricas, jerarquía tipográfica, física de color/iluminación y economía visual extraídas de campañas reales PYME y referentes globales (*Coca-Cola*, *Pepsi*, *Cannes Lions*). | [ad-visual-context-library](./skills/ad-visual-context-library/SKILL.md) |
| **Recortes y Fusión Sin Halo** | Pipeline ejecutable en Node + Python (`media_cutout_composite`): *Trimap* + *Alpha Matting* vectorial, *Color Decontamination* (*defringing*), *Edge Ambient Occlusion*, *Light Wrap* y sombra proyectada real (*Cast Shadow*) hacia fondo estudio o cuadrícula. | `media_cutout_composite` + [pro-cutout-and-compositing](./skills/pro-cutout-and-compositing/SKILL.md) |
| **Videos Motion Graphics `9:16 @ 60fps`** | Motor ejecutable (`npm run motion` + `motion_render_collage_video`) en estilo *Collage Editorial / Smooth* **100% adaptable a cualquier color o marca** (6 presets WCAG AA), *parallax* real en 4 capas `Z`, stagger por carácter, curva `frena(x, 9.5)`, *focus pull* (`22px → 0`), hoja QA visual, SFX alineados por pico y audio a `-1.5 dBFS`. | `motion_render_collage_video` + [collage-editorial-motion-video](./skills/collage-editorial-motion-video/SKILL.md) |
| **Estudio de Tráilers (`15s–90s`, BPM Sync + Render Real)** | Genera tráilers promocionales o de lanzamiento en **6 actos cinematográficos** (`hook`, `stakes`, `reveal`, `proof_montage`, `beat_drop`, `title_cta`) sincronizados al pulso (`BPM`): EDL JSON, **HyperFrames HTML**, guion de voz en off para ElevenLabs, storyboard Markdown y **render MP4 real (`render_now: true`) verificado con `ffprobe`**. | `trailer_build_promo_studio` + [cinematic-trailer-and-captions](./skills/cinematic-trailer-and-captions/SKILL.md) |
| **Subtítulos SRT/ASS + Silencios + QA `ffprobe`** | Elimina pausas largas, exporta `captions.srt` y `captions.ass` en *safe zone* (`9:16` / `16:9` / `4:5` / `1:1`) con `loudnorm` y audita cualquier `.mp4` real (`h264`, `yuv420p`, *aspect ratio*, audio). | `video_captions_and_silence_trim` + `video_verify_rendered_mp4` |
| **Hooks A/B, Calendario 30 Días, 1→5, Pitch Deck y Señas** | 3 hooks `0–2s` + miniatura + Thumbstop/Hold honesto (`video_hook_and_thumbnail_qa`), **calendario editorial de 30 días CSV/MD** (`growth_build_editorial_calendar`), repurposing 1→5 con UTMs (`media_repurpose_five_pack`), **Pitch Deck verificable 8 slides** (`sales_build_pitch_deck`) y citas con **seña anti no-show + `.ics`** (`booking_schedule_and_deposit`). | [content-distribution-and-hooks](./skills/content-distribution-and-hooks/SKILL.md) |
| **Landing Anti-AI-Slop + Funnel Directo** | Constructor ejecutable (`brand_build_anti_slop_landing`) que emite `index.html` WCAG AA, `DESIGN.md`, `/llms.txt` y `JSON-LD` auditados automáticamente por cero *slop*, con formulario conectado directo a `POST /lead` + WhatsApp trazable. | `brand_build_anti_slop_landing` + [anti-ai-slop-web](./skills/anti-ai-slop-web/SKILL.md) |
| **Ciclo 0 → Cliente Completo** | Reactivación de leads dormidos + secuencias LTV/referidos (`crm_mine_reactivation_and_ltv`), captura de intención de compra en **TikTok Live** + RTMP `9:16` (`tiktok_live_*`), webhooks HTTP vivos (`/lead`, `/webhooks/stripe`, `/webhooks/twilio`, `/webhooks/whatsapp`) y **atribución real O19 → O26 por `utm_content`** en el Estudio Visual multi-pestaña (`npm run guia`). | `crm_attribute_creative_revenue` + `http-gateway.ts` |

---

## 🧭 ¿En qué paso estás tú hoy? (Diagnóstico en 6 pasos)

No tienes que hacer todo el mismo día ni usar herramientas complicadas antes de tiempo. Si no sabes en qué fase estás, Zokral trae un **diagnóstico automático** (`business_diagnose_stage_and_subagents`) y una **entrevista de arranque** (`business_kickoff_interview`) que revisan tu proyecto y te dicen exactamente qué sigue:

```mermaid
flowchart LR
  S0["Paso 0: Idea, Números e Impuestos"] --> S1["Paso 1: Marca y Web Profesional"]
  S1 --> S2["Paso 2: Atraer Primeros Clientes"]
  S2 --> S3["Paso 3: Contestar Rápido y Cerrar Ventas"]
  S3 --> S4["Paso 4: Medir Ganancia Real y Crecer"]
  S4 --> S5["Paso 5: Contratar Equipo y Expandir"]
```

| Paso | ¿Cómo sabes que estás aquí? | ¿Qué resuelve Zokral por ti ahora? | Especialista que te ayuda |
|---|---|---|---|
| **Paso 0 — Idea y Cimientos** | Tienes la idea o vas arrancando desde cero y quieres validar precios, noticias del país e impuestos reales. | Calcula cuántas ventas necesitas para empatar gastos, revisa prensa local y portales fiscales (**TRIBU-CR**, **SAT**, **ARCA**, etc.) y busca cómo diferenciarte de tu competencia. | **Validador `0→1` y Legal** + **Estratega de Diferenciación** |
| **Paso 1 — Imagen, Marca y Web** | Ya sabes qué vendes, pero necesitas logo claro, colores legibles, página web limpia y aparecer en Google / ChatGPT. | Revisa contraste y logo, detecta errores de diseño genérico (*AI slop*), verifica si Google y ChatGPT leen tu web y revisa tu ficha de Google Maps. | **Director de Marca/Web** + **Auditor Google y Maps** |
| **Paso 2 — Conseguir Primeros Contactos** | Ya tienes web o redes listas, pero aún no llegan mensajes o formularios de personas interesadas de forma ordenada. | Diseña tu recorrido de cliente paso a paso (anuncio o Google → WhatsApp o cita), evita el error de *"precio por inbox"* y guarda cada contacto en tu libreta/CRM local. | **Arquitecto de Embudos (Ventas)** |
| **Paso 3 — Contestar y Cerrar Ventas** | Ya te escriben personas interesadas, pero muchas se enfrían, dejan en visto las cotizaciones o todavía hay pocas ventas cerradas. | Mide cuánto tardas en responder (la meta es `≤ 5 min`), te da mensajes educados para retomar cotizaciones sin presionar y registra solo pagos verificados. | **Especialista en Cierre y Seguimiento** |
| **Paso 4 — Medir Ganancia y Escalar** | Ya vendes con comprobante y quieres saber si la publicidad realmente deja utilidad antes de invertir más dinero. | Calcula cuánto cuesta cada cliente nuevo, cuánto te queda libre después de gastos/devoluciones y revisa tus campañas de Meta Ads en modo lectura sin tocar presupuestos. | **Economista de Crecimiento** |
| **Paso 5 — Contratar Equipo y Crecer** | Ya tienes más trabajo del que puedes atender solo y necesitas contratar vendedores, operación o marketing sin elegir a ciegas. | Busca ofertas en bolsas públicas y LinkedIn (si conectas token), ordena candidatos del mejor al más débil sin inventar experiencia y te genera preguntas y prueba práctica real. | **Reclutador Estructurado** |

---

## 🤖 Tus 7 Especialistas listos para ayudarte

Dentro de Zokral ya vienen preparados **7 subagentes especialistas** (puedes ver su detalle en [docs/subagents/README.md](./docs/subagents/README.md)). Cuando corres el diagnóstico, el sistema te entrega el prompt exacto ya listo para usar:

1. **Validador de Negocio e Impuestos (`0→1`):** calcula punto de equilibrio, consulta noticias de tu país y revisa portales oficiales (TRIBU-CR, SAT, ARCA, DGI, DIAN, SII, AEAT, IRS).
2. **Estratega de Nicho y Competencia:** analiza qué hace mal la competencia y qué valora el cliente para que no tengas que regalar tu precio.
3. **Director de Branding y Web Anti-AI-Slop:** verifica que tu diseño y textos no parezcan hechos con plantilla genérica, revisa legibilidad de colores y limpieza de logos.
4. **Auditor de Google, Maps y ChatGPT:** revisa si tu web está bien armada para aparecer cuando la gente busca en Google, Google Maps o buscadores de IA.
5. **Arquitecto de Embudos:** ordena el camino exacto desde que alguien ve tu anuncio o publicación hasta que agenda cita o escribe a WhatsApp.
6. **Especialista en Cierres y Rescate:** detecta clientes que quedaron esperando respuesta y prepara seguimiento amable y profesional para cerrar ventas reales.
7. **Economista y Reclutador de Talento:** valida si tus números dan para escalar anuncios y te ayuda a filtrar y evaluar candidatos con pruebas prácticas reales.

---

## 📖 Mini diccionario rápido (por si ves alguna sigla abajo)

- **CRM:** tu base ordenada de prospectos, mensajes y ventas cerradas (aquí vive privada en tu computadora, usando SQLite).
- **MCP:** el "enchufe" estándar que permite conectar Zokral a tu asistente de IA (Claude, Cursor o Antigravity) para pedirle cosas hablando normal.
- **Anti-AI-Slop:** reglas y detector automático para evitar que una página web se vea barata, repetitiva o llena de frases cliché típicas de IA.
- **Speed-to-Lead:** el tiempo que tardas en contestar desde que un cliente escribe (contestar en 5 minutos o menos multiplica tus cierres).
- **CPQL / CAC:** cuánto te cuesta en publicidad conseguir una persona realmente interesada (CPQL) y cuánto te cuesta conseguir un cliente que ya pagó (CAC).

---

## 💬 Ejemplos de cosas que puedes pedirle desde el minuto 1

- *"No sé en qué etapa está mi negocio. Quiero abrir una cafetería / clínica en Costa Rica (`CR`): revisa qué necesito en TRIBU-CR y Hacienda, cuánto debo vender al mes para empatar costos y dime qué especialista usar primero."*
- *"Revisa este borrador HTML de mi página web: dime si tiene pinta de plantilla barata de IA, si los colores se leen bien y si Google y ChatGPT la pueden encontrar."*
- *"Diseña un anuncio para Instagram `4:5` estilo Pepsi/Coca-Cola o Split 50/50 para mi producto con `ad_design_studio_render`, verificando contraste WCAG AA y cero texto derretido."*
- *"Haz un video vertical de 10 segundos a `60fps` estilo Collage Editorial con los colores de mi marca, usando solo datos reales verificados, texto grande, voz en off y golpes de sonido."*
- *"Analiza mis mensajes y cotizaciones guardadas: dime quién lleva más de 24 horas esperando respuesta, por qué se nos caen las ventas y qué mensaje enviar hoy sin presionar."*
- *"Necesito contratar un vendedor para WhatsApp: ayúdame a buscar referencias del puesto y califica estos 5 perfiles con entrevista y prueba práctica."*

---

## 🧭 Instalación fácil paso a paso (sin ser programador)

Puedes usarlo en **Windows, Mac o Linux**. Todo funciona de forma privada en tu computadora y **no necesitas pagar ninguna API** para usar el núcleo (diagnóstico por etapas, cálculo de equilibrio, portales fiscales por país, CRM local, auditoría web Anti-AI-Slop, auditoría SEO/Google, embudos y evaluación de candidatos).

### Paso 1 — Instala Node.js (solo una vez)
Entra a 👉 **[nodejs.org](https://nodejs.org/)**, descarga la versión **LTS (versión 22 o superior)** e instálala con *Siguiente → Siguiente → Instalar*.

### Paso 2 — Descarga Zokral
- **Sin saber Git:** arriba en GitHub haz clic en el botón verde **`<> Code`** → **`Download ZIP`** y descomprime la carpeta.
- **Con Git:** abre Terminal o PowerShell y clona el repositorio y entra en la carpeta (`npm install && npm run build`).

### Paso 3 — Verifica en 1 minuto que todo funciona
Abre Terminal (Mac/Linux) o PowerShell (Windows), entra a la carpeta del proyecto y pega estas 3 líneas:

```bash
npm install
npm run build
npm test
```

Si al final ves **`pass 88`** y **`fail 0`**, **¡listo! Zokral ya funciona en tu computadora.**

### Paso 3B — Probarlo en vivo dentro de cualquier proyecto (`kickoff` + `watch` + `doctor`)
Si quieres meter Zokral en una carpeta de negocio o web y que **te empiece a entrevistar, busque tu marca en la web y monitoree márgenes y SLA automáticamente**:

```bash
# 1) Verifica en vivo todo el sistema (contratos, 62 tools MCP, Openverse, Wikimedia, Datamuse, Remotive y RSS):
npm run doctor -- --live

# 2) Arranca la entrevista inicial + búsqueda web sobre tu proyecto:
npm run kickoff -- --project /RUTA/A/TU/PROYECTO --business-id biz_mi_negocio --name "Tu Marca" --url "https://tusitio.com" --country CR

# 3) Corre el monitor operativo semanal (SLA leads, cotizaciones sin cobrar, margen y SEO/país):
npm run watch -- --business-id biz_mi_negocio
```

### Paso 3C — Si no programas: abre la guía

```bash
npm run guia
```

Entra a **http://127.0.0.1:4317**. La página pregunta qué vendes, a quién y cuánto cobras. Si no sabes un número, lo dejas vacío. Zokral no lo inventa.

Abajo aparecen cinco perfiles de ensayo. **No son clientes.** La decisión solo cambia si tus números no dejan ganancia, o si anotas 5 conversaciones sobre lo que la gente **ya hizo** (no sobre si “te comprarían”). La página no publica anuncios ni gasta dinero.

### Paso 4 (Opcional) — Llaves externas solo si las necesitas
Si más adelante quieres conectar APIs externas de redes, anuncios o voces, copia `.env.example` como `.env` (`cp .env.example .env`) y agrega **solo** lo que uses:
- **`APIFY_TOKEN`**: investigar perfiles/anuncios en Instagram, TikTok, Facebook, Meta Ad Library y conectores de LinkedIn/Indeed.
- **`META_SYSTEM_USER_TOKEN`**: leer métricas reales de tus campañas de Meta Ads (solo lectura).
- **`ELEVENLABS_API_KEY`**: generar locuciones y efectos de sonido propios.
- **`HUBSPOT_ACCESS_TOKEN`**: sincronización opcional con HubSpot.

> 🔒 **Privacidad:** tus llaves (`.env`) y tu base de datos de clientes (`private/`) están bloqueadas en `.gitignore` y **nunca se suben a internet**.

---

## 🤖 Conectar Zokral a tu Asistente de IA (Claude / Cursor / Antigravity)

Después de correr `npm run build`, agrega esta configuración en tu cliente MCP (cambiando `/RUTA/COMPLETA/A/zokral` por la carpeta real en tu equipo):

```json
{
  "mcpServers": {
    "zokral": {
      "command": "node",
      "args": ["/RUTA/COMPLETA/A/zokral/dist/src/connectors/mcp/local-server.js"],
      "env": {
        "SQLITE_DB_PATH": "/RUTA/COMPLETA/A/zokral/private/zokral.sqlite"
      }
    }
  }
}
```

---

## 📚 Documentación Técnica (para desarrolladores y agentes)

<details>
<summary><strong>1. Estado del Proyecto por Fases (Verificado al 2026-12-07)</strong></summary>

| Fase | Alcance | Estado real hoy | Evidencia en el repo |
|---|---|---|---|
| **P0 — Conocimiento** | Corpus público auditado en 11 lotes (Hormozi, Meta Andromeda/GEM 2026, YouTube Packaging/Shorts/Reels/TikTok, 18+ papers de psicología, 8 países, Reddit, SEO/AEO/GEO/GBP, Branding/Logos/Semiótica, Closing/Retención, ODI/ERRC, Talento, Impuestos/Leyes & estándar oficial MCP) | **Completado en corpus público** (116 afirmaciones `MC-01`–`MC-116`, 40 conflictos `CF-01`–`CF-40`) | `docs/knowledge-review/` + `tests/knowledge/kt-baseline.test.ts` |
| **P1 — Contratos, Diagnóstico y SQLite** | 32 esquemas `O01`–`O32` (`zod`), almacenamiento `node:sqlite`, aislamiento por negocio (`G01`), onboarding, lanzamiento `0->1`, entrevista **Kickoff + Web Discovery** y diagnóstico `Etapa 0..5` + 7 subagentes | **Implementado y verificado** | `src/contracts/`, `src/workflows/store.ts`, `src/business/` |
| **P2 — Meta Lectura y Políticas** | Compuerta `O05`/`O06`, Meta Graph `v26.0` solo-lectura (`/insights`, `/me/adaccounts`) + guía MCP oficial | **Código base + pruebas mockeadas listos** *(pendiente token real)* | `src/policies/check.ts`, `src/connectors/meta/read.ts`, `docs/connections/` |
| **P3 — Investigación Social** | Conectores Apify (`IG`, `TT`, `FB`, `Meta Ad Library`) + oEmbed (`YT`/`TT`) con sanitización `G12` | **Código base + pruebas mockeadas listos** *(pendiente `APIFY_TOKEN`)* | `src/connectors/apify/research.ts`, `src/connectors/social/public-oembed.ts` |
| **P4 — Producción Audio/Video** | ElevenLabs TTS/SFX (bloqueando `eleven_text_to_sound_v2`) + HyperFrames `9:16` con zonas seguras, contraste WCAG, anti-watermark (Reels/Shorts), frame-0 motion (`WeakHookError`) y ventanas de hook (`1.0s`/`1.5s`/`2.0s`) | **Base implementada y probada** *(pendiente `ELEVENLABS_API_KEY` y render MP4 live)* | `src/connectors/elevenlabs/audio.ts`, `src/media/hyperframes-spec.ts` |
| **P5 — CRM, Quote-to-Cash, WhatsApp, Webhooks, Finanzas, Legal y MCP Oficial** | CRM SQLite, HubSpot v3 opcional, **Quote-to-Cash (Good-Better-Best + pagos locales + cobranza)**, **Reservas con seña anti no-show + `.ics`**, **WhatsApp CTWA + Twilio Voice/SMS/WA**, **Reactivación + LTV (`crm_mine_reactivation_and_ltv`)**, **TikTok Live Commerce + RTMP**, **Landing Anti-AI-Slop v2 (arquetipos reales + `DESIGN.md` + `/llms.txt`)**, **Cutout Alpha Matting**, **Tráilers 6 actos (`HyperFrames` + `FFmpeg render_now` + QA `ffprobe`)**, **Subtítulos SRT/ASS + Silencios**, **Hooks A/B + Calendario 30 días + Repurposing 1→5**, **Pitch Deck 8 slides HTML/PDF**, **Atribución Real O19→O26**, **Webhooks HTTP vivos**, **Estudio Multi-Capa (`14` arquetipos)** + **Motion `60fps`**, **Estudio Visual `npm run guia` (4 pestañas)**, SEO/GEO, Branding/Semiótica, Closing SPIN, ODI/ERRC, Talento/LinkedIn, Portales Tributarios/Leyes, CLI y servidor MCP (**`62` tools stdio + Gateway HTTP multi-tenant**) | **Implementado y verificado** *(110/110 tests en 34 suites + render MP4 real `ffprobe` + E2E stdio & HTTP)* | `src/cli.ts`, `src/crm/`, `src/metrics/`, `src/seo/`, `src/branding/`, `src/media/`, `src/sales/`, `src/strategy/`, `src/talent/`, `src/market/`, `src/connectors/`, `src/guide/`, `docs/subagents/` |
| **P6 — Meta `PAUSED` Cascade Previews y CAPI** | Staging `Cascade Preview` validado contra `O03_Offer` y política `O04`–`O06`, creación `PAUSED`-only vía Meta Graph `v26.0`, CAPI `Purchase` deduplicado estrictamente desde `O26_Sale` no sintética | **Base implementada y probada** *(pendiente token Meta live en piloto)* | `src/connectors/meta/ads-execution-and-capi.ts`, [plan-maestro-v1.md](./docs/plans/plan-maestro-v1.md) |

</details>

<details>
<summary><strong>2. Las 64 Herramientas MCP de <code>zokral-mcp</code> (con <code>ToolAnnotations</code> oficiales)</strong></summary>

Todas las herramientas declaran `annotations` (`title`, `readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`) conforme a la especificación oficial MCP.

| Herramienta MCP | Función y valor clave | Modo (`ToolAnnotations`) |
|---|---|---|
| `business_kickoff_interview` | **Puerta de entrada al meterlo en un proyecto:** inspecciona manifiesto local, busca/audita web y menciones en internet (SEO/GEO/Anti-Slop/WhatsApp/redes/DuckDuckGo), previsualiza impuestos del país, entrega preguntas exactas pendientes y matriz real del sistema. | Web + Persistencia idempotente |
| `competitor_public_footprint` | Huella pública de un competidor: su página, si la pasas, y los portales oficiales para abrirlos tú. No lee el expediente de Hacienda de otra persona ni inventa ventas. | Web pública · No es un dossier |
| `color_logo_svg` | Propuesta de wordmark. El nombre es el logo. Rechaza un ícono dentro de un círculo y no es el logo aprobado. | Solo lectura · Borrador |
| `ad_layout_spec` | Borrador de anuncio en dos capas: foto sin letras, y texto, logo y precio en posiciones fijas. No genera la imagen y no publica. | Solo lectura · Borrador |
| `product_reality_panel` | Ensayo de 5 perfiles (adaptado de MiroFish) y cuántas ventas hacen falta para no perder dinero. El ensayo es hipótesis. No publica anuncios. | Escritura local · No gasta |
| `product_record_real_conversation` | Anota una conversación real. Solo cuenta si habla de lo que la persona ya hizo o ya pagó. | Escritura local · No gasta |
| `business_diagnose_stage_and_subagents` | Diagnostica etapa (`Etapa 0..5`) leyendo SQLite real o respuestas iniciales, prioriza herramientas y devuelve 7 subagentes con prompt rellenado. Varios frentes pueden estar abiertos a la vez. | Solo lectura · Local |
| `market_country_tax_and_laws` | Consulta portales tributarios y leyes (**TRIBU-CR / SCIJ / CCSS en CR**, SAT MX, ARCA AR, DGI PA, DIAN CO, SII CL, AEAT ES, IRS US), chequeos por nicho e inspección SSRF-safe + `G12`. | Web oficial · Persistencia `KT05` |
| `business_zero_to_one_plan` | Calcula equilibrio, **matriz de sensibilidad** (`-15%` precio, `+20%` costo, meta mensual), *Good-Better-Best*, hoja fiscal y plan Semana 1–4. | Escritura opcional · No destructiva |
| `business_onboard` | Da de alta negocio, marca, presencia digital y oferta preservando faltantes (`G04`); devuelve `countryMarketHint` y ruta sugerida. | Escritura idempotente · Local |
| `market_country_news_intel` | Catálogo de prensa económica en 8 países, Google News RSS (`G12`), temas clave (`signal_themes`) y consultas sugeridas. | Web/RSS · Persistencia `KT05` |
| `talent_search_jobs_and_profiles` | Busca vacantes/perfiles en Remotive, Arbeitnow, Greenhouse, Lever y LinkedIn/Indeed vía `APIFY_TOKEN` (`auth_required` si falta); deduplica y resume skills/sueldos explícitos. | Solo lectura · Web/API |
| `talent_rank_candidates` | Rankea candidatos `0–100` sin inventar experiencia (`null`), genera entrevista estructurada + *work sample* y comparativa Tier A. | Solo lectura · Local |
| `crm_get_summary` | Resumen seguro aislado por `business_id` sin PII cruda; incluye conteo sin responder, desglose por fuente y próximos pasos. | Solo lectura · Local |
| `crm_intake_lead` | Registra leads de forma idempotente (`AT08`) con atribución auto-reportada y calcula **`sla_deadline_note`** según el SLA real. | Escritura idempotente · Local |
| `crm_transition_lead` | Actualiza estado con evidencia e idempotencia, acepta `qualification_notes` y recuerda `crm_record_sale` al marcar `'won'`. | Escritura idempotente · Local |
| `crm_record_sale` | Registra venta verificada (`O26`) de forma idempotente (`external_sale_key`) rechazando inferencias verbales (`AT18`) y devuelve `sale_unit_economics` neto. | Escritura idempotente · Local |
| `social_research_public` | Consulta perfiles/anuncios (Apify) o metadatos YouTube/TikTok (`oEmbed`) con detección de hooks y cerco `G12`/`KT01`. | Web/API · Persistencia `KT05` |
| `meta_read_insights` | Lee insights de Meta Ads en modo **solo lectura** (`P2`) con CTR/CPC combinados y recordatorio `G11`. | Solo lectura · Meta API |
| `metrics_evaluate_economics` | Calcula CPQL, CAC, ROAS atribuido, contribución y retorno (`ET01`–`ET06`) con veredicto por madurez de cohorte. | Solo lectura · Local |
| `seo_geo_audit` | Audita SEO técnico, AEO, GEO (`OAI-SearchBot`/Bing/Perplexity/AIO) y GBP; genera `priority_action_plan` con snippets listos. | Web · Persistencia `KT05` |
| `brand_identity_audit` | Audita WCAG 2.1, SVG/monocromo/32px, DBAs, 8 nichos y **detector Anti-AI-Slop Web (`slop_audit` sobre HTML o URL)** + tokens CSS. | Web/HTML · Persistencia `KT05` |
| `brand_research_visual_associations` | Busca **imágenes reales en internet (Openverse CC + Wikimedia fotos/SVGs)**, **asociaciones cognitivas del día a día / memoria colectiva** (Datamuse + Atlas Semiótico), **direcciones de logo no genéricas** y **colores WCAG** evitando clisés y saturación competidora. | Búsqueda web · Persistencia `KT05` |
| `sales_diagnose_closing` | Mide Speed-to-Lead (`p50`/`p90`), tasas por etapa, cotizaciones estancadas y **plantillas de rescate sin presión**. | Solo lectura · Local |
| `growth_build_strategy` | Calcula CAC máximo de equilibrio, *Good-Better-Best*, closing SPIN, entregabilidad email y **plan a 90 días**. | Solo lectura · Local |
| `funnel_design_client` | Diseña embudo de 5 etapas por arquetipo y entrega `copy_and_tracking_spec` (UTMs, `source_ids` y SLA). | Solo lectura · Local |
| `funnel_audit_and_board` | Audita fugas por etapa, tablero Kanban sin PII, atribución por fuente y destaca el **`highest_leverage_fix`**. | Solo lectura · Local |
| `quote_create_interactive` | Genera propuesta interactiva **Good-Better-Best** en minor units con rieles de pago locales (SINPE Móvil, SPEI/MSI, Yappy, PSE, Webpay, Bizum, ACH), mensaje WhatsApp y HTML limpio. | Escritura idempotente · Local |
| `quote_accept_and_collect` | Convierte cotización aceptada + comprobante verificable (rechaza verbal/synthetic `AT18`) en venta `O26_Sale` y marca lead `'won'`. | Escritura idempotente · Local |
| `collections_audit_and_nudge` | Detecta cotizaciones enviadas y leads en `'quoted'` sin cobro `O26_Sale`, mide dinero en riesgo y entrega 3 niveles de cobro sin presión. | Solo lectura · Local |
| `whatsapp_process_inbound` | Procesa mensajes WhatsApp / `CTWA` tokenizando teléfonos PII, filtrando inyecciones `G12`, detectando intención y redactando respuesta sin `"precio por inbox"`. | Escritura idempotente · Local |
| `appointments_guard_no_shows` | Evalúa riesgo de inasistencia (*no-show*) en citas agendadas y genera recordatorios 24h/2h + solicitud post-entrega de reseña GBP. | Solo lectura · Local |
| `finance_reconcile_margin_watch` | Ingiere gastos reales `O27_CostEntry` (ET03), concilia contribución neta tras fijos, reserva fiscal operativa y *runway* de caja (`G04`). | Escritura idempotente · Local |
| `ops_run_weekly_watch` | Corre el monitor **`zokral watch`**: SLA de leads vencidos, cotizaciones frías, salud económica y alerta SEO/GEO o noticias/impuestos. | Lectura/Web · Monitor |
| `brand_export_production_kit` | Exporta kit listo para producción (`logo.svg`, `logo-mono.svg`, `tokens.css` 60-30-10 WCAG y `BRAND_GUIDE.md`) con fuentes OFL. | Escritura acotada · Local |
| `niche_value_innovation` | Puntúa ODI + Matriz ERRC (*Blue Ocean*), crea borrador `O15` acotado y redacta posicionamiento + preguntas de validación. | Escritura acotada · Local |
| `twilio_voice_inbound` | Atiende llamadas Twilio Programmable Voice: tokeniza teléfono, registra lead idempotente en CRM y responde con TwiML XML seguro + precio real de Oferta. | Escritura idempotente · Local |
| `twilio_send_message` | Prepara o envía SMS/WhatsApp vía Twilio validando ventana Meta 24h (`ContentSid` requerido fuera de ventana) sin simular entregas. | API Twilio · Anti-bloqueo |
| `stripe_process_webhook` | Verifica `Stripe-Signature` HMAC-SHA256, registra `O26_Sale` idempotente y redacta rescate WhatsApp empático en `invoice.payment_failed`. | Webhook · Persistencia `O26` |
| `multimodal_parse_receipt_or_voice` | Extrae montos y números de comprobante (SINPE/SPEI/factura) desde OCR o transcripción sin inventar cuando hay ambigüedad (`G04`). | Solo lectura · Local |
| `finance_reconcile_bank_csv_procurement` | Concilia extractos CSV contra `O26_Sale`/`O27_CostEntry`, detecta sobrecostos 3-way en facturas de proveedor y alerta días de stock bajo. | Solo lectura · Local |
| `meta_stage_paused_campaign` | Genera `Cascade Preview PAUSED` validado contra `O03_Offer` + `O04`–`O06` y publica campaña `PAUSED` en Meta Graph `v26.0` si hay token. | Staging/Write `PAUSED` · Política |
| `meta_capi_send_purchase` | Prepara o envía evento `Purchase` Meta CAPI deduplicado estrictamente desde `O26_Sale` real (rechaza ventas sintéticas). | Meta CAPI · Solo `O26` real |
| `media_build_executable_pipeline` | Genera overlays SVG (`1080x1080` y `1080x1920` zona segura 9:16), valida `WeakHookError` + WCAG AA y devuelve comando `ffmpeg` exacto. | Solo lectura · Media |
| `reviews_mine_andromeda_and_churn` | Analiza reseñas reales sanitizadas (`G12`), mide riesgo de churn/ODI y genera ángulos distintos para Meta Andromeda + H1 de landing. | Escritura idempotente · `KT05` |
| `team_build_employee_onboarding_sop` | Construye onboarding de 30 días, prueba de trabajo Semana 1 y KPIs alineados con SLA y regla `AT18`. | Solo lectura · Local |
| `ad_design_studio_render` | Motor multi-capa Anti-AI-Slop (`CreatiPoster` + `OpenDesign` + `SVG→PNG`) con **14 arquetipos profesionales**, fuentes OFL empaquetadas, detector real de colisiones espaciales, grano analógico 35mm, contraste WCAG AA y prompt limpio de 7 componentes. | Escritura acotada · Media |
| `motion_render_collage_video` | Motor ejecutable `9:16 @ 60fps` (*Collage Editorial / Smooth*): valida WCAG AA en 6 presets o paleta libre, genera hoja QA visual, aplica *parallax* en 4 capas `Z` + stagger carácter por carácter + `frena(x, 9.5)` + audio `-1.5 dBFS`. | Escritura acotada · Video 60fps |
| `media_cutout_composite` | Recorte y compositing pro en capas (*Trimap* + matting vectorial + descontaminación de halo + *light wrap* + sombra de contacto `Cast Shadow`) hacia fondo blanco, estudio oscuro o cuadrícula. | Escritura acotada · Media |
| `brand_build_anti_slop_landing` | Construye landing Anti-AI-Slop completa (`HTML` WCAG AA + `DESIGN.md` + `/llms.txt` + `JSON-LD`) auditada automáticamente por cero *slop* y con formulario conectado directo a `POST /lead` + WhatsApp trazable. | Escritura opcional · Web |
| `crm_mine_reactivation_and_ltv` | Mina leads dormidos (`>72h`), cotizaciones frías y clientes con venta `O26` verificada (aislado `G01`) para generar secuencias de reactivación, seguimiento LTV y referidos con `idempotency_key`. | Solo lectura · CRM |
| `tiktok_live_process_event` | Procesa eventos de `TikTok-Live-Connector` con neutralización `G12`: detecta intención de compra en vivo, captura lead tokenizado en CRM con precio real de Oferta y no confunde regalos con ventas `O26`. | Escritura idempotente · Live |
| `tiktok_live_build_rtmp_pipeline` | Genera comando `FFmpeg` RTMP `9:16 24/7` y listener Node `tiktok-live-connector` redactando `stream_key` (`G07`) con advertencias reales de elegibilidad y moderación LIVE. | Solo lectura · Playout |
| `crm_attribute_creative_revenue` | Registra creativos `O19_MediaAsset` con enlace `utm_content` o calcula ingresos reales atribuidos `O19 -> O24 -> O26` (excluyendo ventas sintéticas y devolviendo `null` cuando no hay leads). | Escritura/Lectura · Atribución |
| `trailer_build_promo_studio` | Construye tráilers promocionales o de lanzamiento (`15s–90s`, `16:9` / `9:16` / `1:1` / `4:5`) en 6 actos ajustados a `BPM`: EDL JSON, **HyperFrames HTML**, guion de voz en off, storyboard Markdown, script `FFmpeg` y **render MP4 real (`render_now: true`) verificado con `ffprobe`**. | Escritura opcional · Video |
| `video_captions_and_silence_trim` | Recorta silencios largos y genera subtítulos `SRT` y `ASS` en *safe zone* re-sincronizados + comando `FFmpeg` con `loudnorm`. | Escritura opcional · Video |
| `booking_schedule_and_deposit` | Agenda cita en CRM (`G01`) con seña anti no-show (`SINPE`/`Stripe`/`SPEI`/`Yappy`/`PSE`/`Webpay`/`Bizum`/`ACH`), exige comprobante verificable (`AT18`) y genera `.ics` + recordatorios 24h/2h. | Escritura idempotente · Citas |
| `sales_build_pitch_deck` | Genera Pitch Deck de 8 slides (`HTML` imprimible a PDF + `Markdown`) con datos reales `O01`/`O03`/`O24`/`O26` sin inventar tracción (`G04`). | Escritura opcional · Ventas |
| `media_repurpose_five_pack` | Deriva un tema o tráiler en 5 piezas con `utm_content` separado: reel `9:16`, anuncio `4:5`, carrusel de 5 slides, email y WhatsApp. | Solo lectura · Contenido |
| `video_verify_rendered_mp4` | Audita cualquier archivo `.mp4`/`.mov` con `ffprobe` real: existencia, peso > 0, `h264`/`hevc`, **`yuv420p`**, *aspect ratio*, duración y pista de audio. | Solo lectura · QA Video |
| `video_hook_and_thumbnail_qa` | Diseña 3 variantes de hook `0–2s`, título `<60` chars, miniatura máx 3 palabras y diagnóstico honesto Thumbstop/Hold Rate (`null` si faltan datos, `G04`/`G11`). | Solo lectura · Video A/B |
| `growth_build_editorial_calendar` | Construye calendario editorial de 30 días en 5 pilares con canales, formatos y `utm_content` únicos exportable a CSV y Markdown. | Escritura opcional · Growth |
| `crm_build_human_retention_plan` | Plan de retención humana LATAM (`voseo_cr`/`voseo_ar`/`tuteo_cercano`/`usted_respetuoso`) con 6 rituales anti-bot, guiones de nota de voz (15s), detector de tono robótico, handoff a humano y tasa real de recompra `O26`. | Solo lectura · Retención |
| `sales_design_promo_and_gifts` | Calcula el volumen extra requerido ante un descuento (`d / (m - d)`), evalúa costo *landed* de regalos pequeños (AliExpress/mayoreo + envío + aduana + empaque QR) y prioriza promociones que protegen margen (`G04`). | Solo lectura · Promos |

</details>

<details>
<summary><strong>3. Las 20 Skills Internas y 7 Playbooks de Subagentes</strong></summary>

- **Playbooks de Subagentes:** [docs/subagents/README.md](./docs/subagents/README.md)

| Skill | Especialidad |
|---|---|
| [epistemic-honesty](./skills/epistemic-honesty/SKILL.md) | Decir `"No lo sé / No verificable"`, `null + missing_reason`, anti-prompt-injection (`G12`). |
| [agent-crm-ops](./skills/agent-crm-ops/SKILL.md) | Operación del CRM propio con `business_id` y ventas verificables (`AT18`). |
| [social-research](./skills/social-research/SKILL.md) | Uso realista de Apify, oEmbed, Meta Ad Library y navegador. |
| [viral-edit-style](./skills/viral-edit-style/SKILL.md) | Berger STEPPS, ventanas sub-segundo Reels/TT/Shorts (`1.0s`/`1.5s`/`2.0s`), YouTube packaging, ElevenLabs, HyperFrames y *Social Search*. |
| [offer-and-psychology](./skills/offer-and-psychology/SKILL.md) | Hormozi, Schwartz, ELM, economía conductual, ODI/ERRC y reglas CR/MX/AR/PA. |
| [meta-ads-execution](./skills/meta-ads-execution/SKILL.md) | Andromeda Entity-ID, *Message Match*, retiro de DCA `3:2:2`, consolidación PYME, `P2` lectura y `P6` en `PAUSED`. |
| [cro-and-whatsapp-funnels](./skills/cro-and-whatsapp-funnels/SKILL.md) | Arquetipos de embudo, CTWA vs Landing vs Form, prohibición de `"precio por inbox"` y SLA. |
| [experiment-economics](./skills/experiment-economics/SKILL.md) | Fórmulas `ET01`–`ET06`, separación de atención vs negocio (`G11`) y causalidad (`G15`). |
| [seo-aeo-geo-gbp](./skills/seo-aeo-geo-gbp/SKILL.md) | SEO técnico, AEO, GEO (`OAI-SearchBot`/Bing/IndexNow, KDD 2024), GBP y *Social Search*. |
| [brand-identity-and-visual](./skills/brand-identity-and-visual/SKILL.md) | Logos (Rand/Haviv, monocromo, 16–40px, SVG), WCAG 2.1, DBAs y 8 nichos. |
| [logo-desde-referencia](./skills/logo-desde-referencia/SKILL.md) | Vectorización limpia e identidad fiel a partir de referencias visuales reales del cliente. |
| [anti-ai-slop-web](./skills/anti-ai-slop-web/SKILL.md) | Diseño web/landings **anti-AI-slop** (ban list visual/copy, 2-pass art direction y gate `brand_identity_audit`). |
| [ad-visual-context-library](./skills/ad-visual-context-library/SKILL.md) | Biblioteca forense de **110+ anuncios de referencia** (PYME + campañas globales Coca-Cola/Pepsi/Cannes Lions: física de color, iluminación, metáfora visual y ratios tipográficos). |
| [pro-ad-design-anti-slop](./skills/pro-ad-design-anti-slop/SKILL.md) | Estudio profesional Anti-AI-Slop con **14 estilos distintos** (9 PYME + 5 Agencia Global Tier-1), 6 reglas anti-cortes y loop visual obligatorio. |
| [pro-cutout-and-compositing](./skills/pro-cutout-and-compositing/SKILL.md) | Recorte profesional (*Trimap + Alpha Matting*), *Color Decontamination*, *Light Wrap* y sombra proyectada sobre tipografía (*Cast Shadow*). |
| [collage-editorial-motion-video](./skills/collage-editorial-motion-video/SKILL.md) | Reels/Shorts/TikToks `9:16 @ 60fps` estilo *Collage Editorial / Smooth*, **100% adaptable a cualquier marca/color**, *parallax* real y mezcla de audio con *ducking*. |
| [cinematic-trailer-and-captions](./skills/cinematic-trailer-and-captions/SKILL.md) | Tráilers en 6 actos ajustados a `BPM`, HyperFrames HTML, subtítulos `SRT/ASS` + recorte de silencios, render `FFmpeg` real y QA `ffprobe` (`yuv420p`). |
| [content-distribution-and-hooks](./skills/content-distribution-and-hooks/SKILL.md) | Hooks A/B `0–2s`, miniaturas CTR, calendario editorial 30 días, repurposing `1→5` con UTMs y diagnóstico honesto sin confundir vistas con ventas (`G11`). |
| [closing-and-retention](./skills/closing-and-retention/SKILL.md) | Closing SPIN, Speed-to-Lead, cadencias 6–8 toques, *Good-Better-Best*, reseñas GBP y SPF/DKIM/DMARC. |
| [talent-market-and-launch](./skills/talent-market-and-launch/SKILL.md) | Talento (`Schmidt & Hunter` / LinkedIn + APIs), impuestos/leyes (TRIBU-CR/SAT/ARCA/etc.), noticias país y lanzamiento `0->1`. |

</details>

<details>
<summary><strong>4. Base de Conocimiento (<code>docs/knowledge-review/</code>) y Estructura del Proyecto</strong></summary>

1. [lote-01-deep-research-publico.md](./docs/knowledge-review/lote-01-deep-research-publico.md) — Hormozi, Meta Andromeda/GEM, CAPI, Speed-to-Lead, Gordon et al.
2. [lote-02-marketing-general-y-videos.md](./docs/knowledge-review/lote-02-marketing-general-y-videos.md) — Ugly Ads, Schwartz, CRO, Dark Social, zonas seguras `9:16`, AI UGC/C2PA.
3. [lote-03-psicologia-anuncio-y-latam.md](./docs/knowledge-review/lote-03-psicologia-anuncio-y-latam.md) — Economía conductual y contexto real CR, MX, AR y PA.
4. [lote-04-papers-psicologia-y-reddit.md](./docs/knowledge-review/lote-04-papers-psicologia-y-reddit.md) — 10 papers (PKM, Reactancia, Transporte Narrativo, Fluidez, Humor, Dark Patterns) + Reddit.
5. [lote-05-seo-aeo-geo-gbp.md](./docs/knowledge-review/lote-05-seo-aeo-geo-gbp.md) — SEO, AEO, GEO (`OAI-SearchBot`, Bing, Perplexity, AI Overviews, `/llms.txt`), GBP y *Social Search*.
6. [lote-06-viralidad-geo-aeo-avanzado.md](./docs/knowledge-review/lote-06-viralidad-geo-aeo-avanzado.md) — Paper GEO (KDD 2024), IndexNow, Reddit/YouTube, Berger STEPPS, *Sends per Reach*, TikTok/Shorts y GBP Whitespark/Sterling Sky.
7. [lote-07-branding-logos-identidad-visual.md](./docs/knowledge-review/lote-07-branding-logos-identidad-visual.md) — *Distinctive Brand Assets*, Labrecque & Milne (*JAMS*), Rand/Haviv, WCAG 2.1 y 8 nichos.
8. [lote-08-closing-retencion-email-estrategia.md](./docs/knowledge-review/lote-08-closing-retencion-email-estrategia.md) — SPIN Selling, MIT/HBR Speed-to-Lead, *Good-Better-Best*, Retención/LTV y SPF/DKIM/DMARC.
9. [lote-09-innovacion-nichos-y-diferenciacion.md](./docs/knowledge-review/lote-09-innovacion-nichos-y-diferenciacion.md) — JTBD / ODI (Christensen & Ulwick), *Blue Ocean* ERRC y riesgo acotado `O15`.
10. [lote-10-talento-noticias-pais-y-negocio-cero.md](./docs/knowledge-review/lote-10-talento-noticias-pais-y-negocio-cero.md) — Selección estructurada (*Schmidt & Hunter*), APIs públicas/LinkedIn, impuestos/leyes (TRIBU-CR/SAT/ARCA/etc.), medios por país y finanzas `0 -> 1`.
11. [lote-11-investigacion-profunda-video-branding-y-mcp.md](./docs/knowledge-review/lote-11-investigacion-profunda-video-branding-y-mcp.md) — Retención sub-segundo en video corto (`MC-112`), YouTube packaging (`MC-113`), Andromeda Entity-ID/Message Match (`MC-114`) y MCP `ToolAnnotations` (`MC-115`).
12. [guia-maestra-conocimiento-y-cierre-p0.md](./docs/knowledge-review/guia-maestra-conocimiento-y-cierre-p0.md) — Síntesis operativa y matriz `KT01`–`KT12`.

```text
zokral/
  assets/                           # Logo SVG oficial (color, monocromo y variantes)
  AGENTS.md                         # Reglas inquebrantables G01..G16
  README.md                         # Guía amigable para principiantes + referencia técnica
  package.json / tsconfig.json      # TypeScript ESM + test runner node:test
  .env.example / .gitignore         # Variables y exclusión estricta de private/, .env, *.sqlite
  docs/
    knowledge-review/               # Corpus auditado P0-01..P0-11
    subagents/                      # 7 playbooks de subagentes especialistas listos
  skills/                           # Skills versionadas para agentes
  src/
    cli.ts                          # CLI portátil (mcp, kickoff, watch, doctor, guia)
    contracts/                      # Contratos O01..O32 y primitivos comunes
    business/                       # Kickoff + Búsqueda Web, Onboarding, 0-a-1 y Diagnóstico Etapa 0..5
    workflows/                      # Store SQLite recuperable + aislamiento (store.ts) y ledger
    policies/                       # Compuerta O05/O06/presupuesto (check.ts, tool-gate.ts)
    crm/                            # CRM nativo, WhatsApp CTWA intake & No-Show Guard
    connectors/                     # Apify, Meta Read/PAUSED/CAPI, oEmbed, HubSpot, ElevenLabs, Twilio, Stripe, TikTok Live, MCP stdio + HTTP multi-tenant (62 tools)
    media/                          # Ad Studio 14 estilos, Cutout, Motion 60fps, Trailers (+render MP4/HyperFrames), Subtítulos SRT/ASS, Hooks, Calendario 30d, QA ffprobe y Atribución O19→O26
    metrics/                        # Motor económico ET01..ET06 + Conciliación Margen/CSV Bancario/Compras 3-Way + Zokral Watch
    seo/                            # Auditor técnico SEO/AEO/GEO/GBP (audit.ts)
    branding/                       # Auditor WCAG/SVG/Anti-AI-Slop + Investigación Visual + Exportador Kit
    sales/                          # Quote-to-Cash (Good-Better-Best + Cobranza), Closing SPIN, Embudos y Reseñas/Churn/SOPs
    strategy/                       # Innovación en nichos ODI + Blue Ocean ERRC
    talent/                         # Búsqueda en bolsas/LinkedIn + ranking estructurado (recruiting.ts)
    market/                         # Noticias económicas, impuestos (TRIBU-CR/SAT/etc.) y leyes por país
    utils/                          # Helpers compartidos (SSRF guard, safeFetchPublicUrl anti-redirect)
  tests/                            # 28 suites TDD (100 pruebas automatizadas + E2E stdio/HTTP/webhooks)
```

</details>

---

### Comandos rápidos de verificación

```bash
npm run typecheck           # Verifica tipos estrictos TypeScript
npm test                    # Compila y ejecuta las 110 pruebas automatizadas (E2E stdio, HTTP, webhooks y render MP4 real ffprobe)
npm run guia                # Abre Estudio Visual Multi-Pestaña en http://127.0.0.1:4317
npm run doctor -- --live    # Prueba en vivo SQLite, 62 tools MCP, Openverse, Wikimedia, Datamuse, Remotive y RSS
npm run kickoff             # Ejecuta entrevista inicial + descubrimiento web sobre el proyecto actual
npm run watch -- --business-id biz_1  # Monitor operativo: SLA leads, cotizaciones frías, margen y SEO/país
npm run motion -- --spec escenas.json --out ./salida --qa-only  # Genera hoja QA o MP4 60fps Collage Editorial
npm run mcp:start           # Inicia el servidor MCP local por stdio
npm run mcp:http            # Inicia el gateway HTTP multi-tenant (/mcp, /lead, /webhooks/stripe, /webhooks/twilio, /webhooks/whatsapp)
```
