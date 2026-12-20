# TAS MediaBolt (HellDownloader Fork) — карта для агента

## Что это
Наш форк [ArkadyYum/HellDownloader](https://github.com/ArkadyYum/HellDownloader) (MIT).
Продукт: **TAS MediaBolt** — MV3-расширение для Chromium + нативный хост на Node.js (yt-dlp + ffmpeg)
для скачивания видео/аудио с YouTube (включая Shorts), Twitch (клипы/VOD/live), VK и ещё ~1800 сайтов.
Плюс к оригиналу: свой бренд/ID/апдейтер, без скрытых отправок данных, 5 тем оформления, Live-запись
и структурные имена файлов.

- Наш репозиторий: https://github.com/TheAndrSon/TAS-MediaBolt (`origin`)
- Upstream: https://github.com/ArkadyYum/HellDownloader (`upstream`)
- База форка: upstream/main `c1d5bbc` = v1.3.2; наша версия — `1.3.2.2` (см. `fork.config.json`)
- План/вектор: `docs/FORK_PLAN.md`; состояние: `.opencode/HANDOFF.md`; архитектура: `docs/PROJECT_GUIDE.md`

## Старт сессии — читать в этом порядке
1. `.opencode/HANDOFF.md` — состояние, следующая задача, открытые вопросы.
2. `docs/FORK_PLAN.md` — отличия от upstream, что сделано, что дальше.
3. `docs/PROJECT_GUIDE.md` — архитектура, деплой, проверки, грабли.

## Git и версии
- `main` — наш продукт; `upstream` — только источник синхронизации.
- Синхронизация: `git fetch upstream --tags` → merge тега upstream в `main` (не rebase).
- Версии: `<upstream>.<наша сборка>` — `1.3.2.1`, `1.3.2.2`…; после merge upstream `X.Y.Z` → `X.Y.Z.1`.
- Источник правды: `fork.config.json` + `native_host/ext_key.json`. После правки — `node scripts/sync-config.js`.
- Force-push в `main` запрещён. Пуш в `origin` — обычный.

## Структура
- `fork.config.json` — бренд, версия, repo, hostName, каталоги, список тем.
- `scripts/sync-config.js` — генерирует `extension/config.js`, `native_host/config.js`, `extension/manifest.json`
  (`--check` — проверка дрейфа, используется в CI). `scripts/package.js` — сборка `TASMediaBolt_Setup.zip`.
- `extension/` — MV3: `background.js`, `content.js` + `content.css` (большие — только grep + точечное чтение),
  `themes.css` (5 тем через `html[data-vc-theme]`), `unclose_shadow.js`, `config.js` и `manifest.json` (генерируются).
- `native_host/` — `host.js` (native messaging хост), `register.js` (деплой в `C:\Users\Public\TASMediaBolt` + реестр),
  `save_dialog.ps1`, `ext_key.json`, `config.js` (генерируется).
- `tests/fork.test.js` — защитные тесты (`node --test`).
- `.github/workflows/` — `ci.yml` (drift, тесты, zip-артефакт), `release.yml` (релиз по тегу `v*`).
- `install.bat` / `uninstall.bat` / `package.bat` / `update_ytdlp.bat`, `README.md`, `README.ru.md`, `README.txt`, `docs/`.

## Команды
- `node scripts/sync-config.js` — перегенерировать конфиги/манифест.
- `node scripts/sync-config.js --check` — проверить, что генерируемые файлы актуальны.
- `node --test` — тесты (запускать из корня репо).
- `node native_host/register.js` — задеплоить рантайм в `C:\Users\Public\TASMediaBolt` и зарегистрировать хост.
- `node scripts/package.js` (или `package.bat`) — собрать `TASMediaBolt_Setup.zip`.

## Правила
- `extension/content.js`, `extension/content.css`, `native_host/host.js` целиком не читать — grep + offset/limit.
- Не редактировать вручную `extension/config.js`, `native_host/config.js`, `extension/manifest.json` — только через `fork.config.json` + sync.
- Upstream-файлы правим минимально, свои вставки помечаем `// FORK:`; новые фичи — по возможности в новых файлах/модулях.
- Не возвращать `ArkadyYum`/`vibecoding`/`DevilDownload`/feedback-вебхуки/донаты — это проверяет `tests/fork.test.js`.
- Бренд, ID, имя хоста, каталоги, URL и список тем — только из конфига (`MB_CONFIG` в extension, `config.js` в native_host).
- Секреты и токены — не в коде и не в git.
- После правок `fork.config.json` → sync; после правок `extension/*`/`native_host/*` → `node native_host/register.js` + Reload расширения.
