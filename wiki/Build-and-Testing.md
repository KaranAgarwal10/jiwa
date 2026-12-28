# Build and Testing

## Prerequisites

- [Node.js](https://nodejs.org/) **22.13+** (CI uses Node 24)
- **Git** (and `tar` for reference test fixtures)
- **Windows**, **macOS**, or **Linux** matching the target installer you want to build

## Quick Setup

```bash
git clone https://github.com/KaranAgarwal10/jiwa.git
cd jiwa
npm ci
npm start
```

## Available `npm` Scripts

From [`package.json`](https://github.com/KaranAgarwal10/jiwa/blob/main/package.json):

| Script | Command | Purpose |
| --- | --- | --- |
| `npm start` | `node scripts/start.js` | Launch Jiwa in development mode. |
| `npm test` | `node --test` | Run the full unit test suite (`pretest` runs `test:fixtures` first). |
| `npm run check` | `node --test` | Alias for `npm test` (`precheck` runs `test:fixtures` first). |
| `npm run test:fixtures` | `node scripts/reference-data.js` | Cache reference test fixtures into `node_modules/.cache`. |
| `npm run pack` | `electron-builder --dir ...` | Build unpacked dev directory into `dist/`. |
| `npm run dist` | `electron-builder --publish never` | Build installer for the current platform without publishing. |
| `npm run dist:linux` | `electron-builder --linux AppImage ...` | Build `Jiwa-${version}-linux-x64.AppImage` and `.tar.gz` (`executableName: "jiwa"`). |
| `npm run smoke` | `node scripts/start.js scripts/smoke.js` | Run basic app smoke test. |
| `npm run audit:deps` | `check-dependencies.js` + `npm audit` | Check dependencies, vulnerabilities, and signatures (zero `DEP0190` warnings as of v0.9.5). |
| `npm run servers` | `whisper.js && llama.js` | Start optional local Whisper and Llama helper scripts. |
| `npm run test:whisper` | `node scripts/check-whisper.js` | Verify local Whisper helper. |
| `npm run test:llama` | `node scripts/check-llama.js` | Verify local Llama helper. |
| `npm run test:gemini` | `node scripts/check-gemini.js` | Verify Gemini integration. |
| `npm run test:chatgpt` | `node scripts/start.js scripts/check-chatgpt.js` | Verify ChatGPT/Codex integration. |
| `npm run test:gnome` | `node scripts/start.js scripts/check-gnome.js` | Verify GNOME/Wayland portal helper. |
| `npm run test:local` | `node scripts/start.js scripts/check-local.js` | Run local-model desktop check. |
| `npm run test:scroll` | `node scripts/start.js scripts/check-scroll.js` | Run scrolling behavior check. |
| `npm run verify:mac` | `bash scripts/verify-mac.sh` | Verify macOS build. |
| `npm run design` | `node scripts/design.js` | Run design token / asset script. |
| `npm run design:screens` | `node scripts/start.js scripts/design-screens.js` | Render design review screens. |
| `npm run assets` | `node scripts/assets.js` | Generate app icons/assets. |
| `npm run demo-previews` | `node scripts/start.js scripts/demo-previews.js` | Generate demo preview media. |
| `npm run screenshots` | `node scripts/start.js scripts/screenshots.js` | Capture documentation screenshots. |
| `npm run results` | `node scripts/results.js` | Print benchmark/result summaries. |
| `npm run post` | `node scripts/post.js` | Format/prepare release post helper. |
| `npm run costs` | `node scripts/costs.js` | Estimate model/API usage costs. |

## Building Installers

```bash
# Windows installer + portable ZIP (into dist/)
npx electron-builder --win

# macOS DMG + ZIP (run on macOS)
npx electron-builder --mac

# Linux AppImage (Jiwa-${version}-linux-x64.AppImage) + tar.gz
npm run dist:linux
```

To trigger the automated Windows + macOS GitHub Actions release build:
1. Bump `version` in `package.json` and add `releases/vX.Y.Z.md`.
2. Commit and push a matching version tag (for example `v0.9.5`).
3. Watch the **Release** workflow under GitHub Actions (runs `check-lockfile.js`, `check-dependencies.js`, and `npm test` on both Windows and macOS before building and publishing).

## Running Unit Tests

```bash
npm test
```

To run a single test file directly:

```bash
npm run test:fixtures
node --test test/jiwa.test.js
node --test test/analytics.test.js
```

For offline environments, set `JIWA_REFERENCE_ROOT` to a local Git checkout containing the pinned reference commit (`8ffbe2c883efc585fba64ecfbaec617b4bfb1991`) documented in [`TESTING.md`](https://github.com/KaranAgarwal10/jiwa/blob/main/TESTING.md).

## Windows Integration Tests

Run each script individually on a Windows desktop with Chrome installed, leaving the mouse and keyboard idle while temporary test windows are active:

```powershell
node scripts/start.js scripts/check-gemini-pause.js
node scripts/start.js scripts/check-command-chain.js
node scripts/start.js scripts/check-gemini-pause.js --actions
node scripts/start.js scripts/check-gemini-pause.js --tabs
node scripts/start.js scripts/check-gemini-pause.js --snap
node scripts/start.js scripts/check-gemini-pause.js --editor
node scripts/start.js scripts/check-window-tasks.js
node scripts/start.js scripts/check-update-ui.js
node scripts/start.js scripts/check-chatgpt-mic.js
node scripts/start.js scripts/check-gemini-mic.js
node scripts/start.js scripts/check-analytics.js
node scripts/start.js scripts/check-layout.js
node scripts/start.js scripts/check-tasks.js
node scripts/start.js scripts/check-window-lifecycle.js --bar-test
```

Notes:
- `--editor` requires VS Code to be installed and closed.
- To test a packaged Windows build with the Gemini mic check, append `dist/win-unpacked/resources/app.asar`.
- Analytics verification (`check-analytics.js`) captures requests locally without sending them to GA4.

## Optional Live Voice Tests

These consume API quota against your configured Gemini connection:

```powershell
node scripts/start.js scripts/check-live-voice.js --use-jiwa-connection
node scripts/start.js scripts/check-live-voice.js --use-jiwa-connection --hinglish
node scripts/start.js scripts/check-live-voice.js --use-jiwa-connection --browser --tracking --trace-synthetic
```

## Headless CLI (`opensky-cli`)

Jiwa includes a terminal runner module in [`app/headless/cli.js`](https://github.com/KaranAgarwal10/jiwa/blob/main/app/headless/cli.js). It exports `main()` directly and does not ship a standalone `bin/opensky-cli.js` entrypoint, so invoke `main({ argv })` via Node:

```bash
node -e "require('./app/headless/cli').main({ argv: process.argv.slice(1) }).then((c) => { process.exitCode = c; })" -- --provider openrouter --json "open notepad"
```

Supported flags: `--provider <openrouter|vercel|custom|ollama|chatgpt>`, `--model <id>`, `--json`, `--slow`, `-h / --help`.
