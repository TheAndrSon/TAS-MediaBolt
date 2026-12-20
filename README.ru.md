# TAS MediaBolt

**Универсальный загрузчик видео и аудио с панелью прямо в плеере** — для YouTube (включая Shorts), Twitch (клипы, VOD, live), VK Видео и ещё ~1800 сайтов через yt-dlp + FFmpeg.

> **TAS MediaBolt** — форк открытого проекта [HellDownloader](https://github.com/ArkadyYum/HellDownloader) (MIT, автор ArkadyYum).
> Оригинал и его авторы не связаны с этим форком. Мы развиваем свою ветку: свой бренд и идентичность, свой автоапдейтер,
> без скрытых отправок данных, с темами оформления и улучшениями для Twitch / VK / YouTube Shorts.

- Наш репозиторий: https://github.com/TheAndrSon/TAS-MediaBolt
- Версия: **1.3.2.2** (база: upstream v1.3.2)
- Лицензия: MIT (см. [`LICENSE`](LICENSE))

---

## Возможности

- **Панель прямо в плеере:** `Shift+F8` или иконка расширения в тулбаре. Не нужно копировать ссылки в сторонние программы.
- **Режимы:** `Full` — скачать видео целиком; `Fragment` — вырезать точный фрагмент по таймлайну (S/E, шаг по кадрам, блокировка длительности, предпросмотр, главы); `Shot` — скриншот кадра в выбранном качестве.
- **Качество и форматы:** до 4K/8K где доступно (≤1080p — MP4, >1080p — MKV), аудио-дорожка MP3.
- **Live-запись:** на трансляциях (Twitch Live, YouTube Live и др.) кнопка превращается в **● Record LIVE**, в шапке горит бейдж `● LIVE`, запись идёт до нажатия «Stop recording» или конца эфира.
- **Платформы:** YouTube и Shorts, Twitch (клипы, VOD, live), VK Видео (включая приватные/возрастные — cookies берутся из вашей вкладки), TikTok, Instagram, Rutube, Vimeo и ещё ~1800 сайтов (движок yt-dlp).
- **Структурные имена файлов:** `Канал - Название [YYYY-MM-DD]_[1080p].mp4`, для live — `[LIVE]` (если сайт отдаёт метаданные).
- **5 тем оформления** в настройках (`⚙️ → Theme`):
  - **Ember** — тёмная, красно-зелёные акценты (как в оригинале);
  - **Ocean** — тёмно-синяя, голубые/циановые акценты;
  - **Violet** — фиолетовая, акценты violet/pink;
  - **Plastic** — светлый глянцевый «игрушечный пластик» с бликами, выпуклыми кнопками и бирюзово-коралловыми акцентами;
  - **Construction** — «стройка»: бетонно-стальная панель, сигнально-жёлтые акценты, полосатая разметка, трафаретные шрифты.

![Темы TAS MediaBolt: Ember, Ocean, Violet, Plastic, Construction](docs/themes-preview.png)

- **Приватность:** нет телеметрии, нет отправки баг-репортов на сторонние вебхуки/Telegram. Автообновление — только из нашего репозитория (`.github`/raw `main`), `yt-dlp`/FFmpeg обновляются из официальных источников.
- **Все Chromium-браузеры:** Chrome, Edge, Brave, Opera / Opera GX, Vivaldi, Yandex Browser. Windows 10/11 x64.

---

## Установка

1. Скачайте [`TASMediaBolt_Setup.zip`](https://github.com/TheAndrSon/TAS-MediaBolt/releases/latest/download/TASMediaBolt_Setup.zip) из последнего релиза и распакуйте в любую папку.
2. Запустите `install.bat` — он проверит/скачает Node.js, yt-dlp и FFmpeg (с проверкой SHA-256) в `C:\Users\Public\TASMediaBolt\bin` и зарегистрирует native host `com.tasmediabolt.downloader` для всех Chromium-браузеров.
3. Откройте `chrome://extensions/` → включите **Режим разработчика** → **Загрузить распакованное расширение** → выберите папку
   `C:\Users\Public\TASMediaBolt\extension`.
4. Откройте видео на YouTube/Twitch/VK и нажмите `Shift+F8`.

> Chrome Web Store не публикует расширения для скачивания видео с YouTube/платформ — расширение ставится распакованным, как и оригинал.

Удаление: `uninstall.bat` + удалить расширение на `chrome://extensions/`.

---

## Разработка

```powershell
# 1. Конфиг форка: fork.config.json — бренд, версия, repo, hostName, каталоги, темы.
#    После правки конфига (или native_host/ext_key.json) перегенерировать:
node scripts/sync-config.js          # обновит extension/config.js, native_host/config.js, extension/manifest.json
node scripts/sync-config.js --check  # проверка дрейфа (используется в CI)

# 2. Деплой в рантайм + регистрация native host (для локальной разработки):
node native_host/register.js

# 3. Тесты (node:test, без зависимостей):
node --test

# 4. Сборка релизного архива TASMediaBolt_Setup.zip:
node scripts/package.js              # или package.bat
```

Структура кратко:

| Путь | Назначение |
|---|---|
| `extension/` | MV3-расширение: `background.js`, `content.js`, `content.css`, **`themes.css`**, `config.js` (генерируется), `unclose_shadow.js`, `manifest.json` (генерируется) |
| `native_host/` | `host.js` (native messaging: `get_formats`, `download`, `cancel`, …), `config.js` (генерируется), `register.js`, `save_dialog.ps1`, `ext_key.json` |
| `fork.config.json` | Единственный источник правды по бренду/версии/репозиторию/хосту/каталогам/темам |
| `scripts/` | `sync-config.js` (генерация конфигов и манифеста), `package.js` (сборка zip) |
| `tests/` | `fork.test.js` — защитные проверки форка (`node --test`) |
| `.github/workflows/` | `ci.yml` (проверка конфига, тесты, сборка, артефакт), `release.yml` (релиз по тегу `v*`) |
| `docs/` | [`PROJECT_GUIDE.md`](docs/PROJECT_GUIDE.md) — архитектура и грабли; [`FORK_PLAN.md`](docs/FORK_PLAN.md) — отличия от upstream и вектор развития |

Подробности архитектуры, путей на машине и правил синхронизации с upstream — в [`docs/PROJECT_GUIDE.md`](docs/PROJECT_GUIDE.md) и [`AGENTS.md`](AGENTS.md).

Версионирование: `<версия upstream>.<номер нашей сборки>` — `1.3.2.1`, `1.3.2.2`, после merge upstream `1.3.3` → `1.3.3.1`.
Синхронизация с upstream: `git fetch upstream --tags` → merge тега в `main`.

---

## Благодарности и лицензия

- Оригинальный проект: [HellDownloader](https://github.com/ArkadyYum/HellDownloader) © ArkadyYum, лицензия MIT.
- Движок скачивания: [yt-dlp](https://github.com/yt-dlp/yt-dlp), обработка медиа: [FFmpeg](https://ffmpeg.org/).
- Код этого форка распространяется по лицензии MIT — см. [`LICENSE`](LICENSE).
