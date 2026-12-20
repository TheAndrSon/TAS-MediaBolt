# FORK_PLAN — чем наш форк отличается и куда идём

Статус: **бренд TAS MediaBolt утверждён; v1.3.2.2 — ребрендинг, установка и smoke-тесты выполнены (20.12.2026).**
База: upstream `ArkadyYum/HellDownloader` @ `c1d5bbc` (тег `v1.3.2`, MIT).
Наш продукт: **TAS MediaBolt**, репозиторий `TheAndrSon/TAS-MediaBolt` (переименован из HellDownloader; старые ссылки редиректятся).
Релизы: `v1.3.2.1` (первый выпуск форка) → `v1.3.2.2` (бренд TAS MediaBolt; ассет `TASMediaBolt_Setup.zip`).

## 1. Отличия от оригинала

### Этап 0 «Фундамент» (v1.3.2.1, актуализировано в v1.3.2.2)
1. **Своя идентичность:** свой RSA-ключ (`native_host/ext_key.json`, extension ID `klkffadehoddnkilmnbbmdkadmhnojgc`),
   native host `com.tasmediabolt.downloader`, рантайм `C:\Users\Public\TASMediaBolt`, данные `%LOCALAPPDATA%\TASMediaBolt`,
   бренд `TAS MediaBolt` (манифест, панель, установщик, README). Легаси upstream (`DevilDownload`, `vibecoding`) удалены.
2. **Конфиг форка:** `fork.config.json` → `scripts/sync-config.js` → `extension/config.js`, `native_host/config.js`,
   `extension/manifest.json` (`--check` в тестах и CI). Поля: brand, slug, packageBase, version, repo, hostName, runtimeDir,
   privateDir, description, hotkeyTitle, themes, defaultTheme.
3. **Один источник версии:** `fork.config.json` → сейчас `1.3.2.2` (схема `<upstream>.<N>`); теги `v1.3.2.1`, `v1.3.2.2`.
4. **Свой автоапдейтер:** `host.js` берёт `GITHUB_REPO = CFG.repo` (`TheAndrSon/TAS-MediaBolt`) и ветку из конфига;
   синхронизирует `config.js`, `themes.css`; `yt-dlp`/`ffmpeg` — из официальных источников.
5. **Приватность:** удалены `send_feedback` (Google Script + Telegram), релей `SEND_FEEDBACK`, «Report Bug»/«Donate»,
   донат-ссылка, `feedback_history.jsonl`; удалён `.github/FUNDING.yml` автора оригинала.
6. **CI/тесты:** `.github/workflows/ci.yml` (drift-чек, `node --test`, сборка zip, артефакт) и `release.yml`
   (GitHub Release по тегу `v*`); `tests/fork.test.js` (7 проверок); `scripts/package.js` → `TASMediaBolt_Setup.zip`.
7. **Документация:** `README.md`, `README.ru.md`, `README.txt`, `AGENTS.md`, `docs/PROJECT_GUIDE.md`, этот план; удалены старые промо-ассеты upstream.
8. **Проверено вживую (20.12.2026):** `install.bat` поставил yt-dlp/ffmpeg в `C:\Users\Public\TASMediaBolt\bin`;
   native host отвечает `ping`/`get_formats` для YouTube Shorts, Twitch VOD/клипа, VK; E2E в Chromium с unpacked-расширением:
   панель по `Shift+F8`, качества от хоста, переключение всех 5 тем. Подробности — `.opencode/HANDOFF.md`.

### Вектор B (Twitch / VK / YouTube Shorts) + визуал
9. **5 тем оформления** (`extension/themes.css` + `⚙️ → Theme`, хранится в `chrome.storage.local.vcThemeV1`):
   - **Ember** — тёмная, красно-зелёные акценты (палитра оригинала);
   - **Ocean** — тёмно-синяя, циан/синие акценты;
   - **Violet** — тёмно-фиолетовая, violet/pink;
   - **Plastic** — светлый глянцевый пластик: блики, выпуклые кнопки, бирюзово-коралловые акценты;
   - **Construction** — «стройка»: бетон/сталь, сигнально-жёлтые акценты, полосатая разметка, трафаретные шрифты.
   Темы перекрашивают панель, маркеры таймлайна, кроп-рамку, тосты. Превью: `docs/themes-preview.png`.
10. **Live-запись в UI:** бейдж `● LIVE`, кнопка `● Record LIVE (…)` (красный стиль), `⏹ Stop recording`;
    live определяется через `get_formats.isLive` + DOM-эвристики.
11. **Структурные имена файлов:** `get_formats` отдаёт `uploadDate`/`extractor`; при скачивании —
    `Uploader - Title [YYYY-MM-DD]_[quality].ext`, для live — `[LIVE]` и дата текущего дня; числовые uploader id
    (VK owner id, Twitch clip creator id) отфильтровываются.

### Осталось по вектору B
- Проверить реальное скачивание через панель (с системным диалогом «Сохранить как»), включая VOD/клип Twitch и VK.
- Приватные/возрастные VK, sub-only Twitch — на реальных авторизованных ссылках.
- Live-запись на активном эфире Twitch (нужен канал в эфире) — проверить автостоп и имя файла `[LIVE]`.

## 2. Следующие векторы
- **A. Универсальный попап + очередь:** кнопка на иконке открывает попап с полем URL (скачать с любого сайта, не открывая страницу),
  выбор качества/аудио, очередь заданий (прогресс/отмена/повтор, сохранение при перезапуске), плейлисты (YouTube, Twitch collections, VK),
  кнопка «Открыть панель на странице». Нужны: `popup.html/css/js`, новые сообщения `background.js` (popup-канал загрузок),
  возможно расширение `host.js` для очереди/параллельности (сейчас `activeProc` один).
- **RU-локализация панели:** подписи/подсказки/статусы на русском (сейчас английские); решить — только RU или переключатель RU/EN.
- **C. Автономный режим:** CLI у `host.js` / tray-приложение без браузера (низкий приоритет).

## 3. Открытые вопросы
1. RU-локализация: русский единственным языком или переключатель RU/EN в настройках?
2. Нужно ли переименовать локальную папку `D:\OpenCode_Projects\HellDownloader` в `TAS_MediaBolt` (репозиторий уже `TAS-MediaBolt`)?
