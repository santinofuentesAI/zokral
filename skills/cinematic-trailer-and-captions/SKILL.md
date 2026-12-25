---
name: cinematic-trailer-and-captions
description: Producción y verificación real de tráilers promocionales en 6 actos sincronizados a BPM (EDL, HyperFrames HTML, FFmpeg + renderNow), subtítulos SRT/ASS con recorte de silencios y QA técnico real con ffprobe.
---

# Cinematic Trailer, Captions & Real MP4 QA

Usa esta skill cuando el usuario pida crear **tráilers, teasers de lanzamiento, subtítulos dinámicos, recorte de silencios o validar un MP4 antes de publicar**.

## Flujo obligatorio
1. **Arquitectura de 6 actos (`trailer_build_promo_studio`):**
   - `hook` (0–2s, movimiento desde cuadro 0) → `stakes` → `reveal` → `proof_montage` → `beat_drop` (respiro de audio) → `title_cta`.
   - Mantén **<= 7 palabras** por placa en pantalla y contraste **WCAG AA >= 4.5:1**.
   - Sincroniza todos los cortes a `BPM` (`60 / bpm`).
2. **Subtítulos y ritmo (`video_captions_and_silence_trim`):**
   - Elimina silencios mayores a `0.35s` antes de quemar subtítulos `ASS` dentro de la *safe zone* (`MarginV: 280` en `9:16`).
   - Normaliza audio a **`-16 LUFS`** en móvil/Reels o **`-14 LUFS`** en YouTube/Web.
3. **Verificación real (`video_verify_rendered_mp4`):**
   - Nunca afirmes que un MP4 quedó listo sin ejecutar `ffprobe`: exige `h264`, **`yuv420p`** (compatibilidad iOS/Safari/Instagram), tamaño > 0 bytes y *aspect ratio* exacto.
   - Si usas `render_now: true` en `trailer_build_promo_studio`, el motor ejecuta `FFmpeg` y corre `ffprobe` automáticamente.

## Reglas de honestidad (`G04`, `G11`, `G15`)
- No inventes testimonios, cifras ni resultados dentro del guion de voz en off.
- Todo tráiler debe salir con su `utm_content` cuando se distribuya para atribuir `O19 → O24 → O26`.
