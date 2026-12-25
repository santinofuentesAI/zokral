import fs from "node:fs";
import path from "node:path";

export interface TranscriptSegment {
  start_sec: number;
  end_sec: number;
  text: string;
}

export interface SilenceWindow {
  start_sec: number;
  end_sec: number;
}

export interface CaptionAndTrimInput {
  inputVideoPath: string;
  segments: TranscriptSegment[];
  silences?: SilenceWindow[];
  format?: "9:16" | "16:9" | "4:5" | "1:1";
  maxCharsPerLine?: number;
  minCutDurationSec?: number;
  outputDir?: string | null;
}

export interface CaptionAndTrimResult {
  status: "ready" | "invalid_input";
  reason: string;
  format: "9:16" | "16:9" | "4:5" | "1:1";
  total_source_sec: number;
  silence_removed_sec: number;
  estimated_final_sec: number;
  keep_windows: Array<{ start_sec: number; end_sec: number }>;
  srt_content: string;
  ass_content: string;
  ffmpeg_trim_and_burn_cmd: string;
  written_files: {
    srt_path: string | null;
    ass_path: string | null;
    ffmpeg_script_path: string | null;
  };
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function toSrtTime(sec: number): string {
  const s = Math.max(0, sec);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

function toAssTime(sec: number): string {
  const s = Math.max(0, sec);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const cs = Math.round((s - Math.floor(s)) * 100);
  return `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

function wrapCaption(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildCaptionsAndSilenceTrim(input: CaptionAndTrimInput): CaptionAndTrimResult {
  const format = input.format ?? "9:16";
  const maxChars = Math.max(16, Math.min(44, input.maxCharsPerLine ?? (format === "16:9" ? 42 : 24)));
  const minCut = Math.max(0.15, input.minCutDurationSec ?? 0.35);

  const validSegments = input.segments
    .filter((s) => Number.isFinite(s.start_sec) && Number.isFinite(s.end_sec) && s.end_sec > s.start_sec && s.text.trim())
    .sort((a, b) => a.start_sec - b.start_sec);

  if (!input.inputVideoPath.trim() || validSegments.length === 0) {
    return {
      status: "invalid_input",
      reason: "Se requieren inputVideoPath y al menos un segmento con timestamps válidos (start_sec < end_sec).",
      format,
      total_source_sec: 0,
      silence_removed_sec: 0,
      estimated_final_sec: 0,
      keep_windows: [],
      srt_content: "",
      ass_content: "",
      ffmpeg_trim_and_burn_cmd: "",
      written_files: { srt_path: null, ass_path: null, ffmpeg_script_path: null },
    };
  }

  const totalSource = round3(Math.max(...validSegments.map((s) => s.end_sec)));
  const silences = (input.silences ?? [])
    .filter((w) => Number.isFinite(w.start_sec) && Number.isFinite(w.end_sec) && w.end_sec - w.start_sec >= minCut)
    .sort((a, b) => a.start_sec - b.start_sec);

  // Build keep windows by subtracting long silence gaps from [0, totalSource]
  const keepWindows: Array<{ start_sec: number; end_sec: number }> = [];
  let cursor = 0;
  let removed = 0;
  for (const sil of silences) {
    const sStart = Math.max(0, Math.min(totalSource, sil.start_sec));
    const sEnd = Math.max(sStart, Math.min(totalSource, sil.end_sec));
    if (sStart > cursor) {
      keepWindows.push({ start_sec: round3(cursor), end_sec: round3(sStart) });
    }
    removed += Math.max(0, sEnd - Math.max(cursor, sStart));
    cursor = Math.max(cursor, sEnd);
  }
  if (cursor < totalSource) {
    keepWindows.push({ start_sec: round3(cursor), end_sec: round3(totalSource) });
  }
  if (keepWindows.length === 0) {
    keepWindows.push({ start_sec: 0, end_sec: totalSource });
  }

  const remappedSegments = validSegments.map((seg) => {
    let shift = 0;
    for (const sil of silences) {
      if (sil.end_sec <= seg.start_sec) {
        shift += sil.end_sec - sil.start_sec;
      }
    }
    const newStart = round3(Math.max(0, seg.start_sec - shift));
    const newEnd = round3(Math.max(newStart + 0.12, seg.end_sec - shift));
    return { start_sec: newStart, end_sec: newEnd, text: seg.text.trim() };
  });

  const srtBlocks = remappedSegments.map((seg, idx) => {
    const lines = wrapCaption(seg.text, maxChars).slice(0, 2);
    return `${idx + 1}\n${toSrtTime(seg.start_sec)} --> ${toSrtTime(seg.end_sec)}\n${lines.join("\n")}`;
  });
  const srtContent = `${srtBlocks.join("\n\n")}\n`;

  const playResX = format === "16:9" ? 1920 : 1080;
  const playResY = format === "16:9" ? 1080 : format === "9:16" ? 1920 : format === "4:5" ? 1350 : 1080;
  const marginV = format === "9:16" ? 280 : 90;
  const fontSize = format === "16:9" ? 56 : 64;

  const assLines = [
    "[Script Info]",
    "ScriptType: v4.00+",
    `PlayResX: ${playResX}`,
    `PlayResY: ${playResY}`,
    "WrapStyle: 0",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    `Style: ZokralClean,Inter,${fontSize},&H00F5F5F7,&H000000FF,&H00121214,&H80000000,-1,0,0,0,100,100,0,0,1,4,0,2,80,80,${marginV},1`,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ...remappedSegments.map((seg) => {
      const wrapped = wrapCaption(seg.text, maxChars).slice(0, 2).join("\\N");
      return `Dialogue: 0,${toAssTime(seg.start_sec)},${toAssTime(seg.end_sec)},ZokralClean,,0,0,0,,${wrapped}`;
    }),
    "",
  ];
  const assContent = assLines.join("\n");

  const selectExpr = keepWindows
    .map((w) => `between(t,${w.start_sec},${w.end_sec})`)
    .join("+");
  const targetLufs = format === "16:9" ? -14 : -16;
  const ffmpegCmd = [
    `ffmpeg -y -i "${input.inputVideoPath}"`,
    `-vf "select='${selectExpr}',setpts=N/FRAME_RATE/TB,ass=captions.ass"`,
    `-af "aselect='${selectExpr}',asetpts=N/SR/TB,loudnorm=I=${targetLufs}:TP=-1.5:LRA=11"`,
    `-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "output_captioned.mp4"`,
  ].join(" ");

  const written = { srt_path: null as string | null, ass_path: null as string | null, ffmpeg_script_path: null as string | null };
  if (input.outputDir?.trim()) {
    const outDir = path.resolve(input.outputDir.trim());
    fs.mkdirSync(outDir, { recursive: true });
    const srtPath = path.join(outDir, "captions.srt");
    const assPath = path.join(outDir, "captions.ass");
    const shPath = path.join(outDir, "trim_and_burn.sh");
    fs.writeFileSync(srtPath, srtContent, "utf8");
    fs.writeFileSync(assPath, assContent, "utf8");
    fs.writeFileSync(shPath, `#!/usr/bin/env bash\nset -euo pipefail\n${ffmpegCmd}\n`, { encoding: "utf8", mode: 0o755 });
    written.srt_path = srtPath;
    written.ass_path = assPath;
    written.ffmpeg_script_path = shPath;
  }

  return {
    status: "ready",
    reason: `Subtítulos SRT/ASS y plan de recorte listos (${keepWindows.length} ventanas activas, ${round3(removed)}s de silencio eliminados).`,
    format,
    total_source_sec: totalSource,
    silence_removed_sec: round3(removed),
    estimated_final_sec: round3(Math.max(0, totalSource - removed)),
    keep_windows: keepWindows,
    srt_content: srtContent,
    ass_content: assContent,
    ffmpeg_trim_and_burn_cmd: ffmpegCmd,
    written_files: written,
  };
}
