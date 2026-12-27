---
name: viral-hook-launch
description: Formato viral "dead-center logo cut" (inspirado en atharvamhaske/viral-hook-launch MIT): 1920x1080 @ 60fps durante 7 segundos (420 frames), donde el logo o marca permanece fijo exactamente en el centro mientras ~30 escenas cortan alrededor (muy rápido al inicio, desacelerando) usando estrictamente 3 colores (marca + negro + blanco) hasta aterrizar limpio en el nombre.
---

# Viral Hook Launch (`7s · 60fps · Dead-Center Logo`)

Usa esta skill cuando el usuario pida un **video viral de lanzamiento de 7 segundos estilo X / SaaS / Hardware Launch** (referencia open-source: [`atharvamhaske/viral-hook-launch`](https://github.com/atharvamhaske/viral-hook-launch), licencia MIT).

## Reglas de composición obligatorias
1. **Anclaje central absoluto:** el símbolo/logo o monograma permanece **exactamente en `(W/2, H/2)`** durante la secuencia de cortes. El ojo no busca: todo cambia alrededor del eje central.
2. **Curva de ritmo (desaceleración exponencial):**
   - **Segundo 0–1 (hook rápido):** cortes de `3–5` frames (`50–83 ms` a `60 fps`).
   - **Segundo 1–3.5 (energía):** cortes de `6–10` frames alternando tipografía gigante, formas geométricas, ondas y capturas/fotos reales de producto.
   - **Segundo 3.5–5.2 (frenado):** cortes de `12–20` frames preparando el aterrizaje.
   - **Segundo 5.2–7.0 (landing):** `1.8 s` limpio y quieto con el **nombre completo de la marca** + subtítulo corto (1 línea).
3. **Paleta estricta de 3 colores:** **color de marca** + **negro (`#07080A`)** + **blanco (`#F5F5F7`)**. Prohibido meter degradados arcoíris o neones ajenos a la marca.
4. **Variedad visual real (no 1 foto repetida):** alternar planos tipográficos a sangre, fotos reales/capturas del producto, grillas de puntos/líneas, anillos concéntricos, barras de audio y recortes macro.
5. **Especificación técnica obligatoria (`video_verify_rendered_mp4`):**
   - `1920×1080` (`16:9`) o `1080×1920` (`9:16`), **`60 fps`**, **`7.0 s`**, codec `h264`, pixel format **`yuv420p`** rango TV.
6. **Honestidad y seguridad:**
   - **Advertencia de fotosensibilidad:** el primer segundo alterna rápido entre claro y oscuro — incluir aviso al publicar.
   - Solo usar logos, fuentes y capturas propias o con licencia. Sin audio ajeno sin derechos.
   - Si el usuario ya tiene su web, extraer nombre, logo, color primario, tipografías y capturas reales antes de renderizar.

## Instalación opcional del repo original (Remotion)
```bash
npx skills add atharvamhaske/viral-hook-launch
```
