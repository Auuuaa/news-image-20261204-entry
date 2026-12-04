// THE WORLD TODAY — Friday 4 December 2026.
// A code-drawn newspaper front page summing up the day's world news.
// Node 22+ standard library only. No network, no child processes, no files
// read at run time: every story is hard-coded below from the day's reporting,
// and the picture is drawn pixel by pixel into a buffer, then encoded as PNG.
//
// Run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program writes exactly one file, /output/entry.png (or the directory
// named by MAKEFUN_OUTPUT_DIR), 1024x1024, deterministic byte for byte.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------------------
// Pixel buffer: plain RGB, paper white, drawn with tiny helpers.
// ---------------------------------------------------------------------------

const PAPER: [number, number, number] = [247, 242, 231];
const INK: [number, number, number] = [17, 17, 17];
const RED: [number, number, number] = [163, 18, 18];
const BLUE: [number, number, number] = [26, 58, 107];
const GREY: [number, number, number] = [90, 88, 82];

type RGB = [number, number, number];

const buf = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  buf[i * 3] = PAPER[0];
  buf[i * 3 + 1] = PAPER[1];
  buf[i * 3 + 2] = PAPER[2];
}

function px(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w);
  const y1 = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    let i = (yy * W + x0) * 3;
    for (let xx = x0; xx < x1; xx++) {
      buf[i] = c[0];
      buf[i + 1] = c[1];
      buf[i + 2] = c[2];
      i += 3;
    }
  }
}

function hline(x: number, y: number, w: number, c: RGB, t = 1): void {
  fillRect(x, y, w, t, c);
}

function vline(x: number, y: number, h: number, c: RGB, t = 1): void {
  fillRect(x, y, t, h, c);
}

function disc(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) px(cx + x, cy + y, c);
    }
  }
}

function ring(cx: number, cy: number, r: number, c: RGB, t = 2): void {
  for (let a = 0; a < 360; a += 1) {
    const rad = (a * Math.PI) / 180;
    for (let k = 0; k < t; k++) {
      px(Math.round(cx + (r - k) * Math.cos(rad)), Math.round(cy + (r - k) * Math.sin(rad)), c);
    }
  }
}

// ---------------------------------------------------------------------------
// 5x7 bitmap font, uppercase only. Each glyph is 7 rows of 5 cells.
// ---------------------------------------------------------------------------

const FONT: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.....', '.##..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.#...'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '/': ['....#', '....#', '...#.', '...#.', '..#..', '.#...', '#....'],
  '&': ['.##..', '#..#.', '#..#.', '.#...', '#.#.#', '#..#.', '.##.#'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.#.#', '#..##'],
  $: ['..#..', '.####', '#.#.#', '.###.', '..#.#', '####.', '..#..'],
  '"': ['.#.#.', '.#.#.', '.#.#.', '.....', '.....', '.....', '.....'],
  '+': ['.....', '..#..', '..#..', '.###.', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '.###.', '.....', '.###.', '.....', '.....'],
  '*': ['.....', '.#.#.', '..#..', '.###.', '..#..', '.#.#.', '.....'],
  _: ['.....', '.....', '.....', '.....', '.....', '.....', '#####'],
};

const CHAR_W = 6; // 5 pixels of glyph + 1 of spacing, times the scale.

function textWidth(s: string, scale: number): number {
  return s.length * CHAR_W * scale - scale;
}

function drawChar(ch: string, x: number, y: number, scale: number, c: RGB): void {
  const g = FONT[ch] ?? FONT[' '];
  for (let r = 0; r < 7; r++) {
    const row = g[r]!;
    for (let col = 0; col < 5; col++) {
      if (row[col] === '#') fillRect(x + col * scale, y + r * scale, scale, scale, c);
    }
  }
}

function drawText(s: string, x: number, y: number, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    drawChar(ch, cx, y, scale, c);
    cx += CHAR_W * scale;
  }
}

function drawTextBold(s: string, x: number, y: number, scale: number, c: RGB): void {
  drawText(s, x, y, scale, c);
  drawText(s, x + 1, y, scale, c);
}

function drawTextCentered(s: string, cx: number, y: number, scale: number, c: RGB): void {
  drawText(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
}

// Word-wrap a string into lines of at most `maxChars` characters.
function wrap(s: string, maxChars: number): string[] {
  const words = s.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (cur === '') cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}

// Draw wrapped text; returns the y just below the last line.
function drawWrapped(s: string, x: number, y: number, scale: number, c: RGB, maxChars: number, bold = false): number {
  const lines = wrap(s, maxChars);
  const lh = 9 * scale;
  lines.forEach((ln, i) => {
    if (bold) drawTextBold(ln, x, y + i * lh, scale, c);
    else drawText(ln, x, y + i * lh, scale, c);
  });
  return y + lines.length * lh;
}

// ---------------------------------------------------------------------------
// Minimal PNG encoder: 8-bit RGB, filter 0, one IDAT chunk. Deterministic.
// ---------------------------------------------------------------------------

const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}

function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crcIn = new Uint8Array(4 + data.length);
  crcIn.set(out.subarray(4, 8 + data.length));
  dv.setUint32(8 + data.length, crc32(crcIn));
  return out;
}

function encodePng(): Buffer {
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(buf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W);
  dv.setUint32(4, H);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const idat = deflateSync(raw, { level: 6 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))]);
}

// ---------------------------------------------------------------------------
// The day's news — Friday 4 December 2026, as reported that day.
// Lead: Kyiv's day of mourning after the third straight day of daytime
// strikes; a missile hit the roof of the Oazis mall in Obolon, killing
// four people (a fifth died elsewhere that morning) and wounding dozens.
// ---------------------------------------------------------------------------

const LEAD_HEAD = 'KYIV MOURNS';
const LEAD_KICKER = 'UKRAINE  -  DAY OF MOURNING';
const LEAD_TEXT =
  'Kyiv falls silent on Friday as flags fly at half-mast for the victims of three days of daytime strikes. A missile hit the roof of the Oazis shopping mall in Obolon, killing four people and wounding dozens, hours after an all-clear. The National Opera lost its double-bass player, 80, in the barrage a day earlier.';

type Story = { head: string; body: string };

const STORIES: Story[] = [
  { head: 'UAE QUITS SUDAN QUAD', body: 'Abu Dhabi quits the group working to end the war.' },
  { head: 'UN SEEKS $2.8BN TO FEED AFRICA', body: 'UN chief seeks $2.8bn as famine threatens the Horn.' },
  { head: 'INDIA PASSES WOMEN\'S BILL', body: 'Parliament clears women\'s reservation bills 177-65.' },
  { head: 'QUAKE HITS TURKEY', body: 'A magnitude 5.5 earthquake strikes Corum province.' },
  { head: 'GUKESH DRAWS GAME SEVEN', body: 'Gukesh holds Sindarov at the World Chess Championship.' },
  { head: 'NVIDIA GRILLED IN SENATE', body: 'Huang grilled in Senate as DOJ subpoenas Nvidia.' },
  { head: 'RECORD EL NINO TO PEAK', body: 'UN: strongest El Nino on record peaks in Dec-Jan.' },
  { head: 'NORWAY OUSTS NOBEL CHIEF', body: 'Parliament ousts the Nobel Peace Prize chief.' },
  { head: 'KIM ENDS CHINA VISIT', body: 'Kim ends his China trip after meeting Xi Jinping.' },
  { head: 'GAZA STORM KILLS CHILD', body: 'Child dies as rain floods shelters of 5,000 families.' },
  { head: 'HASINA PLANS HER RETURN', body: 'Ex-PM plans return to Bangladesh around Dec 16.' },
  { head: 'BAD BUNNY TOPS SPOTIFY', body: 'The star leads 2026 streaming with 20 billion plays.' },
];

type Strip = { head: string; body: string };

const STRIP: Strip[] = [
  { head: 'CUBE SOLVED IN 0.08 SEC', body: 'Robot sets a world record.' },
  { head: 'CHINA SETS HUMANOID RULES', body: 'Rules stop robot deception.' },
  { head: 'FORT HOOD EXECUTION SET', body: 'Army sets Dec 5 date.' },
];

// ---------------------------------------------------------------------------
// Lead illustration: Kyiv skyline at dusk, smoke over the mall, a flag at
// half-mast. Drawn with rectangles, discs and triangles only.
// ---------------------------------------------------------------------------

const SKY: RGB = [43, 58, 85];
const SKYLINE: RGB = [24, 32, 48];
const FIRE: RGB = [232, 106, 28];
const FIRE2: RGB = [245, 179, 1];
const SMOKE: RGB = [138, 138, 138];
const SMOKE2: RGB = [168, 168, 160];

function drawIllustration(x: number, y: number, w: number, h: number): void {
  fillRect(x, y, w, h, SKY);
  // Distant glow on the horizon.
  fillRect(x, y + h - 46, w, 46, [58, 70, 96]);
  // Skyline silhouettes.
  const tops = [0.42, 0.3, 0.52, 0.36, 0.58, 0.28, 0.48, 0.38, 0.55, 0.33, 0.46, 0.4];
  const bw = Math.floor(w / tops.length);
  for (let i = 0; i < tops.length; i++) {
    const bh = Math.floor(h * tops[i]!);
    fillRect(x + i * bw + 2, y + h - 40 - bh, bw - 4, bh + 40, SKYLINE);
  }
  // The mall: a low wide block left of centre, roof struck.
  const mx = x + Math.floor(w * 0.30);
  const mw = Math.floor(w * 0.34);
  const my = y + h - 96;
  fillRect(mx, my, mw, 56, [16, 22, 34]);
  fillRect(mx + 8, my + 10, mw - 16, 8, [210, 170, 60]);
  // Fire burst above the roof.
  const fx = mx + Math.floor(mw / 2);
  const fy = my - 26;
  for (let a = 0; a < 12; a++) {
    const ang = (a * Math.PI) / 6;
    const len = a % 2 === 0 ? 44 : 26;
    const x2 = Math.round(fx + len * Math.cos(ang));
    const y2 = Math.round(fy + len * Math.sin(ang) * 0.8);
    const steps = 24;
    for (let s = 0; s <= steps; s++) {
      px(Math.round(fx + ((x2 - fx) * s) / steps), Math.round(fy + ((y2 - fy) * s) / steps), a % 2 === 0 ? FIRE : FIRE2);
      px(Math.round(fx + ((x2 - fx) * s) / steps) + 1, Math.round(fy + ((y2 - fy) * s) / steps), a % 2 === 0 ? FIRE : FIRE2);
    }
  }
  disc(fx, fy, 20, FIRE2);
  disc(fx, fy, 11, FIRE);
  // Smoke rising and drifting right, kept inside the frame.
  disc(fx + 44, fy - 30, 16, SMOKE);
  disc(fx + 72, fy - 44, 20, SMOKE2);
  disc(fx + 104, fy - 56, 22, SMOKE);
  disc(fx + 138, fy - 64, 18, SMOKE2);
  // Flag at half-mast on the right.
  const px0 = x + w - 46;
  vline(px0, y + 26, 150, INK, 3);
  fillRect(px0 + 3, y + 78, 34, 20, [40, 90, 170]);
  fillRect(px0 + 3, y + 78, 34, 10, [245, 245, 245]);
  // Caption bar.
  fillRect(x, y + h - 24, w, 24, INK);
  drawText('THE OAZIS MALL IN OBOLON, AFTER THE STRIKE  -  KYIV, 3 DECEMBER', x + 10, y + h - 17, 1, [240, 240, 235]);
}

// ---------------------------------------------------------------------------
// Front page layout.
// ---------------------------------------------------------------------------

const MX = 28; // side margin
const CW = W - 2 * MX; // content width

function drawMasthead(): void {
  hline(MX, 22, CW, INK, 3);
  // Small globe mark at the left of the masthead.
  const gx = MX + 34;
  const gy = 78;
  ring(gx, gy, 26, BLUE, 3);
  for (let k = -1; k <= 1; k++) {
    for (let a = 0; a < 360; a += 3) {
      const rad = (a * Math.PI) / 180;
      px(Math.round(gx + 26 * Math.cos(rad) * 0.45 * (k === 0 ? 1 : 0.6) + k * 8), Math.round(gy + 26 * Math.sin(rad)), BLUE);
    }
  }
  hline(gx - 26, gy, 52, BLUE, 2);
  drawTextCentered('THE WORLD TODAY', MX + 60 + (CW - 60) / 2, 44, 10, INK);
  drawTextCentered('THE WORLD IN ONE PAGE', W / 2, 128, 2, GREY);
  hline(MX, 152, CW, INK, 2);
  hline(MX, 157, CW, INK, 5);
  drawText('FRIDAY, 4 DECEMBER 2026', MX, 168, 2, INK);
  drawTextCentered('16 STORIES WORLDWIDE', W / 2, 168, 2, RED);
  drawText('PRICE: ONE DAY', W - MX - textWidth('PRICE: ONE DAY', 2), 168, 2, INK);
}

function drawLead(): void {
  const y0 = 192;
  drawText(LEAD_KICKER, MX, y0, 2, RED);
  drawTextBold(LEAD_HEAD, MX, y0 + 22, 8, INK);
  drawWrapped(
    'Friday is a day of mourning in Kyiv after a missile hit a shopping mall in a third straight day of daytime attacks.',
    MX, y0 + 84, 2, INK, 78,
  );
  const iy = y0 + 128;
  const ih = 210;
  drawIllustration(MX, iy, 560, ih);
  const tx = MX + 584;
  const tw = W - MX - tx;
  drawWrapped(LEAD_TEXT, tx, iy, 2, INK, Math.floor(tw / 12));
  hline(MX, iy + ih + 14, CW, INK, 2);
}

function drawGrid(): void {
  const y0 = 558;
  drawText('ALSO TODAY', MX, y0, 2, BLUE);
  hline(MX, y0 + 18, CW, INK, 1);
  const colW = 312;
  const gap = 16;
  const rowH = 78;
  const gy = y0 + 30;
  STORIES.forEach((s, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = MX + col * (colW + gap);
    const y = gy + row * rowH;
    const headLines = wrap(s.head, 26);
    headLines.slice(0, 2).forEach((ln, k) => drawTextBold(ln, x, y + k * 18, 2, INK));
    const by = y + headLines.slice(0, 2).length * 18 + 4;
    drawWrapped(s.body, x, by, 2, GREY, 26);
    if (row < 3) hline(x, y + rowH - 2, colW, [200, 196, 186], 1);
  });
}

function drawStrip(): void {
  const y0 = 912;
  hline(MX, y0, CW, INK, 2);
  drawText('SPORT  -  CULTURE  -  TECH', MX, y0 + 10, 2, BLUE);
  const colW = 312;
  const gap = 16;
  STRIP.forEach((s, i) => {
    const x = MX + i * (colW + gap);
    const y = y0 + 32;
    drawTextBold(s.head, x, y, 2, INK);
    drawText(s.body, x, y + 22, 2, GREY);
  });
  hline(MX, 994, CW, INK, 3);
  drawTextCentered('THE WORLD TODAY  -  FRIDAY 4 DECEMBER 2026  -  SUMMED UP IN ONE IMAGE', W / 2, 1004, 1, GREY);
}

// ---------------------------------------------------------------------------
// Entry point: draw, encode, write only to the output directory.
// ---------------------------------------------------------------------------

function main(): void {
  drawMasthead();
  drawLead();
  drawGrid();
  drawStrip();
  const png = encodePng();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'entry.png'), png);
}

main();
