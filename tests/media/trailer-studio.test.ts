import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { buildTrailerStudioBlueprint } from "../../src/media/trailer-studio.js";

describe("Zokral Trailer Studio", () => {
  it("builds a beat-aligned EDL, voiceover script, storyboard and executable FFmpeg script", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "zokral-trailer-"));
    try {
      const res = buildTrailerStudioBlueprint({
        title: "Lanzamiento Taller Loaiza",
        brandName: "Taller Eléctrico Luis Loaiza",
        archetype: "local_business_promo",
        format: "9:16",
        targetDurationSec: 30,
        bpm: 120,
        hookLine: "Tu carro no arranca hoy",
        stakesLine: "Cambiar piezas a ciegas cuesta caro",
        revealLine: "Prueba real en banco primero",
        proofPoints: ["Alternadores 12V y 24V", "Arrancadores y bendix", "Reguladores y diodos"],
        ctaLine: "Agenda tu revisión hoy",
        backgroundHex: "#111827",
        inkHex: "#FFFFFF",
        accentHex: "#C8102E",
        outputDir: tmpDir,
      });

      assert.equal(res.status, "ready");
      assert.equal(res.canvas.width, 1080);
      assert.equal(res.canvas.height, 1920);
      assert.equal(res.audio_spec.beat_duration_sec, 0.5);
      assert.ok(res.shots.length >= 7);
      assert.equal(res.shots[0]?.act, "hook");
      assert.equal(res.shots[res.shots.length - 1]?.act, "title_cta");
      assert.ok(res.palette.contrast_ratio >= 4.5);
      assert.ok(res.ffmpeg_script_sh.includes("ffmpeg -y"));
      assert.ok(res.storyboard_md.includes("Storyboard de Tráiler"));
      assert.ok(res.hyperframes_html.includes('data-composition-id="zokral-trailer"'));
      assert.ok(res.written_files.edl_path && fs.existsSync(res.written_files.edl_path));
      assert.ok(res.written_files.storyboard_path && fs.existsSync(res.written_files.storyboard_path));
      assert.ok(res.written_files.ffmpeg_script_path && fs.existsSync(res.written_files.ffmpeg_script_path));
      assert.ok(res.written_files.hyperframes_path && fs.existsSync(res.written_files.hyperframes_path));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("rejects low-contrast title card palettes and flags overly long text cards", () => {
    const lowContrast = buildTrailerStudioBlueprint({
      title: "Bad Contrast",
      brandName: "Brand",
      hookLine: "Hook",
      stakesLine: "Stakes",
      revealLine: "Reveal",
      proofPoints: ["One"],
      ctaLine: "Go",
      backgroundHex: "#e5e5e5",
      inkHex: "#cccccc",
    });
    assert.equal(lowContrast.status, "invalid_contrast");

    const wordy = buildTrailerStudioBlueprint({
      title: "Wordy Trailer",
      brandName: "Brand",
      hookLine: "Esta frase de apertura tiene demasiadas palabras para un plano corto",
      stakesLine: "Stakes",
      revealLine: "Reveal",
      proofPoints: ["Fast"],
      ctaLine: "Go",
    });
    assert.equal(wordy.status, "ready");
    assert.ok(wordy.readability_warnings.length >= 1);
  });
});
