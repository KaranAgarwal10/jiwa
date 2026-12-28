# Changelog

Summary of published releases for **Jiwa**. Full notes live in [`releases/`](https://github.com/KaranAgarwal10/jiwa/tree/main/releases).

## [v0.9.8](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.8.md) *(Latest)*
Fixes post-wake action execution after saying **“Hey Jiwa”** so spoken commands like **“open Google”** execute smoothly instead of silently stalling.
- **Post-wake command routing:** Added `"open google"` (`"google kholo"`, `"google khol do"`) to `app/wake.json`, updated `Listener.doubt()` in `app/wake.js` to honor the 30s awake window, routed all `web()`-matching wake commands immediately in `app/jiwa.js`, wired `hub.web(text)` into `dispatch("send", text)` in `app/main.js`, and added direct `open` / `search()` fallbacks in `spokenDesktop()` and `workflow()`.
- **AI & voice reliability:** Added `localLaunch()` verbal-only fallback in `app/gemini.js`, guarded empty `input_image` frames and logged turn mismatches in `app/realtime.js`, and unified punctuation-tolerant wake prefix stripping and transcript normalization across `app/jiwa-commands.js`, `app/commands.js`, `app/desktop-voice.js`, and `app/browser-voice.js`.
- **Windows diagnostics & app lookup:** Spawned `dictate.ps1` with `-ExecutionPolicy Bypass`, captured `stderr`/exit codes, handled empty Windows speech recognizers cleanly with `LOW_CONFIDENCE` diagnostics, surfaced unrecognized wake phrases while awake, allowed bare `https://` origins with a 5s retry cooldown in `app/windows-apps.js`, and fixed optional chaining on `process?.id?.toLowerCase()` in `app/desktop-state.js`.

## [v0.9.7](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.7.md)
Fixes Windows post-minimize **Permission denied / Access denied** errors and intermittent **“Hey Jiwa”** wake-word failures.
- **Post-minimize permission denied fix (Windows):** Added `sessionPermissionAllowed()` in `app/permissions.js` and updated `setPermissionRequestHandler` / `setPermissionCheckHandler` in `app/main.js` to allow `display-capture` strictly for the `bar` main frame, `clipboard-sanitized-write` for app main frames, and `media` for `audio`, omitted, or `unknown` `mediaType`, while continuing to deny explicit `video` media, unknown permissions, and non-app/subframe callers and preserving minimize-everything behavior.
- **“Hey Jiwa” wake-word reliability (Windows):** Hardened `app/wake.ps1` (missing-recognizer guard, `SetInputToDefaultAudioDevice()` retries, `Recognize()` `try/catch` with audio reattach), exported retry/resume helpers in `app/wake.js`, and added `scheduleWakeResume(...)`, 2500ms `startLive` fallback resume, bounded `stderr` logging, exponential backoff retry, and clean `wakeMode` resets in `app/jiwa.js`.
- **Tests & docs:** Added `test/permissions.test.js`, extended `test/wake.test.js`, and updated `README.md`, `wiki/Home.md`, `wiki/Changelog.md`, and `wiki/Troubleshooting.md`.

## [v0.9.6](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.6.md)
Adds Windows background focus mode and mandatory Gmail draft recipient review before sending.
- **Keep focus on Windows:** Added `win32` background prefix parsing (`in the background`, `background mein/me`, `बैकग्राउंड में`) in `app/task-plan.js` for named window operations, paired with no-activate Win32 flags (`SW_SHOWMINNOACTIVE`, `SW_SHOWNOACTIVATE`, `SWP_NOACTIVATE | SWP_NOZORDER`) and skipped mouse-drag fallback in `app/window-control.js` and `app/main.js`.
- **Review a Gmail draft on Windows:** Added `app/gmail-review.js` (`isSendEmailCommand`, `extractDraftRecipients`, `gmailSendReview`), routed Windows send-email commands to `gmail_review` with `requireConfirmation: true`, displayed `Check recipients: ...` in `app/controls/question.js`, and enforced separate manual confirmation in `app/controls/guard.js` even in `"never"` review mode.
- **Tests & docs:** Added `test/background-and-gmail-review.test.js` and updated `README.md`, `wiki/Home.md`, `wiki/Changelog.md`, and `wiki/Voice-Commands.md`.

## [v0.9.5](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.5.md)
Comprehensive audit, bug-fix, security-hardening, UI/accessibility, and release-pipeline update across **162 files** (all verified; effective test suite baseline matched before the v0.9.5 owner/URL alignment).
- **Security hardening:** Pre-request HTTPS enforcement, `redirect: "error"`, and cached checksum verification in `app/download.js`; `setPermissionRequestHandler`/`setPermissionCheckHandler`, `openLink` host allowlist, `nodeIntegration: false`, `SystemRoot\System32` + `shell: false`, and `record` (`wx`, `0o600`, UUID, cap) in `main.js`; CSP `base-uri 'none'; form-action 'none'` in `bar`/`overlay`/`setup.html`; `codex` `PATH` hijack hardening and case-insensitive provider env stripping; `!app.isPackaged` lab gate in `jiwa.js` and `!app/lab.py` packaging exclusion.
- **Core, providers & desktop controls:** GNOME `testAccess` frame-after-close, `arm()` try/catch + `unref`, `settings` stale-nav/shortcut race, `presence` bounds/destroy guards, `hotkey` cache, `preload` unsubscribe; `chat-stream` 1 MB JSON cap & choices check, `connections` non-2xx rejection, `openai` `IncompleteResponseError`, `gemini`/`trustedrouter`/`chat-completions` status & stream guards; `guard.js` review & pre-send throw capture, `cost.js` anchored `harmless`/mail `delete`/`ctrl+w/q/c/d/z` rules; `native.js` `CGEvent` null/surrogate-pair guards, `gnome-portal.py` fd/poll/xkb guards, `desktop-state` atomic handle swap, and `island.js` Intel macOS `arm64` guard.
- **Voice, Hindi/Hinglish & i18n:** `voice-math` `ko...se ghata` operand swap + `ghata do` + `sath`/`saath`; `jiwa-commands` bare-preposition fix + `open sky` prefix; `browser-voice` Hindi reject/null guard; `wake.ps1` UTF-8 + `-TestAudio` dispose and `dictate.ps1` recognizer fallback; `realtime`/`speech`/`whisper`/`wave` reliability fixes; full **571-key i18n parity** across `ko`, `zh-Hans`, and `zh-Hant`; Hindi/Hinglish `studio`/`context-memory` fixes and Devanagari danda (`।`) support in `local-services`.
- **UI, contrast & accessibility:** Light-mode contrast tokens in `brand.css`/`ui.css`; dark+light contrast cleanup (0 raw colors) in `setup.css`/`menu.css`; `ui.js` unhandled rejections + `Home`/`End` navigation; `jiwa-view.js` provider labels, SVG `createElementNS`, a11y, and `Escape` handling; `setup.js` local errors and Mac-only mic poll.
- **CI, packaging & build:** Removed missing `packaging/omarchy/opensky.lua` from `package.json`; fixed `dist:linux` artifact naming (`Jiwa-${version}-linux-x64.AppImage`) and `executableName: "jiwa"`; added `check-dependencies.js` and `npm test` gates plus timeouts to `release.yml`; fixed `sync-wiki.yml` `http.extraheader` and `check-dependencies.js` `DEP0190`; updated `verify-mac.sh`/`verify-windows.ps1`/`test-windows-launch.ps1` for Jiwa.
- **Test reliability:** Fixed 3 PowerShell 5.1 parse errors in `test/verify-windows.ps1`, added `t.after()` temp-dir cleanup in 3 test files, replaced flaky sleeps with deterministic timers/promises in 4 test files, and fixed `gnome.test.js`/`codex-protocol.test.js` isolation.

## [v0.9.4](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.4.md)
Stability, security, performance, and cross-platform fixes across the desktop app, voice pipeline, UI, and release pipeline.
- **Security & reliability:** Hardened IPC `mainFrame` validation across handlers, atomic temp-file (`wx`, `0o600`) + `renameSync` persistence for `preferences.json`/`jiwa-history.enc`/`studio`/GNOME tokens/workflows (and `.tmp` + `renameSync` for theme/sound prefs in `app/jiwa.js`), `runBatch()` overlap and `isDestroyed()` crash fixes, stricter provider key/403 checks, `400 ms` approval settle window, and subprocess timeouts.
- **Performance & memory:** Skipped hidden `#sky`/`#island`/reduced-motion loops, cached styles and lookups, single-pass screenshot decoding, exponential backoff in Whisper health checks, and audio/timer/listener/process leak fixes.
- **Voice, AI & controls:** Gemini/OpenRouter/Codex error & barge-in fixes, Hindi synonym (`jyada`/`ज्यादा`/`ज़्यादा`, `ghatao`/`घटाओ`) and negation matching, UTF-8 + culture fallback in `wake.ps1`/`dictate.ps1`, Windows `ia32`/extended-key and Linux AT-SPI fixes.
- **CI & packaging:** Added `check-lockfile.js`, `npm ci --ignore-scripts`, dynamic `@koromix/koffi-darwin-arm64` lockfile version lookup, unpacked Windows helper checks, architecture verification, and `extraResources` private-file scanning.

## [v0.9.3](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.3.md)
- Selectable microphone input (**Voice → Audio input**) on Windows and macOS.
- Local 6-second **Test microphone** meter.
- Stereo headset support (either channel), quiet-input boost, busy-mic retry, and clearer disconnect/block errors.

## [v0.9.2](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.2.md)
- Smart pointer hover & follow-up disambiguation (*"right wala"*, *"ab ispe click karo"* within 15 s).
- Layout-shift retry checks (up to 2 adjustments) preserving target identity.
- Improved new tabs, Maps/YouTube search, fractional scrolling (*"aadha page"*), playback pause/mute verification, reload, and spoken math.

## [v0.9.0](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.0.md)
- Multi-window layouts supporting **2 to 9 windows** across Chrome, Brave, Edge, and Firefox (Windows), plus multi-monitor placement, swap, and undo.
- Saved **routines**, named **preferences**, and local conversation search.
- One-time **reminders** and concurrent background **Wikipedia/Wikidata research** (with Hindi Devanagari support), HTML report/slide export, and unsent `.eml` drafts.
- Stronger verification for switches, icons, and video ordinals (filtering ads/Shorts).

## [v0.8.0](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.8.0.md)
- Multi-step task plans (up to 8 steps) with live progress and **Resume plan**.
- Encrypted 7-day **Remember after restart** conversation memory (`Connections → Conversation memory`).
- Local OCR zoom fallback for English labels on the primary display.
- Multi-site Chrome grids and memory commands (*"Wahi app kholo"*, *"Last answer"*).

## [v0.7.0](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.7.0.md)
- **Smart mouse** enabled by default with pointer preview animation.
- Side-by-side snapping, Chrome window tiling, 2×2 grids, monitor 2 layouts, swap/undo.
- New tab verification and minimize-all windows command.

## [v0.6.3](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.6.3.md)
- Initial **Test microphone** tool and busy-device retry.
- Launch self-correction (*"Chrome kholo, nahi, Calculator kholo"*) and direct negation handling.
- Windows focus recheck before typing and optional ChatGPT direct audio toggle.

## [v0.6.2](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.6.2.md)
- Floating bar opens with Jiwa; sidebar toggle and single Windows taskbar preview.
- Broader Windows app recognition and window reuse.
- Verified tab closing (*"Close the second tab"*).

## [v0.6.0](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.6.0.md)
- In-app yellow update indicator with progress bar.
- Gemini Live spoken replies, barge-in interruption, and single-phrase Windows wake commands.
- Screenshots, verified Windows file picker attachments, and opt-in Google Analytics.
