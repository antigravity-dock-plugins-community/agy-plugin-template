import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MANIFEST_PATH = path.join(__dirname, 'agy-plugin.json');
const SETTINGS_PATH = path.join(__dirname, 'settings.json');
const PID_FILE_PATH = path.join(__dirname, 'plugin.pid');

const DEFAULT_SETTINGS = {
  enabled: true,
  pollIntervalMs: 3000,
  note: 'Hello AGY Dock!',
};

function readJsonSafe(filePath, fallback) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function loadManifest() {
  return readJsonSafe(MANIFEST_PATH, { id: 'template.plugin', version: '1.0.0' });
}

function loadSettings() {
  const saved = readJsonSafe(SETTINGS_PATH, {});
  return { ...DEFAULT_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) };
}

function logInfo(msg) {
  console.log(`[${new Date().toISOString()}] [INFO] ${msg}`);
}

function logError(msg) {
  console.error(`[${new Date().toISOString()}] [ERROR] ${msg}`);
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function readLivePid() {
  try {
    const pid = Number(fs.readFileSync(PID_FILE_PATH, 'utf8').trim());
    return isPidAlive(pid) ? pid : 0;
  } catch {
    return 0;
  }
}

function removePidFile() {
  try {
    fs.rmSync(PID_FILE_PATH, { force: true });
  } catch {}
}

function discoverCdpPort() {
  const argIdx = process.argv.indexOf('--cdp-port');
  if (argIdx !== -1 && process.argv[argIdx + 1]) {
    const p = Number(process.argv[argIdx + 1]);
    if (Number.isInteger(p) && p > 0 && p <= 65535) return p;
  }
  const envPort = Number(process.env.CDP_PORT || process.env.ANTIGRAVITY_CDP_PORT || 0);
  if (Number.isInteger(envPort) && envPort > 0 && envPort <= 65535) return envPort;

  const appData = process.env.APPDATA || '';
  if (appData) {
    const portFile = path.join(appData, 'Antigravity', 'DevToolsActivePort');
    try {
      const firstLine = fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0]?.trim();
      const port = Number(firstLine);
      if (Number.isInteger(port) && port > 0 && port <= 65535) return port;
    } catch {}
  }
  return 0;
}

async function fetchCdpTargets(port) {
  if (!port) return [];
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/list`, {
      signal: AbortSignal.timeout(1000),
    });
    if (!res.ok) return [];
    const list = await res.json();
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

async function handleStop() {
  const pid = readLivePid();
  if (!pid || pid === process.pid) {
    removePidFile();
    logInfo('No active plugin daemon found.');
    return;
  }
  try {
    process.kill(pid, 'SIGTERM');
    logInfo(`Sent SIGTERM to plugin daemon (pid=${pid}).`);
  } catch (err) {
    logError(`Failed to stop pid=${pid}: ${err?.message || err}`);
  }
  removePidFile();
}

async function startDaemon() {
  const existingPid = readLivePid();
  if (existingPid && existingPid !== process.pid) {
    logInfo(`Daemon already running (pid=${existingPid}); exiting cleanly.`);
    process.exit(0);
  }

  const manifest = loadManifest();
  fs.writeFileSync(PID_FILE_PATH, `${process.pid}\n`, 'utf8');

  let currentCdpPort = 0;
  let attachedPages = 0;
  let pollTimer = null;
  let healthServer = null;

  const healthPort = (() => {
    try {
      const u = new URL(manifest.healthUrl || 'http://127.0.0.1:12510/health');
      return Number(u.port) || 12510;
    } catch {
      return 12510;
    }
  })();

  healthServer = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify({
          service: manifest.id,
          version: manifest.version || '1.0.0',
          cdpPort: currentCdpPort,
          attachedPages,
        }),
      );
      return;
    }
    res.writeHead(404);
    res.end();
  });

  healthServer.on('error', (err) => {
    logError(`Health server error on port ${healthPort}: ${err?.message || err}`);
  });
  healthServer.listen(healthPort, '127.0.0.1', () => {
    logInfo(`Health endpoint ready at http://127.0.0.1:${healthPort}/health`);
  });

  const tick = async () => {
    const settings = loadSettings();
    if (!settings.enabled) return;

    currentCdpPort = discoverCdpPort();
    if (!currentCdpPort) return;

    const targets = await fetchCdpTargets(currentCdpPort);
    const pages = targets.filter((t) => t?.type === 'page' && t?.webSocketDebuggerUrl);
    attachedPages = pages.length;

    // TODO: Write your core CDP logic here (e.g. connect to page.webSocketDebuggerUrl).
  };

  const initialSettings = loadSettings();
  const intervalMs = Math.max(1000, Number(initialSettings.pollIntervalMs) || 3000);
  await tick();
  pollTimer = setInterval(() => {
    tick().catch((err) => logError(`Tick error: ${err?.message || err}`));
  }, intervalMs);

  const shutdown = () => {
    if (pollTimer) clearInterval(pollTimer);
    removePidFile();
    if (healthServer) {
      healthServer.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 500).unref();
    } else {
      process.exit(0);
    }
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  logInfo(`Started ${manifest.id} v${manifest.version} (pid=${process.pid})`);
}

if (process.argv.includes('--stop')) {
  await handleStop();
} else {
  await startDaemon();
}
