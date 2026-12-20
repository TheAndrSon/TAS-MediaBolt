============================================================
  TAS MediaBolt — Video & Audio Downloader with in-player panel
  (fork of HellDownloader, MIT)
============================================================

SUPPORTED OS & BROWSERS:
- Windows 10 / Windows 11 (x64)
- Works in ALL Chromium browsers:
  Google Chrome, Microsoft Edge, Yandex Browser, Brave, Opera / Opera GX, Vivaldi

INSTALLATION (1 minute, zero manual dependencies):
1. Double-click "install.bat".
   - It automatically checks for (and downloads if missing) portable Node.js, yt-dlp, and FFmpeg into C:\Users\Public\TASMediaBolt\bin.
   - It registers the local Native Host (com.tasmediabolt.downloader) for Chrome, Edge, Yandex Browser, Brave, Opera, and Vivaldi.
2. Open your browser and go to:
   chrome://extensions/
3. Turn ON "Developer mode" in the top-right corner.
4. Click "Load unpacked" and select:
   C:\Users\Public\TASMediaBolt\extension

USAGE:
- Open a webpage with a video player (YouTube, Shorts, Twitch, VK Video, and 1800+ other sites).
- Press Shift+F8 (or click the TAS MediaBolt icon in the browser toolbar).
- Choose "Full", "Fragment" or "Shot".
- For live streams the main button turns into "Record LIVE": recording continues until you press "Stop recording" (or the stream ends).
- In the gear menu pick a theme: Ember, Ocean, Violet, Plastic (glossy) or Construction (hazard yellow).
- Files are saved as "Uploader - Title [YYYY-MM-DD]_[quality].ext" when the site provides metadata.

PRIVACY:
- No telemetry, no bug-report webhooks, no third-party analytics.
- Auto-update only pulls from our repository: https://github.com/TheAndrSon/TAS-MediaBolt

UNINSTALLATION:
- Run "uninstall.bat" and remove the extension from chrome://extensions/.
============================================================
