// THE MOON-ORCHID GLASSHOUSE — a top-down stealth level you walk.
// You are a cloaked thief inside a rain-lit glasshouse at night.
// Four named gardeners walk their routines between fern hall, palm
// arcade, orchid vault and cistern court, each with a sight cone
// sized to navigate around. Fern shade hides you, moonpools expose
// you and wilt the orchid, mist shrinks cones but its humidity
// costs value, and the vine shortcut leaves evidence. Lift the
// $1,240 Moon Orchid and reach the cistern gate unseen.
import { wingLayout, campaignTotals } from './campaign-glasshouse-wings.js';
import { COVER_GARDENERS, ROUTINES, gardenerStateAt } from './gardeners-and-routines.js';
import { NEXT_MOVES, TRICKS, FORECAST } from './priced-moonpool-moves.js';
import { coolInShade, gradeFor, isNearMiss } from './suspicion-and-cooling.js';
import { sfx } from './synthesized-glasshouse-audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1024, H = 640;
const totals = campaignTotals();

// --- Level geometry: rooms, walls with door gaps, benches as cover.
const WALLS = [
  { x: 0, y: 84, w: W, h: 10 }, { x: 0, y: 578, w: W, h: 10 },
  { x: 0, y: 84, w: 10, h: 504 }, { x: W - 10, y: 84, w: 10, h: 504 },
  { x: 300, y: 94, w: 12, h: 210 }, { x: 300, y: 390, w: 12, h: 188 },
  { x: 640, y: 94, w: 12, h: 150 }, { x: 640, y: 330, w: 12, h: 248 },
  { x: 312, y: 330, w: 190, h: 12 }, { x: 590, y: 330, w: 50, h: 12 },
];
const BENCHES = [
  { x: 90, y: 200, w: 150, h: 46, kind: 'fern bench' },
  { x: 110, y: 420, w: 170, h: 46, kind: 'potting table' },
  { x: 380, y: 150, w: 180, h: 46, kind: 'orchid screen' },
  { x: 390, y: 450, w: 190, h: 46, kind: 'herb spiral' },
  { x: 700, y: 150, w: 170, h: 46, kind: 'palm shadow' },
  { x: 700, y: 450, w: 170, h: 46, kind: 'stone trough' },
];
const SHADE = [
  { x: 60, y: 250, w: 220, h: 90, label: 'FERN SHADE = HIDDEN' },
  { x: 80, y: 475, w: 260, h: 80, label: 'BENCH SHADE' },
  { x: 360, y: 500, w: 260, h: 62, label: 'MOSS SHADE' },
  { x: 680, y: 500, w: 240, h: 62, label: 'CISTERN SHADE' },
];
const ROOMS = [
  [150, 125, 'FERN HALL'], [475, 125, 'PALM ARCADE'],
  [790, 125, 'ORCHID VAULT'], [150, 565, 'POTTING ROW'],
  [475, 565, 'RAIN COURT'], [800, 565, 'CISTERN COURT'],
];
const ORCHID = { x: 905, y: 250 };
const EXIT = { x: 955, y: 520, w: 52, h: 58 };
const VALVE = { x: 330, y: 540 };
const VINE = { x: 646, y: 262, w: 8, h: 68 };

let level = 173; // cover level 174/392, mid-campaign live state
let layout, player, gardeners, keys = {};
let suspicion, peak, orchidValue, carrying, mistTimer, pressure;
let waryFloor, vineCut, wetTimer, message, finished, startedAt;

function resetLevel(n) {
  level = n;
  layout = wingLayout(Math.floor(n / 7) % 56, n % 7);
  player = { x: 90, y: 520, r: 13, facing: 0 };
  gardeners = COVER_GARDENERS.map((g) => ({
    ...g, route: ROUTINES[g.name], wp: 0, pause: 0,
    investigate: null, speed: layout.guardSpeed,
  }));
  suspicion = 0; peak = 0; orchidValue = 1240; carrying = false;
  mistTimer = 0; pressure = 2; waryFloor = 0; vineCut = false;
  wetTimer = 18; finished = null; startedAt = performance.now();
  message = 'Cross the glasshouse. Fern shade hides; moonpool exposes.';
}
resetLevel(level);

addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'r') resetLevel(level);
  if (e.key.toLowerCase() === 'n' && finished) resetLevel((level + 1) % totals.levels);
  if (e.key.toLowerCase() === 'q') openMistValve();
  if (e.key.toLowerCase() === 'f') cutVine();
  if (e.key.toLowerCase() === 'e') liftOrchid();
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

function openMistValve() {
  if (Math.hypot(player.x - VALVE.x, player.y - VALVE.y) > 70)
    return void (message = 'The mist valve is in the rain court, by the moss shade.');
  if (pressure <= 0) return void (message = 'Mist pressure empty — refills in 12s.');
  pressure--; mistTimer = 8; sfx.mistHiss();
  message = '[mist hiss] Fog 8s: cones -45%, humidity wilts orchid -$9/s. Nearest gardener investigates.';
  const near = gardeners.reduce((a, b) =>
    Math.hypot(a.x - VALVE.x, a.y - VALVE.y) < Math.hypot(b.x - VALVE.x, b.y - VALVE.y) ? a : b);
  near.investigate = { x: VALVE.x, y: VALVE.y, t: 4 };
}
function cutVine() {
  if (vineCut) return void (message = 'Vine already cut — the fronds are evidence.');
  if (Math.hypot(player.x - VINE.x, player.y - VINE.y) > 80)
    return void (message = 'The vine curtain blocks the vault door, east wall.');
  vineCut = true; waryFloor = 30; sfx.snip();
  message = '[shears snip] Shortcut open. Cut fronds: wary floor 30% all level.';
}
function liftOrchid() {
  if (carrying) return;
  if (Math.hypot(player.x - ORCHID.x, player.y - ORCHID.y) > 55)
    return void (message = 'The Moon Orchid glows in the vault, north-east.');
  carrying = true; sfx.orchidLift();
  message = '[orchid chime] Carrying it: petals glow, your shade shrinks by half. Reach the cistern gate.';
}

function blocked(x, y, r) {
  const solids = [...WALLS, ...BENCHES, ...(vineCut ? [] : [VINE])];
  return solids.some((s) => x + r > s.x && x - r < s.x + s.w && y + r > s.y && y - r < s.y + s.h);
}
function inRect(x, y, s) { return x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h; }
function playerInShade() {
  const shrink = carrying ? 0.5 : 1;
  return SHADE.some((s) => inRect(player.x, player.y,
    { x: s.x + s.w * (1 - shrink) / 2, y: s.y, w: s.w * shrink, h: s.h }));
}
function inMoonpool() {
  return Math.hypot(player.x - layout.moonpoolX, player.y - layout.moonpoolY) < 105;
}
function lineBlocked(x1, y1, x2, y2) {
  for (let t = 0.1; t < 0.95; t += 0.08) {
    const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    if (BENCHES.some((b) => inRect(x, y, b))) return true;
  }
  return false;
}

function stepGardeners(dt) {
  for (const g of gardeners) {
    let target;
    if (suspicion >= 100) target = player;
    else if (g.investigate) {
      target = g.investigate; g.investigate.t -= dt;
      if (g.investigate.t <= 0) g.investigate = null;
    } else target = { x: g.route[g.wp][0], y: g.route[g.wp][1] };
    const dx = target.x - g.x, dy = target.y - g.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 14 && !g.investigate && suspicion < 100) {
      g.pause -= dt;
      if (g.pause <= 0) { g.wp = (g.wp + 1) % g.route.length; g.pause = 1.6; }
      continue;
    }
    g.facing = Math.atan2(dy, dx);
    const sp = g.speed * (suspicion >= 70 ? 1.35 : 1);
    const nx = g.x + Math.cos(g.facing) * sp * dt;
    const ny = g.y + Math.sin(g.facing) * sp * dt;
    if (!blocked(nx, g.y, 12)) g.x = nx;
    if (!blocked(g.x, ny, 12)) g.y = ny;
  }
}

function stepPlayer(dt) {
  const dash = keys['shift'];
  const speed = dash ? 235 : 128;
  let dx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  let dy = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  if (dx || dy) {
    const m = Math.hypot(dx, dy); dx /= m; dy /= m;
    player.facing = Math.atan2(dy, dx);
    if (!blocked(player.x + dx * speed * dt, player.y, player.r)) player.x += dx * speed * dt;
    if (!blocked(player.x, player.y + dy * speed * dt, player.r)) player.y += dy * speed * dt;
    if (dash && wetTimer > 0 && player.y > 430) {
      suspicion = Math.min(100, suspicion + 18 * dt);
      message = 'Wet stone squeaks under the dash: seen +18%/s.';
    }
  }
}

function stepSuspicion(dt) {
  const range = layout.coneRange * (mistTimer > 0 ? 0.55 : 1);
  let seenRate = 0;
  for (const g of gardeners) {
    const dx = player.x - g.x, dy = player.y - g.y;
    const dist = Math.hypot(dx, dy);
    if (dist > range) continue;
    let diff = Math.atan2(dy, dx) - g.facing;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    if (Math.abs(diff) > 0.62) continue;
    if (lineBlocked(g.x, g.y, player.x, player.y)) continue;
    seenRate = Math.max(seenRate, 46 * (1 - dist / range) + 14);
  }
  if (inMoonpool() && !playerInShade()) {
    seenRate = Math.max(seenRate, 38);
    orchidValue = Math.max(0, orchidValue - 22 * dt);
  }
  if (mistTimer > 0) orchidValue = Math.max(0, orchidValue - 9 * dt);
  if (seenRate > 0 && !playerInShade()) {
    suspicion = Math.min(100, suspicion + seenRate * dt);
  } else if (playerInShade()) {
    suspicion = coolInShade(suspicion, dt, waryFloor);
  } else {
    suspicion = Math.max(waryFloor, suspicion - 3.2 * dt);
  }
  peak = Math.max(peak, suspicion);
  if (suspicion >= 100 && !finished) {
    finished = 'SEEN'; sfx.seen();
    message = 'Mara Vine has you. Press R to walk the wing again.';
  }
  if (carrying && inRect(player.x, player.y, EXIT) && !finished) {
    const secs = (performance.now() - startedAt) / 1000;
    finished = gradeFor(peak, orchidValue, secs);
    message = `${finished} — orchid $${Math.round(orchidValue)}, peak wary ${Math.round(peak)}%. Press N for next wing.`;
    if (isNearMiss(peak)) sfx.nearMiss();
  }
}

// --- Drawing: the scene is the game; rails stay slim top and bottom.
function drawCone(g) {
  const range = layout.coneRange * (mistTimer > 0 ? 0.55 : 1);
  ctx.fillStyle = suspicion >= 70 ? 'rgba(220,50,45,0.42)' : 'rgba(230,70,55,0.30)';
  ctx.beginPath(); ctx.moveTo(g.x, g.y);
  ctx.arc(g.x, g.y, range, g.facing - 0.62, g.facing + 0.62);
  ctx.closePath(); ctx.fill();
}
function drawPerson(x, y, coat, facing, label, sub) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 15, 5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.ellipse(x, y + 4, 12, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2c99a';
  ctx.beginPath(); ctx.arc(x, y - 13, 8, 0, 7); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.arc(x, y - 17, 9, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(facing) * 20, y + Math.sin(facing) * 20); ctx.stroke();
  ctx.fillStyle = '#fff8e8'; ctx.font = 'bold 12px system-ui';
  ctx.textAlign = 'center'; ctx.fillText(label, x, y - 30);
  ctx.font = '11px system-ui'; ctx.fillText(sub, x, y + 34);
}
function draw() {
  ctx.fillStyle = '#173d33'; ctx.fillRect(0, 0, W, H);
  // Stone floor with rain-slick sheen and glass roof ribs.
  ctx.fillStyle = '#2e5d4c'; ctx.fillRect(10, 94, W - 20, 484);
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
  for (let x = 10; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 94); ctx.lineTo(x, 578); ctx.stroke(); }
  for (let y = 94; y < 578; y += 64) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(W - 10, y); ctx.stroke(); }
  // Moonpool: pale light you must cross or walk around.
  const pool = ctx.createRadialGradient(layout.moonpoolX, layout.moonpoolY, 10,
    layout.moonpoolX, layout.moonpoolY, 115);
  pool.addColorStop(0, 'rgba(255,244,190,0.85)');
  pool.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.arc(layout.moonpoolX, layout.moonpoolY, 115, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b5a1e'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('MOONPOOL = EXPOSED +38%/s · orchid wilts -$22/s', layout.moonpoolX, layout.moonpoolY - 88);
  // Shade geography.
  for (const s of SHADE) {
    ctx.fillStyle = 'rgba(16,90,80,0.75)'; ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = '#b8ffe9'; ctx.font = 'bold 12px system-ui';
    ctx.fillText(s.label, s.x + s.w / 2, s.y + 18);
  }
  // Benches with plants: cover you hide behind, sight stops here.
  for (const b of BENCHES) {
    ctx.fillStyle = '#6d4a2f'; ctx.fillRect(b.x, b.y, b.w, b.h);
    for (let i = 0; i < 9; i++) {
      const px = b.x + 14 + i * (b.w - 24) / 8;
      ctx.fillStyle = i % 2 ? '#3fae6a' : '#2c7a4b';
      ctx.beginPath(); ctx.arc(px, b.y + 16 + (i % 3) * 8, 11, 0, 7); ctx.fill();
      ctx.fillStyle = ['#ff8fb2', '#ffd166', '#c39bff'][i % 3];
      ctx.beginPath(); ctx.arc(px + 4, b.y + 12 + (i % 3) * 8, 4, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#ffe9c9'; ctx.font = '11px system-ui';
    ctx.fillText(b.kind, b.x + b.w / 2, b.y + b.h - 5);
  }
  // Walls and room names.
  ctx.fillStyle = '#d8e8dd';
  for (const w of WALLS) ctx.fillRect(w.x, w.y, w.w, w.h);
  ctx.fillStyle = 'rgba(255,248,232,0.85)'; ctx.font = 'bold 14px system-ui';
  for (const [x, y, name] of ROOMS) ctx.fillText(name, x, y);
  // Vine curtain, valve, orchid, exit.
  if (!vineCut) {
    ctx.strokeStyle = '#57c46a'; ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(VINE.x + i * 2, VINE.y);
      ctx.quadraticCurveTo(VINE.x + 12, VINE.y + 34, VINE.x + i * 2, VINE.y + VINE.h); ctx.stroke();
    }
    ctx.fillStyle = '#d6ffd9'; ctx.font = 'bold 11px system-ui';
    ctx.fillText('VINE [F cut]', VINE.x, VINE.y - 8);
  }
  ctx.fillStyle = '#57b6ff'; ctx.beginPath(); ctx.arc(VALVE.x, VALVE.y, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#eaf6ff'; ctx.font = 'bold 11px system-ui';
  ctx.fillText(`MIST VALVE [Q] pressure ${pressure}`, VALVE.x, VALVE.y + 30);
  if (!carrying) {
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(ORCHID.x, ORCHID.y, 17, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff8fb2'; ctx.beginPath(); ctx.arc(ORCHID.x, ORCHID.y, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff8e8'; ctx.font = 'bold 12px system-ui';
    ctx.fillText('MOON ORCHID $1,240 [E]', ORCHID.x - 20, ORCHID.y - 28);
  }
  ctx.fillStyle = '#ffd166'; ctx.fillRect(EXIT.x, EXIT.y, EXIT.w, EXIT.h);
  ctx.fillStyle = '#3a2a10'; ctx.font = 'bold 13px system-ui';
  ctx.fillText('EXIT', EXIT.x + 26, EXIT.y + 26);
  ctx.font = '10px system-ui'; ctx.fillText('cistern gate', EXIT.x + 26, EXIT.y + 42);
  if (mistTimer > 0) {
    ctx.fillStyle = 'rgba(220,240,255,0.28)'; ctx.fillRect(10, 94, W - 20, 484);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px system-ui';
    ctx.fillText(`MIST ${mistTimer.toFixed(1)}s — cones -45%`, W / 2, 150);
  }
  for (const g of gardeners) drawCone(g);
  for (const g of gardeners)
    drawPerson(g.x, g.y, g.coat, g.facing, g.name,
      `${gardenerStateAt(g, suspicion)} · ${g.timer}`);
  // You: amber cloak, ringed, labelled, orchid glow when carrying.
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(player.x, player.y, 21, 0, 7); ctx.stroke();
  drawPerson(player.x, player.y, '#f59e0b', player.facing, 'YOU',
    carrying ? 'carrying orchid — shade halved' : 'in fern shade');
  drawHud();
}
function drawHud() {
  ctx.fillStyle = '#10231d'; ctx.fillRect(0, 0, W, 84);
  ctx.fillStyle = '#fff8e8'; ctx.textAlign = 'left';
  ctx.font = 'bold 25px system-ui';
  ctx.fillText('CROSS THE MOONPOOL NOW — or Mara locks the $1,240 Moon Orchid', 18, 34);
  ctx.font = '14px system-ui'; ctx.fillStyle = '#b8ffe9';
  ctx.fillText(`Level ${level + 1}/${totals.levels} · ${layout.name} · ${layout.moon} · ` +
    `WARY ${Math.round(suspicion)}% (peak ${Math.round(peak)}%) · orchid $${Math.round(orchidValue)} · ${FORECAST[0]}`, 18, 60);
  ctx.fillStyle = '#10231d'; ctx.fillRect(0, 588, W, 52);
  ctx.fillStyle = '#ffe9c9'; ctx.font = 'bold 13px system-ui';
  const moves = NEXT_MOVES.map((m) => `${m.key} ${m.label}: ${m.detail}`).join('   ·   ');
  ctx.fillText(moves, 18, 610);
  ctx.font = '12px system-ui'; ctx.fillStyle = '#b8ffe9';
  ctx.fillText(`${message}  WASD move · Shift dash · Q mist · F cut vine · E orchid · R retry`, 18, 630);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!finished) {
    stepPlayer(dt); stepGardeners(dt); stepSuspicion(dt);
    if (mistTimer > 0) mistTimer -= dt;
    if (wetTimer > 0) wetTimer -= dt;
    layout.moonpoolX += Math.sin(now / 9000) * 4 * dt; // moon drifts
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
export { NEXT_MOVES, TRICKS, FORECAST };
