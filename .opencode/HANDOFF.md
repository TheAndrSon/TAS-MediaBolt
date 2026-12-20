# HANDOFF

## Состояние на 20.12.2026 (вечер)
Бренд утверждён: **TAS MediaBolt**. Репозиторий переименован: `TheAndrSon/TAS-MediaBolt`
(`https://github.com/TheAndrSon/TAS-MediaBolt`). Версия **1.3.2.2**.
Локальная папка осталась `D:\OpenCode_Projects\HellDownloader`.

## Что сделано в v1.3.2.2 (ребрендинг + проверка)
- `fork.config.json`: `brand = "TAS MediaBolt"`, `packageBase = "TASMediaBolt"`, `slug = "tas-mediabolt"`,
  `version = "1.3.2.2"`, `repo = "TheAndrSon/TAS-MediaBolt"`, `hostName = "com.tasmediabolt.downloader"`,
  `runtimeDir/privateDir = "TASMediaBolt"`, новое описание/`hotkeyTitle`.
- `scripts/sync-config.js`: добавлены `packageBase` и валидация ASCII-имён каталогов; перегенерированы
  `extension/config.js`, `native_host/config.js`, `extension/manifest.json`.
- `scripts/package.js`: архив теперь `TASMediaBolt_Setup.zip`, staging-папка `TASMediaBolt`.
- `install.bat`, `uninstall.bat`, `update_ytdlp.bat`: пути `C:\Users\Public\TASMediaBolt`, `%LOCALAPPDATA%\TASMediaBolt`,
  хост `com.tasmediabolt.downloader`, заголовки TAS MediaBolt.
- `native_host/save_dialog.ps1`: заголовок `TAS MediaBolt - Save As`.
- `native_host/host.js`: в имени файла не используем числовой uploader (VK owner id `-127553155`, Twitch clip creator id `32808429`).
- Удалены устаревшие артефакты upstream: `HellDownloader_Setup.zip`, `.github/FUNDING.yml` (донат автора оригинала),
  старые промо-ассеты `docs/hero-banner*.png`, `docs/promo-*.webp`, `docs/install-guide*.svg`, `docs/screenshot.jpg`, `docs/demo-cut.jpg`.
- README/README.ru/README.txt/AGENTS/docs обновлены на TAS MediaBolt, новые URL, версия 1.3.2.2.

## Установка и проверки (выполнены)
- `install.bat` (HD_NO_PAUSE=1): установил yt-dlp 2026.12.12 (23.7 МБ) и FFmpeg (essentials, shared build) в
  `C:\Users\Public\TASMediaBolt\bin`; `register.js` зарегистрировал хост `com.tasmediabolt.downloader`
  в HKCU (Chrome/Edge/Brave/Chromium/Yandex/Opera/Vivaldi); рантайм: `C:\Users\Public\TASMediaBolt\` +
  `extension/` (extension ID `klkffadehoddnkilmnbbmdkadmhnojgc`).
- Хост через native-messaging stdio (`ping` → `pong`, ytdlpFound/ffmpegFound = true; `get_formats`):
  - YouTube Shorts `aI-Z-mhBXAE` — ok, 540/480/360/240/144p, uploader `@hannahowo_edit`, uploadDate `20220409`;
  - Twitch VOD `videos/2928653119` — ok, 1080p60/720p60/480p/360p/160p, uploader `riotgames`, uploadDate `20261114`;
  - Twitch клип `ninja/clip/BeautifulSolidYamOSkomodo-NXBFNORy-qFIXZ9R` — ok, 1080p60..360p, uploader `32808429` (числовой → отфильтруется в имени);
  - Twitch live `twitch.tv/riotgames` — корректная ошибка «channel is not currently live» (канал офлайн);
  - VK `vkvideo.ru/video-127553155_456242961` и `vk.com/video-...` — ok, 1080p/720p/480p/360p/240p/144p, uploadDate `20241125`.
- E2E в реальном Chromium (Playwright Chromium 1254, `--load-extension=C:\Users\Public\TASMediaBolt\extension`, headless):
  YouTube Shorts → `Shift+F8` → панель открылась, бренд «TAS MediaBolt», качества от native host
  (1080p, 720p, 480p, 360p, 240p, 144p, MP3), кнопка `Download (1080 MP4)`; переключение всех 5 тем через
  реальный `<select>` меняет `data-vc-theme`, фон/границы/градиент кнопки; скриншоты:
  `%TEMP%\opencode\mb_theme_preview\e2e-youtube-construction.png` и `e2e-youtube-plastic.png`.
- `node scripts/sync-config.js --check` — up to date (TAS MediaBolt v1.3.2.2, extId `klkffadehoddnkilmnbbmdkadmhnojgc`).
- `node --test` — 7/7. `node scripts/package.js` — `TASMediaBolt_Setup.zip` (145 754 байт).
- GitHub Actions на `TheAndrSon/TAS-MediaBolt`: CI — success, Release `v1.3.2.2` — success, ассет `TASMediaBolt_Setup.zip` (145 882 байта):
  https://github.com/TheAndrSon/TAS-MediaBolt/releases/tag/v1.3.2.2 (коммит `66add95`).
  Установленный рантайм: `C:\Users\Public\TASMediaBolt`; хост зарегистрирован в HKCU (`com.tasmediabolt.downloader`);
  расширение в Chrome нужно один раз загрузить вручную: `chrome://extensions` → Режим разработчика → Load unpacked →
  `C:\Users\Public\TASMediaBolt\extension` (либо просто открыть `chrome://extensions` — если уже загружали старую папку, указать новую).

## НЕ проверено
- Реальное скачивание с нажатием `Download` в браузере (открывается системный диалог «Сохранить как» — блокирует автоматизацию);
  сам пайплайн yt-dlp+ffmpeg проверен ранее на 3 Shorts (файлы на рабочем столе), host get_formats проверен выше.
- Приватные/возрастные VK и sub-only Twitch (нужны авторизованные cookies и реальные ссылки).
- Live-запись на активном эфире (нужен канал, который сейчас в эфире).

## Следующие шаги
1. Вектор A: попап на иконке (поле URL → качество → скачивание без открытия страницы), очередь загрузок, плейлисты, audio-only.
2. RU-локализация панели (сейчас подписи на английском; темы и бренд уже наши).
3. Подтвердить тег/релиз `v1.3.2.2` после пуша (CI/Release), проверить `TASMediaBolt_Setup.zip` в релизе.

## Открытые вопросы
- RU-локализация: делаем русский единственным языком или переключатель RU/EN в настройках?
