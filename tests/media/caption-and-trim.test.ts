import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { buildCaptionsAndSilenceTrim } from "../../src/media/caption-and-trim.js";

describe("Video Captions (SRT/ASS) & Silence Trim", () => {
  it("removes long silences, remaps caption timestamps, and writes SRT, ASS and FFmpeg script", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "zokral-cap-"));
    try {
      const res = buildCaptionsAndSilenceTrim({
        inputVideoPath: "raw_clip.mp4",
        format: "9:16",
        segments: [
          { start_sec: 0, end_sec: 2.5, text: "Tu carro no arranca hoy y pierdes tiempo" },
          { start_sec: 4.5, end_sec: 7.0, text: "Revisamos alternador y arrancador en banco" },
        ],
        silences: [{ start_sec: 2.5, end_sec: 4.5 }],
        outputDir: tmpDir,
      });

      assert.equal(res.status, "ready");
      assert.equal(res.silence_removed_sec, 2);
      assert.equal(res.estimated_final_sec, 5);
      assert.equal(res.keep_windows.length, 2);
      assert.ok(res.srt_content.includes("00:00:02,500 --> 00:00:05,000"));
      assert.ok(res.ass_content.includes("PlayResY: 1920"));
      assert.ok(res.ffmpeg_trim_and_burn_cmd.includes("loudnorm=I=-16"));
      assert.ok(res.written_files.srt_path && fs.existsSync(res.written_files.srt_path));
      assert.ok(res.written_files.ass_path && fs.existsSync(res.written_files.ass_path));
      assert.ok(res.written_files.ffmpeg_script_path && fs.existsSync(res.written_files.ffmpeg_script_path));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
