#!/usr/bin/env node
/**
 * FORK: builds <Brand>_Setup.zip (upstream package.bat equivalent, brand-aware and CI-friendly).
 * Archive layout:
 *   <Brand>/extension/*
 *   <Brand>/native_host/{host.js,config.js,register.js,ext_key.json,save_dialog.ps1}
 *   <Brand>/{install.bat,uninstall.bat,update_ytdlp.bat,README.txt,LICENSE}
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const cfg = require('../fork.config.json');
const ROOT = path.resolve(__dirname, '..');
const zipName = `${cfg.packageBase}_Setup.zip`;
const zipPath = path.join(ROOT, zipName);

function copyFile(src, dest) {
  if (!fs.existsSync(src)) throw new Error(`Missing file: ${path.relative(ROOT, src)}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyDir(src, dest, skipNames = new Set()) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (skipNames.has(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d, skipNames);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (res.error) throw res.error;
  if (res.status !== 0) throw new Error(`${cmd} exited with code ${res.status}`);
}

function main() {
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-package-'));
  const appDir = path.join(staging, cfg.packageBase);
  try {
    copyDir(path.join(ROOT, 'extension'), path.join(appDir, 'extension'), new Set(['icon-512.png']));
    for (const f of ['host.js', 'config.js', 'register.js', 'ext_key.json', 'save_dialog.ps1']) {
      copyFile(path.join(ROOT, 'native_host', f), path.join(appDir, 'native_host', f));
    }
    for (const f of ['install.bat', 'uninstall.bat', 'update_ytdlp.bat', 'README.txt', 'LICENSE']) {
      copyFile(path.join(ROOT, f), path.join(appDir, f));
    }
    if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
    if (process.platform === 'win32') {
      const ps = `Compress-Archive -Path '${appDir.replace(/'/g, "''")}' -DestinationPath '${zipPath.replace(/'/g, "''")}' -Force`;
      run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', ps]);
    } else {
      run('zip', ['-r', '-q', zipPath, cfg.packageBase], { cwd: staging });
    }
    const size = fs.statSync(zipPath).size;
    console.log(`[package] Created ${zipName} (${(size / 1024).toFixed(1)} KB) — ${cfg.brand} v${cfg.version} (upstream ${cfg.upstreamVersion})`);
  } finally {
    try { fs.rmSync(staging, { recursive: true, force: true }); } catch (_) {}
  }
}

try {
  main();
} catch (err) {
  console.error(`[package] ERROR: ${err.message}`);
  process.exit(1);
}
