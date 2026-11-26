// ESTATELY original art generator.
// Draws every property, interior, city and agent image as an original SVG illustration,
// so the site ships with no stock photography and no licensing questions.
// Run: npm run art  (writes into public/art)
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "art");
mkdirSync(join(out, "p"), { recursive: true });
mkdirSync(join(out, "agents"), { recursive: true });
mkdirSync(join(out, "people"), { recursive: true });
mkdirSync(join(out, "cities"), { recursive: true });

/* ---------- helpers ---------- */
function rng(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const W = 1200;
const H = 800;
const svg = (body, w = W, h = H) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const lg = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`)
    .join("")}</linearGradient>`;
const rg = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops
    .map(([o, c, op = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`)
    .join("")}</radialGradient>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

const SKIES = {
  day: { top: "#7fb7e3", mid: "#cfe6f5", bottom: "#f4f1ea", sun: "#fff6d8", sunY: 150, sunX: 980, hill: "#a9c8b8", glow: 0.35, win: ["#cfe3ee", "#9fc0d4"], dark: false },
  golden: { top: "#6f8fb8", mid: "#f3c58f", bottom: "#fde7c8", sun: "#ffe3a8", sunY: 470, sunX: 900, hill: "#b9a58c", glow: 0.6, win: ["#ffe2a8", "#f0a65a"], dark: false },
  dusk: { top: "#1e2a4a", mid: "#6b5a85", bottom: "#f2a66b", sun: "#ffd29a", sunY: 520, sunX: 260, hill: "#4b4d6b", glow: 0.7, win: ["#ffd88f", "#f59e42"], dark: true },
  night: { top: "#0b1424", mid: "#1b2c48", bottom: "#38507a", sun: "#f4f1de", sunY: 120, sunX: 1000, hill: "#1c2a40", glow: 0.25, win: ["#ffd480", "#f08a2c"], dark: true },
  morning: { top: "#9cc7e6", mid: "#e2eef4", bottom: "#f7efe2", sun: "#fffbe8", sunY: 210, sunX: 220, hill: "#b4cdb4", glow: 0.3, win: ["#dbeaf2", "#a8c6d8"], dark: false },
};

function sky(p, id, horizon = 560) {
  const s = SKIES[p.sky];
  let b = `<defs>${lg(id + "s", [[0, s.top], [0.62, s.mid], [1, s.bottom]])}${rg(id + "g", [[0, s.sun, s.glow + 0.3], [0.4, s.sun, s.glow * 0.4], [1, s.sun, 0]])}</defs>`;
  b += rect(0, 0, W, horizon + 40, `url(#${id}s)`);
  b += `<circle cx="${s.sunX}" cy="${s.sunY}" r="380" fill="url(#${id}g)"/>`;
  b += `<circle cx="${s.sunX}" cy="${s.sunY}" r="${p.sky === "night" ? 34 : 46}" fill="${s.sun}" opacity="0.95"/>`;
  if (p.sky === "night" || p.sky === "dusk") {
    const r = rng(id + "stars");
    for (let i = 0; i < 60; i++) b += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * 300).toFixed(0)}" r="${(r() * 1.6 + 0.4).toFixed(1)}" fill="#fff" opacity="${(r() * 0.6 + 0.2).toFixed(2)}"/>`;
  } else {
    const r = rng(id + "cl");
    for (let i = 0; i < 4; i++) {
      const cx = r() * W, cy = 60 + r() * 200, sc = 0.6 + r() * 0.9;
      b += `<g opacity="0.75" fill="#fff" transform="translate(${cx.toFixed(0)} ${cy.toFixed(0)}) scale(${sc.toFixed(2)})"><ellipse cx="0" cy="0" rx="90" ry="22"/><ellipse cx="-40" cy="-12" rx="46" ry="26"/><ellipse cx="30" cy="-18" rx="56" ry="32"/></g>`;
    }
  }
  return b;
}

function skyline(p, id, city, horizon) {
  const s = SKIES[p.sky];
  const col = s.dark ? "#2a3654" : "#9db3c6";
  const r = rng(id + city);
  let b = `<g opacity="${s.dark ? 0.9 : 0.55}" fill="${col}">`;
  let x = -20;
  while (x < W + 20) {
    const w = 30 + r() * 60;
    let h = 40 + r() * 140;
    if (city === "dubai" && r() > 0.85) h = 260 + r() * 80;
    if (city === "newyork" && r() > 0.8) h = 220 + r() * 60;
    b += rect(x.toFixed(0), (horizon - h).toFixed(0), w.toFixed(0), h.toFixed(0), col);
    if (city === "dubai" && h > 250) b += `<polygon points="${(x + w / 2 - 6).toFixed(0)},${(horizon - h).toFixed(0)} ${(x + w / 2).toFixed(0)},${(horizon - h - 120).toFixed(0)} ${(x + w / 2 + 6).toFixed(0)},${(horizon - h).toFixed(0)}"/>`;
    if (city === "newyork" && h > 220) b += rect((x + w / 2 - 3).toFixed(0), (horizon - h - 60).toFixed(0), 6, 60, col);
    if (city === "london" && r() > 0.8) b += `<polygon points="${x.toFixed(0)},${(horizon - h).toFixed(0)} ${(x + w / 2).toFixed(0)},${(horizon - h - 50).toFixed(0)} ${(x + w).toFixed(0)},${(horizon - h).toFixed(0)}"/>`;
    if (s.dark) {
      for (let wy = horizon - h + 10; wy < horizon - 8; wy += 14)
        for (let wx = x + 6; wx < x + w - 6; wx += 10) if (r() > 0.72) b += rect(wx.toFixed(0), wy.toFixed(0), 4, 6, "#ffd27a", 'opacity="0.8"');
    }
    x += w + 4 + r() * 10;
  }
  return b + "</g>";
}

function hills(p, id, horizon, tea = false) {
  const s = SKIES[p.sky];
  let b = `<path d="M0 ${horizon - 60} C 200 ${horizon - 150}, 380 ${horizon - 40}, 600 ${horizon - 110} S 1000 ${horizon - 60}, 1200 ${horizon - 130} V ${horizon + 40} H 0 Z" fill="${s.hill}" opacity="0.55"/>`;
  b += `<path d="M0 ${horizon - 10} C 260 ${horizon - 80}, 520 ${horizon + 10}, 760 ${horizon - 50} S 1100 ${horizon - 20}, 1200 ${horizon - 60} V ${horizon + 40} H 0 Z" fill="${tea ? "#5f8f5a" : s.hill}" opacity="${tea ? 0.85 : 0.8}"/>`;
  if (tea) {
    for (let i = 0; i < 9; i++)
      b += `<path d="M0 ${horizon - 30 + i * 9} C 300 ${horizon - 70 + i * 9}, 600 ${horizon + i * 9}, 1200 ${horizon - 50 + i * 9}" stroke="#7fae6a" stroke-width="3" fill="none" opacity="0.7"/>`;
  }
  return b;
}

function ground(p, id, horizon, kind = "lawn") {
  const s = SKIES[p.sky];
  const grass = s.dark ? ["#2f4a3a", "#1c2f25"] : ["#8fbf7f", "#5d9358"];
  let b = `<defs>${lg(id + "gr", [[0, grass[0]], [1, grass[1]]])}</defs>`;
  b += rect(0, horizon, W, H - horizon, `url(#${id}gr)`);
  if (kind === "street") b += rect(0, H - 90, W, 90, s.dark ? "#2b2f38" : "#c9c4bb") + rect(0, H - 96, W, 8, s.dark ? "#444b57" : "#e6e1d8");
  if (kind === "sand") b += rect(0, horizon, W, H - horizon, s.dark ? "#5a4c3c" : "#ead9b8");
  return b;
}

function tree(x, y, sc, dark, r, palm = false) {
  if (palm) {
    const trunk = dark ? "#3b2f24" : "#8a6a4a";
    const leaf = dark ? "#21422f" : "#3f8a4f";
    let b = `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M0 0 C 6 -60, -4 -120, 8 -180" stroke="${trunk}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 7; i++) {
      const a = -160 + i * 50 + r() * 10;
      const rad = (a * Math.PI) / 180;
      const ex = 8 + Math.cos(rad) * 80, ey = -180 + Math.sin(rad) * 40 + 30;
      b += `<path d="M8 -180 Q ${(8 + Math.cos(rad) * 40).toFixed(0)} ${(-200 + Math.sin(rad) * 20).toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}" stroke="${leaf}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    }
    return b + "</g>";
  }
  const c1 = dark ? "#1f3b2c" : "#4f8b4f";
  const c2 = dark ? "#2b4d39" : "#6aa860";
  const c3 = dark ? "#163024" : "#3c7442";
  return `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="4" rx="44" ry="8" fill="#000" opacity="0.12"/><rect x="-5" y="-60" width="10" height="64" fill="${dark ? "#2a2119" : "#6b4f36"}"/><circle cx="-22" cy="-80" r="34" fill="${c3}"/><circle cx="20" cy="-84" r="36" fill="${c1}"/><circle cx="0" cy="-116" r="40" fill="${c2}"/><circle cx="-10" cy="-124" r="14" fill="#fff" opacity="0.08"/></g>`;
}

function shrubs(y, from, to, dark, r) {
  let b = "";
  for (let x = from; x < to; x += 26 + r() * 20) {
    const rr = 14 + r() * 12;
    b += `<circle cx="${x.toFixed(0)}" cy="${y}" r="${rr.toFixed(0)}" fill="${dark ? "#21402e" : r() > 0.5 ? "#5b9a55" : "#4a8547"}"/>`;
  }
  return b;
}

function glass(id, s, x, y, w, h, cols = 4, lit = true) {
  const g = `<defs>${lg(id, [[0, s.win[0]], [1, s.win[1]]])}</defs>`;
  let b = g + rect(x, y, w, h, `url(#${id})`, lit ? "" : 'opacity="0.85"');
  b += `<polygon points="${x},${y} ${x + w * 0.35},${y} ${x},${y + h * 0.6}" fill="#fff" opacity="0.18"/>`;
  for (let i = 1; i < cols; i++) b += rect((x + (w / cols) * i - 1.5).toFixed(1), y, 3, h, "#2b2f36", 'opacity="0.8"');
  b += rect(x, y, w, 3, "#2b2f36") + rect(x, y + h - 3, w, 3, "#2b2f36");
  return b;
}

function wood(id, x, y, w, h, tone = "#9a6a45") {
  let b = `<defs><pattern id="${id}" width="14" height="${h}" patternUnits="userSpaceOnUse"><rect width="14" height="${h}" fill="${tone}"/><rect width="2" height="${h}" fill="#000" opacity="0.18"/></pattern></defs>`;
  return b + rect(x, y, w, h, `url(#${id})`);
}

/* ---------- exteriors ---------- */
function villa(p, id) {
  const s = SKIES[p.sky];
  const r = rng(id);
  const horizon = 520;
  const wall = p.wall ?? "#f5f3ee";
  const shade = "#d9d4ca";
  let b = sky(p, id, horizon) + (p.city ? skyline(p, id, p.city, horizon) : hills(p, id, horizon, p.tea));
  b += ground(p, id, horizon);
  // lower volume
  b += rect(170, 380, 760, 200, wall) + rect(170, 560, 760, 20, shade);
  b += glass(id + "g1", s, 210, 410, 420, 150, 5);
  b += wood(id + "w1", 650, 400, 120, 180, p.wood);
  b += glass(id + "g2", s, 790, 430, 110, 130, 2);
  // upper cantilever
  b += rect(300, 250, 760, 130, wall) + rect(280, 236, 800, 18, "#2b2f36") + rect(300, 370, 760, 12, shade);
  b += glass(id + "g3", s, 330, 275, 500, 92, 6);
  b += wood(id + "w2", 850, 266, 180, 104, p.wood);
  b += `<rect x="300" y="362" width="540" height="8" fill="#2b2f36"/>`;
  b += Array.from({ length: 14 }, (_, i) => rect(305 + i * 38, 340, 3, 24, "#2b2f36")).join("");
  // roof garden
  b += shrubs(236, 320, 520, s.dark, r);
  // pool
  b += `<defs>${lg(id + "pool", [[0, s.dark ? "#2a6f8f" : "#5fd0e6"], [1, s.dark ? "#13405a" : "#1f9bc0"]])}</defs>`;
  b += `<polygon points="120,610 1080,610 1150,700 50,700" fill="url(#${id}pool)"/>`;
  b += `<polygon points="120,610 1080,610 1086,618 114,618" fill="#fff" opacity="0.6"/>`;
  for (let i = 0; i < 7; i++) b += `<path d="M${200 + i * 120} ${640 + (i % 3) * 14} q 20 -6 40 0" stroke="#fff" stroke-width="3" opacity="0.45" fill="none"/>`;
  b += rect(0, 700, W, 100, s.dark ? "#4a4138" : "#e8dccb") + rect(0, 700, W, 6, "#fff", 'opacity="0.4"');
  // loungers
  b += `<g fill="#fff"><rect x="760" y="716" width="130" height="14" rx="6"/><rect x="760" y="704" width="44" height="18" rx="6" transform="rotate(-20 782 712)"/><rect x="930" y="716" width="130" height="14" rx="6"/><rect x="930" y="704" width="44" height="18" rx="6" transform="rotate(-20 952 712)"/></g>`;
  b += `<g><path d="M990 690 L990 610" stroke="#555" stroke-width="4"/><path d="M930 620 Q990 560 1050 620 Z" fill="${p.accent ?? "#c5a044"}"/></g>`;
  b += tree(1110, 610, 1.3, s.dark, r, p.palms) + tree(80, 600, 1.15, s.dark, r, p.palms) + tree(1180, 640, 0.9, s.dark, r, p.palms);
  return svg(b + vignette(id));
}

function house(p, id) {
  const s = SKIES[p.sky];
  const r = rng(id);
  const horizon = 540;
  const wall = p.wall ?? "#f3efe8";
  let b = sky(p, id, horizon) + (p.city ? skyline(p, id, p.city, horizon) : hills(p, id, horizon, p.tea)) + ground(p, id, horizon);
  if (p.brick) {
    // townhouse/brownstone terrace
    const brick = p.brick;
    b += rect(140, 170, 920, 470, brick);
    for (let row = 0; row < 40; row++) b += rect(140, 172 + row * 12, 920, 1.2, "#000", 'opacity="0.08"');
    b += rect(120, 150, 960, 26, "#3b2f2a") + rect(120, 176, 960, 10, "#e9e1d4");
    for (let c = 0; c < 4; c++) {
      const x = 190 + c * 220;
      for (let f = 0; f < 3; f++) {
        const y = 210 + f * 130;
        if (f === 2 && c === 1) continue;
        b += rect(x - 10, y - 10, 120, 110, "#e9e1d4") + glass(`${id}bw${c}${f}`, s, x, y, 100, 90, 2);
      }
    }
    b += rect(400, 470, 140, 170, "#e9e1d4") + rect(415, 490, 110, 150, "#1f3b34") + `<circle cx="505" cy="570" r="5" fill="#c5a044"/>`;
    b += `<polygon points="380,640 560,640 580,700 360,700" fill="#d8d0c4"/>`;
    for (let i = 0; i < 5; i++) b += rect(360 + i * 4, 640 + i * 12, 220 - i * 8, 6, "#bcb3a6");
    b += shrubs(650, 160, 360, s.dark, r) + shrubs(650, 600, 1060, s.dark, r);
    b += rect(0, 700, W, 100, s.dark ? "#2b2f38" : "#c9c4bb");
    b += tree(80, 700, 1.4, s.dark, r) + tree(1130, 700, 1.3, s.dark, r);
    return svg(b + vignette(id));
  }
  // modern gable house
  b += `<polygon points="160,330 430,160 700,330" fill="${p.roof ?? "#2b2f36"}"/>`;
  b += `<polygon points="190,330 430,190 670,330 670,600 190,600" fill="${wall}"/>`;
  b += glass(id + "g1", s, 260, 330, 340, 230, 4);
  b += `<polygon points="330,320 430,250 530,320" fill="${s.win[0]}" opacity="0.9"/>`;
  b += rect(700, 300, 380, 300, p.wing ?? "#d7d0c4") + rect(680, 286, 420, 18, "#2b2f36");
  b += wood(id + "w", 720, 330, 140, 270, p.wood);
  b += glass(id + "g2", s, 880, 340, 170, 120, 3);
  b += rect(880, 480, 170, 120, "#3d434b") + Array.from({ length: 6 }, (_, i) => rect(880, 486 + i * 19, 170, 2, "#2b2f36")).join("");
  b += `<polygon points="860,600 1070,600 1140,800 820,800" fill="${s.dark ? "#4a4740" : "#d9d3c8"}"/>`;
  b += `<polygon points="400,600 460,600 470,800 380,800" fill="${s.dark ? "#4a4740" : "#e5dfd4"}"/>`;
  b += shrubs(600, 180, 380, s.dark, r) + shrubs(600, 480, 700, s.dark, r);
  b += tree(90, 640, 1.4, s.dark, r) + tree(1150, 620, 1.1, s.dark, r) + tree(1220, 700, 1.3, s.dark, r);
  return svg(b + vignette(id));
}

function tower(p, id) {
  const s = SKIES[p.sky];
  const r = rng(id);
  const horizon = 600;
  let b = sky(p, id, horizon) + (p.city ? skyline(p, id, p.city, horizon) : hills(p, id, horizon)) + ground(p, id, horizon, "street");
  const x = 380, w = 440, top = p.tall ? 60 : 150;
  const floors = Math.floor((horizon - 80 - top) / 46);
  b += rect(x - 10, top - 20, w + 20, 24, "#2b2f36");
  b += rect(x, top, w, horizon - top, p.wall ?? "#eef0f2");
  for (let f = 0; f < floors; f++) {
    const y = top + 10 + f * 46;
    b += glass(`${id}f${f}`, s, x + 16, y, w - 32, 28, 6, r() > 0.3);
    b += rect(x - 14, y + 30, w + 28, 6, "#fff") + rect(x - 14, y + 36, w + 28, 3, "#9aa3ad");
    b += rect(x - 14, y + 18, w + 28, 2, "#2b2f36", 'opacity="0.6"');
  }
  b += rect(x - 60, horizon - 80, w + 120, 80, p.podium ?? "#2b2f36");
  b += glass(id + "lobby", s, x - 40, horizon - 66, w + 80, 60, 8);
  b += rect(x - 70, horizon - 90, w + 140, 12, p.accent ?? "#c5a044");
  // neighbours
  b += rect(80, 300, 220, 300, s.dark ? "#2d3954" : "#cfd6dd") + rect(900, 260, 240, 340, s.dark ? "#26324c" : "#c3ccd5");
  for (let f = 0; f < 10; f++) {
    b += rect(100, 320 + f * 26, 180, 12, s.win[1], 'opacity="0.55"');
    b += rect(920, 280 + f * 30, 200, 14, s.win[1], 'opacity="0.55"');
  }
  b += tree(320, 700, 1, s.dark, r, p.palms) + tree(880, 700, 1.05, s.dark, r, p.palms) + tree(60, 720, 1.2, s.dark, r, p.palms) + tree(1150, 720, 1.2, s.dark, r, p.palms);
  return svg(b + vignette(id));
}

function glassTower(p, id) {
  const s = SKIES[p.sky];
  const r = rng(id);
  const horizon = 600;
  let b = sky(p, id, horizon) + (p.city ? skyline(p, id, p.city, horizon) : "") + ground(p, id, horizon, "street");
  const ref = s.dark ? ["#1d3a5c", "#33527d", "#f4a35a"] : ["#7fa9cf", "#cfe2f0", "#4d7aa6"];
  b += `<defs>${lg(id + "cw", [[0, ref[0]], [0.45, ref[1]], [1, ref[2]]], 1, 1)}</defs>`;
  b += `<polygon points="420,40 780,90 780,600 420,600" fill="url(#${id}cw)"/>`;
  b += `<polygon points="780,90 880,130 880,600 780,600" fill="${s.dark ? "#14233a" : "#5a7fa3"}"/>`;
  for (let i = 0; i < 26; i++) b += `<line x1="420" y1="${60 + i * 21}" x2="780" y2="${110 + i * 19.5}" stroke="#fff" stroke-opacity="0.25"/>`;
  for (let i = 1; i < 9; i++) b += `<line x1="${420 + i * 40}" y1="${40 + i * 5.5}" x2="${420 + i * 40}" y2="600" stroke="#fff" stroke-opacity="0.18"/>`;
  if (s.dark) for (let i = 0; i < 90; i++) b += rect((424 + r() * 350).toFixed(0), (100 + r() * 480).toFixed(0), 30, 8, "#ffd27a", `opacity="${(r() * 0.6 + 0.2).toFixed(2)}"`);
  b += rect(360, 520, 580, 80, "#e9e4da") + glass(id + "ret", s, 380, 534, 540, 66, 6);
  for (let i = 0; i < 4; i++) b += `<path d="M${384 + i * 136} 528 h128 l-10 22 h-108 z" fill="${i % 2 ? "#059669" : p.accent ?? "#c5a044"}"/>`;
  b += rect(150, 330, 200, 270, s.dark ? "#26324c" : "#cfd6dd") + rect(950, 380, 200, 220, s.dark ? "#2d3954" : "#d8dee4");
  b += tree(300, 710, 1, s.dark, r, p.palms) + tree(1000, 710, 1.1, s.dark, r, p.palms) + tree(80, 720, 1.2, s.dark, r, p.palms);
  return svg(b + vignette(id));
}

function office(p, id) {
  const s = SKIES[p.sky];
  const r = rng(id);
  const horizon = 600;
  let b = sky(p, id, horizon) + (p.city ? skyline(p, id, p.city, horizon) : "") + ground(p, id, horizon, "street");
  const wall = p.brick ?? "#ecebe6";
  b += rect(140, 230, 920, 370, wall);
  if (p.brick) for (let row = 0; row < 30; row++) b += rect(140, 232 + row * 12, 920, 1.2, "#000", 'opacity="0.08"');
  for (let f = 0; f < 4; f++) {
    const y = 260 + f * 80;
    if (p.brick) {
      for (let c = 0; c < 6; c++) b += rect(170 + c * 150, y - 6, 120, 62, "#3b302b") + glass(`${id}o${f}${c}`, s, 176 + c * 150, y, 108, 50, 3);
    } else {
      b += glass(`${id}o${f}`, s, 160, y, 880, 52, 12);
    }
  }
  b += rect(120, 212, 960, 22, "#2b2f36") + rect(500, 520, 200, 80, "#2b2f36") + glass(id + "door", s, 512, 530, 176, 70, 2);
  b += rect(470, 505, 260, 16, p.accent ?? "#059669");
  b += shrubs(600, 150, 470, s.dark, r) + shrubs(600, 740, 1060, s.dark, r);
  b += tree(80, 710, 1.3, s.dark, r) + tree(1130, 710, 1.3, s.dark, r) + tree(400, 720, 0.9, s.dark, r);
  return svg(b + vignette(id));
}

function land(p, id) {
  const s = SKIES[p.sky];
  const r = rng(id);
  const horizon = 420;
  let b = sky(p, id, horizon) + hills(p, id, horizon, p.tea);
  b += `<defs>${lg(id + "f", [[0, s.dark ? "#3a5b3f" : "#a9cf86"], [1, s.dark ? "#22382a" : "#6aa35a"]])}</defs>`;
  b += rect(0, horizon, W, H - horizon, `url(#${id}f)`);
  for (let i = 0; i < 14; i++) b += `<path d="M0 ${horizon + 20 + i * 28} Q 600 ${horizon + i * 30}, 1200 ${horizon + 30 + i * 27}" stroke="#fff" stroke-opacity="0.08" stroke-width="10" fill="none"/>`;
  if (p.water) b += `<path d="M0 ${horizon + 10} Q 400 ${horizon - 6} 1200 ${horizon + 20} L 1200 ${horizon + 60} Q 600 ${horizon + 30} 0 ${horizon + 50} Z" fill="#6cb8d6" opacity="0.9"/>`;
  // plot boundary
  b += `<polygon points="300,520 900,520 1040,730 160,730" fill="#fff" fill-opacity="0.1" stroke="#fff" stroke-width="4" stroke-dasharray="18 12"/>`;
  for (const [x, y] of [[300, 520], [900, 520], [1040, 730], [160, 730]]) b += `<g transform="translate(${x} ${y})"><rect x="-4" y="-34" width="8" height="34" fill="#f2efe6"/><rect x="-4" y="-34" width="8" height="10" fill="#c5a044"/></g>`;
  b += `<g transform="translate(600 610)"><rect x="-4" y="0" width="8" height="70" fill="#6b4f36"/><rect x="-80" y="-50" width="160" height="60" rx="8" fill="#ffffff"/><rect x="-80" y="-50" width="160" height="14" rx="6" fill="#059669"/><rect x="-56" y="-26" width="112" height="8" rx="4" fill="#17212b" opacity="0.7"/><rect x="-40" y="-12" width="80" height="6" rx="3" fill="#c5a044"/></g>`;
  b += `<path d="M0 760 Q 600 700 1200 790 L 1200 800 L 0 800 Z" fill="${s.dark ? "#3c3a35" : "#cbbf9f"}"/>`;
  b += tree(120, 480, 0.8, s.dark, r, p.palms) + tree(1080, 470, 0.7, s.dark, r, p.palms) + tree(1000, 500, 0.9, s.dark, r, p.palms) + tree(60, 760, 1.2, s.dark, r, p.palms);
  return svg(b + vignette(id));
}

function vignette(id) {
  return `<defs>${rg(id + "v", [[0.55, "#000", 0], [1, "#000", 0.22]], 0.5, 0.5, 0.75)}</defs><rect width="${W}" height="${H}" fill="url(#${id}v)"/>`;
}

/* ---------- interiors ---------- */
function roomShell(p, id, wallCol, floorCol, viewSky = "day") {
  const s = SKIES[viewSky];
  let b = `<defs>${lg(id + "wall", [[0, wallCol], [1, shadeHex(wallCol, -10)]])}${lg(id + "fl", [[0, shadeHex(floorCol, 8)], [1, shadeHex(floorCol, -14)]])}${lg(id + "vw", [[0, s.top], [0.7, s.mid], [1, s.bottom]])}</defs>`;
  b += rect(0, 0, W, 560, `url(#${id}wall)`);
  b += rect(0, 560, W, 240, `url(#${id}fl)`);
  for (let i = 0; i < 12; i++) b += `<line x1="${i * 120 - 200}" y1="800" x2="${600 + (i - 6) * 40}" y2="560" stroke="#000" stroke-opacity="0.06" stroke-width="2"/>`;
  b += rect(0, 556, W, 6, "#000", 'opacity="0.08"');
  return b;
}
function windowView(p, id, x, y, w, h, viewSky, city) {
  const s = SKIES[viewSky];
  let b = `<defs><clipPath id="${id}clip"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id}clip)">`;
  b += rect(x, y, w, h, `url(#${id}vw)`);
  b += `<circle cx="${x + w * 0.75}" cy="${y + h * 0.3}" r="26" fill="${s.sun}" opacity="0.9"/>`;
  const r = rng(id + "view");
  const base = y + h;
  if (city) {
    let cx = x;
    while (cx < x + w) {
      const bw = 20 + r() * 40, bh = 30 + r() * h * 0.5;
      b += rect(cx.toFixed(0), (base - bh).toFixed(0), bw.toFixed(0), bh.toFixed(0), s.dark ? "#2a3654" : "#9db3c6", 'opacity="0.85"');
      if (s.dark) for (let k = 0; k < 6; k++) b += rect((cx + r() * (bw - 6)).toFixed(0), (base - r() * bh).toFixed(0), 4, 5, "#ffd27a");
      cx += bw + 6;
    }
  } else {
    b += `<path d="M${x} ${base - 50} Q ${x + w / 2} ${base - 120} ${x + w} ${base - 60} V ${base} H ${x} Z" fill="${s.hill}"/>`;
    b += `<path d="M${x} ${base - 20} Q ${x + w / 2} ${base - 60} ${x + w} ${base - 25} V ${base} H ${x} Z" fill="${s.dark ? "#22402f" : "#6aa35a"}"/>`;
  }
  b += "</g>";
  for (let i = 1; i < 4; i++) b += rect(x + (w / 4) * i - 3, y, 6, h, "#2b2f36");
  b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2b2f36" stroke-width="10"/>`;
  b += `<polygon points="${x},${y} ${x + w * 0.3},${y} ${x},${y + h * 0.5}" fill="#fff" opacity="0.12"/>`;
  return b;
}
function shadeHex(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct / 100) * 255)));
  return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((c) => c.toString(16).padStart(2, "0")).join("");
}
function plant(x, y, sc = 1) {
  return `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M-26 0 L26 0 L20 60 L-20 60 Z" fill="#e8e2d6"/><g fill="#3f8a4f"><ellipse cx="-20" cy="-40" rx="12" ry="40" transform="rotate(-25 -20 -40)"/><ellipse cx="18" cy="-46" rx="12" ry="44" transform="rotate(22 18 -46)"/><ellipse cx="0" cy="-60" rx="12" ry="52"/></g><g fill="#5ea463"><ellipse cx="-36" cy="-14" rx="9" ry="30" transform="rotate(-50 -36 -14)"/><ellipse cx="34" cy="-18" rx="9" ry="30" transform="rotate(50 34 -18)"/></g></g>`;
}
function pendant(x, y, len, col = "#c5a044") {
  return `<line x1="${x}" y1="0" x2="${x}" y2="${y + len - 30}" stroke="#2b2f36" stroke-width="2"/><path d="M${x - 34} ${y + len} Q ${x} ${y + len - 46} ${x + 34} ${y + len} Z" fill="${col}"/><ellipse cx="${x}" cy="${y + len + 4}" rx="60" ry="14" fill="#ffe7a8" opacity="0.35"/>`;
}

function living(p, id) {
  const v = p.view ?? "golden";
  let b = roomShell(p, id, p.wallIn ?? "#efe9df", p.floor ?? "#c9a77f", v);
  b += windowView(p, id, 120, 90, 640, 400, v, p.city);
  b += rect(810, 120, 260, 190, p.art ?? "#17212b") + `<circle cx="940" cy="215" r="60" fill="${p.accent ?? "#c5a044"}" opacity="0.85"/><rect x="870" y="250" width="140" height="10" fill="#fff" opacity="0.5"/>` + `<rect x="810" y="120" width="260" height="190" fill="none" stroke="#c5a044" stroke-width="6"/>`;
  b += `<ellipse cx="600" cy="700" rx="460" ry="70" fill="${p.rug ?? "#e9dfcf"}"/>`;
  const sofa = p.sofa ?? "#5e7d6e";
  b += `<g><rect x="240" y="500" width="560" height="120" rx="26" fill="${shadeHex(sofa, -8)}"/><rect x="260" y="540" width="520" height="80" rx="18" fill="${sofa}"/><rect x="220" y="530" width="70" height="110" rx="22" fill="${shadeHex(sofa, -12)}"/><rect x="750" y="530" width="70" height="110" rx="22" fill="${shadeHex(sofa, -12)}"/><rect x="300" y="510" width="110" height="70" rx="16" fill="${p.cushion ?? "#e7d3a6"}"/><rect x="640" y="510" width="110" height="70" rx="16" fill="#f3efe6"/><rect x="250" y="636" width="10" height="20" fill="#2b2f36"/><rect x="780" y="636" width="10" height="20" fill="#2b2f36"/></g>`;
  b += `<g><ellipse cx="540" cy="712" rx="150" ry="26" fill="${p.wood ?? "#8a5d3b"}"/><rect x="530" y="712" width="20" height="40" fill="#2b2f36"/><rect x="480" y="690" width="40" height="14" rx="4" fill="#f3efe6"/><circle cx="600" cy="694" r="12" fill="${p.accent ?? "#c5a044"}"/></g>`;
  b += plant(980, 620, 1.4) + plant(110, 660, 1.1);
  b += `<g><rect x="900" y="400" width="6" height="250" fill="#2b2f36"/><path d="M860 400 L946 400 L926 350 L880 350 Z" fill="#f3efe6"/><ellipse cx="903" cy="420" rx="70" ry="20" fill="#ffe7a8" opacity="0.3"/></g>`;
  return svg(b + vignette(id));
}

function bedroom(p, id) {
  const v = p.view2 ?? "morning";
  let b = roomShell(p, id, p.wallIn2 ?? "#e9edf0", p.floor ?? "#c9a77f", v);
  b += windowView(p, id + "b", 820, 110, 320, 360, v, p.city);
  b += wood(id + "hb", 180, 260, 540, 300, p.wood ?? "#8a5d3b");
  b += `<rect x="200" y="460" width="500" height="150" rx="18" fill="#f8f6f1"/><rect x="200" y="520" width="500" height="110" rx="14" fill="${p.bedding ?? "#2f4f6b"}"/><rect x="200" y="520" width="500" height="18" fill="#fff" opacity="0.35"/><rect x="240" y="430" width="160" height="70" rx="18" fill="#fff"/><rect x="500" y="430" width="160" height="70" rx="18" fill="#fff"/><rect x="320" y="470" width="120" height="50" rx="14" fill="${p.accent ?? "#c5a044"}" opacity="0.9"/>`;
  b += `<rect x="80" y="520" width="90" height="90" rx="8" fill="${p.wood ?? "#8a5d3b"}"/><rect x="730" y="520" width="90" height="90" rx="8" fill="${p.wood ?? "#8a5d3b"}"/>`;
  b += `<g><rect x="118" y="470" width="14" height="50" fill="#2b2f36"/><path d="M95 440 h60 l-8 32 h-44 z" fill="#f3efe6"/><ellipse cx="125" cy="480" rx="60" ry="30" fill="#ffe7a8" opacity="0.35"/></g>`;
  b += `<g><rect x="768" y="470" width="14" height="50" fill="#2b2f36"/><path d="M745 440 h60 l-8 32 h-44 z" fill="#f3efe6"/><ellipse cx="775" cy="480" rx="60" ry="30" fill="#ffe7a8" opacity="0.35"/></g>`;
  b += `<ellipse cx="450" cy="720" rx="380" ry="50" fill="${p.rug ?? "#e9dfcf"}"/>`;
  b += plant(1100, 650, 1.2);
  return svg(b + vignette(id));
}

function kitchen(p, id) {
  let b = roomShell(p, id, p.wallIn ?? "#f1ede6", p.floor2 ?? "#d8d2c8", "day");
  const cab = p.cabinet ?? "#2f4f45";
  b += rect(80, 120, 1040, 170, cab) + Array.from({ length: 8 }, (_, i) => rect(90 + i * 130, 130, 120, 150, shadeHex(cab, 4)) + rect(140 + i * 130, 260, 20, 4, "#c5a044")).join("");
  b += rect(80, 290, 1040, 120, "#f6f3ee") + Array.from({ length: 26 }, (_, i) => rect(80 + i * 40, 290, 2, 120, "#000", 'opacity="0.05"')).join("");
  b += rect(80, 410, 1040, 16, "#e1dcd3") + rect(80, 426, 1040, 134, cab) + Array.from({ length: 8 }, (_, i) => rect(90 + i * 130, 436, 120, 114, shadeHex(cab, 4)) + rect(140 + i * 130, 446, 20, 4, "#c5a044")).join("");
  b += `<rect x="520" y="300" width="160" height="90" rx="6" fill="#d1d5db"/><rect x="540" y="320" width="120" height="50" rx="4" fill="#9ca3af"/>`;
  b += pendant(400, 0, 300, p.accent ?? "#c5a044") + pendant(600, 0, 300, p.accent ?? "#c5a044") + pendant(800, 0, 300, p.accent ?? "#c5a044");
  b += `<rect x="260" y="560" width="700" height="40" rx="6" fill="#f7f4ef"/><rect x="280" y="600" width="660" height="140" fill="${p.wood ?? "#8a5d3b"}"/>`;
  b += Array.from({ length: 4 }, (_, i) => `<g transform="translate(${340 + i * 170} 640)"><rect x="-30" y="0" width="60" height="16" rx="8" fill="#2b2f36"/><rect x="-4" y="16" width="8" height="120" fill="#2b2f36"/><rect x="-24" y="130" width="48" height="6" fill="#2b2f36"/></g>`).join("");
  b += `<g><circle cx="420" cy="548" r="18" fill="#e7a33e"/><circle cx="450" cy="552" r="14" fill="#d65d4e"/><rect x="780" y="520" width="40" height="40" rx="6" fill="#f3efe6"/>${plant(860, 520, 0.6)}</g>`;
  return svg(b + vignette(id));
}

function bathroom(p, id) {
  let b = roomShell(p, id, p.tile ?? "#e7e4de", "#cfc8bc", "day");
  for (let i = 0; i < 20; i++) b += rect(i * 60, 0, 1, 560, "#000", 'opacity="0.05"');
  for (let j = 0; j < 10; j++) b += rect(0, j * 60, W, 1, "#000", 'opacity="0.05"');
  b += windowView(p, id + "bt", 760, 100, 340, 300, "day", p.city);
  b += `<path d="M180 520 Q 180 640 300 650 L 640 650 Q 760 640 760 520 Z" fill="#fbfaf7"/><path d="M200 520 h540" stroke="#d6d1c7" stroke-width="10"/><rect x="250" y="650" width="16" height="30" fill="${p.accent ?? "#c5a044"}"/><rect x="680" y="650" width="16" height="30" fill="${p.accent ?? "#c5a044"}"/>`;
  b += `<path d="M720 520 v-90 q 0 -20 -20 -20 h-30" stroke="${p.accent ?? "#c5a044"}" stroke-width="8" fill="none"/>`;
  b += `<ellipse cx="380" cy="230" rx="120" ry="150" fill="#cfd8dc" stroke="${p.accent ?? "#c5a044"}" stroke-width="8"/><ellipse cx="350" cy="190" rx="40" ry="80" fill="#fff" opacity="0.35"/>`;
  b += plant(900, 640, 1.2) + `<rect x="840" y="480" width="200" height="16" fill="${p.wood ?? "#8a5d3b"}"/><rect x="860" y="440" width="50" height="40" rx="6" fill="#f3efe6"/><rect x="930" y="450" width="80" height="30" rx="6" fill="#e9dfcf"/>`;
  return svg(b + vignette(id));
}

function officeInterior(p, id) {
  let b = roomShell(p, id, "#eceae5", "#bdb6ab", p.view ?? "day");
  b += windowView(p, id + "oi", 60, 60, 1080, 420, p.view ?? "day", p.city ?? "london");
  b += Array.from({ length: 3 }, (_, i) => {
    const x = 160 + i * 340;
    return `<g><rect x="${x}" y="560" width="260" height="16" rx="4" fill="#f7f4ef"/><rect x="${x + 10}" y="576" width="8" height="120" fill="#2b2f36"/><rect x="${x + 242}" y="576" width="8" height="120" fill="#2b2f36"/><rect x="${x + 70}" y="480" width="120" height="76" rx="6" fill="#17212b"/><rect x="${x + 78}" y="488" width="104" height="58" fill="#059669" opacity="0.6"/><rect x="${x + 120}" y="556" width="20" height="6" fill="#2b2f36"/><g transform="translate(${x + 130} 640)"><rect x="-40" y="-60" width="80" height="80" rx="18" fill="${i % 2 ? "#2f4f45" : "#c5a044"}"/><rect x="-36" y="20" width="72" height="16" rx="8" fill="#2b2f36"/><rect x="-4" y="36" width="8" height="50" fill="#2b2f36"/></g></g>`;
  }).join("");
  b += plant(80, 640, 1.3) + plant(1130, 640, 1.3);
  b += pendant(330, 0, 120, "#2b2f36") + pendant(670, 0, 120, "#2b2f36") + pendant(1010, 0, 120, "#2b2f36");
  return svg(b + vignette(id));
}

function retail(p, id) {
  let b = roomShell(p, id, "#f2efe9", "#e0d9cd", "day");
  b += rect(80, 80, 1040, 30, "#17212b") + rect(80, 110, 1040, 6, p.accent ?? "#c5a044");
  for (let i = 0; i < 4; i++) {
    const x = 110 + i * 260;
    b += rect(x, 160, 220, 300, "#fff") + Array.from({ length: 4 }, (_, k) => rect(x + 10, 190 + k * 70, 200, 8, "#d6cfc2") + rect(x + 20 + (k % 2) * 40, 150 + k * 70, 40, 40, ["#059669", "#c5a044", "#2f4f6b", "#d65d4e"][(i + k) % 4], 'rx="4"') + rect(x + 110, 160 + k * 70, 36, 30, "#e9dfcf", 'rx="4"')).join("");
  }
  b += rect(380, 560, 440, 90, "#f7f4ef") + rect(380, 650, 440, 70, p.wood ?? "#8a5d3b");
  b += pendant(450, 0, 380, "#17212b") + pendant(750, 0, 380, "#17212b");
  b += plant(120, 650, 1.3) + plant(1080, 650, 1.3);
  return svg(b + vignette(id));
}

function aerial(p, id) {
  let b = `<defs>${lg(id + "a", [[0, "#8dbb72"], [1, "#6a9c57"]], 1, 1)}</defs>` + rect(0, 0, W, H, `url(#${id}a)`);
  const r = rng(id);
  for (let i = 0; i < 40; i++) b += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(20 + r() * 30).toFixed(0)}" fill="#3f7a45" opacity="0.6"/>`;
  b += `<path d="M0 640 C 400 600, 700 700, 1200 620 L1200 700 C 700 780, 400 680, 0 720 Z" fill="#d8cfb9"/>`;
  if (p.water) b += `<path d="M0 0 H 1200 V 140 C 800 200, 400 90, 0 170 Z" fill="#5fb3d4"/>`;
  b += `<rect x="300" y="200" width="600" height="360" fill="#b6d68f" stroke="#fff" stroke-width="6" stroke-dasharray="22 14"/>`;
  b += `<text x="600" y="390" text-anchor="middle" font-family="Helvetica, Arial" font-size="44" font-weight="700" fill="#fff" opacity="0.9">${p.areaLabel ?? "PLOT"}</text>`;
  for (const [x, y] of [[300, 200], [900, 200], [900, 560], [300, 560]]) b += `<circle cx="${x}" cy="${y}" r="12" fill="#c5a044" stroke="#fff" stroke-width="4"/>`;
  return svg(b);
}

function floorplan(p, id) {
  let b = rect(0, 0, W, H, "#f8f7f3");
  for (let i = 0; i < 40; i++) b += rect(i * 30, 0, 1, H, "#000", 'opacity="0.04"') + rect(0, i * 30, W, 1, "#000", 'opacity="0.04"');
  const s = "#17212b";
  b += `<g fill="none" stroke="${s}" stroke-width="10"><rect x="160" y="120" width="880" height="560"/><path d="M520 120 V 420 M160 420 H 700 M700 420 V 680 M860 120 V 360 M860 360 H 1040"/></g>`;
  b += `<g fill="#f8f7f3"><rect x="400" y="415" width="70" height="12"/><rect x="695" y="520" width="12" height="70"/><rect x="855" y="220" width="12" height="70"/><rect x="560" y="675" width="90" height="12"/></g>`;
  const lab = (x, y, t, a) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Helvetica, Arial" font-size="24" font-weight="700" fill="${s}">${t}</text><text x="${x}" y="${y + 28}" text-anchor="middle" font-family="Helvetica, Arial" font-size="18" fill="#6b7280">${a}</text>`;
  b += lab(340, 270, "LIVING", "24' × 18'") + lab(690, 270, "KITCHEN", "16' × 14'") + lab(950, 240, "BATH", "10' × 9'") + lab(430, 560, "MASTER BED", "18' × 15'") + lab(870, 530, "BEDROOM 2", "14' × 13'");
  b += `<g fill="#059669" opacity="0.18"><rect x="170" y="130" width="345" height="285"/></g><g fill="#c5a044" opacity="0.2"><rect x="170" y="430" width="525" height="245"/></g>`;
  b += `<text x="160" y="90" font-family="Helvetica, Arial" font-size="22" font-weight="700" fill="#059669">ESTATELY · ILLUSTRATIVE FLOOR PLAN</text>`;
  return svg(b);
}

/* ---------- city scenes ---------- */
function cityScene(city) {
  const id = "c" + city;
  const conf = {
    dhaka: { sky: "golden", horizon: 560 },
    sylhet: { sky: "morning", horizon: 520, tea: true },
    dubai: { sky: "dusk", horizon: 600 },
    london: { sky: "day", horizon: 600 },
    newyork: { sky: "night", horizon: 600 },
  }[city];
  const p = { sky: conf.sky, tea: conf.tea };
  const s = SKIES[p.sky];
  let b = sky(p, id, conf.horizon);
  if (city === "sylhet") {
    b += hills(p, id, conf.horizon, true);
    b += `<defs>${lg(id + "t", [[0, "#6aa35a"], [1, "#3f7a45"]])}</defs>` + rect(0, conf.horizon, W, H - conf.horizon, `url(#${id}t)`);
    for (let i = 0; i < 16; i++) b += `<path d="M-50 ${conf.horizon + 10 + i * 18} Q 600 ${conf.horizon - 30 + i * 22} 1250 ${conf.horizon + i * 20}" stroke="#8cc277" stroke-width="7" fill="none" opacity="0.75"/>`;
    const r = rng(id);
    b += tree(150, 640, 1.1, false, r) + tree(1050, 620, 1.3, false, r);
    return svg(b + vignette(id));
  }
  b += skyline({ ...p }, id, city === "dhaka" ? "dhaka" : city, conf.horizon);
  // foreground mid-rise band
  const r = rng(id + "fg");
  let x = -10;
  const fg = s.dark ? "#141d30" : city === "dhaka" ? "#8c7a68" : "#6f8093";
  while (x < W) {
    const w = 60 + r() * 90, h = 120 + r() * 200;
    b += rect(x.toFixed(0), (conf.horizon + 120 - h).toFixed(0), w.toFixed(0), h.toFixed(0), fg);
    for (let wy = conf.horizon + 130 - h; wy < conf.horizon + 100; wy += 20)
      for (let wx = x + 8; wx < x + w - 10; wx += 16) b += rect(wx.toFixed(0), wy.toFixed(0), 8, 10, s.dark ? "#ffd27a" : "#e9eef2", `opacity="${s.dark ? (r() > 0.5 ? 0.85 : 0.15) : 0.5}"`);
    x += w + 2;
  }
  if (city === "london" || city === "dubai") b += `<path d="M0 ${conf.horizon + 120} H ${W} V ${H} H 0 Z" fill="${city === "london" ? "#6f8ea3" : "#2b4b6b"}"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${(i * 137) % W} ${conf.horizon + 160 + (i % 4) * 30} h 90" stroke="#fff" stroke-opacity="0.35" stroke-width="3"/>`).join("");
  else b += rect(0, conf.horizon + 120, W, H, s.dark ? "#0f1626" : "#b8a58c");
  if (city === "dhaka") for (let i = 0; i < 6; i++) b += tree(80 + i * 220, 790, 1.2, false, r, i % 2 === 0);
  if (city === "dubai") for (let i = 0; i < 5; i++) b += tree(100 + i * 260, 800, 1.1, true, r, true);
  return svg(b + vignette(id));
}

/* ---------- people ---------- */
function person(o) {
  const { bg, skin, hair, suit, style, shirt = "#ffffff", seed } = o;
  const id = "pp" + seed;
  let b = `<defs>${lg(id + "bg", [[0, shadeHex(bg, 10)], [1, bg]])}</defs><rect width="400" height="400" fill="url(#${id}bg)"/>`;
  b += `<circle cx="320" cy="80" r="120" fill="#fff" opacity="0.12"/>`;
  if (style === "long" || style === "bun-long") b += `<path d="M110 190 Q 100 330 150 360 L 250 360 Q 300 330 290 190 Z" fill="${hair}"/>`;
  if (style === "hijab") b += `<path d="M110 200 Q 120 90 200 86 Q 280 90 290 200 L 300 330 Q 200 380 100 330 Z" fill="${o.scarf ?? "#2f4f45"}"/>`;
  // body
  b += `<path d="M70 400 Q 80 300 200 290 Q 320 300 330 400 Z" fill="${suit}"/>`;
  b += `<path d="M170 296 L200 360 L230 296 Z" fill="${shirt}"/>`;
  if (o.tie) b += `<path d="M194 306 L206 306 L210 350 L200 362 L190 350 Z" fill="${o.tie}"/>`;
  b += `<path d="M168 296 L200 370 L150 330 Z" fill="${shadeHex(suit, -8)}"/><path d="M232 296 L200 370 L250 330 Z" fill="${shadeHex(suit, -8)}"/>`;
  b += `<rect x="180" y="240" width="40" height="60" rx="16" fill="${shadeHex(skin, -8)}"/>`;
  if (style === "hijab") b += `<path d="M150 230 Q 200 330 250 230 L 260 300 Q 200 340 140 300 Z" fill="${o.scarf ?? "#2f4f45"}"/>`;
  // head
  b += `<ellipse cx="200" cy="185" rx="62" ry="74" fill="${skin}"/>`;
  b += `<ellipse cx="138" cy="190" rx="10" ry="16" fill="${shadeHex(skin, -6)}"/><ellipse cx="262" cy="190" rx="10" ry="16" fill="${shadeHex(skin, -6)}"/>`;
  if (style === "hijab") b += `<path d="M132 190 Q 130 100 200 104 Q 270 100 268 190 Q 262 130 200 128 Q 138 130 132 190 Z" fill="${o.scarf ?? "#2f4f45"}"/>`;
  if (style === "short") b += `<path d="M138 170 Q 136 104 200 102 Q 266 104 262 170 Q 250 130 200 132 Q 150 130 138 170 Z" fill="${hair}"/>`;
  if (style === "side") b += `<path d="M136 178 Q 130 100 204 100 Q 272 106 264 172 Q 230 120 160 140 Q 146 150 136 178 Z" fill="${hair}"/>`;
  if (style === "long" || style === "bun-long") b += `<path d="M134 200 Q 120 104 200 100 Q 280 104 266 200 Q 262 140 200 128 Q 150 132 134 200 Z" fill="${hair}"/>`;
  if (style === "bun") b += `<circle cx="200" cy="96" r="30" fill="${hair}"/><path d="M136 180 Q 134 110 200 108 Q 266 110 264 180 Q 250 134 200 134 Q 150 134 136 180 Z" fill="${hair}"/>`;
  if (style === "bald") b += `<path d="M140 170 Q 150 120 200 116 Q 250 120 260 170" fill="none" stroke="${shadeHex(skin, -10)}" stroke-width="4" opacity="0.4"/>`;
  if (o.beard) b += `<path d="M146 200 Q 150 262 200 266 Q 250 262 254 200 Q 240 240 200 242 Q 160 240 146 200 Z" fill="${o.beard}"/>`;
  // face
  b += `<ellipse cx="176" cy="186" rx="6" ry="7" fill="#1f2328"/><ellipse cx="224" cy="186" rx="6" ry="7" fill="#1f2328"/>`;
  b += `<path d="M164 168 q 12 -8 24 0" stroke="${o.brow ?? "#2b2018"}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M212 168 q 12 -8 24 0" stroke="${o.brow ?? "#2b2018"}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M198 196 q -6 18 4 20" stroke="${shadeHex(skin, -18)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M180 226 q 20 16 40 0" stroke="${o.beard ? "#f4efe9" : "#8a3b3b"}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="164" cy="214" rx="10" ry="6" fill="#e58a7a" opacity="0.25"/><ellipse cx="236" cy="214" rx="10" ry="6" fill="#e58a7a" opacity="0.25"/>`;
  if (o.glasses) b += `<g fill="none" stroke="#1f2328" stroke-width="4"><circle cx="176" cy="188" r="17"/><circle cx="224" cy="188" r="17"/><path d="M193 188 h14"/></g>`;
  return svg(b, 400, 400);
}

/* ---------- registry ---------- */
const data = JSON.parse(readFileSync(join(root, "scripts", "art-manifest.json"), "utf8"));
const kinds = { villa, house, tower, glassTower, office, land };
const rooms = { living, bedroom, kitchen, bathroom, office: officeInterior, retail, aerial, floorplan };

let count = 0;
for (const item of data.properties) {
  const ext = kinds[item.ext](item.p, item.slug);
  writeFileSync(join(out, "p", `${item.slug}-1.svg`), ext);
  item.rooms.forEach((room, i) => {
    writeFileSync(join(out, "p", `${item.slug}-${i + 2}.svg`), rooms[room](item.p, `${item.slug}r${i}`));
  });
  count += 1 + item.rooms.length;
}
for (const c of ["dhaka", "sylhet", "dubai", "london", "newyork"]) {
  writeFileSync(join(out, "cities", `${c}.svg`), cityScene(c));
  count++;
}
for (const a of data.people) {
  writeFileSync(join(out, a.dir, `${a.slug}.svg`), person({ ...a, seed: a.slug }));
  count++;
}
// hero
writeFileSync(join(out, "hero.svg"), villa({ sky: "golden", wood: "#8a5d3b", palms: true, accent: "#c5a044" }, "hero"));
writeFileSync(join(out, "hero-dusk.svg"), villa({ sky: "dusk", wood: "#7a4f32", palms: false, accent: "#059669" }, "herodusk"));
count += 2;
console.log(`ESTATELY art: wrote ${count} SVG files to public/art`);
