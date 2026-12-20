# PROJECT_GUIDE — как устроен и как вести проект (TAS MediaBolt)

## 1. Что это
**TAS MediaBolt** — форк HellDownloader (MIT): расширение Chromium (Manifest V3) + локальный native host
на Node.js. Хост запускает `yt-dlp.exe` и `ffmpeg.exe`, расширение даёт UI прямо в плеере.

- База: upstream `ArkadyYum/HellDownloader` @ `c1d5bbc` (v1.3.2); наша версия `1.3.2.2`.
- Наш репозиторий: `TheAndrSon/TAS-MediaBolt` (`origin`), upstream — remote `upstream`.
- ОС: Windows 10/11; браузеры: Chrome, Edge, Brave, Opera/Opera GX, Vivaldi, Yandex, Chromium.
- Данные бренда/версии/хоста/каталогов/тем: `fork.config.json` + `native_host/ext_key.json`.

## 2. Архитектура

| Компонент | Файлы | Роль |
|---|---|---|
| Конфиг форка | `fork.config.json`, `native_host/ext_key.json` | Источник правды (бренд, версия, repo, hostName, каталоги, темы, RSA-ключ) |
| Генератор | `scripts/sync-config.js` | Пишет `extension/config.js` (`globalThis.MB_CONFIG`), `native_host/config.js`, `extension/manifest.json`; `--check` для CI |
| Манифест | `extension/manifest.json` (генерируется) | MV3, permissions: `nativeMessaging/downloads/webRequest/cookies/storage/activeTab/scripting/tabs`, `host_permissions: <all_urls>`, content scripts: `unclose_shadow.js` (MAIN), `config.js` → `content.js` (ISOLATED), CSS: `content.css` → `themes.css` |
| MAIN-world бридж | `extension/unclose_shadow.js` | Читает метаданные плеера YouTube (`getPlayerResponse`, уровни качества) и др. сайтов, кладёт в DOM dataset |
| Контент-скрипт | `extension/content.js`, `content.css`, `themes.css` | Находит `<video>` (iframe, closed Shadow DOM через `chrome.dom.openOrClosedShadowRoot`), рисует панель `#vc-clipper-panel` (Full / Fragment / Shot, качества, Live-запись, Crop, главы, история, настройки, темы) |
| Service worker | `extension/background.js` | `chrome.webRequest` → копит медиа-URL вкладки, экспорт cookies вкладки (Netscape), `connectNative(HOST_NAME)` (из `MB_CONFIG`), приём файла из loopback и `chrome.downloads.download({saveAs:true})` |
| Native host | `native_host/host.js` | stdio native messaging (4 байта LE длина + UTF-8 JSON); действия: `ping`, `get_formats`, `download`, `cancel`, `cleanup`, `capture_screenshot`, `save_screenshot`, `copy_image_clipboard`, `get_history`, `clear_history`, `open_file`, `reveal_file`, `get_update_status`, `manual_update`, `set_autoupdate` |
| Регистратор | `native_host/register.js` | Копирует рантайм в `C:\Users\Public\TASMediaBolt` (`host.js`, `config.js`, `save_dialog.ps1`, `extension/`, `bin/`), пишет манифест хоста `com.tasmediabolt.downloader`, ключи реестра HKCU, ACL, bootstrap.js |
| Установка/сборка | `install.bat`, `uninstall.bat`, `package.bat`, `update_ytdlp.bat`, `scripts/package.js` | Скачивание Node/yt-dlp/ffmpeg с SHA-256, регистрация, сборка `TASMediaBolt_Setup.zip` |
| Тесты/CI | `tests/fork.test.js`, `.github/workflows/{ci,release}.yml` | Защита от дрейфа конфига и остатков upstream; zip-артефакт; GitHub Release по тегу `v*` |

### Поток данных (упрощённо)
1. `content.js` находит видео и по `Shift+F8` открывает панель; тема применяется через `document.documentElement[data-vc-theme]`.
2. `content.js` ↔ `background.js` — `chrome.runtime` сообщения; `background.js` ↔ `host.js` — native messaging.
3. `GET_FORMATS` → `host.js` запускает `yt-dlp -J` (фолбэки: cookies вкладки, локальный прокси/DoH, разные клиенты YouTube) →
   ответ `formats_result`: `title`, `uploader`, `uploadDate` (FORK), `extractor` (FORK), `duration`, `isLive`, `qualities`, `chapters`.
4. `START_DOWNLOAD` (несёт `isLive`, `uploader`, `uploadDate`, `extractor`, cookies, quality, fragment/crop) → `host.js` запускает
   `yt-dlp` с `--newline`, `--ffmpeg-location`, cookies, форматом под сайт (для YouTube — приоритет AVC/MP4; для live — `-f b/bv*+ba`).
5. Имя файла (FORK): `Uploader - Title [YYYY-MM-DD]_[1080p].ext`; live — `[LIVE]` вместо качества; фрагменты — `_[start-end]`.
6. Готовый файл: одноразовый HTTP-сервер `127.0.0.1` → `chrome.downloads.download({saveAs:true})` или `save_dialog.ps1`.
7. `cancel`/`cleanup` убивают процесс и чистят `.part` / `*.hd_tmp_*`.

### Темы оформления (FORK)
- Разметка: `<html data-vc-theme="ember|ocean|violet|plastic|construction">` (ставится `applyTheme()` в `content.js`; хранится в `chrome.storage.local.vcThemeV1`).
- `extension/themes.css` подключается после `content.css`; токены в блоках `html[data-vc-theme="..."]`, общие правила с `!important` перекрывают хардкод upstream.
- Выбор темы: настройки `⚙️ → Theme` (select `#vc-theme-select`, опции строятся из `CFG.themes`, подписи — `THEME_LABELS` в `content.js`).
- Новая тема: добавить слаг в `fork.config.json → themes`, блок токенов в `themes.css`, подпись в `THEME_LABELS`, затем `node scripts/sync-config.js`.
- Эмбер (по умолчанию) воспроизводит палитру оригинала; Plastic и Construction имеют доп. блоки бликов/полос в конце `themes.css`.

## 3. Где что лежит на машине

| Путь | Что |
|---|---|
| `C:\Users\Public\TASMediaBolt\` | рантайм: `host.js`, `config.js`, `bootstrap.js`, `host_launcher.bat`, `save_dialog.ps1`, `extension/`, `bin/` (`yt-dlp.exe`, `ffmpeg.exe`, при необходимости `node.exe`), `temp/`, `debug.log`, `com.tasmediabolt.downloader.json` |
| `%LOCALAPPDATA%\TASMediaBolt\` | пользовательское: `settings.json` (lastSaveDir, hotkey, autoUpdate, availableUpdateVersion), `history.json`, `temp/` (cookies, штампы обновлений) |
| `HKCU\Software\<Браузер>\NativeMessagingHosts\com.tasmediabolt.downloader` | регистрация native host (Chrome, Edge, Brave, Chromium, Yandex, Opera, Vivaldi) |
| `%LOCALAPPDATA%\TASMediaBolt\temp\last_github_update.txt` | штамп 24-часовой проверки обновлений |

Каталоги и имена задаются в `fork.config.json` (`runtimeDir`, `privateDir`, `hostName`) и попадают в `native_host/config.js` / `extension/config.js`.
Легаси-пути upstream (`HellDownloader`, `DevilDownload`, `vibecoding`) удалены; `tests/fork.test.js` не даст их вернуть.

## 4. Разработка и деплой

```powershell
# 1. После правки fork.config.json / native_host/ext_key.json:
node scripts/sync-config.js
node scripts/sync-config.js --check     # должно быть "up to date"

# 2. Проверка синтаксиса/тестов:
node --test                              # 7 тестов: drift, версия, идентичность, остатки upstream, node --check, темы

# 3. Применить extension/* и native_host/* в рантайм + перерегистрировать хост:
node native_host/register.js             # пишет в C:\Users\Public\TASMediaBolt, реестр HKCU, ACL
#    затем chrome://extensions → Reload у TAS MediaBolt (или первично "Load unpacked" из C:\Users\Public\TASMediaBolt\extension)

# 4. Собрать релизный архив:
node scripts/package.js                  # TASMediaBolt_Setup.zip (или package.bat)
```

- `scripts/sync-config.js` — единственный способ менять `manifest.json`, `extension/config.js`, `native_host/config.js`.
- `register.js` не перезаписывает бренд/версию в манифесте; он только сверяет `key` с `ext_key.json`, копирует рантайм и регистрирует хост.
- Логи: `C:\Users\Public\TASMediaBolt\debug.log` (ротация на 256 КБ при старте).
- `bootstrap.js` (в рантайме) подхватывает более свежие `host.js` / `config.js` / `save_dialog.ps1` из исходной папки репозитория при старте хоста — удобно для локальной разработки; у конечного пользователя исходной папки может не быть.
- CI (`.github/workflows/ci.yml`): `node scripts/sync-config.js --check` → `node --test` → `node scripts/package.js` → артефакт `TASMediaBolt_Setup.zip`.
- Release (`.github/workflows/release.yml`): пуш тега `v*` → те же проверки → GitHub Release с `TASMediaBolt_Setup.zip`.

## 5. Отличия от upstream (сделано на этапе «Фундамент»)

1. **Идентичность:** свой RSA-ключ (`native_host/ext_key.json`) → extension ID `klkffadehoddnkilmnbbmdkadmhnojgc` (не upstream);
   имя хоста `com.tasmediabolt.downloader`; рантайм `C:\Users\Public\TASMediaBolt`; данные `%LOCALAPPDATA%\TASMediaBolt`; бренд `TAS MediaBolt`.
2. **Конфиг:** `fork.config.json` → `scripts/sync-config.js` → `extension/config.js`, `native_host/config.js`, `manifest.json`.
3. **Версия:** один источник — `fork.config.json`; схема `1.3.2.2`.
4. **Апдейтер:** `GITHUB_REPO = CFG.repo` (только `TheAndrSon/TAS-MediaBolt`), ветка `CFG.updaterBranch`;
   синхронизирует и новые файлы (`config.js`, `themes.css`). `yt-dlp` обновляется как в upstream — из официальных источников.
5. **Приватность:** удалены `send_feedback` (вебхук Google Script + Telegram), `SEND_FEEDBACK`-релей в `background.js`,
   UI «Report Bug» / «Donate», донат-ссылка, `feedback_history.jsonl`; в `host.js` больше нет внешних вебхуков.
6. **Live-запись (вектор B):** в панели бейдж `● LIVE`, кнопка `● Record LIVE (…)` + красный стиль, кнопка отмены `⏹ Stop recording`
   (бэкенд-запись live уже была в upstream — теперь она явно видна и понятна в UI).
7. **Имена файлов (вектор B):** `get_formats` отдаёт `uploadDate`/`extractor`; `download` формирует
   `Uploader - Title [YYYY-MM-DD]_[quality].ext`, для live — `[LIVE]` и дата текущего дня.
8. **Темы (визуальное требование):** `extension/themes.css` + селектор в настройках: Ember, Ocean, Violet, Plastic, Construction.
9. **CI/тесты:** GitHub Actions + `tests/fork.test.js` (`node --test`), сборка `TASMediaBolt_Setup.zip` перенесена в `scripts/package.js`.

## 6. Грабли и правила

- **Не редактировать вручную** `extension/config.js`, `native_host/config.js`, `extension/manifest.json` — только `fork.config.json` + `node scripts/sync-config.js`.
- **Upstream-файлы** (`content.js`, `content.css`, `host.js`, `background.js`, etc.) правим точечно, вставки помечаем `// FORK:`.
- **uBlock/NoScript/смена вёрстки YouTube** могут ломать поиск плеера — это зона upstream-логики `unclose_shadow.js`/`content.js`; не рефакторить без нужды.
- **YouTube-специфика:** приоритет форматов `bv*[protocol=https][vcodec^=avc]/…`, `--extractor-args youtube:player_skip=hls`,
  DoH-прокси и обход «залипшего» системного прокси, клиенты `visionos`/`android` — не ломать.
- **Установка расширения только вручную** («Load unpacked»), Chrome не ставит неподписанные unpacked-расширения программно без политик.
- **Автообновление unpacked-расширения:** после обновления файлов нужен Reload на `chrome://extensions` или перезапуск браузера.
- **Синхронизация с upstream:** `git fetch upstream --tags` → merge тега в наш `main` → поднять версию до `X.Y.Z.1` → `sync-config --check` → `node --test` → smoke-тест. Конфликты в `content.js`/`content.css`/`host.js` — ожидаемы; свои правки держать компактными.
- **Версии:** только `<upstream>.<N>`; суффиксы вида `-fork.1` в manifest не использовать (Chrome принимает только числа; semver-суффикс считается ниже базы).

## 7. Проверка (smoke-чеклист)

Авто: `node scripts/sync-config.js --check` и `node --test` (7 тестов). Ручной минимум перед релизом:
1. `node native_host/register.js` → расширение загружается в Chrome без ошибок; по `Shift+F8` панель открывается.
2. Темы: в `⚙️ → Theme` переключить все 5 — панель и маркеры таймлайна меняют палитру; выбор сохраняется после перезагрузки страницы.
3. YouTube Shorts: список качеств, скачивание, файл с аудио, имя `Uploader - Title [date]_[quality].mp4` (если метаданные есть).
4. Twitch: клип, VOD; на live — бейдж `● LIVE`, `● Record LIVE`, запись, `⏹ Stop recording`.
5. VK: обычное видео и приватное/возрастное (cookies вкладки).
6. Fragment-вырезка, Crop, Shot — регресс ключевых фич upstream.
7. Автообновление: bump версии в нашем `main` → «Update»/фоновая установка; в `debug.log` нет обращений к ArkadyYum.
8. Приватность: в `debug.log`/сетевых запросах нет вебхуков feedback.
