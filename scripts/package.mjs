import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT_DIR, 'agy-plugin.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const EXCLUDED_TOP_LEVEL = new Set([
  '.git',
  '.github',
  'dist',
  'node_modules',
  'scripts',
  'test',
  'tests',
]);
const EXCLUDED_FILES = new Set([
  '.gitignore',
  'AI_PROMPT.md',
  'AI_PROMPT.en.md',
  'plugin.pid',
  'settings.json',
]);

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function collectFiles(dir, relBase = '') {
  const out = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (!relBase && EXCLUDED_TOP_LEVEL.has(entry.name)) continue;
    if (EXCLUDED_FILES.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full, rel));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (['.exe', '.dll', '.bat', '.cmd', '.msi', '.vbs', '.hta'].includes(ext)) {
        throw new Error(`Banned binary/script file in package: ${rel}`);
      }
      out.push({ rel, full });
    }
  }
  return out;
}

function buildZipBuffer(files) {
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const { rel, full } of files) {
    const raw = fs.readFileSync(full);
    const compressed = zlib.deflateRawSync(raw);
    const useDeflate = compressed.length < raw.length;
    const method = useDeflate ? 8 : 0;
    const payload = useDeflate ? compressed : raw;
    const crc = crc32(raw);
    const nameBuf = Buffer.from(rel.replace(/\\/g, '/'), 'utf8');

    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt16LE(method, 8);
    lh.writeUInt16LE(0, 10);
    lh.writeUInt16LE(0x5421, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(payload.length, 18);
    lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);
    localChunks.push(lh, nameBuf, payload);

    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(method, 10);
    ch.writeUInt16LE(0, 12);
    ch.writeUInt16LE(0x5421, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(payload.length, 20);
    ch.writeUInt32LE(raw.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt16LE(0, 30);
    ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34);
    ch.writeUInt16LE(0, 36);
    ch.writeUInt32LE(0, 38);
    ch.writeUInt32LE(offset, 42);
    centralChunks.push(ch, nameBuf);

    offset += lh.length + nameBuf.length + payload.length;
  }

  const centralSize = centralChunks.reduce((sum, b) => sum + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, ...centralChunks, eocd]);
}

function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8').replace(/^\uFEFF/, ''));
  const id = String(manifest.id || '').trim();
  const version = String(manifest.version || '').trim().replace(/^v/i, '');

  if (!/^[a-z0-9][a-z0-9._-]{1,63}$/i.test(id) || id.includes('..') || id.endsWith('.')) {
    throw new Error(`Invalid agy-plugin.json id: "${id}"`);
  }
  if (id === 'your-github-username.my-agy-plugin' && !process.argv.includes('--allow-placeholder')) {
    throw new Error('Please replace "your-github-username.my-agy-plugin" in agy-plugin.json before packaging.');
  }
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`Invalid SemVer version in agy-plugin.json: "${version}"`);
  }

  const files = collectFiles(ROOT_DIR);
  const zipBuf = buildZipBuffer(files);
  fs.mkdirSync(DIST_DIR, { recursive: true });
  const zipName = `${id}-v${version}.zip`;
  const zipPath = path.join(DIST_DIR, zipName);
  fs.writeFileSync(zipPath, zipBuf);

  const sha256 = createHash('sha256').update(zipBuf).digest('hex');
  fs.writeFileSync(path.join(DIST_DIR, 'SHA256SUMS.txt'), `${sha256}  ${zipName}\n`, 'utf8');
  console.log(`[OK] Packaged ${zipName} (${zipBuf.length} bytes, sha256=${sha256})`);
}

main();
