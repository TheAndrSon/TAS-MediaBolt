# TAS MediaBolt

**Universal video & audio downloader with an in-player panel** — for YouTube (incl. Shorts), Twitch (clips, VODs, live), VK Video and 1800+ other sites via yt-dlp + FFmpeg.

> **TAS MediaBolt** is a fork of [HellDownloader](https://github.com/ArkadyYum/HellDownloader) (MIT, by ArkadyYum).
> The original project and its author are not affiliated with this fork. Our branch adds its own brand/identity, own updater,
> no hidden data reporting, UI themes and Twitch / VK / YouTube Shorts improvements.

- Repository: https://github.com/TheAndrSon/TAS-MediaBolt
- Version: **1.3.2.2** (upstream base: v1.3.2)
- License: MIT (see [`LICENSE`](LICENSE))
- Russian docs: [`README.ru.md`](README.ru.md)

## Features

- **In-player panel:** press `Shift+F8` (or the toolbar icon). No copy-pasting links into separate apps.
- **Modes:** `Full` download, `Fragment` frame-accurate cut on the native timeline (S/E markers, chapters, preview, crop), `Shot` full-res frame screenshot.
- **Quality & formats:** up to 4K/8K where available (MP4 ≤1080p, MKV >1080p), MP3 audio.
- **Live recording:** on live streams the main button turns into **● Record LIVE** with a `● LIVE` badge; recording continues until you press "Stop recording" or the stream ends.
- **Platforms:** YouTube & Shorts, Twitch (clips / VOD / live), VK Video (private/age-restricted via tab cookies), TikTok, Instagram, Rutube, Vimeo and ~1800 more yt-dlp sites.
- **Structured file names:** `Uploader - Title [YYYY-MM-DD]_[1080p].mp4`, live recordings get `[LIVE]`.
- **5 UI themes** (`⚙️ → Theme`): **Ember** (dark red — original look), **Ocean** (dark cyan/blue), **Violet** (violet/pink), **Plastic** (glossy light toy-plastic), **Construction** (concrete/steel + hazard yellow, stripes, stencil type).

  ![TAS MediaBolt themes: Ember, Ocean, Violet, Plastic, Construction](docs/themes-preview.png)

- **Privacy:** no telemetry, no feedback webhooks/Telegram. Auto-update only from our repository; yt-dlp/FFmpeg update from their official sources.
- **Chromium browsers on Windows 10/11 x64:** Chrome, Edge, Brave, Opera / Opera GX, Vivaldi, Yandex Browser.

## Install

1. Download [`TASMediaBolt_Setup.zip`](https://github.com/TheAndrSon/TAS-MediaBolt/releases/latest/download/TASMediaBolt_Setup.zip) from the latest release and unpack it.
2. Run `install.bat` — it finds/downloads Node.js, yt-dlp and FFmpeg (SHA-256 verified) into `C:\Users\Public\TASMediaBolt\bin` and registers native host `com.tasmediabolt.downloader`.
3. Open `chrome://extensions/` → enable **Developer mode** → **Load unpacked** → select `C:\Users\Public\TASMediaBolt\extension`.
4. Open a video and press `Shift+F8`.

Uninstall: `uninstall.bat` + remove the extension in `chrome://extensions/`.

## Development

```powershell
node scripts/sync-config.js          # regenerate extension/config.js, native_host/config.js, extension/manifest.json from fork.config.json
node scripts/sync-config.js --check  # drift check (CI)
node native_host/register.js         # deploy runtime + register native host (local dev)
node --test                          # node:test guards
node scripts/package.js              # build TASMediaBolt_Setup.zip (or package.bat)
```

- Single source of truth: `fork.config.json` (brand, version, repo, host name, dirs, themes) + `native_host/ext_key.json` (our RSA key / extension ID).
- Versioning: `<upstream version>.<our build>` (`1.3.2.1` → `1.3.2.2`; after merging upstream `1.3.3` → `1.3.3.1`).
- Architecture, runtime paths and pitfalls: [`docs/PROJECT_GUIDE.md`](docs/PROJECT_GUIDE.md). Fork differences & roadmap: [`docs/FORK_PLAN.md`](docs/FORK_PLAN.md).

## Credits & license

- Based on [HellDownloader](https://github.com/ArkadyYum/HellDownloader) © ArkadyYum, MIT.
- Download engine: [yt-dlp](https://github.com/yt-dlp/yt-dlp); media toolkit: [FFmpeg](https://ffmpeg.org/).
- This fork is MIT-licensed — see [`LICENSE`](LICENSE).
