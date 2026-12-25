import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { buildEditorialCalendar30Days } from "../../src/media/editorial-calendar.js";
import { buildTrailerStudioBlueprint } from "../../src/media/trailer-studio.js";
import { verifyRenderedVideoWithFfprobe } from "../../src/media/video-qa-verifier.js";
import { buildVideoHooksAndPackaging } from "../../src/media/youtube-and-hooks.js";

describe("Video Real FFmpeg Render, ffprobe QA, Hooks & 30-Day Calendar", () => {
  it("renders a real MP4 trailer via FFmpeg (renderNow: true) and verifies it with ffprobe", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "zokral-real-mp4-"));
    try {
      const res = buildTrailerStudioBlueprint({
        title: "Smoke Test Trailer",
        brandName: "Zokral",
        archetype: "product_launch",
        format: "1:1",
        targetDurationSec: 15,
        bpm: 120,
        hookLine: "Menos ruido",
        stakesLine: "Más ventas reales",
        revealLine: "Prueba en banco",
        proofPoints: ["CRM verificable"],
        ctaLine: "Empieza hoy",
        backgroundHex: "#111827",
        inkHex: "#FFFFFF",
        accentHex: "#C8102E",
        outputDir: tmpDir,
        renderNow: true,
      });

      assert.equal(res.status, "ready");
      assert.ok(res.written_files.rendered_mp4_path && fs.existsSync(res.written_files.rendered_mp4_path));
      assert.equal(res.qa_verification?.status, "passed");
      assert.equal(res.qa_verification?.probe.video_codec, "h264");
      assert.equal(res.qa_verification?.probe.pix_fmt, "yuv420p");
      assert.ok((res.qa_verification?.file_size_bytes ?? 0) > 5000);

      const missing = verifyRenderedVideoWithFfprobe({ filePath: path.join(tmpDir, "missing.mp4") });
      assert.equal(missing.status, "missing_file");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("generates 3 A/B hooks, packaging and honest null/computed retention diagnostics", () => {
    const noMetrics = buildVideoHooksAndPackaging({
      brandName: "Taller Loaiza",
      topic: "Alternador vs Batería",
      corePromise: "Mide antes de gastar en repuestos",
      targetAudience: "conductores",
      platform: "youtube",
    });
    assert.equal(noMetrics.status, "ready");
    assert.equal(noMetrics.hook_variants.length, 3);
    assert.equal(noMetrics.retention_diagnosis.thumbstop_rate_3s, null);
    assert.ok(noMetrics.retention_diagnosis.missing_reason);

    const withMetrics = buildVideoHooksAndPackaging({
      brandName: "Taller Loaiza",
      topic: "Alternador",
      corePromise: "Diagnóstico en banco",
      targetAudience: "conductores",
      platform: "reels",
      observedMetrics: { impressions: 1000, three_sec_views: 320, fifteen_sec_views: 96, ctr_percent: 2.1, verified_leads: 4 },
    });
    assert.equal(withMetrics.retention_diagnosis.thumbstop_rate_3s, 32);
    assert.equal(withMetrics.retention_diagnosis.hold_rate_15s, 30);
  });

  it("exports a balanced 30-day editorial calendar CSV and Markdown with unique utm_content tags", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "zokral-cal-"));
    try {
      const cal = buildEditorialCalendar30Days({
        brandName: "Taller Luis Loaiza",
        niche: "alternadores y arrancadores",
        offerDeliverable: "diagnóstico en banco",
        postsPerWeek: 4,
        startDateIso: "2027-01-01",
        outputDir: tmpDir,
      });
      assert.equal(cal.status, "ready");
      assert.ok(cal.total_posts >= 12);
      const uniqueUtms = new Set(cal.entries.map((e) => e.utm_content));
      assert.equal(uniqueUtms.size, cal.entries.length);
      assert.ok(cal.written_files.csv_path && fs.existsSync(cal.written_files.csv_path));
      assert.ok(cal.written_files.markdown_path && fs.existsSync(cal.written_files.markdown_path));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
