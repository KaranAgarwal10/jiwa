<div align="center">

<h1><img src="https://raw.githubusercontent.com/KaranAgarwal10/jiwa/main/assets/icon.svg" width="42" align="middle" alt="" /> Jiwa Wiki</h1>

**Bolo. Jiwa kar dega.**

Control your Windows PC or Mac by voice in **Hindi, English, or Hinglish**.

[![Latest Release](https://img.shields.io/badge/release-v0.9.5-5365bc?style=flat-square)](https://github.com/KaranAgarwal10/jiwa/releases/tag/v0.9.5)
[![Download Windows](https://img.shields.io/badge/Download-Windows-125bcb?style=flat-square)](https://github.com/KaranAgarwal10/jiwa/releases/latest/download/Jiwa-Windows-Setup.exe)
[![Download Mac](https://img.shields.io/badge/Download-Mac%20%C2%B7%20Apple%20silicon-282d40?style=flat-square&logo=apple&logoColor=white)](https://github.com/KaranAgarwal10/jiwa/releases/latest/download/Jiwa-Mac-AppleSilicon.dmg)
[![MIT License](https://img.shields.io/badge/license-MIT-475569?style=flat-square)](https://github.com/KaranAgarwal10/jiwa/blob/main/LICENSE)

</div>

Welcome to the official **Jiwa** wiki for [`KaranAgarwal10/jiwa`](https://github.com/KaranAgarwal10/jiwa).

Jiwa is an open-source Electron desktop voice assistant that lets you open apps, click buttons, browse tabs, arrange windows, take screenshots, save routines, and run AI-powered tasks using natural voice or typed commands in **Hindi**, **English**, and **Hinglish**.

## Quick Links

| Page | What it covers |
| --- | --- |
| [Installation and Setup](Installation-and-Setup) | Download, first launch, OS permissions, microphone check, **“Hey Jiwa”** wake word, floating bar, and updates. |
| [API Providers](API-Providers) | All supported AI providers, live voice models, local models, environment variables, key validation, and secure storage. |
| [Voice Commands](Voice-Commands) | English/Hindi/Hinglish commands, chained tasks, smart pointer follow-ups, window layouts, files, routines, memory, and shortcuts. |
| [Architecture](Architecture) | Repository layout, main/renderer process boundaries, native helpers, verification engine, and CI/CD release pipeline. |
| [Privacy and Security](Privacy-and-Security) | Encryption, local wake word, approval modes, v0.9.4/v0.9.5 IPC, download & persistence hardening, opt-in GA4 analytics, and vulnerability reporting. |
| [Build and Testing](Build-and-Testing) | Building from source, npm scripts, unit tests, Windows integration checks, and live voice tests. |
| [Troubleshooting](Troubleshooting) | Solutions for common setup, microphone, API key, pointer, permission, and platform issues. |
| [Changelog](Changelog) | Release history and highlights from `v0.6.0` through `v0.9.5`. |

## Quick Start

1. Download the installer for [Windows](https://github.com/KaranAgarwal10/jiwa/releases/latest/download/Jiwa-Windows-Setup.exe) or [macOS (Apple silicon)](https://github.com/KaranAgarwal10/jiwa/releases/latest/download/Jiwa-Mac-AppleSilicon.dmg).
2. Launch Jiwa and open **Connections → Add API key** to connect a model (or test free local commands like *"Open Chrome"* and *"Scroll down"* with no key).
3. On Windows, open **Voice → Start AI voice after wake** and click **Enable “Hey Jiwa”**.
4. Press **Ctrl + Space** anytime to toggle the floating bar, and **Esc** to stop the active task.

## Highlights in v0.9.5

- **Security hardening** — HTTPS + `redirect: "error"` + checksum checks in `app/download.js`, `main.js` permission/allowlist/`shell: false` hardening, CSP `base-uri`/`form-action` locks, `codex` `PATH` hardening, and `!app/lab.py` packaging exclusion.
- **Voice, Hindi/Hinglish & i18n** — Fixed `voice-math` (`ko...se ghata`, `ghata do`, `sath`/`saath`), `jiwa-commands` bare prepositions, `wake.ps1`/`dictate.ps1`, and achieved 571-key parity across `ko`, `zh-Hans`, and `zh-Hant`.
- **UI, contrast & cross-platform fixes** — Light/dark contrast and accessibility fixes across dashboard and overlays, Intel macOS `arm64` guard in `island.js`, plus `native.js`, `gnome-portal.py`, and `desktop-state` fixes.
- **CI, packaging & tests** — `release.yml` now gates on `check-dependencies.js` and `npm test`; fixed `dist:linux` AppImage naming, removed missing `opensky.lua`, fixed PS 5.1 parse errors in `verify-windows.ps1`, and eliminated flaky test sleeps.

See the full [v0.9.5 release notes](https://github.com/KaranAgarwal10/jiwa/blob/main/releases/v0.9.5.md) or browse the [Changelog](Changelog).

---

<sub>Maintained by [**Karan Agarwal**](https://github.com/KaranAgarwal10) ([LinkedIn](https://www.linkedin.com/in/karan-agarwal-ai/)) · Originally created by **Aryabandhu** ([@aru_code](https://www.instagram.com/aru_code/)) & **Yashu Developer** ([@yashudeveloper](https://www.instagram.com/yashudeveloper/)) · Released under the [MIT License](https://github.com/KaranAgarwal10/jiwa/blob/main/LICENSE).</sub>
