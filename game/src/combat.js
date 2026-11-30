// ASHFALL DUEL — the fight itself: fighters, projectiles, particles,
// the match state machine (intro, fight, round end, match end).
// One job: the rules. Rendering lives in render.js, input in input.js.
import {
  BODY_HALF, FLOOR_LEFT, FLOOR_RIGHT, GRAVITY, GROUND_Y,
  HITSTOP_HEAVY, HITSTOP_JAB, HITSTOP_SUPER, PUSH_APART, ROUND_TIME,
  ROUNDS_TO_WIN,
} from './config.js';
import { range } from './random.js';

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = def.hp;
    this.maxHp = def.hp;
    this.meter = 0;
    this.roundsWon = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attackKind = null;
    this.attackT = 0;
    this.attackHitDone = false;
    this.blocking = false;
    this.jumpsUsed = 0;
    this.flash = 0;
    this.walkPhase = 0;
    this.projCooldown = 0;
    this.dashT = 0;
    this.dashDir = 0;
    this.lastTapDir = 0;
    this.lastTapT = -99;
  }

  get grounded() { return this.y >= GROUND_Y; }
  get busy() { return this.state === 'attack' || this.state === 'hit' || this.state === 'ko'; }

  startAttack(kind, sfx) {
    if (this.state === 'ko') return;
    if (kind === 'super' && this.meter < 100) return;
    if (kind === 'projectile' && this.projCooldown > 0) return;
    this.vx = 0;
    this.blocking = false;
    this.state = 'attack';
    this.attackKind = kind;
    this.attackT = 0;
    this.attackHitDone = false;
    this.stateT = 0;
    if (kind === 'super') { this.meter = 0; if (sfx) sfx.superMove(); }
    else if (kind === 'projectile') { if (sfx) sfx.fireball(); }
    else if (kind === 'heavy') { if (sfx) sfx.heavy(); }
    else if (sfx) sfx.jab();
  }

  update(inp, foe, match) {
    const sfx = match.sfx;
    if (this.flash > 0) this.flash -= 1;
    if (this.projCooldown > 0) this.projCooldown -= 1;
    if (this.state === 'ko') return;
    if (this.state === 'hit') {
      this.stateT += 1;
      this.vx *= 0.85;
      if (this.stateT >= this.hitstun) { this.state = 'idle'; this.stateT = 0; this.vx = 0; }
    } else if (this.state === 'attack') {
      this.attackT += 1;
      const move = this.currentMove();
      if (move && !this.attackHitDone && this.attackT >= move.startup) {
        this.attackHitDone = true;
        match.resolveStrike(this, foe, move, this.attackKind);
      }
      if (move && this.attackT >= move.startup + move.recovery) {
        this.state = 'idle'; this.stateT = 0; this.attackKind = null;
      }
    } else {
      // Face the foe whenever free and grounded.
      if (this.grounded) this.facing = foe.x >= this.x ? 1 : -1;
      this.blocking = Boolean(inp.block && this.grounded);
      this.state = this.blocking ? 'block' : 'idle';
      // Double-tap a direction to dash.
      const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      if (dir !== 0) {
        if (dir !== this.lastTapDir || match.frame - this.lastTapT > 14) {
          this.lastTapDir = dir; this.lastTapT = match.frame;
        } else if (match.frame - this.lastTapT <= 14 && this.dashT <= 0) {
          this.dashT = 10; this.dashDir = dir; this.lastTapT = -99;
        }
      }
      if (this.dashT > 0) {
        this.dashT -= 1;
        this.vx = this.dashDir * 9;
        this.state = 'walk';
      } else if (dir !== 0 && !this.blocking) {
        this.vx = dir * this.def.speed;
        this.state = 'walk';
        this.walkPhase += 0.35;
      } else {
        this.vx = 0;
      }
      if (inp.jump && this.jumpsUsed < this.def.jumps) {
        this.vy = -this.def.jumpV;
        this.jumpsUsed += 1;
        this.state = 'jump';
        if (sfx) sfx.jump();
      }
      if (inp.jab) this.startAttack('jab', sfx);
      else if (inp.heavy) this.startAttack('heavy', sfx);
      else if (inp.projectile) this.startAttack('projectile', sfx);
      else if (inp.super) this.startAttack('super', sfx);
    }
    // Gravity and floor.
    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.jumpsUsed = 0;
      if (this.state === 'jump') { this.state = 'idle'; this.stateT = 0; }
    }
    this.x = Math.max(FLOOR_LEFT, Math.min(FLOOR_RIGHT, this.x));
  }

  currentMove() {
    if (this.attackKind === 'jab') return this.def.jab;
    if (this.attackKind === 'heavy') return this.def.heavy;
    if (this.attackKind === 'super') return this.def.super;
    // A fireball is a strike like any other: it leaves the hands at its
    // startup frame and the arm recovers after. resolveStrike spawns it.
    if (this.attackKind === 'projectile') {
      return { range: 0, damage: this.def.projectile.damage, startup: 10, recovery: 18, knock: 5 };
    }
    return null;
  }

  // A strike landed on this fighter. Returns true when it KOs.
  takeHit(move, attacker, match, kind) {
    const sfx = match.sfx;
    const facingAttacker = (attacker.x >= this.x ? 1 : -1) === this.facing;
    if (this.blocking && facingAttacker && this.state !== 'hit' && this.state !== 'ko') {
      const chip = kind === 'super' ? 5 : kind === 'heavy' ? 2 : 1;
      this.hp = Math.max(0, this.hp - chip);
      this.meter = Math.min(100, this.meter + 3);
      this.stateT = 0;
      match.sparks((this.x + attacker.x) / 2, this.y - 90, '#cfe8ff', 6);
      if (sfx) sfx.block();
      if (this.hp <= 0) return this.knockOut(match);
      return false;
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.meter = Math.min(100, this.meter + 5);
    attacker.meter = Math.min(100, attacker.meter + 8);
    this.flash = 6;
    this.hitstun = 10 + Math.floor(move.damage / 2);
    this.state = 'hit';
    this.stateT = 0;
    this.attackKind = null;
    this.vx = (this.x >= attacker.x ? 1 : -1) * (move.knock ?? 4);
    match.sparks(this.x - this.facing * 20, this.y - 95, attacker.def.accent, 12);
    match.shake = Math.max(match.shake, kind === 'super' ? 12 : kind === 'heavy' ? 7 : 3);
    match.hitstop = kind === 'super' ? HITSTOP_SUPER : kind === 'heavy' ? HITSTOP_HEAVY : HITSTOP_JAB;
    if (this.hp <= 0) return this.knockOut(match);
    return false;
  }

  knockOut(match) {
    this.state = 'ko';
    this.stateT = 0;
    this.hp = 0;
    match.sparks(this.x, this.y - 90, '#ffffff', 26);
    match.shake = 16;
    if (match.sfx) match.sfx.ko();
    return true;
  }
}

export class Projectile {
  constructor(owner, def) {
    this.owner = owner;
    this.def = def;
    this.x = owner.x + owner.facing * 46;
    this.y = owner.y - 92;
    this.vx = owner.facing * def.speed;
    this.life = 110;
    this.dead = false;
  }

  update(match, foe) {
    this.x += this.vx;
    this.life -= 1;
    if (this.life <= 0 || this.x < 20 || this.x > 1260) { this.dead = true; return; }
    if (foe.state !== 'ko' && Math.abs(this.x - foe.x) < 42 && Math.abs(this.y - (foe.y - 90)) < 78) {
      this.dead = true;
      const move = { damage: this.def.damage, knock: 5 };
      foe.takeHit(move, this.owner, match, 'projectile');
    }
  }
}

export class Match {
  constructor(defA, defB, arena, rng, sfx) {
    this.rng = rng;
    this.sfx = sfx;
    this.arena = arena;
    this.a = new Fighter(defA, 440, 1);
    this.b = new Fighter(defB, 840, -1);
    this.projectiles = [];
    this.particles = [];
    this.frame = 0;
    this.round = 1;
    this.phase = 'intro';
    this.phaseT = 0;
    this.timer = ROUND_TIME * 60;
    this.hitstop = 0;
    this.shake = 0;
    this.winner = null;
    this.roundWinner = null;
    this.banner = '';
    this.bannerSub = '';
    this.stats = { projectilesFired: 0 };
  }

  sparks(x, y, color, n) {
    for (let i = 0; i < n; i += 1) {
      const ang = this.rng() * Math.PI * 2;
      const spd = range(this.rng, 1.5, 6.5);
      this.particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1,
        life: 22, maxLife: 22, color, size: range(this.rng, 2, 5), shape: 'spark', grav: 0.25,
      });
    }
  }

  embers(x, y, color, n) {
    for (let i = 0; i < n; i += 1) {
      this.particles.push({
        x: x + range(this.rng, -30, 30), y: y + range(this.rng, -10, 10),
        vx: range(this.rng, -0.4, 0.4), vy: range(this.rng, -1.4, -0.3),
        life: 50, maxLife: 50, color, size: range(this.rng, 1.5, 3.5), shape: 'ember', grav: -0.01,
      });
    }
  }

  resolveStrike(attacker, foe, move, kind) {
    if (kind === 'projectile') {
      if (attacker.projCooldown > 0) return;
      attacker.projCooldown = attacker.def.projectile.cooldown;
      this.stats.projectilesFired += 1;
      this.projectiles.push(new Projectile(attacker, attacker.def.projectile));
      return;
    }
    const reach = move.range + BODY_HALF;
    const dx = foe.x - attacker.x;
    const inFront = Math.sign(dx) === attacker.facing || Math.abs(dx) < 10;
    const close = Math.abs(dx) <= reach;
    const vertical = Math.abs(foe.y - attacker.y) < 130;
    if (inFront && close && vertical && foe.state !== 'ko') {
      const ko = foe.takeHit(move, attacker, this, kind);
      if (ko) this.endRound(attacker, 'K.O.!');
    }
  }

  endRound(winner, banner) {
    if (this.phase !== 'fight') return;
    this.roundWinner = winner;
    winner.roundsWon += 1;
    this.banner = banner;
    this.bannerSub = `${winner.def.name} takes round ${this.round}`;
    this.phase = 'roundEnd';
    this.phaseT = 0;
    if (this.sfx) this.sfx.roundWin();
  }

  timeUp() {
    if (this.a.hp === this.b.hp) {
      this.roundWinner = null;
      this.banner = 'DRAW';
      this.bannerSub = 'Even — the round is replayed';
      this.phase = 'roundEnd';
      this.phaseT = 0;
      return;
    }
    this.endRound(this.a.hp > this.b.hp ? this.a : this.b, 'TIME UP');
  }

  nextRound() {
    if (this.winner) { this.phase = 'matchEnd'; this.phaseT = 0; return; }
    this.round += 1;
    this.a.hp = this.a.maxHp; this.b.hp = this.b.maxHp;
    this.a.meter = 0; this.b.meter = 0;
    this.a.x = 440; this.b.x = 840;
    this.a.y = GROUND_Y; this.b.y = GROUND_Y;
    this.a.vx = 0; this.b.vx = 0; this.a.vy = 0; this.b.vy = 0;
    this.a.state = 'idle'; this.b.state = 'idle';
    this.a.attackKind = null; this.b.attackKind = null;
    this.projectiles = [];
    this.timer = ROUND_TIME * 60;
    this.phase = 'intro';
    this.phaseT = 0;
  }

  step(inpA, inpB) {
    this.frame += 1;
    if (this.shake > 0) this.shake *= 0.86;
    if (this.hitstop > 0) { this.hitstop -= 1; return; }
    // Ambient embers drift up on the volcano stage.
    if (this.arena.id === 'volcano' && this.frame % 6 === 0) {
      this.embers(range(this.rng, 80, 1200), GROUND_Y + 40, '#ff9a2e', 1);
    }
    if (this.phase === 'intro') {
      this.phaseT += 1;
      if (this.phaseT === 1 && this.sfx) this.sfx.bell();
      if (this.phaseT >= 80) { this.phase = 'fight'; this.phaseT = 0; }
    } else if (this.phase === 'fight') {
      this.timer -= 1;
      if (this.timer <= 0) { this.timer = 0; this.timeUp(); }
      if (this.phase === 'fight') {
        this.a.update(inpA, this.b, this);
        this.b.update(inpB, this.a, this);
        // Push bodies apart so fighters never stand inside each other.
        const dx = this.b.x - this.a.x;
        if (Math.abs(dx) < PUSH_APART && Math.abs(this.a.y - this.b.y) < 120) {
          const push = (PUSH_APART - Math.abs(dx)) / 2;
          const dir = dx >= 0 ? 1 : -1;
          this.a.x = Math.max(FLOOR_LEFT, this.a.x - push * dir);
          this.b.x = Math.min(FLOOR_RIGHT, this.b.x + push * dir);
        }
        for (const p of this.projectiles) p.update(this, p.owner === this.a ? this.b : this.a);
        // Opposing projectiles cancel each other in a burst.
        for (let i = 0; i < this.projectiles.length; i += 1) {
          for (let j = i + 1; j < this.projectiles.length; j += 1) {
            const p = this.projectiles[i];
            const q = this.projectiles[j];
            if (p.owner !== q.owner && Math.abs(p.x - q.x) < 30 && Math.abs(p.y - q.y) < 40) {
              p.dead = true; q.dead = true;
              this.sparks((p.x + q.x) / 2, (p.y + q.y) / 2, '#ffffff', 18);
            }
          }
        }
        this.projectiles = this.projectiles.filter((p) => !p.dead);
      }
    } else if (this.phase === 'roundEnd') {
      this.phaseT += 1;
      if (this.phaseT >= 150) {
        if (this.roundWinner && this.roundWinner.roundsWon >= ROUNDS_TO_WIN) {
          this.winner = this.roundWinner;
          this.phase = 'matchEnd';
          this.phaseT = 0;
        } else {
          this.nextRound();
        }
      }
    }
    // Particles always animate.
    for (const pt of this.particles) {
      pt.x += pt.vx; pt.y += pt.vy; pt.vy += pt.grav; pt.life -= 1;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }
}
