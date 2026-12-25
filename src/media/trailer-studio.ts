import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { calculateContrastRatio, normalizeHexColor } from "../branding/audit.js";
import { verifyRenderedVideoWithFfprobe, VideoQaVerifyResult } from "./video-qa-verifier.js";

export type TrailerArchetype =
  | "product_launch"
  | "cinematic_brand"
  | "event_hype"
  | "app_demo_teaser"
  | "local_business_promo";

export type TrailerFormat = "16:9" | "9:16" | "1:1" | "4:5";

export type TrailerSfxCue =
  | "sub_drop"
  | "riser"
  | "whoosh"
  | "hit"
  | "silence_breath"
  | "none";

export type TrailerCameraMotion =
  | "slow_push_in"
  | "whip_pan"
  | "static_lock"
  | "pull_back"
  | "cut_on_beat";

export interface TrailerBeatShot {
  shot_number: number;
  act: "hook" | "stakes" | "reveal" | "proof_montage" | "beat_drop" | "title_cta";
  start_sec: number;
  end_sec: number;
  duration_sec: number;
  camera_motion: TrailerCameraMotion;
  visual_direction: string;
  on_screen_text: string;
  word_count: number;
  voiceover_line: string;
  sfx_cue: TrailerSfxCue;
  source_asset_path: string | null;
}

export interface TrailerStudioInput {
  title: string;
  brandName: string;
  archetype?: TrailerArchetype;
  format?: TrailerFormat;
  targetDurationSec?: 15 | 30 | 45 | 60 | 90;
  bpm?: number;
  hookLine: string;
  stakesLine: string;
  revealLine: string;
  proofPoints: string[];
  ctaLine: string;
  backgroundHex?: string;
  inkHex?: string;
  accentHex?: string;
  assetPaths?: string[];
  outputDir?: string | null;
  /** When true and outputDir is set, executes build_trailer.sh with FFmpeg and validates MP4 via ffprobe. */
  renderNow?: boolean;
}

export interface TrailerStudioResult {
  status: "ready" | "render_failed" | "invalid_input" | "invalid_contrast";
  reason: string;
  archetype: TrailerArchetype;
  canvas: { width: number; height: number; format: TrailerFormat; safe_margin_px: number };
  audio_spec: { bpm: number; beat_duration_sec: number; target_lufs: number; sample_rate_hz: number };
  palette: { background: string; ink: string; accent: string; contrast_ratio: number };
  total_duration_sec: number;
  shots: TrailerBeatShot[];
  readability_warnings: string[];
  voiceover_script_full: string;
  ffmpeg_script_sh: string;
  storyboard_md: string;
  hyperframes_html: string;
  qa_verification: VideoQaVerifyResult | null;
  written_files: {
    edl_path: string | null;
    storyboard_path: string | null;
    ffmpeg_script_path: string | null;
    hyperframes_path: string | null;
    rendered_mp4_path: string | null;
  };
}

const FORMAT_DIMENSIONS: Record<TrailerFormat, { width: number; height: number; safeMargin: number; lufs: number }> = {
  "16:9": { width: 1920, height: 1080, safeMargin: 96, lufs: -14 },
  "9:16": { width: 1080, height: 1920, safeMargin: 120, lufs: -16 },
  "1:1": { width: 1080, height: 1080, safeMargin: 86, lufs: -16 },
  "4:5": { width: 1080, height: 1350, safeMargin: 96, lufs: -16 },
};

const ARCHETYPE_BPM: Record<TrailerArchetype, number> = {
  product_launch: 120,
  cinematic_brand: 96,
  event_hype: 128,
  app_demo_teaser: 118,
  local_business_promo: 110,
};

const ARCHETYPE_WEIGHTS: Record<TrailerArchetype, [number, number, number, number, number, number]> = {
  product_launch: [0.1, 0.16, 0.16, 0.3, 0.1, 0.18],
  cinematic_brand: [0.12, 0.2, 0.2, 0.22, 0.1, 0.16],
  event_hype: [0.12, 0.14, 0.14, 0.32, 0.12, 0.16],
  app_demo_teaser: [0.1, 0.14, 0.16, 0.34, 0.08, 0.18],
  local_business_promo: [0.14, 0.16, 0.16, 0.26, 0.08, 0.2],
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function snapToBeat(seconds: number, beatSec: number): number {
  return Math.max(beatSec, round2(Math.round(seconds / beatSec) * beatSec));
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function escapeDrawtext(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/%/g, "\\%")
    .replace(/\r?\n/g, " ");
}

function formatTimecode(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${String(m).padStart(2, "0")}:${s.toFixed(2).padStart(5, "0")}`;
}

export function buildTrailerStudioBlueprint(input: TrailerStudioInput): TrailerStudioResult {
  const title = input.title.trim();
  const brandName = input.brandName.trim();
  const archetype: TrailerArchetype = input.archetype ?? "product_launch";
  const format: TrailerFormat = input.format ?? "16:9";
  const targetDuration = input.targetDurationSec ?? 30;
  const dims = FORMAT_DIMENSIONS[format];
  const bpm = Math.max(60, Math.min(180, Math.round(input.bpm ?? ARCHETYPE_BPM[archetype])));
  const beatSec = round2(60 / bpm);

  const bgHex = normalizeHexColor(input.backgroundHex ?? "#101214") ?? "#101214";
  const inkHex = normalizeHexColor(input.inkHex ?? "#F5F2EC") ?? "#F5F2EC";
  const accentHex = normalizeHexColor(input.accentHex ?? "#D97706") ?? "#D97706";
  const contrastRatio = round2(calculateContrastRatio(inkHex, bgHex));

  const emptyBase: TrailerStudioResult = {
    status: "invalid_input",
    reason: "",
    archetype,
    canvas: { width: dims.width, height: dims.height, format, safe_margin_px: dims.safeMargin },
    audio_spec: { bpm, beat_duration_sec: beatSec, target_lufs: dims.lufs, sample_rate_hz: 48000 },
    palette: { background: bgHex, ink: inkHex, accent: accentHex, contrast_ratio: contrastRatio },
    total_duration_sec: 0,
    shots: [],
    readability_warnings: [],
    voiceover_script_full: "",
    ffmpeg_script_sh: "",
    storyboard_md: "",
    hyperframes_html: "",
    qa_verification: null,
    written_files: {
      edl_path: null,
      storyboard_path: null,
      ffmpeg_script_path: null,
      hyperframes_path: null,
      rendered_mp4_path: null,
    },
  };

  if (!title || !brandName || !input.hookLine.trim() || !input.revealLine.trim() || !input.ctaLine.trim()) {
    return {
      ...emptyBase,
      reason: "Faltan campos obligatorios (title, brandName, hookLine, revealLine, ctaLine).",
    };
  }

  if (contrastRatio < 4.5) {
    return {
      ...emptyBase,
      status: "invalid_contrast",
      reason: `Contraste insuficiente entre texto (${inkHex}) y fondo (${bgHex}): ${contrastRatio}:1 (< 4.5:1 WCAG AA).`,
    };
  }

  const weights = ARCHETYPE_WEIGHTS[archetype];
  const actDefs: Array<{
    act: TrailerBeatShot["act"];
    weight: number;
    camera: TrailerCameraMotion;
    sfx: TrailerSfxCue;
    visual: string;
    onScreen: string;
    vo: string;
  }> = [
    {
      act: "hook",
      weight: weights[0],
      camera: "cut_on_beat",
      sfx: "sub_drop",
      visual: "Movimiento inmediato desde el cuadro 0: macro/corte de impacto con texto corto de alto contraste.",
      onScreen: input.hookLine.trim(),
      vo: input.hookLine.trim(),
    },
    {
      act: "stakes",
      weight: weights[1],
      camera: "slow_push_in",
      sfx: "riser",
      visual: "Tensión o problema real que reconoce el espectador. Acercamiento lento con ritmo ascendente.",
      onScreen: input.stakesLine.trim(),
      vo: input.stakesLine.trim(),
    },
    {
      act: "reveal",
      weight: weights[2],
      camera: "pull_back",
      sfx: "hit",
      visual: `Revelación del producto, servicio o marca ${brandName} en encuadre limpio y nítido.`,
      onScreen: input.revealLine.trim(),
      vo: input.revealLine.trim(),
    },
  ];

  const proofs = input.proofPoints.map((p) => p.trim()).filter(Boolean);
  const montageItems = proofs.length > 0 ? proofs.slice(0, 4) : [`${brandName} en acción`];
  const montageWeightEach = weights[3] / montageItems.length;
  for (let i = 0; i < montageItems.length; i += 1) {
    actDefs.push({
      act: "proof_montage",
      weight: montageWeightEach,
      camera: i % 2 === 0 ? "whip_pan" : "cut_on_beat",
      sfx: i === montageItems.length - 1 ? "riser" : "whoosh",
      visual: `Plano real #${i + 1} mostrando evidencia concreta: "${montageItems[i]}".`,
      onScreen: montageItems[i] ?? "",
      vo: montageItems[i] ?? "",
    });
  }

  actDefs.push(
    {
      act: "beat_drop",
      weight: weights[4],
      camera: "static_lock",
      sfx: "silence_breath",
      visual: "Pausa breve (respiro de audio) antes del golpe final con el nombre de marca o detalle clave.",
      onScreen: brandName,
      vo: "",
    },
    {
      act: "title_cta",
      weight: weights[5],
      camera: "static_lock",
      sfx: "sub_drop",
      visual: `Placa final legible dentro de safe zone (${dims.safeMargin}px): ${brandName} + llamada a la acción.`,
      onScreen: input.ctaLine.trim(),
      vo: `${brandName}. ${input.ctaLine.trim()}`,
    }
  );

  const rawAssets = (input.assetPaths ?? []).map((p) => p.trim()).filter(Boolean);
  const warnings: string[] = [];
  const shots: TrailerBeatShot[] = [];
  let cursor = 0;

  for (let i = 0; i < actDefs.length; i += 1) {
    const def = actDefs[i]!;
    const rawDur = targetDuration * def.weight;
    const dur = snapToBeat(rawDur, beatSec);
    const startSec = round2(cursor);
    const endSec = round2(startSec + dur);
    cursor = endSec;
    const wc = countWords(def.onScreen);
    if (wc > 7) {
      warnings.push(
        `Plano ${i + 1} (${def.act}) tiene ${wc} palabras en pantalla; para lectura rápida en tráiler se recomienda <= 7.`
      );
    }
    shots.push({
      shot_number: i + 1,
      act: def.act,
      start_sec: startSec,
      end_sec: endSec,
      duration_sec: dur,
      camera_motion: def.camera,
      visual_direction: def.visual,
      on_screen_text: def.onScreen,
      word_count: wc,
      voiceover_line: def.vo,
      sfx_cue: def.sfx,
      source_asset_path: rawAssets[i] ?? null,
    });
  }

  const totalDuration = round2(cursor);
  const voiceoverScript = shots
    .filter((s) => s.voiceover_line.trim().length > 0)
    .map((s) => `[${formatTimecode(s.start_sec)} -> ${formatTimecode(s.end_sec)}] ${s.voiceover_line}`)
    .join("\n");

  const filterLines: string[] = [];
  const inputArgs: string[] = [];
  for (let i = 0; i < shots.length; i += 1) {
    const s = shots[i]!;
    if (s.source_asset_path) {
      inputArgs.push(`-loop 1 -t ${s.duration_sec} -i "${s.source_asset_path}"`);
    } else {
      inputArgs.push(`-f lavfi -t ${s.duration_sec} -i "color=c=${bgHex}:s=${dims.width}x${dims.height}:r=30"`);
    }
    const fontSize = Math.round(dims.width * (format === "16:9" ? 0.042 : 0.062));
    const escapedText = escapeDrawtext(s.on_screen_text);
    const baseFilter = s.source_asset_path
      ? `scale=${dims.width}:${dims.height}:force_original_aspect_ratio=increase,crop=${dims.width}:${dims.height}`
      : `setsar=1`;
    filterLines.push(
      `[${i}:v]${baseFilter},drawbox=x=0:y=ih-180:w=iw:h=180:color=${bgHex}@0.65:t=fill,drawtext=text='${escapedText}':fontcolor=${inkHex}:fontsize=${fontSize}:x=(w-text_w)/2:y=h-120:borderw=0,format=yuv420p[v${i}]`
    );
  }
  const concatInputs = shots.map((_, i) => `[v${i}]`).join("");
  filterLines.push(`${concatInputs}concat=n=${shots.length}:v=1:a=0[vout]`);

  const ffmpegScript = [
    "#!/usr/bin/env bash",
    "set -euo pipefail",
    `# Zokral Trailer Studio — ${title} (${brandName}) | ${format} | ${totalDuration}s @ ${bpm} BPM`,
    `# Normalización audio objetivo si agregas música/voz: loudnorm=I=${dims.lufs}:TP=-1.5:LRA=11`,
    "OUT_MP4=\"${1:-trailer_output.mp4}\"",
    "ffmpeg -y \\",
    ...inputArgs.map((arg) => `  ${arg} \\`),
    `  -filter_complex "${filterLines.join(";")}" \\`,
    "  -map \"[vout]\" -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -movflags +faststart \"$OUT_MP4\"",
    "echo \"Trailer renderizado en: $OUT_MP4\"",
    "",
  ].join("\n");

  const storyboardLines = [
    `# Storyboard de Tráiler — ${title}`,
    `- **Marca:** ${brandName}`,
    `- **Arquetipo:** \`${archetype}\``,
    `- **Formato:** \`${format}\` (${dims.width}x${dims.height}, safe zone ${dims.safeMargin}px)`,
    `- **Duración real ajustada a pulso (${bpm} BPM):** ${totalDuration}s (${beatSec}s por pulso)`,
    `- **Paleta WCAG AA:** fondo \`${bgHex}\`, texto \`${inkHex}\`, acento \`${accentHex}\` (${contrastRatio}:1)`,
    `- **Audio objetivo:** \`${dims.lufs} LUFS\`, 48 kHz`,
    "",
    "| # | Acto | Tiempo | Cámara | Texto en pantalla | SFX | Asset |",
    "|---|---|---|---|---|---|---|",
    ...shots.map(
      (s) =>
        `| ${s.shot_number} | \`${s.act}\` | ${formatTimecode(s.start_sec)}–${formatTimecode(s.end_sec)} | \`${s.camera_motion}\` | ${s.on_screen_text} | \`${s.sfx_cue}\` | ${s.source_asset_path ?? "placa_color"} |`
    ),
    "",
    "## Guion de voz en off (listo para ElevenLabs TTS)",
    "```text",
    voiceoverScript,
    "```",
    "",
  ];
  const storyboardMd = storyboardLines.join("\n");

  const escHtml = (v: string) =>
    v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const hfScenes = shots
    .map(
      (s) =>
        `  <section class="hf-scene hf-${s.act}" data-start="${s.start_sec}" data-duration="${s.duration_sec}" data-camera="${s.camera_motion}">\n` +
        `    <div class="hf-act">${s.act.replace(/_/g, " ")}</div>\n` +
        `    <h1>${escHtml(s.on_screen_text)}</h1>\n` +
        `    <p class="hf-meta">${escHtml(brandName)} · ${formatTimecode(s.start_sec)}–${formatTimecode(s.end_sec)}</p>\n` +
        `  </section>`
    )
    .join("\n");
  const hyperframesHtml = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escHtml(title)} — HyperFrames Trailer</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: ${dims.width}px; height: ${dims.height}px; overflow: hidden; background: ${bgHex}; color: ${inkHex}; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; }
    .hf-scene { position: absolute; inset: 0; padding: ${dims.safeMargin}px; display: flex; flex-direction: column; justify-content: center; gap: 28px; }
    .hf-act { font-size: 28px; font-weight: 700; color: ${accentHex}; letter-spacing: 0.08em; text-transform: uppercase; }
    .hf-scene h1 { font-size: ${format === "16:9" ? 96 : 84}px; line-height: 1.02; letter-spacing: -0.03em; max-width: 14ch; }
    .hf-meta { font-size: 24px; opacity: 0.72; }
  </style>
</head>
<body data-composition-id="zokral-trailer" data-width="${dims.width}" data-height="${dims.height}" data-duration="${totalDuration}" data-bpm="${bpm}">
${hfScenes}
</body>
</html>`;

  const written = {
    edl_path: null as string | null,
    storyboard_path: null as string | null,
    ffmpeg_script_path: null as string | null,
    hyperframes_path: null as string | null,
    rendered_mp4_path: null as string | null,
  };
  let qaVerification: VideoQaVerifyResult | null = null;
  let finalStatus: TrailerStudioResult["status"] = "ready";
  let finalReason = `Tráiler ${archetype} (${format}, ${totalDuration}s @ ${bpm} BPM) listo con ${shots.length} planos, EDL, HyperFrames HTML y script FFmpeg.`;

  if (input.outputDir?.trim()) {
    const outDir = path.resolve(input.outputDir.trim());
    fs.mkdirSync(outDir, { recursive: true });
    const edlPath = path.join(outDir, "trailer_edl.json");
    const sbPath = path.join(outDir, "TRAILER_STORYBOARD.md");
    const shPath = path.join(outDir, "build_trailer.sh");
    const hfPath = path.join(outDir, "trailer_hyperframes.html");
    fs.writeFileSync(
      edlPath,
      JSON.stringify(
        {
          title,
          brand_name: brandName,
          archetype,
          format,
          bpm,
          total_duration_sec: totalDuration,
          shots,
          readability_warnings: warnings,
        },
        null,
        2
      ),
      "utf8"
    );
    fs.writeFileSync(sbPath, storyboardMd, "utf8");
    fs.writeFileSync(shPath, ffmpegScript, { encoding: "utf8", mode: 0o755 });
    fs.writeFileSync(hfPath, hyperframesHtml, "utf8");
    written.edl_path = edlPath;
    written.storyboard_path = sbPath;
    written.ffmpeg_script_path = shPath;
    written.hyperframes_path = hfPath;

    if (input.renderNow) {
      const mp4Path = path.join(outDir, "trailer_output.mp4");
      const run = spawnSync("bash", [shPath, mp4Path], {
        encoding: "utf8",
        timeout: 120_000,
      });
      if (run.status === 0 && fs.existsSync(mp4Path)) {
        written.rendered_mp4_path = mp4Path;
        qaVerification = verifyRenderedVideoWithFfprobe({
          filePath: mp4Path,
          expectedFormat: format,
          minDurationSec: Math.max(1, totalDuration - 1.5),
          requireAudio: false,
        });
        if (qaVerification.status === "passed") {
          finalReason = `Tráiler renderizado y verificado con ffprobe: ${mp4Path} (${qaVerification.probe.duration_sec}s, ${qaVerification.probe.width}x${qaVerification.probe.height}, ${qaVerification.probe.video_codec}/${qaVerification.probe.pix_fmt}).`;
        } else {
          finalStatus = "render_failed";
          finalReason = `Render completado pero falló QA ffprobe: ${qaVerification.reason}`;
        }
      } else {
        finalStatus = "render_failed";
        finalReason = `Falló render FFmpeg (exit ${run.status ?? "error"}): ${(run.stderr || run.error?.message || "").slice(0, 260)}`;
      }
    }
  }

  return {
    status: finalStatus,
    reason: finalReason,
    archetype,
    canvas: { width: dims.width, height: dims.height, format, safe_margin_px: dims.safeMargin },
    audio_spec: { bpm, beat_duration_sec: beatSec, target_lufs: dims.lufs, sample_rate_hz: 48000 },
    palette: { background: bgHex, ink: inkHex, accent: accentHex, contrast_ratio: contrastRatio },
    total_duration_sec: totalDuration,
    shots,
    readability_warnings: warnings,
    voiceover_script_full: voiceoverScript,
    ffmpeg_script_sh: ffmpegScript,
    storyboard_md: storyboardMd,
    hyperframes_html: hyperframesHtml,
    qa_verification: qaVerification,
    written_files: written,
  };
}
