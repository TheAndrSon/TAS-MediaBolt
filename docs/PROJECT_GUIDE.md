# PROJECT_GUIDE — как устроен и как вести проект

## 1. Что это
Форк HellDownloader (MIT). Продукт: расширение Chromium (Manifest V3) + локальный native host
на Node.js. Хост запускает `yt-dlp.exe` и `ffmpeg.exe`, расширение даёт UI прямо в плеере.

- База: upstream `ArkadyYum/HellDownloader` @ `c1d5bbc` (v1.3.2).
- Наш репозиторий: `TheAndrSon/HellDownloader` (`origin`), upstream — remote `upstream`.
- ОС: Windows 10/11; браузеры: Chrome, Edge, Brave, Opera/Opera GX, Vivaldi, Yandex, Chromium.

## 2. Архитектура

| Компонент | Файлы | Роль |
|---|---|---|
| Манифест | `extension/manifest.json` | MV3, `nativeMessaging/downloads/webRequest/cookies/storage/tabs/scripting/activeTab`, `host_permissions: <all_urls>`, фиксированный RSA `key` |
| MAIN-world бридж | `extension/unclose_shadow.js` | читает метаданные плеера YouTube (`getPlayerResponse`, уровни качества) и др. сайтов, кладёт в DOM dataset |
| Контент-скрипт | `extension/content.js`, `content.css` | находит `<video>` (включая iframe и closed Shadow DOM через `chrome.dom.openOrClosedShadowRoot`), рисует панель `#vc-clipper-panel` (Full / Fragment / Shot, качества, Crop, главы, история, настройки) |
| Service worker | `extension/background.js` | `chrome.webRequest` → копит медиа-URL вкладки (`.m3u8`, `.mpd`, direct mp4, embed-плееры), экспорт cookies вкладки (Netscape), `connectNative(HOST_NAME)`, приём файла из loopback и `chrome.downloads.download({saveAs:true})` |
| Native host | `native_host/host.js` | stdio-native-messaging (4 байта LE длина + UTF-8 JSON); `get_formats` (`yt-dlp -J`), `download` (`yt-dlp --newline` + cookies + ffmpeg), `cancel`, `cleanup`, скриншоты, история, апдейтер, feedback |
| Регистратор | `native_host/register.js`, `save_dialog.ps1`, `ext_key.json` | ключ/ID расширения, копирование рантайма в `C:\Users\Public\HellDownloader`, манифест хоста и ключи реестра HKCU, ACL, вывод инструкции |
| Установщик/сборка | `install.bat`, `uninstall.bat`, `package.bat`, `update_ytdlp.bat` | скачивание Node/yt-dlp/ffmpeg с SHA-256, регистрация, упаковка zip |
| Промо/доки | `README.md`, `README.ru.md`, `docs/*` | описание продукта, скриншоты, гайд установки |

### Поток данных (упрощённо)
1. `content.js` находит видео и по горячей клавише (`Shift+F8`) открывает панель.
2. `content.js` ↔ `background.js` — `chrome.runtime` сообщения; `background.js` ↔ `host.js` — native messaging.
3. `get_formats`: `host.js` запускает `yt-dlp -J` (с фолбэками: cookies вкладки, локальный прокси/DoH, разные клиенты YouTube) и отдаёт список качеств.
4. `download`: `host.js` запускает `yt-dlp` с `--newline`, `--ffmpeg-location`, cookies, форматом под сайт (для YouTube — приоритет AVC/MP4), парсит прогресс и шлёт его в extension.
5. Готовый файл: `host.js` поднимает одноразовый HTTP-сервер на `127.0.0.1` и отдаёт файл в `chrome.downloads.download({saveAs:true})`, либо сохраняет через `save_dialog.ps1` (диалог «Сохранить как»).
6. `cancel`/`cleanup` убивают процесс и чистят `.part` / `*.hd_tmp_*`.

### Действия native host (`host.js`)
`ping`, `get_formats`, `download`, `cancel`, `cleanup`, `capture_screenshot`, `save_screenshot`,
`copy_image_clipboard`, `get_history`, `clear_history`, `open_file`, `reveal_file`,
`get_update_status`, `manual_update`, `set_autoupdate`, `send_feedback`.

## 3. Где что лежит на машине

| Путь | Что |
|---|---|
| `C:\Users\Public\HellDownloader\` | рантайм: `host.js`, `save_dialog.ps1`, `extension/` (копия), `bin/` (`node.exe`, `yt-dlp.exe`, `ffmpeg.exe`), `temp/`, `debug.log`, `com.vibecoding.videoclipper.json`, `host_launcher.bat` |
| `%LOCALAPPDATA%\HellDownloader\` | пользовательское: `settings.json` (папка сохранения, hotkey, autoUpdate), `history.json`, `temp/` (cookies) |
| `%LOCALAPPDATA%\HellDownloader\feedback_history.jsonl` | история фидбэков (удалить/отключить в форке) |
| Реестр `HKCU\Software\<Браузер>\NativeMessagingHosts\com.vibecoding.videoclipper` | регистрация native host |
| `C:\Users\Public\DevilDownload\extension` | легаси-зеркало (в форке убрать) |

## 4. Разработка и деплой

```powershell
# Применить правки extension/* и native_host/* в рантайм + перерегистрировать хост:
node native_host/register.js

# Проверка синтаксиса JS без запуска:
node --check native_host/host.js
node --check native_host/register.js
node --check extension/background.js
node --check extension/content.js
node --check extension/unclose_shadow.js

# Собрать релизный архив:
.\package.bat
```

- Расширение ставится как **распакованное** («Load unpacked») из `C:\Users\Public\HellDownloader\extension`
  (или из папки `extension` этого репозитория — ID совпадает, т.к. ключ в манифесте фиксированный).
  После правок: `node native_host/register.js` → `chrome://extensions` → Reload у расширения.
- `register.js` при каждом запуске перезаписывает в `manifest.json` поля `name`, `description`, `key`
  (и создаёт манифест, если его нет — с захардкоженной версией `1.3.2`!). Версию и бренд держать
  в одном месте (этап «Фундамент»).
- Установка с нуля: `install.bat` (тянет Node/yt-dlp/ffmpeg с проверкой SHA-256) → `register.js` →
  вручную «Load unpacked» в браузере.
- Логи: `C:\Users\Public\HellDownloader\debug.log` (ротация на 256 КБ при старте).

## 5. Известные грабли (унаследованные от upstream)

1. **Автообновление смотрит на чужой репозиторий.** `host.js`: `GITHUB_REPO = 'ArkadyYum/HellDownloader'`,
   `maybeAutoUpdateFromGitHub()` раз в 24 ч читает `extension/manifest.json` с
   `raw.githubusercontent.com/<GITHUB_REPO>/main` и при большей версии перезаписывает 7 файлов
   (`host.js`, `save_dialog.ps1`, `background.js`, `content.js`, `content.css`, `unclose_shadow.js`,
   `manifest.json`). В форке обязательно поменять на наш репозиторий (лучше — наши GitHub Releases + SHA-256).
2. **Версия в трёх местах:** `extension/manifest.json`, шаблон в `register.js` (`'1.3.2'`), fallback в `host.js`.
3. **Идентичность захардкожена:** имя `HellDownloader`, `C:\Users\Public\HellDownloader`,
   `%LOCALAPPDATA%\HellDownloader`, хост `com.vibecoding.videoclipper`, фиксированный RSA-ключ
   `ldaapocpnahcghkpfbdokiphpbicaonk` (в форке свой ключ → свой ID, иначе конфликт с оригиналом).
4. **Feedback уходит наружу** (`send_feedback` → вебхук/Telegram, токены зашиты в `host.js`).
   В форке вырезать или сделать явным opt-in.
5. **`register.js` перезаписывает `name`/`description`/`key` в `manifest.json`** при каждом запуске —
   после ребрендинга синхронизировать шаблон в `register.js`, иначе бренд откатится.
6. **`package.bat`** хардкодит `HellDownloader_Setup.zip` и staging-папку `HellDownloader` — переименовать.
7. **YouTube-специфика:** приоритет форматов `bv*[protocol=https][vcodec^=avc]/…`, `--extractor-args youtube:player_skip=hls`,
   DoH-прокси и обход «залипшего» системного прокси, клиенты `visionos`/`android` и т.п. — не ломать при рефакторинге.
8. **Установка расширения только вручную** («Load unpacked») — Chrome не даёт ставить неподписанные
   unpacked-расширения программно без политик; это ограничение платформы.
9. **Автообновление unpacked-расширения:** Chrome подхватывает изменённые файлы не сразу —
   нужен Reload на `chrome://extensions` или перезапуск браузера.

## 6. Правила форка (обязательные)

- **Версионирование:** `<upstream>.<N>` (напр. `1.3.2.1`), 4 числа в `manifest.json` (Chrome принимает
  1–4 числовых компонента; `compareSemver` в `host.js` 4 части понимает). Суффиксы вида `-fork.1`
  в manifest не использовать. Git-теги: `v1.3.2.1`. В release notes: `Upstream base: vX.Y.Z` + наши изменения.
- **Синхронизация с upstream:** merge тега upstream в наш `main`, конфликты решать в пользу upstream
  с переносом наших правок; после merge — поднять версию до `X.Y.Z.1` и прогнать smoke-тест.
- **Минимальный diff в upstream-файлах:** свои вставки помечать `// FORK:`, крупные фичи — отдельными файлами.
- **Идентичность и URL — только из конфига форка** (см. `docs/FORK_PLAN.md`, этап 0).
- **Безопасность:** обновления только с нашего репозитория; никаких скрытых сетевых отправок;
  секреты не коммитить.

## 7. Проверка (smoke-чеклист)

Автотесты появятся на этапе «Фундамент» (`node --test`). Ручной минимум перед релизом:
1. `node --check` всех JS-файлов.
2. `node native_host/register.js` → расширение загружается в Chrome без ошибок, `ping` проходит
   (панель открывается по `Shift+F8` на странице с видео).
3. YouTube Shorts: список качеств, скачивание, файл с аудио, реальное разрешение совпадает.
4. Twitch: клип, VOD, live (если фича включена).
5. VK: обычное видео и приватное/возрастное (с cookies вкладки).
6. Fragment-вырезка и скриншот (регресс ключевых фич upstream).
7. Автообновление: подмена версии в нашем `main` → предлагает/ставит обновление (и никогда — с upstream).
