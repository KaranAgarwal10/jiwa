const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { tmpdir } = require("node:os");

function speech(rate, prompt, voice) {
  if (process.platform !== "darwin")
    throw Error("synthetic-speech requires macOS say and afconvert.");
  const dir = fs.mkdtempSync(path.join(tmpdir(), "opensky-speech-"));
  try {
    const raw = path.join(dir, "voice.aiff"),
      wav = path.join(dir, "voice.wav");
    execFileSync("/usr/bin/say", [
      ...(voice ? ["-v", voice] : []),
      "-o",
      raw,
      prompt,
    ]);
    execFileSync("/usr/bin/afconvert", [
      raw,
      "-f",
      "WAVE",
      "-d",
      "LEI16@" + rate,
      "-c",
      "1",
      wav,
    ]);
    const bytes = fs.readFileSync(wav);
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const id = bytes.toString("ascii", offset, offset + 4);
      const size = bytes.readUInt32LE(offset + 4);
      if (id === "data")
        return bytes.subarray(offset + 8, offset + 8 + size);
      offset += 8 + size + (size % 2);
    }
    throw Error("Missing WAV data chunk.");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
module.exports = speech;
