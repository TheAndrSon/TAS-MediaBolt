# HANDOFF

## Состояние на 20.12.2026
Этап 0 «Фундамент» + первая часть вектора B (Live UI, структурные имена файлов) + темы оформления — готовы,
запушены в `origin/main` (коммит `2db3281`) и выпущены тегом **`v1.3.2.1`**.
GitHub Actions: CI — success, Release — success; релиз: https://github.com/TheAndrSon/HellDownloader/releases/tag/v1.3.2.1
(ассет `MediaBolt_Setup.zip`, 145 607 байт). В реальном Chrome расширение ещё не загружалось (нужен
`node native_host/register.js` + «Load unpacked» вручную, см. шаг 2 ниже).

## Что сделано
- Бренд **MediaBolt**: `fork.config.json` (версия `1.3.2.1`, бренд, repo, `hostName=com.mediabolt.downloader`,
  `runtimeDir=MediaBolt`, `privateDir=MediaBolt`, список тем) + `scripts/sync-config.js`, который генерирует
  `extension/config.js`, `native_host/config.js`, `extension/manifest.json`.
- Новый RSA-ключ расширения: `native_host/ext_key.json` → extension ID `klkffadehoddnkilmnbbmdkadmhnojgc`.
- `native_host/register.js` переписан под конфиг (свой рантайм/хост/реестр, без легаси `DevilDownload`, manifest не перезаписывает бренд/версию).
- `native_host/host.js`: пути/бренд/версия/репозиторий из `config.js`; апдейтер только с нашего repo (`CFG.repo`, ветка `CFG.updaterBranch`),
  синхронизирует `config.js` и `themes.css`; удалены `send_feedback`, вебхук Google Script/Telegram; `get_formats` отдаёт `uploadDate`/`extractor`;
  имена файлов: `Uploader - Title [YYYY-MM-DD]_[quality].ext`, для live — `[LIVE]`.
- `extension/background.js`: `importScripts('config.js')`, `HOST_NAME` из конфига, удалён релей `SEND_FEEDBACK`, cookie-комментарий бренда.
- `extension/content.js`: бренд/ссылки из `CFG`; удалены «Report Bug»/«Donate» и их обработчики; добавлены темы (`applyTheme`, `#vc-theme-select`,
  `vcThemeV1` в storage), бейдж `● LIVE`, кнопка `● Record LIVE`, `⏹ Stop recording`, передача `uploader/uploadDate/extractor` в `START_DOWNLOAD`.
- `extension/themes.css` (новый, 45 КБ): 5 тем — `ember`, `ocean`, `violet`, `plastic`, `construction` (токены + общие правила + спец-блоки Plastic/Construction).
- `install.bat`, `uninstall.bat`, `update_ytdlp.bat`, `package.bat`, `README.txt` — под MediaBolt; `package.bat` → `node scripts/package.js`
  (zip `MediaBolt_Setup.zip`); `native_host/save_dialog.ps1` — заголовок MediaBolt.
- `tests/fork.test.js` (7 тестов), `.github/workflows/ci.yml`, `.github/workflows/release.yml`.
- Документация: `README.md`, `README.ru.md`, `AGENTS.md`, `docs/PROJECT_GUIDE.md`, `docs/FORK_PLAN.md`, этот HANDOFF.

## Проверено
- `node scripts/sync-config.js --check` — up to date (MediaBolt v1.3.2.1, host `com.mediabolt.downloader`, extId `klkffadehoddnkilmnbbmdkadmhnojgc`).
- `node --test` — 7/7 (drift, версия, идентичность/ключ, host/repo, отсутствие остатков upstream и вебхуков, `node --check` всех JS, темы).
- `node scripts/package.js` — `MediaBolt_Setup.zip` (142 КБ) собран, состав проверен (extension/* включая themes.css/config.js, native_host/* включая config.js).
- Визуально (Chrome headless, локальный preview на реальных `content.css` + `themes.css`): все 5 тем отрисованы корректно
  (скриншот `%TEMP%\opencode\mb_theme_preview\themes.png`), включая попап настроек и селектор темы; Plastic — светлый глянцевый, Construction — жёлто-чёрная «стройка».
- НЕ проверено вживую: загрузка расширения в Chrome, `register.js` (не запускался, чтобы не менять реестр без явного согласия),
  скачивание с Twitch/VK, реальный live-эфир, автообновление с нашего repo.

## Следующие шаги (по приоритету)
1. Установка для проверки (нужно явное согласие: `register.js` пишет в HKCU реестр и `C:\Users\Public\MediaBolt`):
   `node native_host/register.js` → `chrome://extensions` → Load unpacked `C:\Users\Public\MediaBolt\extension`
   → проверить `Shift+F8`, темы, YouTube Shorts, Twitch (клип/VOD/live), VK.
2. Smoke на реальных ссылках; фиксы по результатам.
3. Дальше: RU-локализация панели, затем вектор A (попап + очередь + плейлисты).

## Открытые вопросы
- Утверждаем бренд MediaBolt? Переименовывать ли GitHub-репозиторий в MediaBolt?
- RU-локализация сейчас или после очереди?
- Эталонные ссылки Twitch (клип, VOD, live-канал) и VK (обычное + приватное видео) для smoke-тестов.
- Можно ли запустить `node native_host/register.js` (запись в HKCU и `C:\Users\Public\MediaBolt`) для проверки в браузере?
