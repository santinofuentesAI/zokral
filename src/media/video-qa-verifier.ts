import { spawnSync } from "node:child_process";
import fs from "node:fs";

export interface VideoQaVerifyInput {
  filePath: string;
  expectedFormat?: "9:16" | "16:9" | "1:1" | "4:5";
  minDurationSec?: number;
  maxDurationSec?: number;
  requireAudio?: boolean;
}

export interface VideoQaIssue {
  severity: "blocker" | "warning";
  code: string;
  message: string;
  fix: string;
}

export interface VideoQaVerifyResult {
  status: "passed" | "failed" | "missing_file" | "missing_ffprobe";
  reason: string;
  file_path: string;
  file_size_bytes: number | null;
  probe: {
    duration_sec: number | null;
    width: number | null;
    height: number | null;
    aspect_ratio: string | null;
    video_codec: string | null;
    pix_fmt: string | null;
    fps: number | null;
    audio_codec: string | null;
    audio_sample_rate_hz: number | null;
  };
  issues: VideoQaIssue[];
}

function parseFps(raw?: string): number | null {
  if (!raw) return null;
  const parts = raw.split("/").map(Number);
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1]) && parts[1]! > 0) {
    return Math.round((parts[0]! / parts[1]!) * 100) / 100;
  }
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

function expectedRatio(format: "9:16" | "16:9" | "1:1" | "4:5"): number {
  switch (format) {
    case "9:16":
      return 9 / 16;
    case "16:9":
      return 16 / 9;
    case "1:1":
      return 1;
    case "4:5":
      return 4 / 5;
  }
}

/**
 * Verifies a rendered video file with real ffprobe inspection so Zokral never claims
 * a render succeeded without checking codec, pixel format (yuv420p), size, duration and audio.
 */
export function verifyRenderedVideoWithFfprobe(input: VideoQaVerifyInput): VideoQaVerifyResult {
  const emptyProbe = {
    duration_sec: null,
    width: null,
    height: null,
    aspect_ratio: null,
    video_codec: null,
    pix_fmt: null,
    fps: null,
    audio_codec: null,
    audio_sample_rate_hz: null,
  };

  if (!input.filePath.trim() || !fs.existsSync(input.filePath)) {
    return {
      status: "missing_file",
      reason: `El archivo de video no existe: ${input.filePath}`,
      file_path: input.filePath,
      file_size_bytes: null,
      probe: emptyProbe,
      issues: [],
    };
  }

  const stats = fs.statSync(input.filePath);
  const proc = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-print_format",
      "json",
      "-show_format",
      "-show_streams",
      input.filePath,
    ],
    { encoding: "utf8", timeout: 15_000 }
  );

  if (proc.error || proc.status !== 0) {
    return {
      status: "missing_ffprobe",
      reason: proc.error?.message || proc.stderr?.trim() || "ffprobe falló al inspeccionar el video.",
      file_path: input.filePath,
      file_size_bytes: stats.size,
      probe: emptyProbe,
      issues: [],
    };
  }

  let parsed: {
    format?: { duration?: string };
    streams?: Array<{
      codec_type?: string;
      codec_name?: string;
      pix_fmt?: string;
      width?: number;
      height?: number;
      r_frame_rate?: string;
      sample_rate?: string;
    }>;
  };
  try {
    parsed = JSON.parse(proc.stdout) as typeof parsed;
  } catch {
    return {
      status: "failed",
      reason: "Salida JSON inválida de ffprobe.",
      file_path: input.filePath,
      file_size_bytes: stats.size,
      probe: emptyProbe,
      issues: [
        {
          severity: "blocker",
          code: "INVALID_FFPROBE_JSON",
          message: "No se pudo leer los metadatos del video.",
          fix: "Re-codifica el archivo con ffmpeg -c:v libx264 -pix_fmt yuv420p.",
        },
      ],
    };
  }

  const vStream = (parsed.streams ?? []).find((s) => s.codec_type === "video");
  const aStream = (parsed.streams ?? []).find((s) => s.codec_type === "audio");
  const durationSec = parsed.format?.duration ? Math.round(Number(parsed.format.duration) * 100) / 100 : null;
  const width = vStream?.width ?? null;
  const height = vStream?.height ?? null;
  const ratio = width && height ? Math.round((width / height) * 1000) / 1000 : null;

  const issues: VideoQaIssue[] = [];
  if (stats.size <= 0) {
    issues.push({
      severity: "blocker",
      code: "EMPTY_VIDEO_FILE",
      message: "El archivo MP4 pesa 0 bytes.",
      fix: "Revisa los logs de ffmpeg antes de publicar.",
    });
  }
  if (!vStream) {
    issues.push({
      severity: "blocker",
      code: "MISSING_VIDEO_STREAM",
      message: "No se encontró pista de video.",
      fix: "Verifica el -map de salida en ffmpeg.",
    });
  }
  if (vStream?.pix_fmt && vStream.pix_fmt !== "yuv420p") {
    issues.push({
      severity: "blocker",
      code: "INCOMPATIBLE_PIX_FMT",
      message: `Formato de píxel ${vStream.pix_fmt} puede fallar en Safari, iOS, Instagram o WhatsApp.`,
      fix: "Agrega -pix_fmt yuv420p en la exportación ffmpeg.",
    });
  }
  if (vStream?.codec_name && !["h264", "hevc"].includes(vStream.codec_name)) {
    issues.push({
      severity: "warning",
      code: "NON_STANDARD_CODEC",
      message: `Codec ${vStream.codec_name} tiene menor compatibilidad universal que h264.`,
      fix: "Usa -c:v libx264 para máxima compatibilidad en redes sociales.",
    });
  }
  if (input.expectedFormat && ratio !== null) {
    const target = expectedRatio(input.expectedFormat);
    if (Math.abs(ratio - target) > 0.04) {
      issues.push({
        severity: "blocker",
        code: "ASPECT_RATIO_MISMATCH",
        message: `Resolución ${width}x${height} (ratio ${ratio}) no coincide con ${input.expectedFormat}.`,
        fix: `Aplica scale/crop para ${input.expectedFormat}.`,
      });
    }
  }
  if (typeof input.minDurationSec === "number" && durationSec !== null && durationSec < input.minDurationSec) {
    issues.push({
      severity: "blocker",
      code: "TOO_SHORT",
      message: `Duración ${durationSec}s menor al mínimo (${input.minDurationSec}s).`,
      fix: "Ajusta la línea de tiempo o la velocidad del montaje.",
    });
  }
  if (typeof input.maxDurationSec === "number" && durationSec !== null && durationSec > input.maxDurationSec) {
    issues.push({
      severity: "warning",
      code: "TOO_LONG",
      message: `Duración ${durationSec}s mayor al máximo recomendado (${input.maxDurationSec}s).`,
      fix: "Recorta silencios o planos repetidos con video_captions_and_silence_trim.",
    });
  }
  if (input.requireAudio && !aStream) {
    issues.push({
      severity: "blocker",
      code: "MISSING_AUDIO_STREAM",
      message: "El video no tiene pista de audio.",
      fix: "Mezcla voz o música con -c:a aac -b:a 192k y loudnorm.",
    });
  }

  const hasBlocker = issues.some((i) => i.severity === "blocker");
  return {
    status: hasBlocker ? "failed" : "passed",
    reason: hasBlocker
      ? `QA de video detectó ${issues.filter((i) => i.severity === "blocker").length} bloqueo(s).`
      : `Video verificado correctamente (${width ?? "?"}x${height ?? "?"}, ${durationSec ?? "?"}s, ${vStream?.codec_name ?? "?"}/${vStream?.pix_fmt ?? "?"}).`,
    file_path: input.filePath,
    file_size_bytes: stats.size,
    probe: {
      duration_sec: durationSec,
      width,
      height,
      aspect_ratio: width && height ? `${width}x${height} (${ratio})` : null,
      video_codec: vStream?.codec_name ?? null,
      pix_fmt: vStream?.pix_fmt ?? null,
      fps: parseFps(vStream?.r_frame_rate),
      audio_codec: aStream?.codec_name ?? null,
      audio_sample_rate_hz: aStream?.sample_rate ? Number(aStream.sample_rate) : null,
    },
    issues,
  };
}
