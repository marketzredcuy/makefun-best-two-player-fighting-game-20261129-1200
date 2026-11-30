// ASHFALL DUEL — boot and the screen state machine: title, fighter
// select, arena select, fight, match end. One job: own the loop and
// the screens; the rules live in combat.js, the pixels in render.js.
import { Match } from './combat.js';
import { autopilot } from './ai.js';
import { arenaById, fighterById, ARENAS, FIGHTERS } from './fighters.js';
import { createInput, readFighterInput } from './input.js';
import { Sfx } from './audio.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { P1_KEYS, P2_KEYS, VIEW } from './config.js';
import { mulberry32 } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '7') || 7;

const input = createInput(canvas);
const sfx = new Sfx();
let time = 0;

function newDemoMatch() {
  const rng = mulberry32((Math.random() * 1e9) | 0);
  const a = FIGHTERS[(Math.random() * FIGHTERS.length) | 0];
  let b = FIGHTERS[(Math.random() * FIGHTERS.length) | 0];
  if (b.id === a.id) b = FIGHTERS[(FIGHTERS.indexOf(a) + 1) % FIGHTERS.length];
  const match = new Match(a, b, ARENAS[0], rng, sfx);
  match.phase = 'fight';
  match.phaseT = 45;
  return match;
}

const ui = {
  screen: 'title',
  time: 0,
  demo: newDemoMatch(),
  demoRng: mulberry32(99),
  match: null,
  sel: { cursor1: 0, cursor2: 1, p1: 0, p2: 1, p1Locked: false, p2Locked: false, arenaCursor: 0 },
};

// ---- screenshot mode: stage one fixed scene, render once, signal ready ----
if (shotName) {
  const staged = stageShot(shotName);
  ui.screen = staged.screen;
  ui.match = staged.match ?? null;
  if (staged.sel) ui.sel = staged.sel;
  ui.time = 120;
  render(ctx, ui);
  document.title = 'shot-ready';
} else {
  // ---- live game ----
  function startMatch() {
    const rng = mulberry32((Date.now() % 2147483647) | 0);
    ui.match = new Match(
      fighterById(FIGHTERS[ui.sel.p1].id),
      fighterById(FIGHTERS[ui.sel.p2].id),
      arenaById(ARENAS[ui.sel.arenaCursor].id),
      rng,
      sfx,
    );
    ui.screen = 'fight';
  }

  function cardAt(x, y, cardW, gap, count, top, height) {
    const total = count * cardW + (count - 1) * gap;
    const x0 = (VIEW.width - total) / 2;
    for (let i = 0; i < count; i += 1) {
      const cx = x0 + i * (cardW + gap);
      if (x >= cx && x <= cx + cardW && y >= top && y <= top + height) return i;
    }
    return -1;
  }

  function stepTitle() {
    ui.demo.step(
      autopilot(ui.demo.a, ui.demo.b, ui.demoRng, ui.demo.frame),
      autopilot(ui.demo.b, ui.demo.a, ui.demoRng, ui.demo.frame),
    );
    if (ui.demo.phase === 'matchEnd' || ui.demo.phase === 'roundEnd' && ui.demo.phaseT > 140) {
      ui.demo = newDemoMatch();
    }
    if (input.wasPressed('Enter') || input.mouse.clicked) {
      sfx.ensure(); sfx.select();
      ui.screen = 'select';
    }
  }

  function stepSelect() {
    const s = ui.sel;
    if (!s.p1Locked) {
      if (input.wasPressed(P1_KEYS.left)) { s.cursor1 = (s.cursor1 + FIGHTERS.length - 1) % FIGHTERS.length; sfx.click(); }
      if (input.wasPressed(P1_KEYS.right)) { s.cursor1 = (s.cursor1 + 1) % FIGHTERS.length; sfx.click(); }
      if (input.wasPressed(P1_KEYS.jab)) { s.p1 = s.cursor1; s.p1Locked = true; sfx.select(); }
    }
    if (!s.p2Locked) {
      if (input.wasPressed(P2_KEYS.left)) { s.cursor2 = (s.cursor2 + FIGHTERS.length - 1) % FIGHTERS.length; sfx.click(); }
      if (input.wasPressed(P2_KEYS.right)) { s.cursor2 = (s.cursor2 + 1) % FIGHTERS.length; sfx.click(); }
      if (input.wasPressed(P2_KEYS.jab)) { s.p2 = s.cursor2; s.p2Locked = true; sfx.select(); }
    }
    if (input.mouse.clicked) {
      const i = cardAt(input.mouse.clickX, input.mouse.clickY, 186, 14, FIGHTERS.length, 130, 480);
      if (i >= 0) {
        if (!s.p1Locked) { s.cursor1 = i; s.p1 = i; s.p1Locked = true; sfx.select(); }
        else if (!s.p2Locked) { s.cursor2 = i; s.p2 = i; s.p2Locked = true; sfx.select(); }
      }
    }
    if (input.wasPressed('Escape')) {
      s.p1Locked = false; s.p2Locked = false;
      ui.screen = 'title';
    }
    if (s.p1Locked && s.p2Locked && input.wasPressed('Enter')) {
      sfx.select();
      ui.screen = 'arena';
    }
  }

  function stepArena() {
    const s = ui.sel;
    if (input.wasPressed(P1_KEYS.left)) { s.arenaCursor = (s.arenaCursor + ARENAS.length - 1) % ARENAS.length; sfx.click(); }
    if (input.wasPressed(P1_KEYS.right)) { s.arenaCursor = (s.arenaCursor + 1) % ARENAS.length; sfx.click(); }
    if (input.mouse.clicked) {
      const i = cardAt(input.mouse.clickX, input.mouse.clickY, 360, 30, ARENAS.length, 180, 300);
      if (i >= 0) { s.arenaCursor = i; sfx.select(); startMatch(); return; }
    }
    if (input.wasPressed('Enter') || input.wasPressed(P1_KEYS.jab)) {
      sfx.select();
      startMatch();
    }
    if (input.wasPressed('Escape')) ui.screen = 'select';
  }

  function stepFight() {
    const match = ui.match;
    if (match.phase === 'fight' || match.phase === 'intro' || match.phase === 'roundEnd') {
      match.step(readFighterInput(input, P1_KEYS), readFighterInput(input, P2_KEYS));
    }
    if (match.phase === 'matchEnd') ui.screen = 'matchEnd';
  }

  function stepMatchEnd() {
    if (input.wasPressed('Enter')) { sfx.select(); startMatch(); }
    if (input.wasPressed('Escape')) {
      ui.sel.p1Locked = false; ui.sel.p2Locked = false;
      ui.screen = 'select';
    }
  }

  function frame() {
    time += 1;
    ui.time = time;
    if (input.wasPressed('KeyM')) sfx.toggleMute();
    if (input.wasPressed('Escape') && ui.screen === 'fight') {
      ui.sel.p1Locked = false; ui.sel.p2Locked = false;
      ui.screen = 'select';
    } else if (ui.screen === 'title') stepTitle();
    else if (ui.screen === 'select') stepSelect();
    else if (ui.screen === 'arena') stepArena();
    else if (ui.screen === 'fight') stepFight();
    else if (ui.screen === 'matchEnd') stepMatchEnd();
    render(ctx, ui);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  canvas.addEventListener('mousedown', () => sfx.ensure());
  window.addEventListener('keydown', () => sfx.ensure(), { once: true });
  document.title = 'ASHFALL DUEL';
  // Debug handle for local playtests (read-only state inspection).
  window.__ashfall = ui;
  requestAnimationFrame(frame);
}
