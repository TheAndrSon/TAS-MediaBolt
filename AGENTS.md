# HellDownloader Fork — карта для агента

## Что это
Наш форк [ArkadyYum/HellDownloader](https://github.com/ArkadyYum/HellDownloader) (MIT):
MV3-расширение для Chromium + нативный хост на Node.js (yt-dlp + ffmpeg) для скачивания видео
с YouTube (включая Shorts), Twitch, VK и ещё ~1800 сайтов через yt-dlp.

- Наш репозиторий: https://github.com/TheAndrSon/HellDownloader (`origin`)
- Upstream: https://github.com/ArkadyYum/HellDownloader (`upstream`)
- База форка: upstream/main `c1d5bbc` = v1.3.2 (17.12.2026)
- План и вектор переделок: `docs/FORK_PLAN.md`
- Текущее состояние: `.opencode/HANDOFF.md`

## Старт сессии — читать в этом порядке
1. `.opencode/HANDOFF.md` — состояние, следующая задача, открытые вопросы.
2. `docs/FORK_PLAN.md` — чем наш форк отличается, этапы, выбранный вектор.
3. `docs/PROJECT_GUIDE.md` — архитектура, деплой, проверка, грабли.

## Git и версии
- `main` — наш продукт. `upstream` — только источник синхронизации.
- Синхронизация: `git fetch upstream --tags` → merge тега upstream в `main` (не rebase).
- Версии: `<upstream>.<наша сборка>` — `1.3.2.1`, `1.3.2.2`…; после merge upstream `X.Y.Z` → `X.Y.Z.1`.
- Один источник версии — после этапа «Фундамент» (сейчас версия захардкожена в 3 местах, см. GUIDE).
- Force-push в `main` запрещён. Пуш в `origin` — обычный.

## Структура
- `extension/` — MV3-расширение: `background.js` (service worker, native messaging, webRequest),
  `content.js` + `content.css` (in-player панель; файлы большие — только grep + точечное чтение),
  `unclose_shadow.js` (MAIN-world бридж метаданных YouTube и др.), `manifest.json`, `icons/`.
- `native_host/` — `host.js` (native messaging хост: get_formats/download/cancel/..., yt-dlp + ffmpeg,
  cookies, DoH, апдейтер), `register.js` (копирует рантайм в `C:\Users\Public\HellDownloader`
  и регистрирует native host в реестре), `save_dialog.ps1`, `ext_key.json`.
- `install.bat` / `uninstall.bat` / `package.bat` / `update_ytdlp.bat` — установка и сборка.
- `docs/` — документация; наши файлы: `PROJECT_GUIDE.md`, `FORK_PLAN.md`.
- `tests/` — автотесты (появятся на этапе «Фундамент»).

## Правила
- `extension/content.js` и `native_host/host.js` целиком не читать — только grep и точечные offset/limit.
- Upstream-файлы правим минимально, свои вставки помечаем `// FORK:`; новые фичи — по возможности
  в новых файлах/модулях, чтобы merge с upstream был дешёвым.
- Не возвращать `GITHUB_REPO = 'ArkadyYum/HellDownloader'` и автообновление с чужого `main`.
- Никаких скрытых отправок данных: feedback-вебхук/Telegram из upstream отключаем (этап «Фундамент»).
- Бренд, ID расширения, имя native host, каталоги и URL — только из конфига форка (см. GUIDE).
- После правок `extension/*` или `native_host/*` — `node native_host/register.js` и Reload расширения.
- Секреты и токены — не в коде и не в git.
