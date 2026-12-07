// Removes the flat dark-grey backdrop from the supplied logo and writes
// transparent PNG / WebP variants plus favicons and an OG image.
import sharp from 'sharp';
import fs from 'node:fs';

const SRC = 'assets-src/logo-source.png';
fs.mkdirSync('public/brand', { recursive: true });

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const idx = (x, y) => (y * W + x) * 4;
const lum = (i) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
const isBgLike = (i) => {
  // Backdrop is a neutral dark grey (~#2C2E30–#454749). Dark navy facets of
  // the P have a clear blue bias, so they are excluded by the channel checks.
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const L = lum(i);
  return L >= 24 && L <= 92 && Math.abs(r - g) <= 7 && b - r >= -4 && b - r <= 9;
};

// 1. Flood fill from every border pixel through background-like pixels.
const bg = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) { stack.push(x, 0, x, H - 1); }
for (let y = 0; y < H; y++) { stack.push(0, y, W - 1, y); }
while (stack.length) {
  const y = stack.pop(), x = stack.pop();
  if (x < 0 || y < 0 || x >= W || y >= H) continue;
  const p = y * W + x;
  if (bg[p] || !isBgLike(p * 4)) continue;
  bg[p] = 1;
  stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
}

// 2. Local background luminance estimate (mean of bg pixels in a window).
const bgL = (x, y) => {
  let s = 0, n = 0;
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const xx = x + dx, yy = y + dy;
    if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
    const p = yy * W + xx;
    if (bg[p]) { s += lum(p * 4); n++; }
  }
  return n ? s / n : 50;
};

// 3. Write alpha: bg → 0, a 3 px band next to bg gets a soft matte, then
//    un-mix the dark backdrop colour out of the edge pixels (no dark fringe).
const out = Buffer.from(data);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const p = y * W + x, i = p * 4;
  if (bg[p]) { out[i + 3] = 0; continue; }
  let near = false;
  for (let dy = -3; dy <= 3 && !near; dy++) for (let dx = -3; dx <= 3; dx++) {
    const xx = x + dx, yy = y + dy;
    if (xx >= 0 && yy >= 0 && xx < W && yy < H && bg[yy * W + xx]) { near = true; break; }
  }
  if (!near) continue;
  const b = bgL(x, y);
  const a = Math.max(0, Math.min(1, (lum(i) - b) / 70));
  out[i + 3] = Math.round(a * 255);
  if (a > 0.02) for (let c = 0; c < 3; c++) {
    out[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - b * (1 - a)) / a)));
  }
}

const keyed = sharp(out, { raw: { width: W, height: H, channels: 4 } }).png();
const trimmedBuf = await keyed.toBuffer();
const trimmed = await sharp(trimmedBuf).trim({ threshold: 1 }).png().toBuffer();
const meta = await sharp(trimmed).metadata();
console.log('shield trimmed size', meta.width, meta.height);

await sharp(trimmed).toFile('public/brand/shield.png');
await sharp(trimmed).resize({ height: 256 }).webp({ quality: 90, alphaQuality: 100 }).toFile('public/brand/shield-256.webp');
await sharp(trimmed).resize({ height: 128 }).webp({ quality: 90, alphaQuality: 100 }).toFile('public/brand/shield-128.webp');
await sharp(trimmed).resize({ height: 64 }).png().toFile('public/brand/shield-64.png');

// Square icon canvas (shield centred with clear space) for favicons / app icons.
const square = async (size, pad, bgColor) => {
  const inner = Math.round(size * (1 - pad * 2));
  const shield = await sharp(trimmed).resize({ width: inner, height: inner, fit: 'inside' }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: bgColor } })
    .composite([{ input: shield, gravity: 'centre' }]).png();
};
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
await (await square(32, 0.02, clear)).toFile('public/favicon-32.png');
await (await square(16, 0, clear)).toFile('public/favicon-16.png');
await (await square(180, 0.12, '#F3F5F9')).toFile('public/apple-touch-icon.png');
await (await square(192, 0.1, '#F3F5F9')).toFile('public/icon-192.png');
await (await square(512, 0.1, '#F3F5F9')).toFile('public/icon-512.png');
await (await square(512, 0.2, '#F3F5F9')).toFile('public/icon-maskable-512.png');

// ICO (PNG-in-ICO) with 32 px image.
const png32 = await (await square(32, 0.02, clear)).toBuffer();
const ico = Buffer.alloc(6 + 16);
ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
ico.writeUInt8(32, 6); ico.writeUInt8(32, 7); ico.writeUInt8(0, 8); ico.writeUInt8(0, 9);
ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12); ico.writeUInt32LE(png32.length, 14); ico.writeUInt32LE(22, 18);
fs.writeFileSync('public/favicon.ico', Buffer.concat([ico, png32]));

// Full lockup (shield + wordmark + tagline) as PNG for OG / social image.
const lockupShield = await sharp(trimmed).resize({ height: 300 }).png().toBuffer();
const ls = await sharp(lockupShield).metadata();
const textSvg = (w, h, dark) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs><linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${dark ? '#F9FBFC' : '#5A6175'}"/><stop offset=".5" stop-color="${dark ? '#D8DADE' : '#0B1430'}"/><stop offset="1" stop-color="${dark ? '#BCBDC6' : '#2A3550'}"/></linearGradient></defs>
  <text x="0" y="78" font-family="Helvetica Neue, Arial, sans-serif" font-size="64" font-weight="500" letter-spacing="2" fill="url(#chrome)">PURPOSE TECH LTD.</text>
  <text x="3" y="132" font-family="Helvetica Neue, Arial, sans-serif" font-size="25" letter-spacing="7" fill="${dark ? '#BCBDC6' : '#4B5368'}">EST. 2026 · TRUSTED · INNOVATIVE</text>
  <rect x="3" y="100" width="56" height="3" rx="1.5" fill="#B8222B"/>
</svg>`);
const og = await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#F3F5F9' } })
  .composite([
    { input: lockupShield, left: 110, top: Math.round((630 - ls.height) / 2) },
    { input: textSvg(800, 150, false), left: 110 + ls.width + 44, top: 245 },
  ]).png().toBuffer();
await sharp(og).toFile('public/og-image.png');
await sharp({ create: { width: 1400, height: 400, channels: 4, background: clear } })
  .composite([
    { input: await sharp(trimmed).resize({ height: 340 }).png().toBuffer(), left: 20, top: 30 },
    { input: textSvg(1000, 150, false), left: 400, top: 130 },
  ]).png().toFile('public/brand/lockup-light-bg.png');

// Report any magenta pixels remaining (should be zero).
const chk = await sharp('public/brand/shield.png').raw().toBuffer({ resolveWithObject: true });
let mag = 0;
for (let i = 0; i < chk.data.length; i += 4) {
  const [r, g, b, a] = [chk.data[i], chk.data[i + 1], chk.data[i + 2], chk.data[i + 3]];
  if (a > 20 && r > 180 && b > 180 && g < 90) mag++;
}
console.log('magenta-ish pixels:', mag);
