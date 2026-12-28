const spec = require("./wake.json");
class Listener {
  until = 0;
  hear(raw, now = Date.now(), requirePrefix = false) {
    let s = raw
      .trim()
      .toLowerCase()
      .replace(/[,.!?]+/g, "")
      .replace(/\s+/g, " ");
    const prefix = spec.wake.find((p) => s === p || s.startsWith(p + " "));
    if (prefix) s = s.slice(prefix.length).trim();
    const command = Object.keys(spec.commands).find((k) =>
      spec.commands[k].includes(s),
    );
    if (command === "stop") return "stop";
    if (!prefix && (requirePrefix || now >= this.until)) return;
    if (command === "sleep") {
      this.until = 0;
      return command;
    }
    if (!command && (!prefix || s)) return;
    this.until = now + 30000;
    return command || "wake";
  }
  // A phrase heard without enough confidence never runs. Stop still stops.
  // A command said with the wake words (or while awake) is named back, so the
  // person can say it again. Anything else, such as noise, is ignored.
  doubt(raw, now = Date.now(), requirePrefix = false) {
    const s = raw
      .trim()
      .toLowerCase()
      .replace(/[,.!?]+/g, "")
      .replace(/\s+/g, " ");
    const prefix = spec.wake.find((p) => s.startsWith(p + " "));
    const rest = prefix ? s.slice(prefix.length).trim() : s;
    const command = Object.keys(spec.commands).find((k) =>
      spec.commands[k].includes(rest),
    );
    if (command === "stop") return "stop";
    if (!command) return;
    if (prefix || (!requirePrefix && now < this.until)) return command;
  }
}
const WAKE_MAX_RETRIES = 3;
const WAKE_RESUME_RETRIES = 6;

function wakeRetryDelay(attempt) {
  if (!Number.isInteger(attempt) || attempt < 0 || attempt >= WAKE_MAX_RETRIES)
    return null;
  return 1000 * Math.pow(2, attempt);
}

function canResumeWake(s) {
  return Boolean(
    s &&
      s.wakeMode &&
      !s.hasListener &&
      !s.destroyed &&
      !s.voice &&
      !s.active &&
      !s.dictation &&
      !s.openingPage &&
      !s.pending,
  );
}

module.exports = {
  Listener,
  WAKE_MAX_RETRIES,
  WAKE_RESUME_RETRIES,
  wakeRetryDelay,
  canResumeWake,
};
