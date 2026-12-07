/**
 * Generates tape-reel icon PNGs at 16×16, 48×48, and 128×128 using
 * pure Node.js (no native addons). Uses the PNG spec directly.
 */
import { createWriteStream } from 'fs';
import { deflateSync } from 'zlib';
import { mkdirSync } from 'fs';

mkdirSync('public/icons', { recursive: true });

function writePng(filename, size, drawFn) {
  const data = new Uint8Array(size * size * 4);

  // Draw using the callback
  drawFn(data, size);

  // Build PNG
  const png = buildPng(data, size, size);
  const ws = createWriteStream(filename);
  ws.write(png);
  ws.end();
  console.log(`Written: ${filename}`);
}

function buildPng(rgba, width, height) {
  // PNG signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdr = chunk('IHDR', (() => {
    const b = Buffer.alloc(13);
    b.writeUInt32BE(width, 0);
    b.writeUInt32BE(height, 4);
    b[8] = 8;  // bit depth
    b[9] = 6;  // RGBA
    return b;
  })());

  // IDAT – scanlines, each prefixed with filter byte 0 (none)
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter none
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = y * (1 + width * 4) + 1 + x * 4;
      raw[dst]     = rgba[src];
      raw[dst + 1] = rgba[src + 1];
      raw[dst + 2] = rgba[src + 2];
      raw[dst + 3] = rgba[src + 3];
    }
  }
  const idat = chunk('IDAT', deflateSync(raw, { level: 6 }));

  // IEND
  const iend = chunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdr, idat, iend]);
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBytes = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([typeBytes, data]);
  const crc = crc32(crcBuf);
  const crcOut = Buffer.alloc(4);
  crcOut.writeUInt32BE(crc >>> 0);
  return Buffer.concat([len, typeBytes, data, crcOut]);
}

// CRC-32 table
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Pixel helpers
function setPixel(data, width, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= width || y >= width) return;
  const i = (Math.round(y) * width + Math.round(x)) * 4;
  // Alpha compositing over existing
  const srcA = a / 255;
  const dstA = data[i + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA < 0.001) return;
  data[i]     = Math.round((r * srcA + data[i]     * dstA * (1 - srcA)) / outA);
  data[i + 1] = Math.round((g * srcA + data[i + 1] * dstA * (1 - srcA)) / outA);
  data[i + 2] = Math.round((b * srcA + data[i + 2] * dstA * (1 - srcA)) / outA);
  data[i + 3] = Math.round(outA * 255);
}

function fillCircle(data, width, cx, cy, r, red, green, blue, alpha = 255) {
  const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
  const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist <= r) {
        const aa = Math.max(0, Math.min(1, r - dist + 0.5));
        setPixel(data, width, x, y, red, green, blue, Math.round(aa * alpha));
      }
    }
  }
}

function strokeCircle(data, width, cx, cy, r, sw, red, green, blue, alpha = 255) {
  const inner = r - sw / 2, outer = r + sw / 2;
  const x0 = Math.floor(cx - outer - 1), x1 = Math.ceil(cx + outer + 1);
  const y0 = Math.floor(cy - outer - 1), y1 = Math.ceil(cy + outer + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      let aa = 0;
      if (dist >= inner && dist <= outer) {
        aa = 1;
      } else if (dist < inner) {
        aa = Math.max(0, 1 - (inner - dist));
      } else {
        aa = Math.max(0, 1 - (dist - outer));
      }
      if (aa > 0) setPixel(data, width, x, y, red, green, blue, Math.round(aa * alpha));
    }
  }
}

// Draw a tape reel icon
function drawTapeReel(data, size) {
  const cx = size / 2;
  const cy = size / 2;
  const scale = size / 24; // design at 24x24

  // Dark background circle
  fillCircle(data, size, cx, cy, cx - 0.5, 26, 26, 26, 255);

  // Outer ring stroke
  strokeCircle(data, size, cx, cy, (10 * scale) - scale * 0.5, 1.5 * scale, 96, 165, 250, 220);

  // Three spokes / hub holes (like a tape reel)
  const spokeR = 2.0 * scale;
  const spokeOffR = 3.8 * scale;

  for (let i = 0; i < 3; i++) {
    const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2;
    const sx = cx + Math.cos(angle) * spokeOffR;
    const sy = cy + Math.sin(angle) * spokeOffR;
    // spoke hole: dark fill with blue outline
    fillCircle(data, size, sx, sy, spokeR, 20, 20, 20, 255);
    strokeCircle(data, size, sx, sy, spokeR, 0.8 * scale, 96, 165, 250, 190);
  }

  // Center hub
  fillCircle(data, size, cx, cy, 1.8 * scale, 96, 165, 250, 230);
}

writePng('public/icons/icon16.png',  16,  drawTapeReel);
writePng('public/icons/icon48.png',  48,  drawTapeReel);
writePng('public/icons/icon128.png', 128, drawTapeReel);
