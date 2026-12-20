# HANDOFF

## Состояние на 20.12.2026
Форк создан и подготовлен к работе, код продукта ещё не менялся (ждём выбор вектора).

## Что сделано
- Форк upstream `ArkadyYum/HellDownloader` → https://github.com/TheAndrSon/HellDownloader (`origin`).
- Клонировано в `D:\OpenCode_Projects\HellDownloader`; remote `upstream` настроен, теги подтянуты.
- База: upstream/main `c1d5bbc` = тег `v1.3.2` (17.12.2026).
- Проведён разбор архитектуры upstream: `docs/PROJECT_GUIDE.md`.
- Составлен план отличий и векторов: `docs/FORK_PLAN.md`.
- Добавлены `AGENTS.md` (карта для агента) и этот HANDOFF.

## Проверено
- `git status` — чисто; `main` = `origin/main` = `upstream/main` = `c1d5bbc`.
- Изучены `install.bat`, `native_host/register.js`, `native_host/host.js` (ключевые секции),
  `extension/manifest.json`, `extension/background.js` (начало), `extension/unclose_shadow.js` (начало),
  `README.ru.md`, `package.bat`, `ext_key.json`.
- Найдены точки, обязательные к изменению в форке:
  - `host.js`: `GITHUB_REPO = 'ArkadyYum/HellDownloader'` (автообновление с чужого `main`), feedback-вебхук,
    пути `C:\Users\Public\HellDownloader` / `%LOCALAPPDATA%\HellDownloader`, fallback версии `'1.3.2'`.
  - `register.js`: шаблон манифеста с `name: 'HellDownloader'`, версией `'1.3.2'`, путём `C:\Users\Public\HellDownloader`,
    именем хоста `com.vibecoding.videoclipper`, легаси-зеркалом `C:\Users\Public\DevilDownload`.
  - `extension/manifest.json`: имя/описание/`default_title`/ключ; `background.js`: `HOST_NAME`;
    `content.js`: бренд в шапке панели и ссылка на релизы ArkadyYum.
  - `install.bat`, `uninstall.bat`, `package.bat`: хардкод `HellDownloader` и имени zip.
- `yt-dlp` (2026.12.12) поддерживает нужные платформы: `youtube` (+ Shorts), `twitch:clips/vod/stream`,
  `vk` — проверено `--list-extractors` (1756 экстракторов). `ffmpeg` 9.0.2 и Node.js есть на машине.

## Следующие шаги (по приоритету)
1. Пользователь выбирает вектор (A / B / C / комбинация), бренд, язык UI, судьбу feedback, тестовые ссылки.
2. Этап 0 «Фундамент»: конфиг форка, своя идентичность (ключ/ID/хост/каталоги/бренд), один источник версии,
   свой автоапдейтер (без ArkadyYum), вырезать feedback, CI + тесты, README форка.
3. Выбранный вектор фич (рекомендация: B «Twitch/VK/Shorts», затем A «попап + очередь»).

## Открытые вопросы
- Вектор переделок?
- Бренд/имя продукта: оставляем HellDownloader или свой?
- RU-локализация сразу или потом?
- Feedback: вырезать полностью или opt-in?
- Эталонные ссылки Twitch/VK для smoke-тестов?
