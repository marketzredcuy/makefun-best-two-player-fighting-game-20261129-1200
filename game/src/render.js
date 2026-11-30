// ASHFALL DUEL — every pixel on screen: stages, fighters, HUD,
// particles, banners and menus. One job: draw the state, never change it.
import { GROUND_Y, VIEW } from './config.js';
import { ARENAS, FIGHTERS } from './fighters.js';

const lagHp = new Map();

function laggedHp(f) {
  const shown = lagHp.get(f) ?? f.hp;
  const next = shown + (f.hp - shown) * 0.12;
  lagHp.set(f, Math.abs(f.hp - next) < 0.3 ? f.hp : next);
  return next;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function outlineText(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// ---- stages ----
export function drawStage(ctx, arena, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, arena.skyTop);
  sky.addColorStop(0.55, arena.skyMid);
  sky.addColorStop(1, arena.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 2);
  // Sun / moon glow.
  const glow = ctx.createRadialGradient(1020, 130, 10, 1020, 130, 180);
  glow.addColorStop(0, 'rgba(255,220,140,0.9)');
  glow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(820, -60, 400, 380);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(1020, 130, 44, 0, Math.PI * 2); ctx.fill();
  // Distant silhouettes.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  if (arena.id === 'volcano') {
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y); ctx.lineTo(180, 380); ctx.lineTo(300, 470);
    ctx.lineTo(420, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(820, GROUND_Y); ctx.lineTo(1010, 330); ctx.lineTo(1130, 450);
    ctx.lineTo(1280, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = arena.lava;
    ctx.beginPath(); ctx.moveTo(985, 352); ctx.lineTo(1010, 330); ctx.lineTo(1035, 352); ctx.lineTo(1022, 344); ctx.lineTo(1010, 360); ctx.lineTo(998, 344); ctx.closePath(); ctx.fill();
  } else if (arena.id === 'temple') {
    for (const [x, w, h] of [[90, 70, 210], [300, 90, 280], [880, 80, 240], [1120, 70, 200]]) {
      ctx.fillRect(x, GROUND_Y - h, w, h);
      ctx.beginPath(); ctx.moveTo(x - 14, GROUND_Y - h); ctx.lineTo(x + w / 2, GROUND_Y - h - 46); ctx.lineTo(x + w + 14, GROUND_Y - h); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = arena.lava;
    for (const x of [125, 345, 920, 1155]) { ctx.beginPath(); ctx.arc(x, GROUND_Y - 120, 7, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.beginPath(); ctx.ellipse(220, 420, 260, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1050, 380, 300, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(640, 300, 200, 34, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Rain on the temple stage.
  if (arena.id === 'temple') {
    ctx.strokeStyle = 'rgba(180,210,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 60; i += 1) {
      const x = ((i * 173 + time * 9) % 1320) - 20;
      const y = ((i * 97 + time * 16) % 620);
      ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18);
    }
    ctx.stroke();
  }
  // Ground.
  const gnd = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW.height);
  gnd.addColorStop(0, arena.groundTop);
  gnd.addColorStop(1, arena.ground);
  ctx.fillStyle = gnd;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 3);
  if (arena.id === 'volcano') {
    ctx.fillStyle = arena.lava;
    for (let i = 0; i < 5; i += 1) {
      const x = 120 + i * 260 + Math.sin(time * 0.05 + i) * 8;
      ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 62, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// ---- fighters ----
function drawWeapon(ctx, f, armX, armY, ext) {
  const def = f.def;
  ctx.save();
  ctx.translate(armX, armY);
  ctx.fillStyle = def.dark;
  ctx.strokeStyle = def.accent;
  ctx.lineWidth = 2;
  if (def.weapon === 'katana') {
    ctx.rotate(-0.5 + ext * 0.25);
    ctx.fillStyle = '#e8e8f2';
    ctx.fillRect(0, -3, 74 + ext * 10, 6);
    ctx.fillStyle = def.dark;
    ctx.fillRect(-14, -4, 16, 8);
  } else if (def.weapon === 'mauls') {
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(0, -4, 26, 8);
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(34, 0, 15, 0, Math.PI * 2); ctx.fill();
  } else if (def.weapon === 'whip') {
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(30, -18 + ext * 8, 62 + ext * 14, 6);
    ctx.stroke();
  } else if (def.weapon === 'fans') {
    ctx.fillStyle = def.accent;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34 + ext * 8, -16); ctx.lineTo(34 + ext * 8, 16); ctx.closePath(); ctx.fill();
  } else if (def.weapon === 'stonefists') {
    ctx.fillStyle = '#8d8272';
    rr(ctx, -6, -13, 30, 26, 6); ctx.fill();
    ctx.strokeRect(-6, -13, 30, 26);
  } else {
    ctx.fillStyle = def.accent;
    ctx.beginPath(); ctx.arc(8, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = def.dark; ctx.stroke();
  }
  ctx.restore();
}

export function drawFighter(ctx, f, time, scale = 1) {
  const def = f.def;
  const bob = f.state === 'idle' || f.state === 'block' ? Math.sin(time * 0.09 + f.x) * 2 : 0;
  const lean = f.state === 'hit' ? -0.18 : f.state === 'attack' ? 0.08 : 0;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing * scale, scale);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 44, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (f.state === 'ko') {
    ctx.rotate(-1.35);
    ctx.translate(0, -18);
  } else {
    ctx.translate(0, bob);
    ctx.rotate(lean);
    if (!f.grounded) ctx.translate(0, -6);
  }
  const wide = def.silhouette === 'brute' ? 1.35 : def.silhouette === 'guardian' ? 1.25 : def.silhouette === 'dancer' || def.silhouette === 'blade' ? 0.85 : 1;
  const tall = def.silhouette === 'brute' ? 1.1 : def.silhouette === 'dancer' ? 1.04 : 1;
  // Legs.
  ctx.strokeStyle = def.cloth;
  ctx.lineWidth = 11 * wide;
  ctx.lineCap = 'round';
  const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 14 : 0;
  const air = !f.grounded ? 16 : 0;
  ctx.beginPath(); ctx.moveTo(-6, -72 * tall); ctx.lineTo(-12 - swing, -6 - air); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -72 * tall); ctx.lineTo(12 + swing, -6 - air); ctx.stroke();
  // Robe for the monk covers the legs.
  if (def.silhouette === 'monk') {
    ctx.fillStyle = def.cloth;
    ctx.beginPath(); ctx.moveTo(-22, -118 * tall); ctx.lineTo(22, -118 * tall); ctx.lineTo(16, -8); ctx.lineTo(-16, -8); ctx.closePath(); ctx.fill();
  }
  // Torso.
  ctx.fillStyle = def.color;
  rr(ctx, -23 * wide, -142 * tall, 46 * wide, 74 * tall, 10); ctx.fill();
  ctx.fillStyle = def.dark;
  ctx.fillRect(-23 * wide, -84 * tall, 46 * wide, 8);
  ctx.fillStyle = def.accent;
  ctx.fillRect(-23 * wide, -142 * tall, 46 * wide, 5);
  // Shoulder plates for the guardian and brute.
  if (def.silhouette === 'guardian' || def.silhouette === 'brute') {
    ctx.fillStyle = def.dark;
    ctx.beginPath(); ctx.arc(-20 * wide, -134 * tall, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(20 * wide, -134 * tall, 13, 0, Math.PI * 2); ctx.fill();
  }
  // Head.
  ctx.fillStyle = def.skin;
  ctx.beginPath(); ctx.arc(4, -156 * tall, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(10, -158 * tall, 2.4, 0, Math.PI * 2); ctx.fill();
  // Headgear per silhouette.
  if (def.silhouette === 'brawler') {
    ctx.fillStyle = def.accent;
    ctx.fillRect(-10, -168 * tall, 28, 6);
    ctx.fillRect(-12, -168 * tall, 5, 22);
  } else if (def.silhouette === 'blade') {
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(0, -168 * tall, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.fillRect(-10, -162 * tall, 28, 4);
  } else if (def.silhouette === 'monk') {
    ctx.strokeStyle = def.accent;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(4, -156 * tall, 17, 0.3, Math.PI - 0.3); ctx.stroke();
  } else if (def.silhouette === 'dancer') {
    ctx.fillStyle = def.accent;
    ctx.beginPath(); ctx.moveTo(-8, -166 * tall); ctx.lineTo(-30 - Math.sin(time * 0.12) * 6, -150 * tall); ctx.lineTo(-8, -156 * tall); ctx.closePath(); ctx.fill();
  } else if (def.silhouette === 'guardian') {
    ctx.fillStyle = '#6b6252';
    ctx.beginPath(); ctx.arc(4, -158 * tall, 16, Math.PI, 0); ctx.fill();
  }
  // Arms: back arm, then front arm with the weapon and attack extension.
  const move = f.currentMove ? f.currentMove() : null;
  let ext = 0;
  if (f.state === 'attack' && move) {
    const p = f.attackT / move.startup;
    ext = p < 1 ? -14 * (1 - p) : 34;
    if (f.attackT > move.startup + 4) ext = 34 - (f.attackT - move.startup - 4) * 3;
    ext = Math.max(0, ext);
  }
  ctx.strokeStyle = def.skin;
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-8, -128 * tall); ctx.lineTo(-24, -104 * tall); ctx.stroke();
  ctx.strokeStyle = def.color;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -128 * tall); ctx.lineTo(26 + ext, -118 * tall + (f.state === 'attack' ? -8 : 0)); ctx.stroke();
  drawWeapon(ctx, f, 26 + ext, -118 * tall + (f.state === 'attack' ? -8 : 0), ext);
  // Katana rests on the back when idle.
  if (def.weapon === 'katana' && f.state !== 'attack') {
    ctx.save();
    ctx.translate(-14, -128 * tall);
    ctx.rotate(0.7);
    ctx.fillStyle = '#e8e8f2';
    ctx.fillRect(0, -2, 52, 4);
    ctx.restore();
  }
  // Block shield.
  if (f.state === 'block') {
    ctx.strokeStyle = 'rgba(160,220,255,0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(34, -108 * tall, 34, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = 'rgba(160,220,255,0.18)';
    ctx.beginPath(); ctx.arc(34, -108 * tall, 34, -1.1, 1.1); ctx.closePath(); ctx.fill();
  }
  // Hit flash.
  if (f.flash > 0) {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#ffffff';
    rr(ctx, -26 * wide, -172 * tall, 56 * wide, 172 * tall, 10); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawProjectile(ctx, p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = p.def.color;
  ctx.shadowColor = p.def.color;
  ctx.shadowBlur = 14;
  if (p.def.shape === 'rock') {
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(-5, -5, 5, 0, Math.PI * 2); ctx.fill();
  } else if (p.def.shape === 'wave') {
    ctx.beginPath(); ctx.ellipse(0, 0, 28, 12, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    if (pt.shape === 'ember') {
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size * 0.6);
    }
  }
  ctx.globalAlpha = 1;
}

// ---- HUD ----
function drawHealthBar(ctx, f, x, y, w, mirror) {
  const pct = Math.max(0, f.hp / f.maxHp);
  const lag = Math.max(0, laggedHp(f) / f.maxHp);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, x - 3, y - 3, w + 6, 32, 6); ctx.fill();
  ctx.fillStyle = '#3a0d0d';
  rr(ctx, x, y, w, 26, 4); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  const lagW = lag * w;
  if (mirror) rr(ctx, x + w - lagW, y, lagW, 26, 4); else rr(ctx, x, y, lagW, 26, 4);
  ctx.fill();
  ctx.fillStyle = f.hp < 30 ? '#ff3b30' : f.def.color;
  const hpW = pct * w;
  if (mirror) rr(ctx, x + w - hpW, y, hpW, 26, 4); else rr(ctx, x, y, hpW, 26, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, 26, 4); ctx.stroke();
}

function drawMeter(ctx, f, x, y, w, mirror) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  rr(ctx, x - 2, y - 2, w + 4, 14, 4); ctx.fill();
  ctx.fillStyle = '#12233d';
  rr(ctx, x, y, w, 10, 3); ctx.fill();
  const mw = (f.meter / 100) * w;
  ctx.fillStyle = f.meter >= 100 ? f.def.accent : '#4fc3ff';
  if (mw > 0) {
    if (mirror) rr(ctx, x + w - mw, y, mw, 10, 3); else rr(ctx, x, y, mw, 10, 3);
    ctx.fill();
  }
  if (f.meter >= 100) text(ctx, 'SUPER READY — ' + f.def.super.name.toUpperCase(), x + w / 2, y + 64, '900 13px Arial', f.def.accent);
}

function drawHud(ctx, match) {
  const { a, b } = match;
  text(ctx, a.def.name, 44, 22, '900 20px Arial', '#ffffff', 'left');
  text(ctx, b.def.name, 1236, 22, '900 20px Arial', '#ffffff', 'right');
  drawHealthBar(ctx, a, 44, 34, 500, false);
  drawHealthBar(ctx, b, 736, 34, 500, true);
  drawMeter(ctx, a, 44, 68, 220, false);
  drawMeter(ctx, b, 1016, 68, 220, true);
  // Round pips.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < a.roundsWon ? a.def.accent : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(60 + i * 24, 100, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < b.roundsWon ? b.def.accent : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1220 - i * 24, 100, 8, 0, Math.PI * 2); ctx.fill();
  }
  // Timer.
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.beginPath(); ctx.arc(640, 52, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 52, 34, 0, Math.PI * 2); ctx.stroke();
  const secs = Math.ceil(match.timer / 60);
  text(ctx, String(secs), 640, 54, '900 30px Arial', secs <= 10 ? '#ff5040' : '#ffffff');
  text(ctx, 'ROUND ' + match.round, 640, 104, '900 15px Arial', 'rgba(255,255,255,0.8)');
}

function drawBanner(ctx, big, sub, pop) {
  const s = Math.min(1, pop * 1.4);
  ctx.save();
  ctx.translate(640, 300);
  ctx.scale(s, s);
  ctx.globalAlpha = Math.min(1, pop * 2);
  outlineText(ctx, big, 0, 0, '900 92px Arial', '#ffd23f');
  if (sub) text(ctx, sub, 0, 66, '700 24px Arial', '#ffffff');
  ctx.restore();
  ctx.globalAlpha = 1;
}

// ---- screens ----
function drawTitle(ctx, demo, time) {
  drawStage(ctx, ARENAS[0], time);
  if (demo) {
    drawFighter(ctx, demo.a, time);
    drawFighter(ctx, demo.b, time);
    drawParticles(ctx, demo.particles);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, 'ASHFALL', 640, 190, '900 120px Arial', '#ff7a1a');
  outlineText(ctx, 'DUEL', 640, 300, '900 120px Arial', '#ffd23f');
  text(ctx, 'SIX FIGHTERS · THREE ARENAS · ONE VOLCANO', 640, 392, '700 22px Arial', '#ffffff');
  text(ctx, 'TWO PLAYERS · ONE KEYBOARD · BEST OF THREE', 640, 426, '700 18px Arial', 'rgba(255,255,255,0.75)');
  const pulse = 0.6 + Math.sin(time * 0.12) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS ENTER OR CLICK TO START', 640, 500, '900 26px Arial', '#ffffff');
  ctx.globalAlpha = 1;
  text(ctx, 'P1  A/D move · W jump · S block · F jab · G heavy · H fireball · J super', 640, 580, '700 16px Arial', 'rgba(255,255,255,0.85)');
  text(ctx, 'P2  ←/→ move · ↑ jump · ↓ block · NUM 1 jab · NUM 2 heavy · NUM 3 fireball · NUM 0 super', 640, 606, '700 16px Arial', 'rgba(255,255,255,0.85)');
  text(ctx, 'Double-tap a direction to dash · M mutes sound', 640, 640, '700 15px Arial', 'rgba(255,255,255,0.6)');
}

function wrapLines(ctx, str, maxWidth, font) {
  ctx.font = font;
  const words = str.split(' ');
  const lines = [''];
  for (const w of words) {
    const test = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && lines[lines.length - 1]) lines.push(w);
    else lines[lines.length - 1] = test;
  }
  return lines;
}

function drawSelect(ctx, sel, time) {
  ctx.fillStyle = '#160a12';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawStage(ctx, ARENAS[0], time);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, 'CHOOSE YOUR FIGHTER', 640, 66, '900 50px Arial', '#ffd23f');
  text(ctx, 'P1 picks with A / D + F  ·  P2 picks with ← / → + NUM 1  ·  or click a card', 640, 106, '700 17px Arial', 'rgba(255,255,255,0.85)');
  const cardW = 186;
  const gap = 14;
  const total = FIGHTERS.length * cardW + (FIGHTERS.length - 1) * gap;
  const x0 = (VIEW.width - total) / 2;
  FIGHTERS.forEach((def, i) => {
    const x = x0 + i * (cardW + gap);
    const y = 130;
    const isP1 = sel.cursor1 === i;
    const isP2 = sel.cursor2 === i;
    const locked1 = sel.p1Locked && sel.p1 === i;
    const locked2 = sel.p2Locked && sel.p2 === i;
    ctx.fillStyle = locked1 || locked2 ? 'rgba(255,210,63,0.25)' : 'rgba(0,0,0,0.6)';
    rr(ctx, x, y, cardW, 480, 12); ctx.fill();
    ctx.strokeStyle = isP1 ? '#ff7a1a' : isP2 ? '#4fc3ff' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = isP1 || isP2 ? 4 : 2;
    rr(ctx, x, y, cardW, 480, 12); ctx.stroke();
    // Portrait: draw the fighter small, standing on the card.
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 8, y + 8, cardW - 16, 220); ctx.clip();
    const grad = ctx.createLinearGradient(0, y, 0, y + 228);
    grad.addColorStop(0, def.dark);
    grad.addColorStop(1, '#160a12');
    ctx.fillStyle = grad;
    ctx.fillRect(x + 8, y + 8, cardW - 16, 220);
    const ghost = { def, x: x + cardW / 2, y: y + 218, facing: 1, state: 'idle', stateT: 0, attackKind: null, attackT: 0, flash: 0, walkPhase: 0, grounded: true, currentMove: () => null };
    drawFighter(ctx, ghost, time + i * 20, 0.85);
    ctx.restore();
    text(ctx, def.name, x + cardW / 2, y + 258, '900 26px Arial', def.color);
    text(ctx, def.title, x + cardW / 2, y + 286, '700 15px Arial', '#ffffff');
    // Mini stat bars: HP / speed / power.
    const stats = [['HP', def.hp / 115], ['SPD', def.speed / 4.4], ['PWR', (def.heavy.damage + def.super.damage) / 46]];
    stats.forEach(([label, v], s) => {
      const by = y + 310 + s * 22;
      text(ctx, label, x + 16, by, '700 12px Arial', 'rgba(255,255,255,0.7)', 'left');
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(x + 52, by - 5, cardW - 68, 10);
      ctx.fillStyle = def.color;
      ctx.fillRect(x + 52, by - 5, (cardW - 68) * v, 10);
    });
    const blurbLines = wrapLines(ctx, def.blurb, cardW - 24, '400 12px Arial').slice(0, 3);
    blurbLines.forEach((line, li) => {
      text(ctx, line, x + cardW / 2, y + 380 + li * 18, '400 12px Arial', 'rgba(255,255,255,0.7)');
    });
    if (isP1) text(ctx, '◀ P1 ▶', x + cardW / 2, y + 438, '900 16px Arial', '#ff7a1a');
    if (isP2) text(ctx, '◀ P2 ▶', x + cardW / 2, y + 438 + (isP1 ? 20 : 0), '900 16px Arial', '#4fc3ff');
    if (locked1) text(ctx, '✓ P1 LOCKED', x + cardW / 2, y + 460, '900 15px Arial', '#ffd23f');
    if (locked2) text(ctx, '✓ P2 LOCKED', x + cardW / 2, y + 460, '900 15px Arial', '#4fc3ff');
  });
  if (sel.p1Locked && sel.p2Locked) {
    text(ctx, 'BOTH LOCKED — PRESS ENTER FOR THE ARENA', 640, 652, '900 20px Arial', '#ffd23f');
  }
}

function drawArena(ctx, sel, time) {
  ctx.fillStyle = '#0d0a18';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, 'CHOOSE YOUR ARENA', 640, 90, '900 52px Arial', '#ffd23f');
  text(ctx, 'P1: A / D + F  ·  or click a card  ·  the stage is only a backdrop — every fight stays fair', 640, 134, '700 17px Arial', 'rgba(255,255,255,0.85)');
  const cardW = 360;
  const gap = 30;
  const total = ARENAS.length * cardW + (ARENAS.length - 1) * gap;
  const x0 = (VIEW.width - total) / 2;
  ARENAS.forEach((arena, i) => {
    const x = x0 + i * (cardW + gap);
    const y = 180;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, cardW, 300); ctx.clip();
    // Miniature of the stage: reuse the stage painter on a small canvas via transform.
    ctx.translate(x, y);
    ctx.scale(cardW / VIEW.width, 300 / 620);
    drawStage(ctx, arena, time);
    ctx.restore();
    ctx.strokeStyle = sel.arenaCursor === i ? '#ffd23f' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = sel.arenaCursor === i ? 5 : 2;
    ctx.strokeRect(x, y, cardW, 300);
    text(ctx, arena.name, x + cardW / 2, y + 336, '900 28px Arial', '#ffffff');
    text(ctx, arena.sub, x + cardW / 2, y + 368, '700 16px Arial', 'rgba(255,255,255,0.75)');
    if (sel.arenaCursor === i) text(ctx, '◀ SELECTED ▶', x + cardW / 2, y + 404, '900 16px Arial', '#ffd23f');
  });
  text(ctx, 'PRESS ENTER TO FIGHT', 640, 600, '900 22px Arial', '#ffffff');
}

function drawMatchEnd(ctx, match, time) {
  const w = match.winner;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, w.def.name + ' WINS!', 640, 250, '900 96px Arial', w.def.accent);
  text(ctx, w.def.title + ' takes the match ' + w.roundsWon + ' — ' + (w === match.a ? match.b.roundsWon : match.a.roundsWon), 640, 330, '700 24px Arial', '#ffffff');
  text(ctx, 'Best of three · ' + match.arena.name, 640, 366, '700 18px Arial', 'rgba(255,255,255,0.75)');
  const pulse = 0.6 + Math.sin(time * 0.12) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, 'ENTER — REMATCH      ESC — FIGHTER SELECT', 640, 450, '900 22px Arial', '#ffffff');
  ctx.globalAlpha = 1;
}

// ---- main entry ----
export function render(ctx, ui) {
  ctx.save();
  if (ui.screen === 'title') {
    drawTitle(ctx, ui.demo, ui.time);
  } else if (ui.screen === 'select') {
    drawSelect(ctx, ui.sel, ui.time);
  } else if (ui.screen === 'arena') {
    drawArena(ctx, ui.sel, ui.time);
  } else {
    const match = ui.match;
    const shakeX = match.shake > 0.5 ? Math.sin(ui.time * 1.7) * match.shake * 0.6 : 0;
    const shakeY = match.shake > 0.5 ? Math.cos(ui.time * 2.3) * match.shake * 0.6 : 0;
    ctx.translate(shakeX, shakeY);
    drawStage(ctx, match.arena, ui.time);
    drawFighter(ctx, match.a, ui.time, 1.15);
    drawFighter(ctx, match.b, ui.time, 1.15);
    for (const p of match.projectiles) drawProjectile(ctx, p);
    drawParticles(ctx, match.particles);
    drawHud(ctx, match);
    if (match.phase === 'intro') {
      drawBanner(ctx, 'ROUND ' + match.round, match.a.def.name + '  VS  ' + match.b.def.name, Math.min(1, match.phaseT / 20));
    } else if (match.phase === 'fight' && match.phaseT < 40) {
      drawBanner(ctx, 'FIGHT!', '', Math.min(1, match.phaseT / 10));
    } else if (match.phase === 'roundEnd') {
      drawBanner(ctx, match.banner, match.bannerSub, Math.min(1, match.phaseT / 12));
    }
    if (ui.screen === 'matchEnd') drawMatchEnd(ctx, match, ui.time);
    text(ctx, 'M mute · ESC menu', 640, 700, '700 13px Arial', 'rgba(255,255,255,0.5)');
  }
  ctx.restore();
}
