// Generates the clay-style placeholder renders (white / silver / sapphire,
// tiny red details) as standalone SVG files in public/art/.
// Every file is named "placeholder-*.svg" so it is obvious which images the
// owner should swap for real 3D renders later.
import fs from 'node:fs';

const OUT = 'public/art';
fs.mkdirSync(OUT, { recursive: true });

const C = {
  white: ['#FFFFFF', '#F4F6FA', '#DADFE8'],
  silver: ['#F6F8FB', '#D8DADE', '#A9AEBA'],
  sapphire: ['#4C70C9', '#254490', '#101F41'],
  deep: ['#3356AA', '#182F70', '#0B1430'],
  ice: ['#FFFFFF', '#E8EEFC', '#C5D0EA'],
  red: ['#E0525A', '#B8222B', '#7A1218'],
};

let uid = 0;
const id = (p) => `${p}${++uid}`;

/** Standard defs shared by every illustration. */
const defs = () => {
  let d = `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="softer" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
<filter id="blur4" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="blur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>`;
  for (const [k, [a, b, c]] of Object.entries(C)) {
    d += `<linearGradient id="h-${k}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    d += `<linearGradient id="v-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    d += `<radialGradient id="r-${k}" cx=".34" cy=".3" r=".78"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  }
  return d;
};

const svg = (w, h, bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<defs>${defs()}
<radialGradient id="bg" cx=".42" cy=".36" r=".9"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></radialGradient></defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/>
${body}
</svg>`;

const shadow = (cx, cy, rx, ry, o = 0.28) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0B1430" opacity="${o}" filter="url(#soft)"/>`;

/** Vertical capsule / pill with a soft side highlight. */
const capsule = (x, y, w, h, tone = 'white', dir = 'h') => {
  const r = Math.min(w, h) / 2;
  return `<g>${shadow(x + w / 2 + 10, y + h - 4, w * 0.55, Math.max(10, w * 0.14), 0.22)}
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${dir}-${tone})"/>
<rect x="${x + w * 0.16}" y="${y + r * 0.5}" width="${w * 0.16}" height="${Math.max(0, h - r * 1.2)}" rx="${w * 0.08}" fill="#fff" opacity=".55" filter="url(#blur4)"/></g>`;
};

/** Rounded block with top light. */
const block = (x, y, w, h, r, tone = 'white') =>
  `<g>${shadow(x + w / 2 + 14, y + h, w * 0.5, 16, 0.22)}
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#v-${tone})"/>
<rect x="${x + 6}" y="${y + 4}" width="${w - 12}" height="${h * 0.32}" rx="${r * 0.8}" fill="#fff" opacity=".45" filter="url(#blur4)"/></g>`;

const sphere = (cx, cy, r, tone = 'white') =>
  `<g>${shadow(cx + r * 0.25, cy + r * 0.92, r * 0.95, r * 0.22, 0.25)}
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#r-${tone})"/>
<ellipse cx="${cx - r * 0.36}" cy="${cy - r * 0.4}" rx="${r * 0.28}" ry="${r * 0.18}" fill="#fff" opacity=".6" filter="url(#blur4)"/></g>`;

/** Small sapphire dashboard drawn on a screen rectangle. */
const dashboard = (x, y, w, h, r) => {
  const gid = id('scr');
  const bars = [0.45, 0.7, 0.55, 0.85, 0.62, 0.92]
    .map((v, i) => {
      const bw = w * 0.07, gap = w * 0.045, bx = x + w * 0.1 + i * (bw + gap), bh = h * 0.42 * v;
      return `<rect x="${bx}" y="${y + h * 0.84 - bh}" width="${bw}" height="${bh}" rx="${bw / 2}" fill="#fff" opacity="${0.55 + i * 0.07}"/>`;
    }).join('');
  return `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3356AA"/><stop offset=".6" stop-color="#182F70"/><stop offset="1" stop-color="#101F41"/></linearGradient>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${gid})"/>
<rect x="${x + w * 0.1}" y="${y + h * 0.12}" width="${w * 0.34}" height="${h * 0.06}" rx="${h * 0.03}" fill="#fff" opacity=".85"/>
<rect x="${x + w * 0.1}" y="${y + h * 0.22}" width="${w * 0.2}" height="${h * 0.04}" rx="${h * 0.02}" fill="#fff" opacity=".45"/>
<circle cx="${x + w * 0.8}" cy="${y + h * 0.2}" r="${Math.min(w, h) * 0.08}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="${Math.min(w, h) * 0.025}"/>
<circle cx="${x + w * 0.8}" cy="${y + h * 0.2}" r="${Math.min(w, h) * 0.08}" fill="none" stroke="#B8222B" stroke-width="${Math.min(w, h) * 0.025}" stroke-dasharray="${Math.min(w, h) * 0.12} 999" transform="rotate(-90 ${x + w * 0.8} ${y + h * 0.2})"/>
${bars}`;
};

/** Tablet / phone body with a sapphire screen. */
const device = (x, y, w, h, r, { tone = 'silver', bezel = 0.06, rotate = 0 } = {}) => {
  const b = Math.min(w, h) * bezel;
  return `<g transform="rotate(${rotate} ${x + w / 2} ${y + h / 2})">${shadow(x + w / 2 + 18, y + h + 6, w * 0.5, 18, 0.26)}
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#h-${tone})"/>
<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="${r - 2}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
${dashboard(x + b, y + b, w - 2 * b, h - 2 * b, Math.max(4, r - b))}
<rect x="${x + b}" y="${y + b}" width="${(w - 2 * b) * 0.5}" height="${h - 2 * b}" rx="${Math.max(4, r - b)}" fill="#fff" opacity=".06"/></g>`;
};

const files = {};

// ---------- Hero tile: tablet with sapphire dashboard (ratio ~0.9) ----------
files['placeholder-hero-tablet.svg'] = svg(448, 500, ['#FFFFFF', '#E3E8F2'], `
${sphere(330, 120, 46, 'white')}
${device(70, 120, 300, 230, 26, { rotate: -8 })}
${block(110, 380, 220, 54, 27, 'white')}
<circle cx="296" cy="407" r="7" fill="#B8222B"/>`);

// ---------- Card 1: white + silver modules with a dashboard screen ----------
files['placeholder-card-erp.svg'] = svg(636, 600, ['#FFFFFF', '#E8EEFC'], `
${block(70, 300, 210, 210, 46, 'white')}
${block(300, 360, 150, 150, 36, 'silver')}
${device(170, 120, 330, 230, 26, { rotate: -4 })}
${sphere(520, 440, 52, 'white')}
${capsule(470, 210, 46, 140, 'sapphire')}
<circle cx="250" cy="405" r="9" fill="#B8222B"/>`);

// ---------- Card 2: handset + tablet with sapphire screens, round puck ----------
files['placeholder-card-mobile.svg'] = svg(636, 600, ['#FFFFFF', '#E3E8F2'], `
${device(250, 110, 300, 380, 34, { tone: 'white', rotate: 6 })}
${device(110, 200, 150, 300, 30, { tone: 'silver', bezel: 0.08, rotate: -6 })}
<g>${shadow(480, 520, 90, 18, 0.25)}<ellipse cx="460" cy="500" rx="90" ry="34" fill="url(#v-silver)"/><ellipse cx="460" cy="488" rx="90" ry="32" fill="url(#r-white)"/><circle cx="460" cy="488" r="9" fill="#B8222B"/></g>`);

// ---------- Card 3: glossy sapphire + silver capsule pillars on #E3E8F2 ----------
{
  const pillars = [
    [70, 250, 'silver'], [150, 170, 'sapphire'], [230, 120, 'deep'], [310, 200, 'silver'],
    [390, 140, 'sapphire'], [470, 230, 'white'],
  ].map(([x, y, t]) => capsule(x, y, 70, 560 - y - 60, t)).join('');
  files['placeholder-card-custom.svg'] = svg(636, 600, ['#EEF1F6', '#E3E8F2'], `${pillars}
<circle cx="539" cy="${230 + 30}" r="8" fill="#B8222B"/>`);
}

// ---------- Gallery 1: Gym — ribbed white wave relief (ratio 2.32) ----------
{
  let ribs = '';
  for (let i = 0; i < 9; i++) {
    const y = 80 + i * 30;
    ribs += `<path d="M -20 ${y + 40} C 200 ${y - 60}, 420 ${y + 120}, 620 ${y} S 900 ${y - 30}, 960 ${y + 30}" fill="none" stroke="#0B1430" stroke-opacity=".10" stroke-width="22" filter="url(#blur4)" transform="translate(6 10)"/>
<path d="M -20 ${y + 40} C 200 ${y - 60}, 420 ${y + 120}, 620 ${y} S 900 ${y - 30}, 960 ${y + 30}" fill="none" stroke="url(#v-white)" stroke-width="22" stroke-linecap="round"/>`;
  }
  files['placeholder-gym.svg'] = svg(928, 400, ['#FFFFFF', '#E8EEFC'], `${ribs}
${capsule(700, 150, 38, 130, 'sapphire')}<circle cx="719" cy="168" r="6" fill="#B8222B"/>`);
}

// ---------- Gallery 2: Cafe — white device with sapphire halftone dots ----------
{
  let dots = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 11; c++) {
    const x = 250 + c * 28, y = 190 + r * 28;
    const d = Math.hypot(c - 8, r - 1.5);
    const rad = Math.max(0, 10 - d * 1.15);
    if (rad > 0.8) dots += `<circle cx="${x}" cy="${y}" r="${rad.toFixed(1)}" fill="#254490" opacity="${(0.4 + rad / 16).toFixed(2)}"/>`;
  }
  files['placeholder-cafe.svg'] = svg(786, 600, ['#FFFFFF', '#E3E8F2'], `
${block(200, 140, 400, 330, 60, 'white')}${dots}
${sphere(620, 470, 56, 'silver')}
<rect x="250" y="420" width="90" height="16" rx="8" fill="#D8DADE"/>`);
}

// ---------- Gallery 3: Restaurant — grey device with sapphire ports + ripple ring ----------
files['placeholder-restaurant.svg'] = svg(745, 500, ['#FFFFFF', '#E8EEFC'], `
${[150, 120, 90].map((r, i) => `<circle cx="540" cy="250" r="${r}" fill="none" stroke="url(#v-white)" stroke-width="18" opacity="${0.6 + i * 0.15}"/>`).join('')}
${block(110, 140, 330, 230, 44, 'silver')}
${[0, 1, 2].map((i) => `<rect x="${150 + i * 70}" y="290" width="46" height="34" rx="12" fill="url(#v-sapphire)"/>`).join('')}
<rect x="150" y="180" width="160" height="16" rx="8" fill="#fff" opacity=".8"/>
<circle cx="395" cy="190" r="8" fill="#B8222B"/>`);

// ---------- Gallery 4: Hospital — glossy capsule array (tall, ratio 0.8) ----------
{
  let caps = '';
  const tones = ['white', 'sapphire', 'silver', 'deep', 'white', 'sapphire', 'silver', 'white', 'sapphire'];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    caps += capsule(70 + c * 120, 70 + r * 175, 92, 150, tones[r * 3 + c]);
  }
  files['placeholder-hospital.svg'] = svg(480, 600, ['#FFFFFF', '#E3E8F2'], `${caps}
<rect x="225" y="300" width="30" height="8" rx="4" fill="#B8222B"/><rect x="236" y="289" width="8" height="30" rx="4" fill="#B8222B"/>`);
}

// ---------- Gallery 5: School — cube with sapphire concentric stripes ----------
files['placeholder-school.svg'] = svg(678, 600, ['#FFFFFF', '#E8EEFC'], `
${block(160, 120, 360, 360, 54, 'white')}
<clipPath id="cubeclip"><rect x="160" y="120" width="360" height="360" rx="54"/></clipPath>
<g clip-path="url(#cubeclip)">${[240, 200, 160, 120, 80, 40].map((r, i) => `<circle cx="520" cy="480" r="${r}" fill="none" stroke="${i % 2 ? '#E8EEFC' : '#254490'}" stroke-width="20" opacity="${i % 2 ? 1 : 0.85}"/>`).join('')}</g>
${sphere(560, 170, 40, 'silver')}<circle cx="520" cy="480" r="8" fill="#B8222B"/>`);

// ---------- Gallery 6: Shop & Retail — light tile with geometric shapes (ratio 2.33) ----------
files['placeholder-shop.svg'] = svg(932, 400, ['#FFFFFF', '#E3E8F2'], `
${block(80, 70, 772, 270, 48, 'white')}
${sphere(240, 205, 62, 'sapphire')}
<g>${shadow(430, 280, 70, 14)}<path d="M 380 270 L 440 140 L 500 270 Z" fill="url(#h-silver)" stroke="url(#h-silver)" stroke-width="16" stroke-linejoin="round"/></g>
${block(570, 140, 120, 120, 26, 'silver')}
${capsule(730, 120, 52, 160, 'deep')}
<circle cx="756" cy="142" r="6" fill="#B8222B"/>`);

// ---------- Gallery 7: Custom ERP — keypad-like stand (ratio 1.64) ----------
{
  let keys = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const t = (r === 0 && c === 3) ? 'sapphire' : 'white';
    keys += `<rect x="${245 + c * 86}" y="${160 + r * 70}" width="70" height="54" rx="18" fill="url(#v-${t})"/>`;
  }
  files['placeholder-custom-erp.svg'] = svg(820, 500, ['#FFFFFF', '#E8EEFC'], `
<g>${shadow(430, 440, 260, 24, 0.3)}<path d="M 200 120 Q 200 100 220 100 L 600 100 Q 620 100 620 120 L 660 400 Q 662 420 640 420 L 180 420 Q 158 420 160 400 Z" fill="url(#v-silver)"/></g>
${keys}<circle cx="582" cy="187" r="6" fill="#B8222B"/>`);
}

// ---------- Gallery 8: Mobile apps — soft device with shapes (tall, ratio 0.8) ----------
files['placeholder-mobile-apps.svg'] = svg(480, 600, ['#FFFFFF', '#E3E8F2'], `
${device(120, 70, 240, 450, 46, { tone: 'white', bezel: 0.07 })}
${sphere(380, 470, 44, 'silver')}
${capsule(60, 300, 44, 150, 'sapphire')}`);

// ---------- Gallery 9: Web & enterprise — small round objects (ratio 1.2) ----------
files['placeholder-web-enterprise.svg'] = svg(600, 500, ['#FFFFFF', '#E8EEFC'], `
${sphere(200, 280, 90, 'silver')}
${sphere(390, 230, 70, 'white')}
${sphere(360, 380, 50, 'sapphire')}
${sphere(470, 360, 34, 'silver')}
<circle cx="470" cy="360" r="6" fill="#B8222B"/>`);

for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(`${OUT}/${name}`, content.replace(/\n\s*\n/g, '\n'));
  console.log(name, (content.length / 1024).toFixed(1) + ' KB');
}
