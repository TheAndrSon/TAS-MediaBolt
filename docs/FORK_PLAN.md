# FORK_PLAN — чем наш форк отличается и куда идём

Статус: **этап 0 «Фундамент» выполнен; первая часть вектора B (Live UI, структурные имена) + темы оформления выпущены в `v1.3.2.1` (20.12.2026).**
База: upstream `ArkadyYum/HellDownloader` @ `c1d5bbc` (тег `v1.3.2`, MIT).
Наш продукт: **MediaBolt** (рабочее имя, меняется через `fork.config.json`), репозиторий `TheAndrSon/HellDownloader`.
Релиз `v1.3.2.1`: https://github.com/TheAndrSon/HellDownloader/releases/tag/v1.3.2.1 (CI + Release workflow — success, `MediaBolt_Setup.zip`).

## 1. Отличия от оригинала

### Уже сделано (этап 0 «Фундамент»)
1. **Своя идентичность:** свой RSA-ключ (`native_host/ext_key.json`, extension ID `klkffadehoddnkilmnbbmdkadmhnojgc`),
   свой native host `com.mediabolt.downloader`, рантайм `C:\Users\Public\MediaBolt`, данные `%LOCALAPPDATA%\MediaBolt`,
   бренд `MediaBolt` (манифест, панель, установщик, README). Легаси upstream (`DevilDownload`, `vibecoding`) удалены.
2. **Конфиг форка:** `fork.config.json` → `scripts/sync-config.js` → `extension/config.js`, `native_host/config.js`,
   `extension/manifest.json` (`--check` в тестах и CI). Убраны хардкоды бренда/версии/путей/хоста по коду.
3. **Один источник версии:** `fork.config.json` → `1.3.2.1` (схема `<upstream>.<N>`); тег релиза `v1.3.2.1`.
4. **Свой автоапдейтер:** `host.js` берёт `GITHUB_REPO = CFG.repo` (только `TheAndrSon/HellDownloader`) и ветку из конфига;
   список синхронизируемых файлов расширен (`config.js`, `themes.css`). `yt-dlp`/`ffmpeg` — из официальных источников, как раньше.
5. **Приватность:** удалены `send_feedback` (Google Script + Telegram), релей `SEND_FEEDBACK` в `background.js`,
   кнопки «Report Bug»/«Donate», донат-ссылка, `feedback_history.jsonl`; внешних вебхуков в коде нет.
6. **CI/тесты:** `.github/workflows/ci.yml` (drift-чек, `node --test`, сборка zip, артефакт) и `release.yml`
   (GitHub Release по тегу `v*`); `tests/fork.test.js` (7 проверок); `scripts/package.js` вместо PowerShell-хардкода в `package.bat`.
7. **Документация форка:** `README.md`, `README.ru.md`, `README.txt`, `AGENTS.md`, `docs/PROJECT_GUIDE.md`, этот план.

### Сделано по выбранному вектору (B + визуал)
8. **5 тем оформления** (`extension/themes.css` + `⚙️ → Theme`, сохраняется в `chrome.storage.local.vcThemeV1`):
   - **Ember** — тёмная, красно-зелёные акценты (палитра оригинала);
   - **Ocean** — тёмно-синяя, циан/синие акценты;
   - **Violet** — тёмно-фиолетовая, violet/pink;
   - **Plastic** — светлый глянцевый пластик: блики, выпуклые кнопки, бирюзово-коралловые акценты;
   - **Construction** — «стройка»: бетон/сталь, сигнально-жёлтые акценты, полосатая разметка, трафаретные шрифты.
   Темы перекрашивают и панель, и маркеры таймлайна/кроп-рамку/тосты. Визуальная проверка — через локальный preview (Chrome headless).
9. **Live-запись в UI:** бейдж `● LIVE` в шапке, кнопка `● Record LIVE (…)` с красным стилем, `⏹ Stop recording`;
   определение live — из `get_formats.isLive` + DOM-эвристики (бэкенд-запись live была в upstream, теперь она явная).
10. **Структурные имена файлов:** `get_formats` отдаёт `uploadDate`/`extractor`; при скачивании —
    `Uploader - Title [YYYY-MM-DD]_[quality].ext`, для live — `[LIVE]` и дата текущего дня (полезно для Twitch/VK/YouTube).

### Что осталось по вектору B (следующие шаги, после проверки на реальных ссылках)
- Прогнать smoke на реальных ссылках: YouTube Shorts (3 наших), Twitch клип/VOD/live-канал, VK (обычное + приватное/возрастное).
- Twitch live: проверить поведение `-f b/bv*+ba` на 1080p60/936p60, автостоп при завершении эфира, имена файлов для VOD (upload_date = дата эфира).
- Sub-only/закрытые Twitch VOD и приватные VK: убедиться, что cookies вкладки подхватываются (механика уже есть в `background.js`).
- По результатам тестов — точечные фиксы (если что-то отвалится).

## 2. Следующие векторы (после B)
- **A. Универсальный попап + очередь:** popup на иконке с полем URL, очередь заданий (прогресс/отмена/повтор/2 параллельно),
  плейлисты (YouTube, Twitch collections, VK), Audio-only кнопка. Превращает инструмент в самостоятельный загрузчик.
- **C. Автономный режим:** CLI у `host.js` / tray-приложение без браузера.
- **D. RU-локализация UI** (сейчас подписи панели на английском; темы — международные названия).

## 3. Открытые вопросы
1. Бренд **MediaBolt** — утверждаем или меняем? (Смена: `fork.config.json` → `node scripts/sync-config.js`; при смене каталогов/хоста — обновить `install.bat`/`uninstall.bat` и перегенерировать `ext_key` не нужно.)
2. RU-локализация панели — делаем следующим шагом или после очереди (A)?
3. Эталонные ссылки для smoke: Twitch (клип, VOD, live-канал), VK (обычное и приватное видео), YouTube Shorts — прислать 2–5 штук.
4. Нужно ли переименовать сам GitHub-репозиторий форка в `MediaBolt` (сейчас `TheAndrSon/HellDownloader`)?
