// ASHFALL DUEL — staged screenshot scenes. One job: put the real game
// into a fixed, photogenic state with a fixed seed, so every screenshot
// is a true render of the game's own code and the same seed always
// gives the same frame. Each scene plays the real rules forward with
// the autopilot, then freezes one telling moment.
import { Match } from './combat.js';
import { autopilot } from './ai.js';
import { arenaById, fighterById } from './fighters.js';
import { mulberry32 } from './random.js';
import { Sfx } from './audio.js';

const SILENT = new Sfx();
SILENT.muted = true;

function runSteps(match, steps, rng) {
  for (let i = 0; i < steps; i += 1) {
    match.step(
      autopilot(match.a, match.b, rng, match.frame),
      autopilot(match.b, match.a, rng, match.frame),
    );
    if (match.phase === 'roundEnd' || match.phase === 'matchEnd') break;
  }
}

function blankInput() {
  return { left: false, right: false, jump: false, block: false, jab: false, heavy: false, projectile: false, super: false };
}

// Cover: KALA vs SENJA on the volcano, mid-fight, a fireball in the
// air, both fighters bloodied, sparks flying.
function stageCover() {
  const rng = mulberry32(11);
  const match = new Match(fighterById('kala'), fighterById('senja'), arenaById('volcano'), rng, SILENT);
  match.phase = 'fight';
  match.phaseT = 45;
  runSteps(match, 430, rng);
  match.a.hp = 64; match.b.hp = 58;
  match.a.meter = 72; match.b.meter = 91;
  match.timer = 71 * 60;
  match.projectiles = [];
  // Freeze the moment: SENJA blocking, KALA mid-heavy, an ember bolt mid-air.
  match.a.state = 'attack'; match.a.attackKind = 'heavy'; match.a.attackT = 13;
  match.b.state = 'block'; match.b.blocking = true;
  match.a.x = 520; match.b.x = 740;
  match.a.facing = 1; match.b.facing = -1;
  const bolt = { owner: match.a, def: match.a.def.projectile, x: 640, y: 520, vx: 10, life: 90, dead: false, update() {} };
  match.projectiles = [bolt];
  match.sparks(640, 520, '#ffd23f', 16);
  match.sparks(700, 540, '#cfe8ff', 8);
  match.phase = 'fight';
  match.phaseT = 45;
  return match;
}

// Roster: the character select screen itself, P1 on KALA, P2 on SENJA.
function stageSelect() {
  return {
    screen: 'select',
    sel: { cursor1: 0, cursor2: 1, p1: 0, p2: 1, p1Locked: true, p2Locked: true, arenaCursor: 0 },
  };
}

// Clash: TIRTA vs BARA in the rain, both projectiles meeting mid-air,
// both fighters on low health — a round about to end.
function stageClash() {
  const rng = mulberry32(23);
  const match = new Match(fighterById('tirta'), fighterById('bara'), arenaById('temple'), rng, SILENT);
  match.phase = 'fight';
  match.phaseT = 45;
  runSteps(match, 300, rng);
  match.a.hp = 31; match.b.hp = 27;
  match.a.meter = 88; match.b.meter = 64;
  match.timer = 34 * 60;
  match.a.x = 470; match.b.x = 810;
  match.a.facing = 1; match.b.facing = -1;
  match.projectiles = [];
  const tide = { owner: match.a, def: match.a.def.projectile, x: 600, y: 520, vx: 11, life: 90, dead: false, update() {} };
  const rock = { owner: match.b, def: match.b.def.projectile, x: 660, y: 520, vx: -7, life: 90, dead: false, update() {} };
  match.projectiles = [tide, rock];
  match.sparks(630, 520, '#ffffff', 20);
  match.phase = 'fight';
  match.phaseT = 45;
  return match;
}

// K.O.: ANGIN lands the final blow on BATU under the sunset sky.
function stageKo() {
  const rng = mulberry32(37);
  const match = new Match(fighterById('angin'), fighterById('batu'), arenaById('sky'), rng, SILENT);
  match.phase = 'fight';
  match.phaseT = 45;
  runSteps(match, 500, rng);
  match.b.hp = 4;
  match.a.meter = 100; match.b.meter = 41;
  match.timer = 12 * 60;
  match.a.x = 580; match.b.x = 690;
  match.a.facing = 1; match.b.facing = -1;
  // The deciding heavy lands now, for real, through the rules.
  // Make sure BATU is not blocking it, or the blow only chips him.
  match.b.state = 'idle'; match.b.blocking = false;
  match.a.state = 'attack'; match.a.attackKind = 'heavy'; match.a.attackT = 11;
  match.a.attackHitDone = false;
  match.resolveStrike(match.a, match.b, match.a.def.heavy, 'heavy');
  match.phase = 'roundEnd';
  match.phaseT = 14;
  match.a.state = 'idle';
  match.a.x = 560;
  return match;
}

// Stage one of cover | select | clash | ko and return what render() needs.
export function stageShot(name) {
  if (name === 'select') return stageSelect();
  if (name === 'clash') return { screen: 'fight', match: stageClash() };
  if (name === 'ko') return { screen: 'fight', match: stageKo() };
  return { screen: 'fight', match: stageCover() };
}

export function unusedBlankInput() { return blankInput(); }
