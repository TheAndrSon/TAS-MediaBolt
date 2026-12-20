// FORK: guard rails for the TAS MediaBolt fork (run: node --test tests)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(read(rel));
const { syncAll, extensionIdFromKeyBase64 } = require('../scripts/sync-config.js');

const cfg = readJson('fork.config.json');
const key = readJson('native_host/ext_key.json');
const manifest = readJson('extension/manifest.json');

test('generated files are in sync with fork.config.json', () => {
  const res = syncAll({ check: true, silent: true });
  assert.equal(res.ok, true, `run "node scripts/sync-config.js" — drift in: ${res.drift.join(', ')}`);
});

test('version scheme: <upstreamVersion>.<our build>', () => {
  assert.match(cfg.version, /^\d+\.\d+\.\d+\.\d+$/);
  assert.ok(cfg.version.startsWith(`${cfg.upstreamVersion}.`), `${cfg.version} must start with ${cfg.upstreamVersion}.`);
  assert.equal(manifest.version, cfg.version);
});

test('manifest identity matches fork config and our own RSA key', () => {
  assert.match(cfg.packageBase, /^[A-Za-z0-9_-]+$/);
  assert.equal(manifest.name, cfg.brand);
  assert.ok(manifest.description.length <= 132, `manifest description is ${manifest.description.length} chars (Chrome limit 132)`);
  assert.equal(manifest.description, cfg.description);
  assert.equal(manifest.action.default_title, cfg.hotkeyTitle);
  assert.equal(manifest.key, key.keyBase64);
  assert.equal(extensionIdFromKeyBase64(key.keyBase64), key.extId);
  // must never reuse the upstream HellDownloader extension ID
  assert.notEqual(key.extId, 'ldaapocpnahcghkpfbdokiphpbicaonk');
  assert.equal(manifest.content_scripts[1].js.join(','), 'config.js,content.js');
  assert.equal(manifest.content_scripts[1].css.join(','), 'content.css,themes.css');
});

test('native host name and updater repo are ours', () => {
  const hostCfg = read('native_host/config.js');
  assert.match(hostCfg, new RegExp(`"hostName": "${cfg.hostName.replace(/\./g, '\\.')}"`));
  assert.match(hostCfg, new RegExp(`"repo": "${cfg.repo.replace('/', '\\/')}"`));
  const hostJs = read('native_host/host.js');
  assert.match(hostJs, /const GITHUB_REPO = CFG\.repo;/);
  assert.match(hostJs, /const CFG = require\('\.\/config\.js'\);/);
  const bg = read('extension/background.js');
  assert.match(bg, /const HOST_NAME = globalThis\.MB_CONFIG\.hostName;/);
});

test('no upstream identity / feedback webhook leftovers in runtime code', () => {
  const files = [
    'extension/background.js', 'extension/content.js', 'extension/unclose_shadow.js', 'extension/manifest.json',
    'native_host/host.js', 'native_host/register.js', 'native_host/save_dialog.ps1',
    'install.bat', 'uninstall.bat', 'package.bat', 'update_ytdlp.bat'
  ];
  const forbidden = [
    'ArkadyYum', 'vibecoding', 'DevilDownload', 'donationalerts', 'yumarkady',
    'FEEDBACK_WEBHOOK', 'send_feedback', 'SEND_FEEDBACK', 'script.google.com', 'api.telegram.org',
    'com.mediabolt', 'Public\\MediaBolt', 'LocalAppData\\MediaBolt', 'TheAndrSon/HellDownloader'
  ];
  for (const rel of files) {
    const text = read(rel);
    for (const bad of forbidden) {
      assert.equal(text.includes(bad), false, `${rel} still contains upstream leftover "${bad}"`);
    }
  }
  assert.equal(fs.existsSync(path.join(ROOT, 'extension', 'themes.css')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'extension', 'config.js')), true);
});

test('all runtime JS files pass node --check', () => {
  const jsFiles = [
    'extension/background.js', 'extension/config.js', 'extension/content.js', 'extension/unclose_shadow.js',
    'native_host/config.js', 'native_host/host.js', 'native_host/register.js',
    'scripts/sync-config.js', 'scripts/package.js'
  ];
  for (const rel of jsFiles) {
    const res = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
    assert.equal(res.status, 0, `${rel}: ${res.stderr}`);
  }
});

test('themes: config tokens present in content.js and themes.css', () => {
  const content = read('extension/content.js');
  const css = read('extension/themes.css');
  assert.match(content, /function applyTheme\(theme\)/);
  assert.match(content, /data-vc-theme/);
  assert.match(content, /id="vc-theme-select"/);
  for (const theme of cfg.themes) {
    assert.ok(css.includes(`html[data-vc-theme="${theme}"]`), `themes.css missing tokens for "${theme}"`);
  }
  assert.ok(css.includes('--dl-grad') && css.includes('--bg:'), 'themes.css tokens missing');
  // the default theme must be listed
  assert.ok(cfg.themes.includes(cfg.defaultTheme));
});
